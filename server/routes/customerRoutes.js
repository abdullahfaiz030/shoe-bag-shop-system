const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const db = require('../config/index'); // Changed to use dynamic config

// Get all customers
router.get('/', auth, async (req, res) => {
    try {
        // Check if using Supabase
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            res.json(data || []);
        } else {
            // MySQL version
            const [customers] = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
            res.json(customers);
        }
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get single customer
router.get('/:id', auth, async (req, res) => {
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .eq('id', req.params.id)
                .single();
            
            if (error) throw error;
            if (!data) {
                return res.status(404).json({ error: 'Customer not found' });
            }
            res.json(data);
        } else {
            // MySQL version
            const [rows] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
            const customer = rows[0];
            if (!customer) {
                return res.status(404).json({ error: 'Customer not found' });
            }
            res.json(customer);
        }
    } catch (error) {
        console.error('Error fetching customer:', error);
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
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('customers')
                .insert([{
                    name,
                    phone,
                    address: address || null
                }])
                .select();
            
            if (error) throw error;
            res.json({ id: data[0].id, message: 'Customer added successfully' });
        } else {
            // MySQL version
            const [result] = await db.query(
                'INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)',
                [name, phone, address || null]
            );
            res.json({ id: result.insertId, message: 'Customer added successfully' });
        }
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
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { error } = await supabase
                .from('customers')
                .update({
                    name,
                    phone,
                    address: address || null
                })
                .eq('id', id);
            
            if (error) throw error;
            res.json({ message: 'Customer updated successfully' });
        } else {
            // MySQL version
            await db.query(
                'UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?',
                [name, phone, address || null, id]
            );
            res.json({ message: 'Customer updated successfully' });
        }
    } catch (error) {
        console.error('Error updating customer:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete customer
router.delete('/:id', auth, async (req, res) => {
    const { id } = req.params;

    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { error } = await supabase
                .from('customers')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            res.json({ message: 'Customer deleted successfully' });
        } else {
            // MySQL version
            await db.query('DELETE FROM customers WHERE id = ?', [id]);
            res.json({ message: 'Customer deleted successfully' });
        }
    } catch (error) {
        console.error('Error deleting customer:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;