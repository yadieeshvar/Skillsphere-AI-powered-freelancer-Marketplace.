const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

/**
 * @route   GET /api/chat/conversations
 * @desc    Get user's conversations
 * @access  Private
 */
exports.getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'name avatar email')
      .populate({
        path: 'lastMessage',
        select: 'content createdAt',
      })
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/conversations/:conversationId
 * @desc    Get conversation with messages
 * @access  Private
 */
exports.getConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId)
      .populate('participants', 'name avatar email')
      .populate({
        path: 'messages',
        populate: { path: 'senderId', select: 'name avatar' },
      });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    // Check if user is participant
    if (!conversation.participants.find((p) => p._id.toString() === req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    res.json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/chat/conversations
 * @desc    Create or get conversation
 * @access  Private
 */
exports.createConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body;

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, participantId] },
    }).populate('participants', 'name avatar email');

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, participantId],
        messages: [],
      });
      await conversation.populate('participants', 'name avatar email');
    }

    res.status(201).json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/chat/messages
 * @desc    Send a message
 * @access  Private
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { conversationId, content } = req.body;

    const message = await Message.create({
      conversationId,
      senderId: req.user._id,
      content,
    });

    // Update conversation lastMessage
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      updatedAt: new Date(),
    });

    await message.populate('senderId', 'name avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`chat_${conversationId}`).emit('receive_message', {
        ...message.toObject(),
      });
    }

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/chat/messages/:conversationId
 * @desc    Get messages for a conversation
 * @access  Private
 */
exports.getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const messages = await Message.find({ conversationId })
      .populate('senderId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.json({
      success: true,
      messages: messages.reverse(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
