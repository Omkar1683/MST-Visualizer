const express = require('express');
const router = express.Router();
const {
  getAllGraphs,
  getGraphById,
  saveGraph,
  deleteGraph,
} = require('../controllers/graph.controller');

router.get('/',     getAllGraphs);
router.get('/:id',  getGraphById);
router.post('/',    saveGraph);
router.delete('/:id', deleteGraph);

module.exports = router;
