const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Get your local IP address for display
const getLocalIp = () => {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            // Skip over non-IPv4 and internal (loopback) addresses
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }
    return 'localhost';
};

const localIp = getLocalIp();

// CORS configuration - Allow all origins for development
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, etc)
        if (!origin) return callback(null, true);
        
        // Allow all origins in development
        callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware (for debugging)
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url} - ${req.ip}`);
    next();
});

// Import Routes
const productRoutes = require('./routes/productRoutes');
const saleRoutes = require('./routes/saleRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const customerRoutes = require('./routes/customerRoutes');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/customers', customerRoutes);

// Root endpoint (for testing)
app.get('/', (req, res) => {
    res.json({
        message: 'Shoe & Bag Shop API Server',
        status: 'running',
        endpoints: [
            '/api/auth/login',
            '/api/products',
            '/api/sales',
            '/api/dashboard/stats',
            '/api/customers'
        ]
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Listen on all network interfaces (0.0.0.0) to allow mobile access
app.listen(PORT, '0.0.0.0', () => {
    console.log('\n========================================');
    console.log('🚀 Shoe & Bag Shop Server Started');
    console.log('========================================');
    console.log(`📍 Local access:    http://localhost:${PORT}`);
    console.log(`📍 Network access:  http://${localIp}:${PORT}`);
    console.log(`📱 Mobile access:   http://${localIp}:${PORT}`);
    console.log('========================================\n');
    console.log('Available endpoints:');
    console.log(`  POST /api/auth/login - Login`);
    console.log(`  GET  /api/products   - Get all products`);
    console.log(`  POST /api/products   - Add product`);
    console.log(`  GET  /api/sales      - Get sales`);
    console.log(`  POST /api/sales      - Create sale`);
    console.log(`  GET  /api/dashboard/stats - Dashboard stats`);
    console.log(`  GET  /api/customers  - Get customers`);
    console.log('========================================\n');
});