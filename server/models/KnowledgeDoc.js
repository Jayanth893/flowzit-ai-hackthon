const mongoose = require('mongoose');

const KnowledgeDocSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  sourceFile: {
    type: String,
    default: 'Manual Input',
  },
  embedding: {
    type: [Number],
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('KnowledgeDoc', KnowledgeDocSchema);
