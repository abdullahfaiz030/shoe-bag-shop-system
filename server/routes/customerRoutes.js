const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const db = require('../config/db');

// Get all customers
router.get('/', auth, async (req, res) => {
    try {
        const [customers] = await db.query(
            'SELECT * FROM customers ORDER BY created_at DESC'
        );
        res.json(customers);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get single customer
router.get('/:id', auth, async (req, res) => {
    try {
        const [customers] = await db.query(
            'SELECT * FROM customers WHERE id = ?',
            [req.params.id]
        );
        if (customers.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json(customers[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add new customer
router.post('/', auth, async (req, res) => {
    const { name, phone, address } = req.body;
    
    if (!name || !phone) {
        return res.status(400).json({ error: 'Name and phone are required' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)',
            [name, phone, address || null]
        );
        res.json({ 
            id: result.insertId, 
            message: 'Customer added successfully' 
        });
    } catch (error) {
        console.error('Error adding customer:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update customer
router.put('/:id', auth, async (req, res) => {
    const { name, phone, address } = req.body;
    const { id } = req.params;
    
    try {
        await db.query(
            'UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?',
            [name, phone, address, id]
        );
        res.json({ message: 'Customer updated successfully' });
    } catch (error) {
        console.error('Error updating customer:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete customer
router.delete('/:id', auth, async (req, res) => {
    const { id } = req.params;
    
    try {
        await db.query('DELETE FROM customers WHERE id = ?', [id]);
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        console.error('Error deleting customer:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;