const fs = require('fs');
const csv = require('csv-parser');

// Core CSV fields (12 required fields)
const CORE_FIELDS = [
    'voter_id', 'name', 'age', 'gender', 'occupation',
    'income', 'booth_id', 'address', 'constituency',
    'education', 'phone', 'key_issue'
];

/**
 * Parse CSV file and extract data with dynamic column support
 */
const parseCSV = (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        const headers = [];
        let dynamicColumns = [];

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('headers', (headerList) => {
                headers.push(...headerList);

                // Identify dynamic columns (not in core fields)
                dynamicColumns = headerList.filter(h => !CORE_FIELDS.includes(h));

                console.log(`📋 CSV Headers detected: ${headerList.length} columns`);
                console.log(`✨ Dynamic columns: ${dynamicColumns.length > 0 ? dynamicColumns.join(', ') : 'None'}`);
            })
            .on('data', (row) => {
                // Separate core fields and dynamic fields
                const coreData = {};
                const additionalData = {};

                Object.keys(row).forEach(key => {
                    if (CORE_FIELDS.includes(key)) {
                        coreData[key] = row[key]?.trim() || null;
                    } else {
                        // Store in additional_data for dynamic columns
                        additionalData[key] = row[key]?.trim() || null;
                    }
                });

                results.push({
                    ...coreData,
                    additional_data: Object.keys(additionalData).length > 0 ? additionalData : {}
                });
            })
            .on('end', () => {
                resolve({
                    data: results,
                    headers,
                    dynamicColumns,
                    totalRecords: results.length
                });
            })
            .on('error', (error) => {
                reject(error);
            });
    });
};

/**
 * Validate voter data
 */
const validateVoterData = (voterData) => {
    const errors = [];

    // Required fields validation
    if (!voterData.voter_id) {
        errors.push('voter_id is required');
    }

    if (!voterData.name) {
        errors.push('name is required');
    }

    if (!voterData.booth_id) {
        errors.push('booth_id is required');
    }

    // Age validation
    if (voterData.age) {
        const age = parseInt(voterData.age);
        if (isNaN(age) || age < 18 || age > 120) {
            errors.push('age must be between 18 and 120');
        }
    }

    // Phone validation (basic)
    if (voterData.phone && voterData.phone.length > 20) {
        errors.push('phone number too long');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Clean and transform voter data
 */
const cleanVoterData = (voterData) => {
    return {
        voter_id: voterData.voter_id?.trim(),
        name: voterData.name?.trim(),
        age: voterData.age ? parseInt(voterData.age) : null,
        gender: voterData.gender?.trim(),
        occupation: voterData.occupation?.trim(),
        income: voterData.income?.trim(),
        booth_id: voterData.booth_id?.trim(),
        address: voterData.address?.trim(),
        constituency: voterData.constituency?.trim(),
        education: voterData.education?.trim(),
        phone: voterData.phone?.trim(),
        key_issue: voterData.key_issue?.trim(),
        additional_data: voterData.additional_data || {}
    };
};

module.exports = {
    parseCSV,
    validateVoterData,
    cleanVoterData,
    CORE_FIELDS
};
