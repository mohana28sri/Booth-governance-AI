const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const aiController = require('../controllers/aiController');

const router = express.Router();

// Currently using authMiddleware so only logged in admins can chat
router.post('/chat', authMiddleware, aiController.chatWithGovAI);
router.post('/simulate', authMiddleware, aiController.runSimulation);

module.exports = router;
