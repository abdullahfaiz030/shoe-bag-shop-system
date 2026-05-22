const db = require('../config/db');

exports.getStats = async (req, res) => {
    try {
        // Today's sales
        const [todaySales] = await db.query(`
            SELECT COALESCE(SUM(final_amount), 0) as total 
            FROM sales 
            WHERE DATE(created_at) = CURDATE()
        `);
        
        // Total products
        const [totalProducts] = await db.query(`SELECT COUNT(*) as count FROM products`);
        
        // Low stock (less than 5)
        const [lowStock] = await db.query(`SELECT COUNT(*) as count FROM products WHERE stock < 5`);
        
        // Total customers
        const [totalCustomers] = await db.query(`SELECT COUNT(*) as count FROM customers`);
        
        res.json({
            todaySales: todaySales[0].total,
            totalProducts: totalProducts[0].count,
            lowStock: lowStock[0].count,
            totalCustomers: totalCustomers[0].count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getRecentSales = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT s.id, s.final_amount, s.payment_method, s.created_at,
                   COALESCE(c.name, 'Walk-in Customer') as customer_name
            FROM sales s
            LEFT JOIN customers c ON s.customer_id = c.id
            ORDER BY s.created_at DESC
            LIMIT 10
        `);
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getLowStockProducts = async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT id, name, stock 
            FROM products 
            WHERE stock < 5 
            ORDER BY stock ASC
        `);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};