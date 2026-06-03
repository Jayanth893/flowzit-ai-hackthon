const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const TicketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    unique: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a ticket/complaint title.'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a detailed description of your issue.'],
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Delivery Issue',
      'Refund Issue',
      'Product Defect',
      'Payment Issue',
      'Technical Issue',
      'Other',
    ],
    default: 'Other',
  },
  priority: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  status: {
    type: String,
    required: true,
    enum: ['open', 'assigned', 'in_progress', 'resolved', 'closed'],
    default: 'open',
  },
  isComplaint: {
    type: Boolean,
    default: false,
  },
  attachments: [
    {
      fileName: { type: String },
      fileUrl: { type: String },
    },
  ],
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  messages: [MessageSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-generate unique Ticket ID before saving
TicketSchema.pre('save', async function () {
  if (!this.ticketId) {
    const prefix = this.isComplaint ? 'CMP' : 'TCK';
    const rand = Math.floor(1000 + Math.random() * 9000); // 4 digit code
    this.ticketId = `${prefix}-${rand}`;
  }
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Ticket', TicketSchema);
