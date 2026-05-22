const db = require('./config/db');

const categories = [
  { id: 1, name: 'Men Shoes' },
  { id: 2, name: 'Women Shoes' }
];

const products = [
  {
    name: 'Converse Chuck Taylor',
    category_id: 1,
    brand: 'Converse',
    size: '9',
    color: 'Black',
    barcode: '0019326129192',
    buy_price: 3300,
    sell_price: 4499,
    stock: 40
  },
  {
    name: 'Skechers D-Lites',
    category_id: 1,
    brand: 'Skechers',
    size: '9',
    color: 'White/Black',
    barcode: '0190412112664',
    buy_price: 5200,
    sell_price: 7999,
    stock: 28
  },
  {
    name: 'Puma Cali Sport',
    category_id: 2,
    brand: 'Puma',
    size: '8',
    color: 'White',
    barcode: '4059503300920',
    buy_price: 4700,
    sell_price: 6999,
    stock: 18
  },
  {
    name: 'Adidas Stan Smith',
    category_id: 2,
    brand: 'Adidas',
    size: '9',
    color: 'White/Green',
    barcode: '4055348796367',
    buy_price: 5200,
    sell_price: 7999,
    stock: 15
  },
  {
    name: 'Under Armour HOVR',
    category_id: 1,
    brand: 'Under Armour',
    size: '10',
    color: 'Navy',
    barcode: '0888409474269',
    buy_price: 5400,
    sell_price: 7999,
    stock: 12
  },
  {
    name: 'Puma RS-X',
    category_id: 1,
    brand: 'Puma',
    size: '9',
    color: 'Red/White',
    barcode: '4059503763423',
    buy_price: 5000,
    sell_price: 6999,
    stock: 30
  },
  {
    name: 'Adidas Ultraboost',
    category_id: 1,
    brand: 'Adidas',
    size: '10',
    color: 'Black',
    barcode: '4059322475487',
    buy_price: 6900,
    sell_price: 12499,
    stock: 18
  },
  {
    name: 'Nike Air Max 90',
    category_id: 1,
    brand: 'Nike',
    size: '11',
    color: 'White',
    barcode: '0019316854635',
    buy_price: 5800,
    sell_price: 8999,
    stock: 22
  },
  {
    name: 'New Balance Fresh Foam',
    category_id: 1,
    brand: 'New Balance',
    size: '9',
    color: 'Grey',
    barcode: '0191956643877',
    buy_price: 4300,
    sell_price: 6399,
    stock: 20
  },
  {
    name: 'New Balance 574',
    category_id: 1,
    brand: 'New Balance',
    size: '9',
    color: 'Navy',
    barcode: '0191956641529',
    buy_price: 3900,
    sell_price: 7499,
    stock: 22
  },
  {
    name: 'Nike Air Force 1',
    category_id: 2,
    brand: 'Nike',
    size: '10',
    color: 'White',
    barcode: '0088849325564',
    buy_price: 5200,
    sell_price: 8999,
    stock: 20
  },
  {
    name: 'Reebok Classic Leather',
    category_id: 1,
    brand: 'Reebok',
    size: '9',
    color: 'White',
    barcode: '4060518309337',
    buy_price: 4200,
    sell_price: 5999,
    stock: 16
  }
];

async function seed() {
  try {
    for (const category of categories) {
      const [existingCategory] = await db.query('SELECT id FROM categories WHERE id = ?', [category.id]);
      if (existingCategory.length === 0) {
        await db.query('INSERT INTO categories (id, name) VALUES (?, ?)', [category.id, category.name]);
        console.log(`Inserted category: ${category.name}`);
      }
    }

    for (const product of products) {
      const [existingByName] = await db.query('SELECT id, barcode, category_id, brand, size, color, buy_price, sell_price, stock FROM products WHERE name = ?', [product.name]);

      if (existingByName.length > 0) {
        const existing = existingByName[0];
        if (
          existing.barcode !== product.barcode ||
          existing.category_id !== product.category_id ||
          existing.brand !== product.brand ||
          existing.size !== product.size ||
          existing.color !== product.color ||
          existing.buy_price !== product.buy_price ||
          existing.sell_price !== product.sell_price ||
          existing.stock !== product.stock
        ) {
          await db.query(
            'UPDATE products SET category_id=?, brand=?, size=?, color=?, barcode=?, buy_price=?, sell_price=?, stock=? WHERE id=?',
            [
              product.category_id,
              product.brand,
              product.size,
              product.color,
              product.barcode,
              product.buy_price,
              product.sell_price,
              product.stock,
              existing.id
            ]
          );
          console.log(`Updated product barcode and details: ${product.name} (${product.barcode})`);
        } else {
          console.log(`Skipping existing product: ${product.name}`);
        }
        continue;
      }

      const [existingBarcode] = await db.query('SELECT id FROM products WHERE barcode = ?', [product.barcode]);
      if (existingBarcode.length > 0) {
        console.log(`Skipping barcode-only existing product: ${product.barcode}`);
        continue;
      }

      const [result] = await db.query(
        'INSERT INTO products (name, category_id, brand, size, color, barcode, buy_price, sell_price, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          product.name,
          product.category_id,
          product.brand,
          product.size,
          product.color,
          product.barcode,
          product.buy_price,
          product.sell_price,
          product.stock
        ]
      );
      console.log(`Inserted: ${product.name} (ID: ${result.insertId})`);
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    process.exit();
  }
}

seed();
