const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function checkTables() {
    try {
        const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
        console.log('Tables in database:', result.rows.map(r => r.table_name).join(', '));
    } catch (err) {
        console.error('❌ Error checking tables:', err.message);
    } finally {
        pool.end();
    }
}

checkTables();
