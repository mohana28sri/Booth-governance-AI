const db = require('../config/database');
const csvProcessor = require('../services/csvProcessor');
const neo4jService = require('../services/neo4jService');
const aiService = require('../services/aiService');
const fs = require('fs');
const path = require('path');

/**
 * Upload and process CSV file
 */
exports.uploadCSV = async (req, res) => {
    let batchId;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
        }

        const filePath = req.file.path;
        const filename = req.file.originalname;

        // Ensure we have a valid UUID for the database
        // The frontend dev fallback uses 'dev-admin-001' which is invalid
        let uploadedBy = req.user && req.user.id;

        // Very basic check if it is a UUID format
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uploadedBy);

        if (!isUuid) {
            // Find a valid admin user in the database to attribute this upload to
            try {
                const adminResult = await db.query('SELECT id FROM admin_users LIMIT 1');
                if (adminResult.rows.length > 0) {
                    uploadedBy = adminResult.rows[0].id;
                } else {
                    throw new Error("No admin user found in database to assign upload to.");
                }
            } catch (err) {
                return res.status(500).json({ success: false, error: 'Database error: Could not verify user' });
            }
        }

        // Create upload batch record
        const batchResult = await db.query(
            `INSERT INTO upload_batches (filename, uploaded_by, status) 
       VALUES ($1, $2, 'processing') RETURNING id`,
            [filename, uploadedBy]
        );

        batchId = batchResult.rows[0].id;

        // Parse CSV
        const { data, dynamicColumns, totalRecords } = await csvProcessor.parseCSV(filePath);

        let successCount = 0;
        let failCount = 0;
        const errors = [];

        // Process each voter record in chunks of 50 to speed up upload
        const chunkSize = 50;
        for (let i = 0; i < data.length; i += chunkSize) {
            const chunk = data.slice(i, i + chunkSize);

            await Promise.all(chunk.map(async (voterData, index) => {
                const globalIndex = i + index;

                // Validate
                const validation = csvProcessor.validateVoterData(voterData);
                if (!validation.isValid) {
                    failCount++;
                    errors.push({
                        row: globalIndex + 2, // +2 for header and 0-index
                        errors: validation.errors
                    });
                    return;
                }

                // Clean data
                const cleanData = csvProcessor.cleanVoterData(voterData);

                try {
                    // Auto-create booth if it doesn't cluster exist to avoid foreign key violations
                    await db.query(
                        `INSERT INTO booths (booth_id, booth_name, address)
                         VALUES ($1, $2, $3)
                         ON CONFLICT (booth_id) DO NOTHING`,
                        [cleanData.booth_id, `Booth ${cleanData.booth_id}`, cleanData.address]
                    );

                    // Insert voter into database
                    await db.query(
                        `INSERT INTO voters (
                voter_id, name, age, gender, occupation, income, booth_id, 
                address, constituency, education, phone, key_issue, 
                additional_data, upload_batch_id
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
              ON CONFLICT (voter_id) DO UPDATE SET
                name = EXCLUDED.name,
                age = EXCLUDED.age,
                gender = EXCLUDED.gender,
                occupation = EXCLUDED.occupation,
                income = EXCLUDED.income,
                booth_id = EXCLUDED.booth_id,
                address = EXCLUDED.address,
                constituency = EXCLUDED.constituency,
                education = EXCLUDED.education,
                phone = EXCLUDED.phone,
                key_issue = EXCLUDED.key_issue,
                additional_data = EXCLUDED.additional_data,
                updated_at = CURRENT_TIMESTAMP`,
                        [
                            cleanData.voter_id, cleanData.name, cleanData.age, cleanData.gender,
                            cleanData.occupation, cleanData.income, cleanData.booth_id,
                            cleanData.address, cleanData.constituency, cleanData.education,
                            cleanData.phone, cleanData.key_issue,
                            JSON.stringify(cleanData.additional_data), batchId
                        ]
                    );

                    // Create Neo4j relationships (async, don't wait)
                    neo4jService.createVoterNode(cleanData).catch(err =>
                        console.error('Neo4j error:', err)
                    );

                    successCount++;
                } catch (dbError) {
                    failCount++;
                    errors.push({
                        row: globalIndex + 2,
                        errors: [dbError.message]
                    });
                }
            }));
        }

        // Update batch status
        await db.query(
            `UPDATE upload_batches SET 
        status = 'completed',
        total_records = $1,
        successful_records = $2,
        failed_records = $3,
        error_log = $4,
        completed_at = CURRENT_TIMESTAMP
      WHERE id = $5`,
            [totalRecords, successCount, failCount, JSON.stringify(errors), batchId]
        );

        // Trigger AI analysis (async)
        aiService.analyzeUploadedData(batchId).catch(err =>
            console.error('AI analysis error:', err)
        );

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            data: {
                batchId,
                totalRecords,
                successCount,
                failCount,
                dynamicColumns,
                errors: errors.slice(0, 10) // Return first 10 errors
            }
        });

    } catch (error) {
        console.error('Upload error:', error);

        // Update batch status to failed
        if (batchId) {
            await db.query(
                `UPDATE upload_batches SET status = 'failed', error_log = $1 WHERE id = $2`,
                [JSON.stringify({ error: error.message }), batchId]
            );
        }

        res.status(500).json({
            success: false,
            error: 'Failed to process CSV file',
            details: error.message
        });
    }
};

