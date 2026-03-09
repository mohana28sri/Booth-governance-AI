const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const boothController = require('../controllers/boothController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get dashboard overview (must be BEFORE /:boothId routes)
router.get('/dashboard/overview', boothController.getDashboardOverview);

// Get all booths
router.get('/', boothController.getAllBooths);

// Get booth statistics
router.get('/:boothId/statistics', boothController.getBoothStatistics);

// Get booth demographics
router.get('/:boothId/demographics', boothController.getBoothDemographics);

module.exports = router;
