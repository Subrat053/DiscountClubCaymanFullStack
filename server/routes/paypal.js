const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const { PAYPAL_API_BASE, getPayPalAccessToken } = require('../lib/paypal');
const { requireAuth } = require('../middleware/auth');

// ── POST /api/paypal/create-order ─────────────────────────────────────────────
// Create a PayPal order for a banner advertisement purchase.
router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { businessId, position, duration, price, bannerTitle, bannerImageUrl, bannerLinkUrl } = req.body;
    const userId = req.user.id;

    // Verify business ownership
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('id, owner_id')
      .eq('id', businessId)
      .eq('owner_id', userId)
      .single();

    if (businessError || !business) {
      return res.status(403).json({ error: 'Business not found or unauthorized' });
    }

    // Calculate banner period dates
    const startDate = new Date();
    const endDate = new Date();
    if (duration === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (duration === 'six_months') {
      endDate.setMonth(endDate.getMonth() + 6);
    } else if (duration === 'annual') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    // Create PayPal order
    const accessToken = await getPayPalAccessToken();

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: Number(price).toFixed(2),
            },
            description: `Banner Ad – ${position} placement – ${duration}`,
            custom_id: businessId,
          },
        ],
      }),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok) {
      console.error('PayPal create-order error:', orderData);
      return res.status(500).json({ error: 'Failed to create PayPal order' });
    }

    // Persist a pending banner purchase record
    const { error: insertError } = await supabase.from('banner_purchases').insert({
      business_id: businessId,
      position,
      duration,
      price,
      total_paid: price,
      paypal_order_id: orderData.id,
      payment_status: 'pending',
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      banner_title: bannerTitle,
      banner_image_url: bannerImageUrl,
      banner_link_url: bannerLinkUrl,
      is_active: false,
    });

    if (insertError) {
      console.error('Failed to store banner purchase:', insertError);
    }

    res.json({ orderId: orderData.id });
  } catch (error) {
    console.error('create-order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/paypal/capture-order ───────────────────────────────────────────
// Capture payment for a banner advertisement and activate the banner.
router.post('/capture-order', requireAuth, async (req, res) => {
  try {
    const { orderId } = req.body;

    // Capture payment with PayPal
    const accessToken = await getPayPalAccessToken();

    const captureResponse = await fetch(
      `${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const captureData = await captureResponse.json();

    if (!captureResponse.ok || captureData.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Payment capture failed' });
    }

    // Fetch the pending purchase record
    const { data: purchase, error: fetchError } = await supabase
      .from('banner_purchases')
      .select('*')
      .eq('paypal_order_id', orderId)
      .single();

    if (fetchError || !purchase) {
      return res.status(404).json({ error: 'Purchase record not found' });
    }

    // Mark purchase as completed
    await supabase
      .from('banner_purchases')
      .update({
        payment_status: 'completed',
        paypal_payer_id: captureData.payer?.payer_id,
        is_active: false,
      })
      .eq('paypal_order_id', orderId);

    // Create the live advertising banner
    const { data: banner, error: bannerError } = await supabase
      .from('advertising_banners')
      .insert({
        business_id: purchase.business_id,
        title: purchase.banner_title,
        image_url: purchase.banner_image_url || '',
        link_url: purchase.banner_link_url,
        position: purchase.position,
        duration: purchase.duration,
        price: purchase.total_paid,
        start_date: purchase.start_date,
        end_date: purchase.end_date,
        is_active: true,
      })
      .select()
      .single();

    if (bannerError) {
      console.error('Failed to create advertising_banners record:', bannerError);
    } else {
      // Link banner row back to the purchase
      await supabase
        .from('banner_purchases')
        .update({ banner_id: banner.id, is_active: true })
        .eq('paypal_order_id', orderId);
    }

    res.json({ success: true, captureData });
  } catch (error) {
    console.error('capture-order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/paypal/create-membership-order ──────────────────────────────────
// Create a PayPal order for an individual membership purchase.
router.post('/create-membership-order', async (req, res) => {
  try {
    const { firstName, lastName, middleInitial, phone, email, district } = req.body;

    // Create membership DB record first (so we have an ID for the PayPal custom_id)
    const { data: membership, error: membershipError } = await supabase
      .from('individual_memberships')
      .insert({
        first_name: firstName,
        last_name: lastName,
        middle_initial: middleInitial || null,
        phone,
        email,
        district,
        payment_status: 'pending',
        payment_amount: 119.99,
        status: 'submitted',
      })
      .select()
      .single();

    if (membershipError) {
      console.error('Failed to create membership record:', membershipError);
      return res.status(500).json({ error: 'Failed to create membership record' });
    }

    // Create PayPal order
    const accessToken = await getPayPalAccessToken();

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: '119.99',
            },
            description: 'Discount Club Cayman – Individual Annual Membership',
            custom_id: membership.id,
          },
        ],
      }),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok) {
      console.error('PayPal create-membership-order error:', orderData);
      return res.status(500).json({ error: 'Failed to create PayPal order' });
    }

    // Store order ID on the membership record
    await supabase
      .from('individual_memberships')
      .update({ paypal_order_id: orderData.id })
      .eq('id', membership.id);

    res.json({ orderId: orderData.id, membershipId: membership.id });
  } catch (error) {
    console.error('create-membership-order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── POST /api/paypal/capture-membership-order ────────────────────────────────
// Capture payment, activate the membership, send confirmation emails.
router.post('/capture-membership-order', async (req, res) => {
  try {
    const { orderId } = req.body;

    // Capture with PayPal
    const accessToken = await getPayPalAccessToken();

    const captureResponse = await fetch(
      `${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const captureData = await captureResponse.json();

    if (!captureResponse.ok || captureData.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Payment capture failed' });
    }

    // Find the membership row
    const { data: membership, error: fetchError } = await supabase
      .from('individual_memberships')
      .select('*')
      .eq('paypal_order_id', orderId)
      .single();

    if (fetchError || !membership) {
      return res.status(404).json({ error: 'Membership record not found' });
    }

    // Generate a unique email-confirmation token
    const confirmationToken = `${membership.id}-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    // Update membership status
    await supabase
      .from('individual_memberships')
      .update({
        payment_status: 'completed',
        paypal_payer_id: captureData.payer?.payer_id,
        status: 'payment_pending',
        email_confirmation_token: confirmationToken,
        email_confirmation_sent_at: new Date().toISOString(),
      })
      .eq('paypal_order_id', orderId);

    const confirmationLink = `${process.env.SITE_URL || 'http://localhost:5173'}/confirm-email?token=${confirmationToken}`;

    // Log internal sales notification email
    await supabase.from('email_logs').insert({
      recipient_email: 'IndSales@DiscountClubCayman.com',
      subject: 'New Individual Membership Purchase',
      body: `New individual membership purchase:\n\nName: ${membership.first_name} ${membership.middle_initial || ''} ${membership.last_name}\nEmail: ${membership.email}\nPhone: ${membership.phone}\nDistrict: ${membership.district}\nPayment: $119.99\nPayPal Order: ${orderId}`,
      status: 'sent',
      metadata: { membership_id: membership.id, type: 'sales_notification' },
    });

    // Log confirmation email to member
    await supabase.from('email_logs').insert({
      recipient_email: membership.email,
      subject: 'Confirm Your Email – Discount Club Cayman',
      body: `Dear ${membership.first_name} ${membership.last_name},\n\nThank you for joining Discount Club Cayman!\n\nPlease confirm your email: ${confirmationLink}\n\nImportant: This must be a valid and active email address.`,
      status: 'sent',
      metadata: { membership_id: membership.id, type: 'email_confirmation', token: confirmationToken },
    });

    res.json({
      success: true,
      captureData,
      confirmationRequired: true,
      message: 'Payment successful! Please check your email to confirm your address.',
    });
  } catch (error) {
    console.error('capture-membership-order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
