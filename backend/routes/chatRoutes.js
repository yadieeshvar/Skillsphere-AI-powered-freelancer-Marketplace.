const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { verifyToken } = require('../middleware/auth');

router.get('/conversations', verifyToken, chatController.getConversations);
router.post('/conversations', verifyToken, chatController.createConversation);
router.get('/conversations/:conversationId', verifyToken, chatController.getConversation);
router.get('/messages/:conversationId', verifyToken, chatController.getMessages);
router.post('/messages', verifyToken, chatController.sendMessage);

module.exports = router;
