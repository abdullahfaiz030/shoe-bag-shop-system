const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// PostgreSQL schema for your shoe shop
const schema = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    brand VARCHAR(100),
    size VARCHAR(50),
    color VARCHAR(50),
    barcode VARCHAR(100) UNIQUE,
    buy_price DECIMAL(10,2),
    sell_price DECIMAL(10,2),
    stock INTEGER DEFAULT 0,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales table
CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    total_amount DECIMAL(10,2),
    discount DECIMAL(10,2) DEFAULT 0,
    final_amount DECIMAL(10,2),
    payment_method VARCHAR(20),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sale items table
CREATE TABLE IF NOT EXISTS sale_items (
    id SERIAL PRIMARY KEY,
    sale_id INTEGER REFERENCES sales(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER,
    price DECIMAL(10,2),
    subtotal DECIMAL(10,2)
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    type VARCHAR(10),
    quantity INTEGER,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

async function migrate() {
    console.log('Starting migration to Supabase...');
    
    // Execute schema creation (simplified - in production use Supabase SQL Editor)
    console.log('Schema SQL ready. Please run this SQL in Supabase SQL Editor:');
    console.log(schema);
    
    // Insert sample data
    const sampleData = `
    -- Insert categories
    INSERT INTO categories (name) VALUES 
    ('Men Shoes'), ('Women Shoes'), ('School Bags'), ('Travel Bags'), ('Handbags')
    ON CONFLICT (id) DO NOTHING;
    
    -- Insert admin user
    INSERT INTO users (name, email, password, role) VALUES 
    ('Admin', 'admin@shop.com', 'admin123', 'admin')
    ON CONFLICT (email) DO NOTHING;
    `;
    
    console.log('\nSample data SQL:');
    console.log(sampleData);
    
    console.log('\n✅ Migration SQL generated. Copy and run in Supabase SQL Editor.');
}

migrate();