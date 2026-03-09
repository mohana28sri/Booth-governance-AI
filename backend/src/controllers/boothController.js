const db = require('../config/database');

/**
 * Get all booths
 */
exports.getAllBooths = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT b.*, c.name as constituency_name, c.state, c.district,
              COUNT(v.id) as actual_voter_count
       FROM booths b
       LEFT JOIN constituencies c ON b.constituency_id = c.id
       LEFT JOIN voters v ON b.booth_id = v.booth_id
       GROUP BY b.id, c.name, c.state, c.district
       ORDER BY b.booth_name`
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Get booths error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch booths'
        });
    }
};

/**
 * Get booth statistics
 */
exports.getBoothStatistics = async (req, res) => {
    try {
        const { boothId } = req.params;

        // Get basic booth info
        const boothResult = await db.query(
            `SELECT b.*, c.name as constituency_name,
              COUNT(v.id) as total_voters
       FROM booths b
       LEFT JOIN constituencies c ON b.constituency_id = c.id
       LEFT JOIN voters v ON b.booth_id = v.booth_id
       WHERE b.booth_id = $1
       GROUP BY b.id, c.name`,
            [boothId]
        );

        if (boothResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Booth not found'
            });
        }

        // Get voter statistics
        const statsResult = await db.query(
            `SELECT 
        COUNT(*) as total_voters,
        COUNT(*) FILTER (WHERE LOWER(gender) = 'male') as male_count,
        COUNT(*) FILTER (WHERE LOWER(gender) = 'female') as female_count,
        AVG(age) as average_age,
        COUNT(*) FILTER (WHERE age BETWEEN 18 AND 25) as age_18_25,
        COUNT(*) FILTER (WHERE age BETWEEN 26 AND 35) as age_26_35,
        COUNT(*) FILTER (WHERE age BETWEEN 36 AND 45) as age_36_45,
        COUNT(*) FILTER (WHERE age BETWEEN 46 AND 60) as age_46_60,
        COUNT(*) FILTER (WHERE age > 60) as age_60_plus
       FROM voters
       WHERE booth_id = $1`,
            [boothId]
        );

        res.json({
            success: true,
            data: {
                booth: boothResult.rows[0],
                statistics: statsResult.rows[0]
            }
        });

    } catch (error) {
        console.error('Get booth statistics error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch booth statistics'
        });
    }
};

/**
 * Get booth demographics
 */
exports.getBoothDemographics = async (req, res) => {
    try {
        const { boothId } = req.params;

        const result = await db.query(
            'SELECT * FROM booth_demographics WHERE booth_id = $1',
            [boothId]
        );

        if (result.rows.length === 0) {
            // Calculate demographics if not exists
            await db.query('SELECT calculate_booth_demographics($1)', [boothId]);

            const newResult = await db.query(
                'SELECT * FROM booth_demographics WHERE booth_id = $1',
                [boothId]
            );

            return res.json({
                success: true,
                data: newResult.rows[0] || {}
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get booth demographics error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch booth demographics'
        });
    }
};

/**
 * Get dashboard overview
 */
exports.getDashboardOverview = async (req, res) => {
    try {
        // Get overall statistics
        const overallStats = await db.query(`
      SELECT 
        COUNT(DISTINCT voter_id) as total_voters,
        COUNT(DISTINCT booth_id) as total_booths,
        COUNT(DISTINCT constituency) as total_constituencies,
        COUNT(*) FILTER (WHERE LOWER(gender) = 'male') as total_male,
        COUNT(*) FILTER (WHERE LOWER(gender) = 'female') as total_female,
        AVG(age) as average_age
      FROM voters
    `);

        // Get top booths by voter count
        const topBooths = await db.query(`
      SELECT booth_id, COUNT(*) as voter_count
      FROM voters
      GROUP BY booth_id
      ORDER BY voter_count DESC
      LIMIT 10
    `);

        // Get recent uploads
        const recentUploads = await db.query(`
      SELECT id, filename, total_records, successful_records, 
             failed_records, status, created_at
      FROM upload_batches
      ORDER BY created_at DESC
      LIMIT 5
    `);

        // Get age distribution
        const ageDistribution = await db.query(`
      SELECT 
        COUNT(*) FILTER (WHERE age BETWEEN 18 AND 25) as age_18_25,
        COUNT(*) FILTER (WHERE age BETWEEN 26 AND 35) as age_26_35,
        COUNT(*) FILTER (WHERE age BETWEEN 36 AND 45) as age_36_45,
        COUNT(*) FILTER (WHERE age BETWEEN 46 AND 60) as age_46_60,
        COUNT(*) FILTER (WHERE age > 60) as age_60_plus
      FROM voters
    `);

        // Get top key issues
        const keyIssues = await db.query(`
      SELECT key_issue, COUNT(*) as count
      FROM voters
      WHERE key_issue IS NOT NULL
      GROUP BY key_issue
      ORDER BY count DESC
      LIMIT 10
    `);

        res.json({
            success: true,
            data: {
                overview: overallStats.rows[0],
                topBooths: topBooths.rows,
                recentUploads: recentUploads.rows,
                ageDistribution: ageDistribution.rows[0],
                keyIssues: keyIssues.rows
            }
        });

    } catch (error) {
        console.error('Get dashboard overview error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch dashboard overview'
        });
    }
};
