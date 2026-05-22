const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getStats, getRecentSales, getLowStockProducts } = require('../controllers/dashboardController');

router.get('/stats', auth, getStats);
router.get('/recent-sales', auth, getRecentSales);
router.get('/low-stock', auth, getLowStockProducts);

module.exports = router;