/**
 * setup.js — One-time setup script
 * Run with: node setup.js
 *
 * What it does:
 * 1. Generates the correct bcrypt hash for Admin@123
 * 2. Prints the SQL INSERT ready to paste into Supabase or psql
 * 3. If a DATABASE_URL is set in .env, creates the admin user directly
 */

require('dotenv').config();
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

async function main() {
    console.log('\n🔧  Governance AI — Setup Script\n');

    // 1. Generate bcrypt hash
    const password = 'Admin@123';
    const hash = await bcrypt.hash(password, 10);
    console.log('✅ Generated bcrypt hash for "Admin@123":\n');
    console.log(`   ${hash}\n`);

    const sql = `INSERT INTO admin_users (email, password_hash, full_name, role)
VALUES ('admin@governance.local', '${hash}', 'System Administrator', 'admin')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;`;

    console.log('📋 SQL to run in Supabase / psql:\n');
    console.log(sql);
    console.log('');

    // 2. If DATABASE_URL is configured, seed directly
    if (process.env.DATABASE_URL) {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        try {
            await pool.query(sql);
            console.log('✅ Admin user upserted into the database!');

            // Insert sample constituencies + booths if empty
            const { rows } = await pool.query('SELECT COUNT(*) FROM constituencies');
            if (+rows[0].count === 0) {
                await pool.query(`
          INSERT INTO constituencies (name, code, state, district, total_voters) VALUES
          ('North District 1', 'ND01', 'Sample State', 'North District', 15000),
          ('South District 1', 'SD01', 'Sample State', 'South District', 18000),
          ('East District 1',  'ED01', 'Sample State', 'East District',  12000)
          ON CONFLICT DO NOTHING;
        `);
                await pool.query(`
          INSERT INTO booths (booth_id, booth_name, constituency_id, address, total_voters)
          SELECT 'BOOTH001', 'Community Center North', id, '123 Main Street, North District', 500 FROM constituencies WHERE code = 'ND01'
          ON CONFLICT DO NOTHING;
        `);
                await pool.query(`
          INSERT INTO booths (booth_id, booth_name, constituency_id, address, total_voters)
          SELECT 'BOOTH002', 'School Building North', id, '456 Oak Avenue, North District', 450 FROM constituencies WHERE code = 'ND01'
          ON CONFLICT DO NOTHING;
        `);
                await pool.query(`
          INSERT INTO booths (booth_id, booth_name, constituency_id, address, total_voters)
          SELECT 'BOOTH003', 'Town Hall South', id, '789 Park Road, South District', 600 FROM constituencies WHERE code = 'SD01'
          ON CONFLICT DO NOTHING;
        `);
                console.log('✅ Sample constituencies and booths seeded!');
            } else {
                console.log('ℹ️  Constituencies already exist – skipping sample data.');
            }
        } catch (err) {
            console.error('❌ DB error (is Postgres running?):', err.message);
            console.log('\n💡 Run the SQL above manually in your database.\n');
        } finally {
            await pool.end();
        }
    } else {
        console.log('ℹ️  DATABASE_URL not set — copy the SQL above and run it manually.\n');
    }
}

main().catch(console.error);
