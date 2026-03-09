const { neo4jDriver } = require('../config/database');

// Helper — open a session or return null if Neo4j not available
const getSession = () => {
    if (!neo4jDriver) return null;
    try { return neo4jDriver.session(); } catch { return null; }
};

/**
 * Create voter node and relationships in Neo4j (Aura or local).
 * Silently skips if Neo4j is not configured.
 */
exports.createVoterNode = async (voterData) => {
    const session = getSession();
    if (!session) {
        // Neo4j not connected — skip graph write, voter is already in PostgreSQL
        return null;
    }

    try {
        await session.run(
            `MERGE (v:Voter {voter_id: $voter_id})
       SET v.name         = $name,
           v.age          = $age,
           v.gender       = $gender,
           v.occupation   = $occupation,
           v.education    = $education,
           v.key_issue    = $key_issue,
           v.booth_id     = $booth_id

       MERGE (b:Booth {booth_id: $booth_id})
       MERGE (v)-[:REGISTERED_AT]->(b)

       MERGE (c:Constituency {name: $constituency})
       MERGE (b)-[:BELONGS_TO]->(c)

       WITH v
       MATCH (v2:Voter)
       WHERE v2.voter_id <> v.voter_id
         AND v2.booth_id  = $booth_id
         AND v2.key_issue = v.key_issue
       MERGE (v)-[:SHARES_ISSUE_WITH]->(v2)`,
            {
                voter_id: voterData.voter_id,
                name: voterData.name || '',
                age: voterData.age || 0,
                gender: voterData.gender || '',
                occupation: voterData.occupation || '',
                education: voterData.education || '',
                key_issue: voterData.key_issue || '',
                booth_id: voterData.booth_id || '',
                constituency: voterData.constituency || '',
            }
        );
    } catch (error) {
        // Log but never bubble up — postgres data is the source of truth
        console.warn('⚠️  Neo4j createVoterNode (non-fatal):', error.message);
    } finally {
        await session.close();
    }
};

/**
 * Get voter graph relationships. Returns null if Neo4j unavailable.
 */
exports.getVoterRelationships = async (voterId) => {
    const session = getSession();
    if (!session) return null;

    try {
        const result = await session.run(
            `MATCH (v:Voter {voter_id: $voterId})
       OPTIONAL MATCH (v)-[:REGISTERED_AT]->(b:Booth)
       OPTIONAL MATCH (b)-[:BELONGS_TO]->(c:Constituency)
       OPTIONAL MATCH (v)-[:SHARES_ISSUE_WITH]->(related:Voter)
       RETURN v, b, c, collect(related) AS related_voters`,
            { voterId }
        );
        return result.records[0] || null;
    } catch (error) {
        console.warn('⚠️  Neo4j getVoterRelationships (non-fatal):', error.message);
        return null;
    } finally {
        await session.close();
    }
};

/**
 * Get booth network analysis. Returns empty array if Neo4j unavailable.
 */
exports.getBoothNetwork = async (boothId) => {
    const session = getSession();
    if (!session) return [];

    try {
        const result = await session.run(
            `MATCH (b:Booth {booth_id: $boothId})
       OPTIONAL MATCH (v:Voter)-[:REGISTERED_AT]->(b)
       RETURN b, collect(v) AS voters, count(v) AS voter_count`,
            { boothId }
        );
        return result.records;
    } catch (error) {
        console.warn('⚠️  Neo4j getBoothNetwork (non-fatal):', error.message);
        return [];
    } finally {
        await session.close();
    }
};