/**
 * Get voters with pagination and filtering
 */
exports.getVoters = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            booth_id,
            constituency,
            gender,
            age_min,
            age_max,
            search
        } = req.query;

        const offset = (page - 1) * limit;
        let whereConditions = [];
        let params = [];
        let paramIndex = 1;

        // Build WHERE clause
        if (booth_id) {
            whereConditions.push(`booth_id = $${paramIndex++}`);
            params.push(booth_id);
        }
        if (constituency) {
            whereConditions.push(`constituency = $${paramIndex++}`);
            params.push(constituency);
        }
        if (gender) {
            whereConditions.push(`LOWER(gender) = $${paramIndex++}`);
            params.push(gender.toLowerCase());
        }
        if (age_min) {
            whereConditions.push(`age >= $${paramIndex++}`);
            params.push(parseInt(age_min));
        }
        if (age_max) {
            whereConditions.push(`age <= $${paramIndex++}`);
            params.push(parseInt(age_max));
        }
        if (search) {
            const p1 = paramIndex++;
            const p2 = paramIndex++;
            whereConditions.push(`(name ILIKE $${p1} OR voter_id ILIKE $${p2})`);
            params.push(`%${search}%`, `%${search}%`);
        }

        const whereClause = whereConditions.length > 0
            ? 'WHERE ' + whereConditions.join(' AND ')
            : '';

        // Get total count
        const countResult = await db.query(
            `SELECT COUNT(*) FROM voters ${whereClause}`,
            params
        );
        const totalCount = parseInt(countResult.rows[0].count);

        // Get voters
        params.push(limit, offset);
        const votersResult = await db.query(
            `SELECT * FROM voters ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
            params
        );

        res.json({
            success: true,
            data: {
                voters: votersResult.rows,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            }
        });

    } catch (error) {
        console.error('Get voters error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch voters'
        });
    }
};

/**
 * Get voter by ID
 */
exports.getVoterById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'SELECT * FROM voters WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Voter not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get voter error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch voter'
        });
    }
};

/**
 * Get upload history
 */
exports.getUploadHistory = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT ub.*, au.email as uploaded_by_email 
       FROM upload_batches ub
       LEFT JOIN admin_users au ON ub.uploaded_by = au.id
       ORDER BY ub.created_at DESC
       LIMIT 50`
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Get upload history error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch upload history'
        });
    }
};

/**
 * Delete voter
 */
exports.deleteVoter = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'DELETE FROM voters WHERE id = $1 RETURNING voter_id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Voter not found'
            });
        }

        res.json({
            success: true,
            message: 'Voter deleted successfully'
        });

    } catch (error) {
        console.error('Delete voter error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete voter'
        });
    }
};
