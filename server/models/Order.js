const mongoose = require('mongoose');

const TimelineEventSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
    enum: ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'],
  },
  description: { type: String, required: true },
  location: { type: String, default: 'Sorting Facility' },
  timestamp: { type: Date, default: Date.now },
});

const OrderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  productName: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'],
    default: 'Processing',
  },
  carrier: {
    type: String,
    default: 'USPS',
  },
  trackingNumber: {
    type: String,
  },
  estimatedDelivery: {
    type: Date,
  },
  timeline: [TimelineEventSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Order', OrderSchema);
