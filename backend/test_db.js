const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.query('SELECT 1', (err, res) => {
    if (err) {
        console.error('❌ Connection error:', err.message);
    } else {
        console.log('✅ Connection successful!');
    }
    pool.end();
});
