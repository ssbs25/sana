const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// রাউটস
app.get('/', (req, res) => {
  res.send('ই-কমার্স API কাজ করছে!');
});

// পণ্য রাউট
const products = [
  { id: 1, name: "শার্ট", price: 599 },
  { id: 2, name: "প্যান্ট", price: 899 }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

// অর্ডার রাউট (পেমেন্ট ইন্টিগ্রেশন)
app.post('/api/orders', (req, res) => {
  const { items, total } = req.body;
  // Stripe পেমেন্ট লজিক এখানে যোগ করুন
  res.json({ success: true, orderId: Date.now() });
});

app.listen(PORT, () => {
  console.log(`সার্ভার চালু http://localhost:${PORT}`);
});
