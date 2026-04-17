import React, { useState, useCallback } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import GraphCanvas from './components/GraphCanvas';
import ResultPanel from './components/ResultPanel';

const SAMPLE_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 5 },
    { from: 'B', to: 'D', weight: 10 },
    { from: 'C', to: 'E', weight: 3 },
    { from: 'D', to: 'F', weight: 11 },
    { from: 'E', to: 'D', weight: 4 },
    { from: 'E', to: 'F', weight: 7 },
  ],
};

export default function App() {
  const [algorithm, setAlgorithm] = useState('prims');
  const [nodes, setNodes] = useState(SAMPLE_GRAPH.nodes);
  const [edges, setEdges] = useState(SAMPLE_GRAPH.edges);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stepMode, setStepMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [apiStatus, setApiStatus] = useState('unknown'); // 'connected' | 'disconnected'

  // Check API health on mount
  React.useEffect(() => {
    axios.get('/').then(() => setApiStatus('connected')).catch(() => setApiStatus('disconnected'));
  }, []);

  const runAlgorithm = useCallback(async () => {
    if (nodes.length < 2) {
      setError('Need at least 2 nodes to run an algorithm.');
      return;
    }
    if (edges.length === 0) {
      setError('Need at least one edge to run an algorithm.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setCurrentStep(0);

    try {
      const endpoint = algorithm === 'prims' ? '/prims' : '/kruskal';
      const { data } = await axios.post(endpoint, {
        nodes,
        edges,
        startNode: nodes[0],
      });
      setResult(data);
      setApiStatus('connected');
    } catch (err) {
      setApiStatus('disconnected');
      setError(err.response?.data?.error || 'Failed to connect to backend. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [algorithm, nodes, edges]);

  const resetAll = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setResult(null);
    setError(null);
    setCurrentStep(0);
  }, []);

  const loadSample = useCallback(() => {
    setNodes(SAMPLE_GRAPH.nodes);
    setEdges(SAMPLE_GRAPH.edges);
    setResult(null);
    setError(null);
    setCurrentStep(0);
  }, []);

  const generateRandom = useCallback(() => {
    const letters = 'ABCDEFGHIJ';
    const n = Math.floor(Math.random() * 4) + 4; // 4–7 nodes
    const newNodes = letters.slice(0, n).split('');
    const newEdges = [];
    const edgeSet = new Set();

    // Ensure connected: chain all nodes
    for (let i = 0; i < n - 1; i++) {
      const w = Math.floor(Math.random() * 15) + 1;
      newEdges.push({ from: newNodes[i], to: newNodes[i + 1], weight: w });
      edgeSet.add(`${newNodes[i]}-${newNodes[i + 1]}`);
    }

    // Add extra random edges
    const extra = Math.floor(Math.random() * n) + 2;
    for (let k = 0; k < extra; k++) {
      const i = Math.floor(Math.random() * n);
      const j = Math.floor(Math.random() * n);
      if (i === j) continue;
      const key = `${newNodes[Math.min(i,j)]}-${newNodes[Math.max(i,j)]}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        const w = Math.floor(Math.random() * 20) + 1;
        newEdges.push({ from: newNodes[i], to: newNodes[j], weight: w });
      }
    }

    setNodes(newNodes);
    setEdges(newEdges);
    setResult(null);
    setError(null);
    setCurrentStep(0);
  }, []);

  // Compute visible MST edges based on step mode
  const visibleMstEdges = React.useMemo(() => {
    if (!result) return [];
    if (!stepMode) return result.mstEdges;
    const step = result.steps[currentStep];
    return step ? step.mstEdgesSoFar : [];
  }, [result, stepMode, currentStep]);

  const currentStepData = result?.steps?.[currentStep] || null;

  return (
    <div className="app-layout">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-logo">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="15" stroke="url(#g1)" strokeWidth="2"/>
            <circle cx="8" cy="10" r="3" fill="#3b82f6"/>
            <circle cx="24" cy="10" r="3" fill="#8b5cf6"/>
            <circle cx="16" cy="24" r="3" fill="#06b6d4"/>
            <line x1="8" y1="10" x2="24" y2="10" stroke="#f59e0b" strokeWidth="1.5"/>
            <line x1="8" y1="10" x2="16" y2="24" stroke="#10b981" strokeWidth="2"/>
            <line x1="24" y1="10" x2="16" y2="24" stroke="#3b82f6" strokeWidth="1.5"/>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="32" y2="32">
                <stop offset="0%" stopColor="#3b82f6"/>
                <stop offset="100%" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
          <div>
            <div className="header-title">MST Visualizer</div>
            <div className="header-subtitle">Minimum Cost Network Analyzer</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className={`header-badge ${algorithm === 'prims' ? 'badge-prims' : 'badge-kruskal'}`}>
            {algorithm === 'prims' ? "Prim's" : "Kruskal's"} Algorithm Active
          </span>
          <span className={`status-pill ${apiStatus === 'connected' ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"/>
            {apiStatus === 'connected' ? 'API Connected' : 'API Offline'}
          </span>
        </div>
      </header>

      {/* ── Sidebar ── */}
      <Sidebar
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        nodes={nodes}
        setNodes={setNodes}
        edges={edges}
        setEdges={setEdges}
        onRun={runAlgorithm}
        onReset={resetAll}
        onLoadSample={loadSample}
        onRandom={generateRandom}
        loading={loading}
        stepMode={stepMode}
        setStepMode={setStepMode}
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
        result={result}
        currentStepData={currentStepData}
      />

      {/* ── Main Canvas ── */}
      <main className="main-canvas">
        <div className="canvas-bg"/>
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          mstEdges={visibleMstEdges}
          currentEdge={stepMode ? currentStepData?.currentEdge : null}
          rejectedEdge={stepMode && currentStepData?.rejected ? currentStepData?.currentEdge : null}
          algorithm={algorithm}
          onRun={runAlgorithm}
          loading={loading}
          error={error}
        />
      </main>

      {/* ── Result Panel ── */}
      <ResultPanel result={result} algorithm={algorithm} />
    </div>
  );
}
