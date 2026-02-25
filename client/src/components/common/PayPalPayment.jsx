import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';

export default function PayPalPayment({
  businessId,
  position,
  duration,
  price,
  bannerTitle,
  bannerImageUrl,
  bannerLinkUrl,
  onSuccess,
  onError
}) {
  const createOrder = async () => {
    try {
      const response = await fetch('/api/paypal/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          position,
          duration,
          price,
          bannerTitle,
          bannerImageUrl,
          bannerLinkUrl
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create order');
      return data.orderId;
    } catch (error) {
      onError(error.message);
      throw error;
    }
  };

  const onApprove = async (data) => {
    try {
      const response = await fetch('/api/paypal/capture-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.orderID })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to capture payment');

      onSuccess();
    } catch (error) {
      onError(error.message);
    }
  };

  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
  if (!clientId) {
    return (
      <div className="text-center py-4 text-red-600">
        PayPal configuration missing. Please add VITE_PAYPAL_CLIENT_ID to environment variables.
      </div>
    );
  }

  return (
    <PayPalScriptProvider
      options={{
        clientId,
        currency: 'USD',
        intent: 'capture'
      }}
    >
      <PayPalButtons
        createOrder={createOrder}
        onApprove={onApprove}
        onError={() => onError('Payment failed. Please try again.')}
        style={{
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          label: 'paypal'
        }}
      />
    </PayPalScriptProvider>
  );
}
