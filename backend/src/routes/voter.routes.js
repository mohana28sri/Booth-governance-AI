const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');
const voterController = require('../controllers/voterController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Upload CSV file
router.post('/upload', upload.single('file'), voterController.uploadCSV);

// Get all voters with pagination and filtering
router.get('/', voterController.getVoters);

// Get voter by ID
router.get('/:id', voterController.getVoterById);

// Get upload history
router.get('/uploads/history', voterController.getUploadHistory);

// Delete voter
router.delete('/:id', voterController.deleteVoter);

module.exports = router;
