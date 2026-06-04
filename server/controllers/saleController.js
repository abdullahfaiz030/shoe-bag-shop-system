const db = require('../config/index');

exports.createSale = async (req, res) => {
    const { customer_id, items, total_amount, discount, final_amount, payment_method, created_by } = req.body;
    
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            // Create sale record
            const { data: saleData, error: saleError } = await supabase
                .from('sales')
                .insert([{
                    customer_id: customer_id || null,
                    total_amount,
                    discount: discount || 0,
                    final_amount,
                    payment_method,
                    created_by
                }])
                .select();
            
            if (saleError) throw saleError;
            
            const saleId = saleData[0].id;
            
            // Add sale items and update stock
            for (const item of items) {
                // Insert sale item
                const { error: itemError } = await supabase
                    .from('sale_items')
                    .insert([{
                        sale_id: saleId,
                        product_id: item.product_id,
                        quantity: item.quantity,
                        price: item.price,
                        subtotal: item.subtotal
                    }]);
                
                if (itemError) throw itemError;
                
                // Update stock
                const { data: product } = await supabase
                    .from('products')
                    .select('stock')
                    .eq('id', item.product_id)
                    .single();
                
                await supabase
                    .from('products')
                    .update({ stock: product.stock - item.quantity })
                    .eq('id', item.product_id);
                
                // Record stock movement
                await supabase
                    .from('stock_movements')
                    .insert([{
                        product_id: item.product_id,
                        type: 'OUT',
                        quantity: item.quantity,
                        note: `Sold in invoice #${saleId}`
                    }]);
            }
            
            res.json({ sale_id: saleId, message: 'Sale completed successfully' });
        } else {
            // MySQL version (original with transaction)
            const connection = await db.getConnection();
            await connection.beginTransaction();
            
            try {
                const [saleResult] = await connection.query(
                    'INSERT INTO sales (customer_id, total_amount, discount, final_amount, payment_method, created_by) VALUES (?, ?, ?, ?, ?, ?)',
                    [customer_id || null, total_amount, discount, final_amount, payment_method, created_by]
                );
                
                const saleId = saleResult.insertId;
                
                for (const item of items) {
                    await connection.query(
                        'INSERT INTO sale_items (sale_id, product_id, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?)',
                        [saleId, item.product_id, item.quantity, item.price, item.subtotal]
                    );
                    
                    await connection.query(
                        'UPDATE products SET stock = stock - ? WHERE id = ?',
                        [item.quantity, item.product_id]
                    );
                    
                    await connection.query(
                        'INSERT INTO stock_movements (product_id, type, quantity, note) VALUES (?, ?, ?, ?)',
                        [item.product_id, 'OUT', item.quantity, `Sold in invoice #${saleId}`]
                    );
                }
                
                await connection.commit();
                res.json({ sale_id: saleId, message: 'Sale completed successfully' });
            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
        }
    } catch (error) {
        console.error('Error creating sale:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getSales = async (req, res) => {
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('sales')
                .select(`
                    *,
                    customers (name),
                    users!created_by (name)
                `)
                .order('created_at', { ascending: false })
                .limit(50);
            
            if (error) throw error;
            
            const formattedData = data.map(sale => ({
                ...sale,
                customer_name: sale.customers?.name || 'Walk-in Customer',
                staff_name: sale.users?.name || 'Unknown'
            }));
            
            res.json(formattedData);
        } else {
            // MySQL version
            const [sales] = await db.query(`
                SELECT s.*, c.name as customer_name, u.name as staff_name
                FROM sales s
                LEFT JOIN customers c ON s.customer_id = c.id
                LEFT JOIN users u ON s.created_by = u.id
                ORDER BY s.created_at DESC
                LIMIT 50
            `);
            res.json(sales);
        }
    } catch (error) {
        console.error('Error fetching sales:', error);
        res.status(500).json({ error: error.message });
    }
};