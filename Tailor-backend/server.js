const express = require('express');
const Razorpay = require('razorpay');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));

const SECRET = 'Dp2ulPrpHdN0sb7lm0Rc3QO5'; // ek jagah define

const razorpay = new Razorpay({
  key_id:     'rzp_test_SJqzgKITiVfAuO',
  key_secret: SECRET,
});

// ── Order Create ──
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount } = req.body;
    const order = await razorpay.orders.create({
      amount:   amount,
      currency: 'INR',
      receipt:  `receipt_${Date.now()}`,
    });
    res.json({ orderId: order.id, amount: order.amount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Order create nahi hua' });
  }
});

// ── Payment Verify ──
app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const body = razorpay_order_id + '|' + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac('sha256', SECRET)
    .update(body)
    .digest('hex');

  console.log('Expected :', expectedSignature);
  console.log('Received :', razorpay_signature);

  if (expectedSignature === razorpay_signature) {
    res.json({ success: true, message: 'Payment verified!' });
  } else {
    res.status(400).json({ success: false, message: 'Invalid signature' });
  }
});

app.listen(5000, () => {
  console.log('✅ Server running on port 5000');
});