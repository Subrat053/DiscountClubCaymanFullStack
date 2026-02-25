const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');

// ── POST /api/memberships/submit-organization ─────────────────────────────────
// Submit an employer or association membership application.
router.post('/submit-organization', async (req, res) => {
  try {
    const {
      contactName,
      organizationType,
      organizationName,
      email,
      phone,
      estimatedMembers,
      meetingRequested,
    } = req.body;

    // Validate required fields
    if (!contactName || !organizationType || !organizationName || !email || !phone || !estimatedMembers) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const members = parseInt(estimatedMembers, 10);
    const needsSpecialPricing = members > 100;
    const perMemberPrice = 119.99;
    const totalPrice = members * perMemberPrice;

    // Insert organization membership record
    const { data: membership, error: membershipError } = await supabase
      .from('organization_memberships')
      .insert({
        contact_name: contactName,
        organization_type: organizationType,
        organization_name: organizationName,
        email,
        phone,
        estimated_members: members,
        per_member_price: perMemberPrice,
        total_price: totalPrice,
        special_pricing: needsSpecialPricing,
        special_pricing_reason: needsSpecialPricing
          ? 'Over 100 members – requires admin approval for special pricing'
          : null,
        meeting_requested: meetingRequested || false,
        status: needsSpecialPricing ? 'special_pricing_review' : 'submitted',
        payment_status: 'pending',
      })
      .select()
      .single();

    if (membershipError) {
      console.error('Failed to create organization membership:', membershipError);
      return res.status(500).json({ error: 'Failed to submit application' });
    }

    const paymentInstructions = needsSpecialPricing
      ? 'Your application requires special pricing review due to the number of members. Our team will contact you with pricing details and payment instructions.'
      : `Total Amount: $${totalPrice.toFixed(2)} USD\n\nPayment can be made via:\n- Bank Transfer\n- Check\n- Wire Transfer\n\nOur team will contact you with detailed payment instructions.`;

    // Log confirmation email to organization contact
    await supabase.from('email_logs').insert({
      recipient_email: email,
      subject: `Membership Application Received – ${organizationName}`,
      body: `Dear ${contactName},\n\nThank you for your ${organizationType} membership application for ${organizationName}.\n\nEstimated Members: ${members}\n\n${paymentInstructions}\n\nBest regards,\nDiscount Club Cayman Team`,
      status: 'sent',
      metadata: { membership_id: membership.id, type: 'organization_confirmation' },
    });

    // Log internal corporate sales notification
    await supabase.from('email_logs').insert({
      recipient_email: 'CorpSales@DiscountClubCayman.com',
      subject: `New ${organizationType.charAt(0).toUpperCase() + organizationType.slice(1)} Membership Application`,
      body: `New ${organizationType} application:\n\nOrganization: ${organizationName}\nContact: ${contactName}\nEmail: ${email}\nPhone: ${phone}\nEstimated Members: ${members}\nMeeting Requested: ${meetingRequested ? 'Yes' : 'No'}\nSpecial Pricing: ${needsSpecialPricing ? 'Yes' : 'No'}`,
      status: 'sent',
      metadata: { membership_id: membership.id, type: 'corporate_sales_notification' },
    });

    res.json({
      success: true,
      membershipId: membership.id,
      needsSpecialPricing,
      message: 'Application submitted successfully! Check your email for next steps.',
    });
  } catch (error) {
    console.error('submit-organization error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
