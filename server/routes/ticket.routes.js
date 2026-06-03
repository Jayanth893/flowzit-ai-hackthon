const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

// Configure Multer memory storage for screenshot attachments
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 }, // Max 4MB screenshots
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only screenshot image files are allowed.'));
    }
  },
});

// @desc    Create a new support ticket or lodge a formal complaint
// @route   POST /api/tickets
// @access  Private (Customer)
router.post('/', protect, upload.array('screenshots', 3), async (req, res) => {
  try {
    const { title, description, category, priority, isComplaint } = req.body;

    // 1. Validation
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category fields are required.',
      });
    }

    const allowedCategories = [
      'Delivery Issue',
      'Refund Issue',
      'Product Defect',
      'Payment Issue',
      'Technical Issue',
      'Other',
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint/ticket category specified.',
      });
    }

    // 2. Map Attachments from Multer
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        // In local sandbox environments we save filenames; in production we push to S3/Cloudinary
        attachments.push({
          fileName: file.originalname,
          fileUrl: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`, // Local preview URI
        });
      });
    }

    const ticketPriority = priority && ['low', 'medium', 'high'].includes(priority) ? priority : 'medium';
    const isLodgeComplaint = isComplaint === 'true' || isComplaint === true;

    // 3. Create Ticket
    const ticket = new Ticket({
      title,
      description,
      category,
      priority: ticketPriority,
      isComplaint: isLodgeComplaint,
      attachments,
      customerId: req.user._id,
    });

    await ticket.save();

    // 4. System Action Logs: Notify Admin & Support Agents
    console.log(`\n🔔 === SYSTEM ACTION ALERT ===`);
    console.log(`Type: ${isLodgeComplaint ? 'FORMAL COMPLAINT' : 'SUPPORT TICKET'}`);
    console.log(`Ticket ID: ${ticket.ticketId}`);
    console.log(`Title: ${ticket.title}`);
    console.log(`Category: ${ticket.category} | Priority: ${ticket.priority}`);
    console.log(`Lodged By Customer: ${req.user.name} (${req.user.email})`);
    
    // Simulate auto-assigning an active agent
    const randomAgent = await User.findOne({ role: 'agent' });
    if (randomAgent) {
      ticket.agentId = randomAgent._id;
      await ticket.save();
      console.log(`[AGENT ASSIGNMENT]: Auto-routed and dispatched to agent ${randomAgent.name} (${randomAgent.email})`);
      console.log(`[ADMIN DISPATCH]: Pushed live system notification to administrator control channels.`);
    } else {
      console.log(`[QUEUE ALERT]: No active agents found in pool. Dispatching to unassigned admin inbox.`);
    }
    console.log(`===============================\n`);

    res.status(201).json({
      success: true,
      message: isLodgeComplaint 
        ? `Formal complaint lodged successfully. ID: ${ticket.ticketId}.` 
        : `Support ticket submitted successfully. ID: ${ticket.ticketId}.`,
      ticket,
    });
  } catch (error) {
    console.error('ERROR IN CREATE TICKET ROUTE:', error);
    res.status(500).json({
      success: false,
      message: `Failed to create ticket: ${error.message}`,
    });
  }
});

// @desc    List support tickets or complaints with filtering & search
// @route   GET /api/tickets
// @access  Private (RBAC check: Customer, Agent, Admin)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // 1. Role boundaries: Customers see only their own tickets
    if (req.user.role === 'customer') {
      query.customerId = req.user._id;
    }

    // 2. Query Filters
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.priority) {
      query.priority = req.query.priority;
    }
    
    // 3. Search query (matches ticketId, title, or description)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { ticketId: searchRegex },
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    const tickets = await Ticket.find(query)
      .populate('customerId', 'name email')
      .populate('agentId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to fetch tickets: ${error.message}`,
    });
  }
});

// @desc    Get detailed ticket log and message history
// @route   GET /api/tickets/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('customerId', 'name email')
      .populate('agentId', 'name email');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'No ticket/complaint log found with the provided ID.',
      });
    }

    // Security Gate: Customers cannot view other customers' logs
    if (req.user.role === 'customer' && ticket.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view another customer’s ticket log.',
      });
    }

    res.status(200).json({
      success: true,
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to load ticket details: ${error.message}`,
    });
  }
});

// @desc    Send a conversational reply message inside a ticket thread
// @route   POST /api/tickets/:id/messages
// @access  Private (Customer / Agent / Admin)
router.post('/:id/messages', protect, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message contents cannot be blank.',
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'No ticket/complaint found with the provided ID.',
      });
    }

    // Security Gate
    if (req.user.role === 'customer' && ticket.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to post replies in this ticket.',
      });
    }

    // Add message
    const newMessage = {
      senderId: req.user._id,
      senderName: req.user.name,
      message,
    };

    ticket.messages.push(newMessage);
    
    // Auto shift status if agent replies
    if (req.user.role === 'agent' && ticket.status === 'open') {
      ticket.status = 'in_progress';
    }

    await ticket.save();

    res.status(200).json({
      success: true,
      message: 'Reply posted successfully!',
      messages: ticket.messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to post reply: ${error.message}`,
    });
  }
});

// @desc    Update a ticket status or claim assignment
// @route   PATCH /api/tickets/:id/status
// @access  Private (Agent / Admin)
router.patch('/:id/status', protect, authorize('agent', 'admin'), async (req, res) => {
  try {
    const { status, claim, agentId, priority } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'No ticket/complaint found with the provided ID.',
      });
    }

    // 1. Status Update Validation
    if (status && ['open', 'assigned', 'in_progress', 'resolved', 'closed'].includes(status)) {
      ticket.status = status;
    }

    // 2. Priority Update Validation
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      ticket.priority = priority;
    }

    // 3. Self-claiming mechanism
    if (claim === 'true' || claim === true) {
      ticket.agentId = req.user._id;
      ticket.status = 'assigned';
    }

    // 4. Manual agent assignment
    if (agentId) {
      ticket.agentId = agentId;
      ticket.status = 'assigned';
    }

    await ticket.save();

    // 5. System Action Logs: Notify Customer & Team of Update
    console.log(`\n🔔 === SYSTEM ACTION ALERT ===`);
    console.log(`Ticket ID: ${ticket.ticketId} Status Updated!`);
    console.log(`New Status: ${ticket.status.toUpperCase()}`);
    console.log(`New Priority: ${ticket.priority.toUpperCase()}`);
    if (ticket.agentId) {
      const assigned = await User.findById(ticket.agentId);
      console.log(`Assigned Support Agent: ${assigned ? assigned.name : 'Unknown'}`);
    }
    console.log(`[CUSTOMER NOTIFICATION]: Dispatched transactional alerts and system updates.`);
    console.log(`===============================\n`);

    res.status(200).json({
      success: true,
      message: 'Ticket record updated successfully.',
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to update ticket record: ${error.message}`,
    });
  }
});

module.exports = router;
