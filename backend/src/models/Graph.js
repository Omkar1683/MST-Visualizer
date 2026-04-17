const mongoose = require('mongoose');

const edgeSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to:   { type: String, required: true },
  weight: { type: Number, required: true, min: 1 },
});

const nodeSchema = new mongoose.Schema({
  id:    { type: String, required: true },
  label: { type: String, required: true },
  name:  { type: String, default: '' },
  x:     { type: Number, required: true },
  y:     { type: Number, required: true },
});

const graphSchema = new mongoose.Schema(
  {
    name:  { type: String, required: true, trim: true },
    nodes: [nodeSchema],
    edges: [edgeSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Graph', graphSchema);
