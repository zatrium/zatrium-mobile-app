import { hirer } from '../api/services';

// Opens Razorpay Checkout for a held booking and then asks the server to verify the result.
// Needs the react-native-razorpay package in the build (it is loaded only when a payment starts).
// Returns 'paid' | 'pending' | 'cancelled'. Throws Error with a readable message otherwise.
export async function payBooking({ ref, payment, user }) {
  let Razorpay;
  try {
    Razorpay = require('react-native-razorpay');
    Razorpay = Razorpay.default || Razorpay;
  } catch (e) {
    throw new Error('Online payment is not available in this build yet.');
  }
  let result;
  try {
    result = await Razorpay.open({
      key: payment.key_id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency || 'INR',
      name: 'Zatrium',
      description: `Booking ${ref}`,
      prefill: { email: user?.email || '', contact: user?.phone || '', name: user?.name || '' },
      theme: { color: '#00437E' },
    });
  } catch (e) {
    // Razorpay rejects with { code, description } when the user closes the screen or the payment fails
    if (e?.code === 0 || e?.code === 2 || /cancel/i.test(e?.description || '')) return 'cancelled';
    throw new Error(e?.description || 'The payment did not go through.');
  }
  const out = await hirer.verifyPayment(ref, {
    razorpay_order_id: result.razorpay_order_id,
    razorpay_payment_id: result.razorpay_payment_id,
    razorpay_signature: result.razorpay_signature,
  });
  return out.pending ? 'pending' : 'paid';
}
