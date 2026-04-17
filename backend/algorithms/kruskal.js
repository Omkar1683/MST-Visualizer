/**
 * Kruskal's Algorithm using Union-Find (Disjoint Set Union)
 * Time Complexity: O(E log E) - dominated by edge sorting
 * Space Complexity: O(V)
 */

class UnionFind {
  constructor(nodes) {
    this.parent = {};
    this.rank = {};
    nodes.forEach(n => {
      this.parent[n] = n;
      this.rank[n] = 0;
    });
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // Path compression
    }
    return this.parent[x];
  }

  union(x, y) {
    const rootX = this.find(x);
    const rootY = this.find(y);
    if (rootX === rootY) return false; // Already connected — would form a cycle

    // Union by rank
    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
    return true;
  }

  connected(x, y) {
    return this.find(x) === this.find(y);
  }
}

/**
 * @param {string[]} nodes - Array of node labels
 * @param {{ from: string, to: string, weight: number }[]} edges - Array of edges
 * @returns {{ mstEdges, totalCost, steps }}
 */
function runKruskal(nodes, edges) {
  // Sort edges by weight ascending
  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
  const uf = new UnionFind(nodes);
  const mstEdges = [];
  const steps = [];
  let totalCost = 0;

  steps.push({
    stepNum: 1,
    description: `Sort all ${sortedEdges.length} edges by weight. Process edges in order to build MST without cycles.`,
    visitedNodes: [],
    mstEdgesSoFar: [],
    currentEdge: null,
    sortedEdges: sortedEdges.map(e => ({ ...e })),
    rejected: false
  });

  sortedEdges.forEach((edge, idx) => {
    const { from, to, weight } = edge;
    const wouldCycle = uf.connected(from, to);

    if (!wouldCycle) {
      uf.union(from, to);
      mstEdges.push({ from, to, weight });
      totalCost += weight;

      // Collect all nodes currently in MST
      const mstNodes = new Set();
      mstEdges.forEach(e => { mstNodes.add(e.from); mstNodes.add(e.to); });

      steps.push({
        stepNum: steps.length + 1,
        description: `✅ Add edge (${from} → ${to}, cost: ${weight}). No cycle formed. MST cost so far: ${totalCost}.`,
        visitedNodes: [...mstNodes],
        mstEdgesSoFar: [...mstEdges],
        currentEdge: { from, to, weight },
        rejected: false
      });
    } else {
      steps.push({
        stepNum: steps.length + 1,
        description: `❌ Skip edge (${from} → ${to}, cost: ${weight}). Would form a cycle!`,
        visitedNodes: [...new Set(mstEdges.flatMap(e => [e.from, e.to]))],
        mstEdgesSoFar: [...mstEdges],
        currentEdge: { from, to, weight },
        rejected: true
      });
    }
  });

  return { mstEdges, totalCost, steps };
}

module.exports = { runKruskal };
