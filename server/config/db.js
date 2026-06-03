const mongoose = require('mongoose');
const KnowledgeDoc = require('../models/KnowledgeDoc');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Auto-seed Knowledge Base if empty to make offline RAG matching work out-of-the-box!
    const count = await KnowledgeDoc.countDocuments({});
    if (count === 0) {
      console.log('Knowledge Base is empty. Performing automatic bootstrap seed...');
      
      const seedDocs = [
        {
          title: "Refund Guidelines and Timeframes",
          content: "Our refund policy allows customers to request a full refund within 30 days of purchase. Once approved, the transaction is processed immediately. However, financial institutions may take between 5 to 10 business days to clear the funds back into your account. Returns requested after 30 days are eligible only for store credit. Defective products are fully eligible for replacement or free return shipping.",
          sourceFile: "Corporate Refund Policy v2.0"
        },
        {
          title: "Standard Shipping and Carrier Timelines",
          content: "All orders are processed and packed within 24 to 48 business hours. Standard domestic shipping takes between 3 to 5 business days, while express transit delivers packages within 1 to 2 business days. We partner with FedEx Express and DHL Logistics. Customers are sent automated shipping notifications and active tracking codes once packages are transferred to the logistics carrier.",
          sourceFile: "Logistics SOP 2026"
        },
        {
          title: "Filing Complaints and Escalating Disputes",
          content: "Formal complaints can be submitted via the Complaints & Tickets panel. To facilitate rapid reviews, customers should specify the exact category (e.g. Refund Issue, Delivery Issue, Product Defect) and attach up to 3 screenshots. Highly negative sentiments in chat channels are automatically flagged and routed to active support managers, creating a high-priority ticket automatically.",
          sourceFile: "Support Escalation Manual"
        },
        {
          title: "Subscription Tiers and Product Pricing",
          content: "We offer three flexible SaaS pricing plans tailored to your team: Basic ($29/mo) which includes standard AI chats; Professional ($79/mo) which features custom role dashboards and automated email alerts; and Enterprise ($249/mo) with full vector-matching RAG support, Pinecone sync, and dedicated account managers.",
          sourceFile: "Billing Division v4"
        }
      ];
      
      await KnowledgeDoc.insertMany(seedDocs);
      console.log(`Successfully bootstrapped ${seedDocs.length} knowledge base seed documents!`);
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
