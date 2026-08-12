require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const connectDB = require('./config/db');
const { setIO } = require('./utils/socket');
const startStockCheckJob = require('./jobs/stockCheckJob');

const authRoutes = require('./routes/authRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const pizzaRoutes = require('./routes/pizzaRoutes');
const orderRoutes = require('./routes/orderRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, credentials: true },
});
setIO(io);

// Socket auth: client connects with { token, role: 'user' | 'admin' }
// and is placed into a room so the server can target updates precisely.
io.on('connection', (socket) => {
  socket.on('register', ({ token, role }) => {
    try {
      if (role === 'admin') {
        jwt.verify(token, process.env.ADMIN_JWT_SECRET);
        socket.join('admins');
      } else {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.join(`user:${decoded.id}`);
      }
    } catch (err) {
      // invalid token - simply don't join any room
    }
  });
});

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/pizza', pizzaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/payment', paymentRoutes);

// Central error handler (catches anything not handled inline)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startStockCheckJob();
  server.listen(PORT, () => console.log(`🍕 Server running on port ${PORT}`));
});
