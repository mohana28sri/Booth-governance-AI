const { Pool } = require('pg');
const neo4j = require('neo4j-driver');

// PostgreSQL connection pool
let pool = null;

try {
    pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false
        },
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    });

    pool.on('error', (err) => {
        console.warn('⚠️  PostgreSQL pool error (non-fatal):', err.message);
    });

    // Test connection — log but don't crash
    pool.query('SELECT 1').then(() => {
        console.log('✅ Connected to PostgreSQL database');
    }).catch(err => {
        console.warn('⚠️  PostgreSQL not reachable yet:', err.message);
    });
} catch (err) {
    console.warn('⚠️  Could not create PostgreSQL pool:', err.message);
}

// Neo4j driver — supports both local (bolt://) and Neo4j Aura (neo4j+s://)
let neo4jDriver = null;

try {
    const neo4jUri = process.env.NEO4J_URI || 'bolt://localhost:7687';
    const neo4jUser = process.env.NEO4J_USER || 'neo4j';
    const neo4jPass = process.env.NEO4J_PASSWORD || 'password123';

    // neo4j+s:// and neo4j+ssc:// (Aura) handle TLS automatically.
    // Only add manual encryption config for plain bolt:// URIs.
    const isAura = neo4jUri.startsWith('neo4j+s') || neo4jUri.startsWith('neo4j+ssc');
    const driverConfig = isAura ? {} : { encrypted: false, trust: 'TRUST_ALL_CERTIFICATES' };

    neo4jDriver = neo4j.driver(
        neo4jUri,
        neo4j.auth.basic(neo4jUser, neo4jPass),
        driverConfig
    );

    neo4jDriver.verifyConnectivity()
        .then(() => console.log('✅ Connected to Neo4j' + (isAura ? ' Aura' : '')))
        .catch(err => console.warn('⚠️  Neo4j not reachable:', err.message));
} catch (err) {
    console.warn('⚠️  Could not create Neo4j driver:', err.message);
}

// Graceful shutdown
process.on('SIGTERM', async () => {
    if (pool) await pool.end();
    if (neo4jDriver) await neo4jDriver.close();
    process.exit(0);
});

const query = async (text, params) => {
    if (!pool) throw new Error('Database not available');
    return pool.query(text, params);
};

module.exports = { query, pool, neo4jDriver };
