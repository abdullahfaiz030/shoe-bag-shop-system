const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { createSale, getSales } = require('../controllers/saleController');

router.post('/', auth, createSale);
router.get('/', auth, getSales);

module.exports = router;