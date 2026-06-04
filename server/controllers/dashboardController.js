const db = require('../config/index');

exports.getStats = async (req, res) => {
    try {
        let stats = {};
        
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            // Today's sales
            const today = new Date().toISOString().split('T')[0];
            const { data: todaySales } = await supabase
                .from('sales')
                .select('final_amount')
                .gte('created_at', today);
            
            const todayTotal = todaySales?.reduce((sum, sale) => sum + (sale.final_amount || 0), 0) || 0;
            
            // Total products
            const { count: totalProducts } = await supabase
                .from('products')
                .select('*', { count: 'exact', head: true });
            
            // Low stock (less than 5)
            const { count: lowStock } = await supabase
                .from('products')
                .select('*', { count: 'exact', head: true })
                .lt('stock', 5);
            
            // Total customers
            const { count: totalCustomers } = await supabase
                .from('customers')
                .select('*', { count: 'exact', head: true });
            
            stats = {
                todaySales: todayTotal,
                totalProducts: totalProducts || 0,
                lowStock: lowStock || 0,
                totalCustomers: totalCustomers || 0
            };
        } else {
            // MySQL version
            const [todaySales] = await db.query(`
                SELECT COALESCE(SUM(final_amount), 0) as total 
                FROM sales 
                WHERE DATE(created_at) = CURDATE()
            `);
            
            const [totalProducts] = await db.query(`SELECT COUNT(*) as count FROM products`);
            const [lowStock] = await db.query(`SELECT COUNT(*) as count FROM products WHERE stock < 5`);
            const [totalCustomers] = await db.query(`SELECT COUNT(*) as count FROM customers`);
            
            stats = {
                todaySales: todaySales[0].total,
                totalProducts: totalProducts[0].count,
                lowStock: lowStock[0].count,
                totalCustomers: totalCustomers[0].count
            };
        }
        
        res.json(stats);
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getRecentSales = async (req, res) => {
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('sales')
                .select(`
                    id,
                    final_amount,
                    payment_method,
                    created_at,
                    customers (name)
                `)
                .order('created_at', { ascending: false })
                .limit(10);
            
            if (error) throw error;
            
            const formattedData = data.map(sale => ({
                id: sale.id,
                final_amount: sale.final_amount,
                payment_method: sale.payment_method,
                created_at: sale.created_at,
                customer_name: sale.customers?.name || 'Walk-in Customer'
            }));
            
            res.json(formattedData);
        } else {
            // MySQL version
            const [sales] = await db.query(`
                SELECT s.id, s.final_amount, s.payment_method, s.created_at,
                       COALESCE(c.name, 'Walk-in Customer') as customer_name
                FROM sales s
                LEFT JOIN customers c ON s.customer_id = c.id
                ORDER BY s.created_at DESC
                LIMIT 10
            `);
            res.json(sales);
        }
    } catch (error) {
        console.error('Error fetching recent sales:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getLowStockProducts = async (req, res) => {
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('products')
                .select('id, name, stock')
                .lt('stock', 5)
                .order('stock', { ascending: true });
            
            if (error) throw error;
            res.json(data || []);
        } else {
            // MySQL version
            const [products] = await db.query(`
                SELECT id, name, stock 
                FROM products 
                WHERE stock < 5 
                ORDER BY stock ASC
            `);
            res.json(products);
        }
    } catch (error) {
        console.error('Error fetching low stock products:', error);
        res.status(500).json({ error: error.message });
    }
};