require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Order = require('../models/Order');

const seedUsers = [
  // Default Demo Users
  {
    name: 'Jane Doe (Customer)',
    email: 'customer@carebot.ai',
    phoneNumber: '+15551234567',
    password: 'password123',
    role: 'customer',
  },
  {
    name: 'Alex Smith (Support Agent)',
    email: 'agent@carebot.ai',
    phoneNumber: '+15559876543',
    password: 'password123',
    role: 'agent',
  },
  {
    name: 'Robert Vance (Admin)',
    email: 'admin@carebot.ai',
    phoneNumber: '+15550009999',
    password: 'password123',
    role: 'admin',
  },
  // Sample Data Users
  {
    name: 'Sarah Jenkins',
    email: 'admin@carebot.ai', // Collides with Robert Vance, we'll keep admin@carebot.ai as admin (password123)
    phoneNumber: '+15550100',
    password: 'adminpass123',
    role: 'admin',
  },
  {
    name: 'John Davis',
    email: 'agent.john@carebot.ai',
    phoneNumber: '+15550111',
    password: 'agentpass123',
    role: 'agent',
  },
  {
    name: 'Alex Mercer',
    email: 'customer.alex@example.com',
    phoneNumber: '+15550122',
    password: 'customerpass123',
    role: 'customer',
  }
];

const seedOrders = [
  // Default Demo Orders
  {
    orderNumber: 'ORD-1001',
    email: 'customer@carebot.ai',
    productName: 'CareBot Enterprise License Key',
    status: 'Out For Delivery',
    carrier: 'USPS',
    trackingNumber: '9400100000000000000000',
    estimatedDelivery: new Date(),
    timeline: [
      { status: 'Processing', description: 'Payment verified. Order is initialized.', location: 'Core Warehouse', timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000) },
      { status: 'Packed', description: 'Package items boxed and labeled.', location: 'Regional Sorting Hub', timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000) },
      { status: 'Shipped', description: 'Package handed over to carrier USPS.', location: 'En Route to Destination', timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000) },
      { status: 'Out For Delivery', description: 'Package is out for local delivery with carrier USPS.', location: 'Local Postal Facility', timestamp: new Date() }
    ]
  },
  {
    orderNumber: 'ORD-1002',
    email: 'customer@carebot.ai',
    productName: 'Basic Plan Custom Integration Key',
    status: 'Delivered',
    carrier: 'DHL',
    trackingNumber: 'DHL-99882211',
    estimatedDelivery: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    timeline: [
      { status: 'Processing', description: 'Payment verified. Order is initialized.', location: 'Core Warehouse', timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000) },
      { status: 'Packed', description: 'Package items boxed and labeled.', location: 'Regional Sorting Hub', timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000) },
      { status: 'Shipped', description: 'Package handed over to carrier DHL.', location: 'DHL Sorting Center', timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000) },
      { status: 'Delivered', description: 'Package successfully delivered and signed by customer.', location: 'Front Door', timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000) }
    ]
  },
  // Sample Data Orders for customer.alex@example.com
  {
    orderNumber: 'ORD-77291',
    email: 'customer.alex@example.com',
    productName: 'Cognitive Smart Hub Pro',
    carrier: 'FedEx Express',
    trackingNumber: 'FEX-9988221',
    status: 'Processing',
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    timeline: [
      {
        status: 'Processing',
        description: 'Payment verified. Order is initialized in database.',
        location: 'Core Warehouse',
        timestamp: new Date()
      }
    ]
  },
  {
    orderNumber: 'ORD-10822',
    email: 'customer.alex@example.com',
    productName: 'Aura Ambient LED Strip',
    carrier: 'DHL Logistics',
    trackingNumber: 'DHL-1002931',
    status: 'Shipped',
    estimatedDelivery: new Date(Date.now() + 4 * 24 * 3600 * 1000),
    timeline: [
      {
        status: 'Processing',
        description: 'Payment verified. Order is initialized.',
        location: 'Core Warehouse',
        timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000)
      },
      {
        status: 'Packed',
        description: 'Package packed and loaded on delivery carrier container.',
        location: 'Dallas sorting facility',
        timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000)
      },
      {
        status: 'Shipped',
        description: 'Package is in transit with carrier.',
        location: 'Transit sorting center',
        timestamp: new Date()
      }
    ]
  },
  {
    orderNumber: 'ORD-95843',
    email: 'customer.alex@example.com',
    productName: 'Ergonomic Silent Mouse',
    carrier: 'USPS First Class',
    trackingNumber: 'USP-883391',
    status: 'Delivered',
    estimatedDelivery: new Date(Date.now() - 4 * 24 * 3600 * 1000),
    timeline: [
      {
        status: 'Processing',
        description: 'Order initialized.',
        location: 'Core Warehouse',
        timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000)
      },
      {
        status: 'Shipped',
        description: 'Transit dispatched.',
        location: 'Austin facility',
        timestamp: new Date(Date.now() - 6 * 24 * 3600 * 1000)
      },
      {
        status: 'Out For Delivery',
        description: 'Out for delivery with local courier.',
        location: 'Local Post Office',
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000 - 6 * 3600 * 1000)
      },
      {
        status: 'Delivered',
        description: 'Package dropped off in resident mailbox. Signature verified.',
        location: 'Front Door / Mailbox',
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000)
      }
    ]
  }
];

const runSeeder = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Database connected successfully.');

    // Remove existing demo users to prevent duplication, then insert
    console.log('Cleaning up existing demo users...');
    await User.deleteMany({
      email: { $in: ['customer@carebot.ai', 'agent@carebot.ai', 'admin@carebot.ai', 'agent.john@carebot.ai', 'customer.alex@example.com'] }
    });

    console.log('Seeding new user accounts...');
    // We use standard save() on each object to trigger Mongoose pre-save bcrypt password hashing
    for (let u of seedUsers) {
      // Avoid duplicate admin@carebot.ai if already processed
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const user = new User(u);
        await user.save();
        console.log(`- Seeded user: ${user.name} (${user.role}) -> ${user.email}`);
      }
    }

    console.log('Cleaning up existing seeded orders...');
    await Order.deleteMany({ orderNumber: { $in: ['ORD-1001', 'ORD-1002', 'ORD-77291', 'ORD-10822', 'ORD-95843'] } });

    console.log('Seeding new order records...');
    await Order.insertMany(seedOrders);
    console.log(`- Seeded ${seedOrders.length} order tracking records.`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
};

runSeeder();
