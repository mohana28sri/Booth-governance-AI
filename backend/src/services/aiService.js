const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * Trigger AI analysis for uploaded data
 */
exports.analyzeUploadedData = async (batchId) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/analyze/batch`, {
            batch_id: batchId
        }, {
            timeout: 30000 // 30 second timeout
        });

        return response.data;
    } catch (error) {
        console.error('AI service analysis error:', error.message);
        throw error;
    }
};

/**
 * Get voter insights
 */
exports.getVoterInsights = async (filters) => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/insights/voters`, filters, {
            timeout: 30000
        });

        return response.data;
    } catch (error) {
        console.error('AI service insights error:', error.message);
        throw error;
    }
};

/**
 * Get booth predictions
 */
exports.getBoothPredictions = async (boothId) => {
    try {
        const response = await axios.get(`${AI_SERVICE_URL}/api/predictions/booth/${boothId}`, {
            timeout: 30000
        });

        return response.data;
    } catch (error) {
        console.error('AI service predictions error:', error.message);
        throw error;
    }
};

module.exports = exports;
