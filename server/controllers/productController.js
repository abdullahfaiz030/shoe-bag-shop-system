const db = require('../config/index');

exports.getProducts = async (req, res) => {
    try {
        // Check if using Supabase
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('products')
                .select(`
                    *,
                    categories!inner (name)
                `)
                .order('id', { ascending: false });
            
            if (error) throw error;
            
            // Format response to match MySQL format
            const formattedData = data.map(product => ({
                ...product,
                category_name: product.categories?.name || 'Unknown'
            }));
            
            res.json(formattedData);
        } else {
            // MySQL version (original)
            const [products] = await db.query(`
                SELECT p.*, c.name as category_name
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                ORDER BY p.id DESC
            `);
            res.json(products);
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.addProduct = async (req, res) => {
    const { name, category_id, brand, size, color, barcode, buy_price, sell_price, stock } = req.body;
    
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { data, error } = await supabase
                .from('products')
                .insert([{
                    name,
                    category_id,
                    brand: brand || null,
                    size: size || null,
                    color: color || null,
                    barcode: barcode || null,
                    buy_price: buy_price || 0,
                    sell_price: sell_price || 0,
                    stock: stock || 0
                }])
                .select();
            
            if (error) throw error;
            res.json({ id: data[0].id, message: 'Product added successfully' });
        } else {
            // MySQL version
            const [result] = await db.query(
                'INSERT INTO products (name, category_id, brand, size, color, barcode, buy_price, sell_price, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [name, category_id, brand, size, color, barcode || null, buy_price || 0, sell_price, stock]
            );
            res.json({ id: result.insertId, message: 'Product added successfully' });
        }
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, category_id, brand, size, color, barcode, buy_price, sell_price, stock } = req.body;
    
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { error } = await supabase
                .from('products')
                .update({
                    name,
                    category_id,
                    brand: brand || null,
                    size: size || null,
                    color: color || null,
                    barcode: barcode || null,
                    buy_price: buy_price || 0,
                    sell_price: sell_price || 0,
                    stock: stock || 0
                })
                .eq('id', id);
            
            if (error) throw error;
            res.json({ message: 'Product updated successfully' });
        } else {
            // MySQL version
            await db.query(
                'UPDATE products SET name=?, category_id=?, brand=?, size=?, color=?, barcode=?, buy_price=?, sell_price=?, stock=? WHERE id=?',
                [name, category_id, brand, size, color, barcode || null, buy_price || 0, sell_price, stock, id]
            );
            res.json({ message: 'Product updated successfully' });
        }
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    
    try {
        if (process.env.DB_TYPE === 'supabase') {
            const { supabase } = require('../config/supabase');
            
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            res.json({ message: 'Product deleted successfully' });
        } else {
            // MySQL version
            await db.query('DELETE FROM products WHERE id = ?', [id]);
            res.json({ message: 'Product deleted successfully' });
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: error.message });
    }
};