const dotenv = require('dotenv');

// Determine which database to use
const DB_TYPE = process.env.DB_TYPE || 'mysql';

console.log(`🔌 Database type: ${DB_TYPE}`);

if (DB_TYPE === 'supabase') {
    console.log('🟢 Using Supabase (Cloud) database');
    module.exports = require('./supabase');
} else {
    console.log('🟢 Using MySQL (Local) database');
    module.exports = require('./db');
}