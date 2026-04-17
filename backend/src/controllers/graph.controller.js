const Graph = require('../models/Graph');

// GET /api/graphs — list all saved graphs
const getAllGraphs = async (req, res) => {
  try {
    const graphs = await Graph.find({}, 'name createdAt nodes edges').sort({ createdAt: -1 });
    res.json({ success: true, graphs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/graphs/:id — get a single graph
const getGraphById = async (req, res) => {
  try {
    const graph = await Graph.findById(req.params.id);
    if (!graph) return res.status(404).json({ success: false, message: 'Graph not found' });
    res.json({ success: true, graph });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/graphs — save a new graph
const saveGraph = async (req, res) => {
  try {
    const { name, nodes, edges } = req.body;
    if (!name || !nodes || !edges) {
      return res.status(400).json({ success: false, message: 'name, nodes and edges are required' });
    }
    const graph = new Graph({ name, nodes, edges });
    await graph.save();
    res.status(201).json({ success: true, graph });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/graphs/:id — delete a graph
const deleteGraph = async (req, res) => {
  try {
    const graph = await Graph.findByIdAndDelete(req.params.id);
    if (!graph) return res.status(404).json({ success: false, message: 'Graph not found' });
    res.json({ success: true, message: 'Graph deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllGraphs, getGraphById, saveGraph, deleteGraph };
