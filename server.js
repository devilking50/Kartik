// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const ORDERS_FILE = path.join(__dirname, 'orders.json');
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([]));
}

function saveOrder(order) {
  const arr = JSON.parse(fs.readFileSync(ORDERS_FILE));
  arr.push(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(arr, null, 2));
}

app.use('/', express.static(path.join(__dirname, 'public')));

app.post('/api/order', (req, res) => {
  const { service, link, quantity } = req.body;

  if (!service || !link || !quantity)
    return res.status(400).json({ error: "Missing fields" });

  if (quantity < 100)
    return res.status(400).json({ error: "Minimum quantity is 100" });

  const orderId = "ORD" + Date.now();
  const order = {
    orderId,
    service,
    link,
    quantity,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  saveOrder(order);
  return res.json({ ok: true, orderId });
});

app.get('/api/orders', (req, res) => {
  const arr = JSON.parse(fs.readFileSync(ORDERS_FILE));
  res.json(arr.reverse());
});

app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
