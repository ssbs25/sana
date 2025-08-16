import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const CheckoutForm = ({ total }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. ব্যাকেন্ড থেকে ক্লায়েন্ট সিক্রেট আনুন
      const res = await fetch('http://localhost:5000/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total })
      });
      
      const { clientSecret } = await res.json();

      // 2. কার্ড ডিটেইলস নিশ্চিত করুন
      const cardElement = elements.getElement(CardElement);
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret, {
          payment_method: { card: cardElement }
        }
      );

      if (error) {
        setPaymentStatus('ব্যর্থ');
        console.error(error);
      } else if (paymentIntent.status === 'succeeded') {
        setPaymentStatus('সফল');
        // 3. অর্ডার ডাটাবেসে সেভ করুন
        await fetch('http://localhost:5000/confirm-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentIntentId: paymentIntent.id })
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="stripe-card">
        <CardElement options={{
          style: {
            base: { fontSize: '16px', color: '#424770' }
          }
        }} />
      </div>
      <button type="submit" disabled={!stripe || loading}>
        {loading ? 'প্রসেসিং...' : 'পেমেন্ট করুন'}
      </button>
      {paymentStatus && <p>পেমেন্ট স্ট্যাটাস: {paymentStatus}</p>}
    </form>
  );
};

export default CheckoutForm;
