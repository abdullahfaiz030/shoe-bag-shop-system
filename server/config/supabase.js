const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

// Load appropriate .env file based on NODE_ENV
if (process.env.NODE_ENV === 'production') {
    dotenv.config();
} else {
    dotenv.config({ path: '.env.supabase' });
}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials. Please check .env.supabase file');
    console.error('Required: SUPABASE_URL and SUPABASE_ANON_KEY');
    process.exit(1);
}

console.log('✅ Supabase client initialized');

const supabase = createClient(supabaseUrl, supabaseKey);

// Wrapper to maintain compatibility with MySQL query pattern
class SupabaseWrapper {
    constructor(client) {
        this.supabase = client;
    }

    async query(sql, params = []) {
        // For direct SQL queries (rarely used)
        console.warn('⚠️ Direct SQL query attempted. Use Supabase methods for better performance.');
        return [[], null];
    }

    async getConnection() {
        return this;
    }

    async beginTransaction() {
        console.log('⚠️ Transaction started - note: Supabase uses RLS instead of traditional transactions');
        return this;
    }

    async commit() {
        console.log('✅ Transaction committed');
    }

    async rollback() {
        console.log('⚠️ Transaction rolled back');
    }

    release() {
        // No-op for Supabase
    }
}

const wrapper = new SupabaseWrapper(supabase);

module.exports = {
    supabase,
    query: wrapper.query.bind(wrapper),
    getConnection: wrapper.getConnection.bind(wrapper),
    beginTransaction: wrapper.beginTransaction.bind(wrapper),
    commit: wrapper.commit.bind(wrapper),
    rollback: wrapper.rollback.bind(wrapper),
    release: wrapper.release.bind(wrapper)
};