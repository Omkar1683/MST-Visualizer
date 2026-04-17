/**
 * Prim's Algorithm using Min-Heap Priority Queue
 * Time Complexity: O(E log V)
 * Space Complexity: O(V + E)
 */

class MinHeap {
  constructor() {
    this.heap = [];
  }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return null;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].weight <= this.heap[i].weight) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.heap[left].weight < this.heap[smallest].weight) smallest = left;
      if (right < n && this.heap[right].weight < this.heap[smallest].weight) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

/**
 * @param {string[]} nodes - Array of node labels
 * @param {{ from: string, to: string, weight: number }[]} edges - Array of edges
 * @param {string} startNode - Starting node for Prim's
 * @returns {{ mstEdges, totalCost, steps }}
 */
function runPrims(nodes, edges, startNode) {
  // Build adjacency list
  const adj = {};
  nodes.forEach(n => (adj[n] = []));
  edges.forEach(({ from, to, weight }) => {
    adj[from].push({ node: to, weight, edgeFrom: from, edgeTo: to });
    adj[to].push({ node: from, weight, edgeFrom: to, edgeTo: from });
  });

  const visited = new Set();
  const mstEdges = [];
  const steps = [];
  let totalCost = 0;

  const heap = new MinHeap();
  visited.add(startNode);
  steps.push({
    stepNum: 1,
    description: `Start at node ${startNode}. Add all adjacent edges to priority queue.`,
    visitedNodes: [startNode],
    mstEdgesSoFar: [],
    currentEdge: null,
    consideringEdges: adj[startNode].map(e => ({ from: e.edgeFrom, to: e.edgeTo, weight: e.weight }))
  });

  adj[startNode].forEach(edge => {
    heap.push({ from: startNode, to: edge.node, weight: edge.weight });
  });

  while (!heap.isEmpty()) {
    const { from, to, weight } = heap.pop();
    if (visited.has(to)) continue;

    visited.add(to);
    mstEdges.push({ from, to, weight });
    totalCost += weight;

    steps.push({
      stepNum: steps.length + 1,
      description: `Pick minimum edge (${from} → ${to}, cost: ${weight}). Add node ${to} to MST.`,
      visitedNodes: [...visited],
      mstEdgesSoFar: [...mstEdges],
      currentEdge: { from, to, weight },
      consideringEdges: adj[to]
        .filter(e => !visited.has(e.node))
        .map(e => ({ from: e.edgeFrom, to: e.edgeTo, weight: e.weight }))
    });

    adj[to].forEach(edge => {
      if (!visited.has(edge.node)) {
        heap.push({ from: to, to: edge.node, weight: edge.weight });
      }
    });
  }

  return { mstEdges, totalCost, steps };
}

module.exports = { runPrims };
