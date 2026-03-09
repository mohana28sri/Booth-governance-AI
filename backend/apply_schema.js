const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function applySchema() {
    try {
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Applying schema to database...');
        // Split by semicolon might be risky with functions, but we can try executing the whole thing
        await pool.query(sql);
        console.log('✅ Schema applied successfully!');
    } catch (err) {
        console.error('❌ Error applying schema:', err.message);
    } finally {
        pool.end();
    }
}

applySchema();
