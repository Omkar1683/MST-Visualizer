/**
 * MST Algorithm Visualizer - Backend Server
 * Express.js API for Prim's and Kruskal's algorithms
 */

const express = require('express');
const cors = require('cors');
const { runPrims } = require('./algorithms/prims');
const { runKruskal } = require('./algorithms/kruskal');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'MST Visualizer API is running', version: '1.0.0' });
});

/**
 * POST /prims
 * Body: { nodes: string[], edges: { from, to, weight }[], startNode?: string }
 * Returns: { mstEdges, totalCost, steps, timeComplexity }
 */
app.post('/prims', (req, res) => {
  try {
    const { nodes, edges, startNode } = req.body;
    if (!nodes || !edges || nodes.length === 0) {
      return res.status(400).json({ error: 'nodes and edges are required' });
    }
    const result = runPrims(nodes, edges, startNode || nodes[0]);
    res.json({ ...result, timeComplexity: 'O(E log V)', algorithm: "Prim's" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /kruskal
 * Body: { nodes: string[], edges: { from, to, weight }[] }
 * Returns: { mstEdges, totalCost, steps, timeComplexity }
 */
app.post('/kruskal', (req, res) => {
  try {
    const { nodes, edges } = req.body;
    if (!nodes || !edges || nodes.length === 0) {
      return res.status(400).json({ error: 'nodes and edges are required' });
    }
    const result = runKruskal(nodes, edges);
    res.json({ ...result, timeComplexity: 'O(E log E)', algorithm: "Kruskal's" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ MST API running on http://localhost:${PORT}`);
});
