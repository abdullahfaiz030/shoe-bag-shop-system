const db = require('../config/db');

exports.getProducts = async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id
            ORDER BY p.id DESC
        `);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.addProduct = async (req, res) => {
    const { name, category_id, brand, size, color, barcode, buy_price, sell_price, stock } = req.body;
    
    try {
        const [result] = await db.query(
            'INSERT INTO products (name, category_id, brand, size, color, barcode, buy_price, sell_price, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, category_id, brand, size, color, barcode, buy_price, sell_price, stock]
        );
        
        res.json({ id: result.insertId, message: 'Product added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, category_id, brand, size, color, barcode, sell_price, stock } = req.body;
    
    try {
        await db.query(
            'UPDATE products SET name=?, category_id=?, brand=?, size=?, color=?, barcode=?, sell_price=?, stock=? WHERE id=?',
            [name, category_id, brand, size, color, barcode, sell_price, stock, id]
        );
        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    
    try {
        await db.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};