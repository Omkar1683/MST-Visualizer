# 🕸 MST Visualizer — Minimum Cost Network

An interactive full-stack web application to visualize **Prim's** and **Kruskal's** Minimum Spanning Tree algorithms on custom graphs.

---

## 🧱 Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | React 18 + Vite + react-force-graph-2d |
| Backend  | Node.js + Express.js               |
| Database | ❌ None (in-memory / React state)  |

---

## 🚀 Getting Started

### 1. Start the Backend

```bash
cd backend
npm install
node server.js
# → API running at http://localhost:5000
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# → App running at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 📌 Features

### ✅ Graph Builder
- Add/Remove nodes (auto-labeled A, B, C…)
- Add weighted edges with validation
- Load a sample 6-node graph
- Generate a random connected graph
- Reset the entire graph

### ✅ Algorithms
| Algorithm  | Strategy                         | Complexity |
|------------|----------------------------------|------------|
| Prim's     | Min-Heap Priority Queue          | O(E log V) |
| Kruskal's  | Sort Edges + Union-Find (DSU)    | O(E log E) |

### ✅ Visualization
- Color-coded edges:
  - **Gray** — normal edges
  - **Green** — MST edges
  - **Gold** — current step edge
  - **Red dashed** — rejected cycle edges (Kruskal's)
- Node glow effects
- Draggable force-directed graph

### ✅ Step-by-Step Mode
- Toggle step-by-step visualization
- Navigate with Prev / Next
- Shows algorithm description for each step

### ✅ Result Panel
- MST edges list with weights
- Total minimum cost
- Time complexity display

---

## 🔌 Backend API

### `POST /prims`
**Request:**
```json
{
  "nodes": ["A", "B", "C"],
  "edges": [
    { "from": "A", "to": "B", "weight": 4 },
    { "from": "B", "to": "C", "weight": 2 }
  ],
  "startNode": "A"
}
```

**Response:**
```json
{
  "mstEdges": [{ "from": "A", "to": "B", "weight": 4 }, { "from": "B", "to": "C", "weight": 2 }],
  "totalCost": 6,
  "steps": [...],
  "timeComplexity": "O(E log V)",
  "algorithm": "Prim's"
}
```

### `POST /kruskal`
Same request format as `/prims`. Returns same structure.

---

## 📁 Folder Structure

```
DAA_Project/
├── backend/
│   ├── server.js                    # Express server
│   ├── package.json
│   └── algorithms/
│       ├── prims.js                 # Min-Heap Prim's
│       └── kruskal.js               # Union-Find Kruskal's
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  # Root component + state
│       ├── index.css                # Full design system
│       └── components/
│           ├── Sidebar.jsx          # Controls panel
│           ├── GraphCanvas.jsx      # Force graph visualization
│           └── ResultPanel.jsx      # MST results display
└── README.md
```
