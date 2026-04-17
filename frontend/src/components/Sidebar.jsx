import React, { useState } from 'react';

const NODE_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Sidebar({
  algorithm, setAlgorithm,
  nodes, setNodes,
  edges, setEdges,
  onRun, onReset, onLoadSample, onRandom,
  loading, stepMode, setStepMode,
  currentStep, setCurrentStep, result, currentStepData,
}) {
  const [edgeFrom, setEdgeFrom] = useState('');
  const [edgeTo, setEdgeTo] = useState('');
  const [edgeWeight, setEdgeWeight] = useState('');
  const [edgeError, setEdgeError] = useState('');

  const addNode = () => {
    const next = NODE_LABELS.find(l => !nodes.includes(l));
    if (!next) return;
    setNodes(prev => [...prev, next]);
  };

  const removeNode = (label) => {
    setNodes(prev => prev.filter(n => n !== label));
    setEdges(prev => prev.filter(e => e.from !== label && e.to !== label));
  };

  const addEdge = () => {
    setEdgeError('');
    if (!edgeFrom || !edgeTo) { setEdgeError('Select both nodes.'); return; }
    if (edgeFrom === edgeTo) { setEdgeError('Cannot connect a node to itself.'); return; }
    const w = parseInt(edgeWeight);
    if (!edgeWeight || isNaN(w) || w <= 0) { setEdgeError('Enter a valid positive weight.'); return; }
    // Check duplicate
    const exists = edges.some(
      e => (e.from === edgeFrom && e.to === edgeTo) || (e.from === edgeTo && e.to === edgeFrom)
    );
    if (exists) { setEdgeError('Edge already exists!'); return; }
    setEdges(prev => [...prev, { from: edgeFrom, to: edgeTo, weight: w }]);
    setEdgeWeight('');
  };

  const removeEdge = (idx) => setEdges(prev => prev.filter((_, i) => i !== idx));

  const totalSteps = result?.steps?.length || 0;

  return (
    <aside className="sidebar">
      {/* Algorithm Selection */}
      <div className="sidebar-section">
        <div className="section-label">Algorithm</div>
        <div className="algo-toggle">
          <button
            id="btn-prims"
            className={`algo-btn ${algorithm === 'prims' ? 'active-prims' : ''}`}
            onClick={() => { setAlgorithm('prims'); }}
          >
            <span className="algo-icon">🔵</span>
            <span className="algo-name">Prim's</span>
            <span className="algo-complexity">O(E log V)</span>
          </button>
          <button
            id="btn-kruskal"
            className={`algo-btn ${algorithm === 'kruskal' ? 'active-kruskal' : ''}`}
            onClick={() => { setAlgorithm('kruskal'); }}
          >
            <span className="algo-icon">🟣</span>
            <span className="algo-name">Kruskal's</span>
            <span className="algo-complexity">O(E log E)</span>
          </button>
        </div>
        <div className="info-row" style={{ marginTop: 8 }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {algorithm === 'prims'
              ? '🔵 Grows MST from a starting node using Priority Queue'
              : '🟣 Sorts edges globally, uses Union-Find to avoid cycles'}
          </span>
        </div>
      </div>

      {/* Nodes */}
      <div className="sidebar-section">
        <div className="section-label">Nodes ({nodes.length})</div>
        <div className="node-chips" style={{ marginBottom: 10 }}>
          {nodes.length === 0 && <span className="empty-text">No nodes yet</span>}
          {nodes.map(n => (
            <div key={n} className="node-chip">
              {n}
              <button className="remove-btn" onClick={() => removeNode(n)} title={`Remove node ${n}`}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <button id="btn-add-node" className="btn btn-primary btn-sm btn-full" onClick={addNode} disabled={nodes.length >= 26}>
          + Add Node
        </button>
      </div>

      {/* Edges */}
      <div className="sidebar-section">
        <div className="section-label">Add Edge</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">From</label>
            <select id="edge-from" className="form-input" value={edgeFrom} onChange={e => setEdgeFrom(e.target.value)}>
              <option value="">—</option>
              {nodes.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">To</label>
            <select id="edge-to" className="form-input" value={edgeTo} onChange={e => setEdgeTo(e.target.value)}>
              <option value="">—</option>
              {nodes.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Weight</label>
          <input
            id="edge-weight"
            className="form-input"
            type="number"
            min="1"
            placeholder="e.g. 4"
            value={edgeWeight}
            onChange={e => setEdgeWeight(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addEdge()}
          />
        </div>
        {edgeError && (
          <div style={{ fontSize: '0.72rem', color: 'var(--accent-red)', marginBottom: 6 }}>
            ⚠ {edgeError}
          </div>
        )}
        <button id="btn-add-edge" className="btn btn-ghost btn-sm btn-full" onClick={addEdge} disabled={nodes.length < 2}>
          + Add Edge
        </button>
      </div>

      {/* Edge List */}
      <div className="sidebar-section">
        <div className="section-label">Edges ({edges.length})</div>
        <div className="edge-list">
          {edges.length === 0 && <span className="empty-text">No edges yet</span>}
          {edges.map((e, i) => (
            <div key={i} className="edge-item">
              <span className="edge-label">
                {e.from} → {e.to}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="edge-weight">{e.weight}</span>
                <button
                  className="btn btn-danger btn-sm"
                  style={{ padding: '3px 7px', fontSize: '0.65rem' }}
                  onClick={() => removeEdge(i)}
                  title="Remove edge"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Step Mode */}
      {result && (
        <div className="sidebar-section">
          <div className="section-label">Step-by-Step Mode</div>
          <div className="toggle-row" style={{ marginBottom: 10 }}>
            <span className="toggle-label">Enable step mode</span>
            <label className="toggle">
              <input
                type="checkbox"
                checked={stepMode}
                onChange={e => { setStepMode(e.target.checked); setCurrentStep(0); }}
              />
              <span className="toggle-slider"/>
            </label>
          </div>
          {stepMode && (
            <>
              <div className="step-controls">
                <button
                  id="btn-step-prev"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
                  disabled={currentStep === 0}
                >
                  ← Prev
                </button>
                <span className="step-counter">{currentStep + 1} / {totalSteps}</span>
                <button
                  id="btn-step-next"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setCurrentStep(s => Math.min(totalSteps - 1, s + 1))}
                  disabled={currentStep === totalSteps - 1}
                >
                  Next →
                </button>
              </div>
              {currentStepData && (
                <div className="step-description">
                  {currentStepData.description}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="sidebar-section">
        <div className="section-label">Actions</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            id="btn-run"
            className={`btn btn-full ${algorithm === 'prims' ? 'btn-primary' : 'btn-purple'}`}
            onClick={onRun}
            disabled={loading || nodes.length < 2 || edges.length === 0}
          >
            {loading ? <><span className="spinner"/> Running...</> : `▶ Run ${algorithm === 'prims' ? "Prim's" : "Kruskal's"}`}
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button id="btn-sample" className="btn btn-gold btn-sm" onClick={onLoadSample}>
              🗂 Sample
            </button>
            <button id="btn-random" className="btn btn-ghost btn-sm" onClick={onRandom}>
              🎲 Random
            </button>
          </div>
          <button id="btn-reset" className="btn btn-danger btn-sm btn-full" onClick={onReset}>
            ↺ Reset Graph
          </button>
        </div>
      </div>
    </aside>
  );
}
