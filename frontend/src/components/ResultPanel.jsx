import React from 'react';

export default function ResultPanel({ result, algorithm }) {
  if (!result) {
    return (
      <div className="result-panel" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          <span style={{ fontSize: '1.4rem', display: 'block', marginBottom: 4 }}>📊</span>
          Run an algorithm to see the Minimum Spanning Tree results here.
        </div>
      </div>
    );
  }

  const { mstEdges, totalCost, timeComplexity, steps } = result;
  const algoName = algorithm === 'prims' ? "Prim's" : "Kruskal's";
  const algoColor = algorithm === 'prims' ? 'var(--accent-blue)' : 'var(--accent-purple)';

  return (
    <div className="result-panel has-result">
      {/* Total Cost */}
      <div className="result-stat">
        <span className="result-stat-label">Total Cost</span>
        <span className="result-stat-value">{totalCost}</span>
        <span className="result-stat-sub">Minimum Spanning Tree</span>
      </div>

      <div className="result-divider" />

      {/* Edge Count */}
      <div className="result-stat">
        <span className="result-stat-label">MST Edges</span>
        <span className="result-stat-value" style={{ fontSize: '1.4rem' }}>{mstEdges.length}</span>
        <span className="result-stat-sub">of {steps ? steps.length - 1 : '?'} steps</span>
      </div>

      <div className="result-divider" />

      {/* Algorithm + Complexity */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 110 }}>
        <span className="result-stat-label">Algorithm</span>
        <span style={{
          fontSize: '0.88rem', fontWeight: 700, color: algoColor,
          background: `${algoColor}18`, padding: '4px 10px',
          borderRadius: 6, border: `1px solid ${algoColor}40`,
          display: 'inline-block', width: 'fit-content',
        }}>
          {algoName}
        </span>
        <div className="complexity-box" style={{ alignItems: 'flex-start' }}>
          <span className="complexity-label">Time Complexity</span>
          <span className="complexity-value">{timeComplexity}</span>
        </div>
      </div>

      <div className="result-divider" />

      {/* MST Edges */}
      <div className="result-edges">
        <div className="result-edges-title">MST Edges Selected</div>
        <div className="result-edge-chips">
          {mstEdges.map((e, i) => (
            <div key={i} className="result-edge-chip" style={{ animationDelay: `${i * 0.06}s` }}>
              <span>{e.from}</span>
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <span>{e.to}</span>
              <span style={{ color: 'var(--text-muted)', margin: '0 2px' }}>:</span>
              <span className="chip-weight">{e.weight}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
