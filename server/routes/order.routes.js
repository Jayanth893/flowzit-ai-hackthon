const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');
const Order = require('../models/Order');

// @desc    Track an order by Order ID and Customer Email (Public Checkout lookup)
// @route   GET /api/orders/track
// @access  Public
router.get('/track', async (req, res) => {
  try {
    const { orderNumber, email } = req.query;

    if (!orderNumber || !email) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and verified email are required parameters.',
      });
    }

    const order = await Order.findOne({
      orderNumber: orderNumber.toUpperCase().trim(),
      email: email.toLowerCase().trim(),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No active order matches this Order ID and Email address combo.',
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Order tracking failed: ${error.message}`,
    });
  }
});

// @desc    Get all orders associated with user (Customer sees own; Agent/Admin sees all)
// @route   GET /api/orders
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query = { email: req.user.email };
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to fetch orders: ${error.message}`,
    });
  }
});

// @desc    Create a new order record
// @route   POST /api/orders
// @access  Private (Admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { orderNumber, email, productName, carrier, trackingNumber, estimatedDelivery } = req.body;

    if (!orderNumber || !email || !productName) {
      return res.status(400).json({
        success: false,
        message: 'Order number, email, and product name are mandatory.',
      });
    }

    const orderExists = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
    if (orderExists) {
      return res.status(400).json({
        success: false,
        message: 'An order with this ID code already exists in our database.',
      });
    }

    const order = new Order({
      orderNumber: orderNumber.toUpperCase(),
      email: email.toLowerCase(),
      productName,
      carrier,
      trackingNumber,
      estimatedDelivery,
      status: 'Processing',
      timeline: [
        {
          status: 'Processing',
          description: 'Payment verified. Order is initialized in database.',
          location: 'Core Warehouse',
        },
      ],
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: 'New order tracking details established.',
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to create order: ${error.message}`,
    });
  }
});

// @desc    Update order status & append new logistics timeline check-in
// @route   PATCH /api/orders/:id/status
// @access  Private (Agent / Admin)
router.patch('/:id/status', protect, authorize('agent', 'admin'), async (req, res) => {
  try {
    const { status, description, location } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No order record found with the provided ID.',
      });
    }

    const allowedStatuses = ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order tracking status provided.',
      });
    }

    if (status) {
      order.status = status;
      
      // Append event to timeline
      order.timeline.push({
        status,
        description: description || `Package reached ${status} sorting status.`,
        location: location || 'Transit Center',
        timestamp: new Date(),
      });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order logistics updated successfully.',
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to modify order status: ${error.message}`,
    });
  }
});

module.exports = router;
