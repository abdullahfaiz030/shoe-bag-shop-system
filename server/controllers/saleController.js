const db = require('../config/db');

exports.createSale = async (req, res) => {
    const { customer_id, items, total_amount, discount, final_amount, payment_method, created_by } = req.body;
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Create sale record
        const [saleResult] = await connection.query(
            'INSERT INTO sales (customer_id, total_amount, discount, final_amount, payment_method, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [customer_id || null, total_amount, discount, final_amount, payment_method, created_by]
        );
        
        const saleId = saleResult.insertId;
        
        // Add sale items and update stock
        for (const item of items) {
            await connection.query(
                'INSERT INTO sale_items (sale_id, product_id, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?)',
                [saleId, item.product_id, item.quantity, item.price, item.subtotal]
            );
            
            // Update stock
            await connection.query(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
            
            // Record stock movement
            await connection.query(
                'INSERT INTO stock_movements (product_id, type, quantity, note) VALUES (?, ?, ?, ?)',
                [item.product_id, 'OUT', item.quantity, `Sold in invoice #${saleId}`]
            );
        }
        
        await connection.commit();
        res.json({ sale_id: saleId, message: 'Sale completed successfully' });
        
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

exports.getSales = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT s.*, c.name as customer_name, u.name as staff_name
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.id
            LEFT JOIN users u ON s.created_by = u.id
            ORDER BY s.created_at DESC
            LIMIT 50
        `);
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};