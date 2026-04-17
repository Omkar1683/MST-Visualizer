import React, { useRef, useCallback, useMemo, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

// Edge key helpers
const edgeKey = (from, to) => [from, to].sort().join('-');

const isMstEdge = (mstEdges, from, to) =>
  mstEdges.some(e => edgeKey(e.from, e.to) === edgeKey(from, to));

const isCurrentEdge = (currentEdge, from, to) =>
  currentEdge && edgeKey(currentEdge.from, currentEdge.to) === edgeKey(from, to);

export default function GraphCanvas({
  nodes, edges, mstEdges, currentEdge, rejectedEdge, algorithm, onRun, loading, error,
}) {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  // Observe container size
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setDimensions({ width, height });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Build graph data for force graph
  const graphData = useMemo(() => {
    // Unique edges by key (avoid duplicates in undirected graph display)
    const seen = new Set();
    const links = edges
      .filter(e => {
        const k = edgeKey(e.from, e.to);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map(e => ({
        source: e.from,
        target: e.to,
        weight: e.weight,
        id: edgeKey(e.from, e.to),
      }));

    return {
      nodes: nodes.map(id => ({ id })),
      links,
    };
  }, [nodes, edges]);

  // Color scheme by algorithm
  const colors = useMemo(() => ({
    nodeDefault:  algorithm === 'prims' ? '#3b82f6' : '#8b5cf6',
    nodeMst:      '#10b981',
    nodeCurrent:  '#f59e0b',
    edgeDefault:  'rgba(99, 130, 200, 0.35)',
    edgeMst:      '#10b981',
    edgeCurrent:  '#f59e0b',
    edgeRejected: '#ef4444',
    nodeText:     '#ffffff',
  }), [algorithm]);

  // Draw custom node
  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    // Guard: skip drawing if coordinates are not yet initialized by force simulation
    if (!isFinite(node.x) || !isFinite(node.y)) return;

    const mstNodes = new Set([
      ...mstEdges.flatMap(e => [e.from, e.to]),
    ]);
    const isCurrent = currentEdge &&
      (currentEdge.from === node.id || currentEdge.to === node.id);
    const isInMst = mstNodes.has(node.id);

    const radius = 18 / globalScale;
    const fontSize = 12 / globalScale;

    // Glow
    if (isInMst || isCurrent) {
      const glowColor = isCurrent
        ? 'rgba(245,158,11,0.3)'
        : algorithm === 'prims'
          ? 'rgba(16,185,129,0.25)'
          : 'rgba(16,185,129,0.25)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius * 1.7, 0, 2 * Math.PI);
      ctx.fillStyle = glowColor;
      ctx.fill();
    }

    // Node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);

    let fillColor = colors.nodeDefault;
    if (isCurrent) fillColor = colors.nodeCurrent;
    else if (isInMst) fillColor = colors.nodeMst;

    // Gradient
    const grad = ctx.createRadialGradient(node.x - radius * 0.3, node.y - radius * 0.3, 0, node.x, node.y, radius);
    grad.addColorStop(0, lighten(fillColor, 40));
    grad.addColorStop(1, fillColor);

    ctx.fillStyle = grad;
    ctx.fill();

    // Border
    ctx.strokeStyle = isCurrent ? '#f59e0b' : isInMst ? '#34d399' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2 / globalScale;
    ctx.stroke();

    // Label
    ctx.font = `bold ${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colors.nodeText;
    ctx.fillText(node.id, node.x, node.y);
  }, [mstEdges, currentEdge, colors, algorithm]);

  // Draw custom link
  const linkCanvasObject = useCallback((link, ctx, globalScale) => {
    const start = link.source;
    const end = link.target;
    const fromId = typeof start === 'object' ? start.id : start;
    const toId = typeof end === 'object' ? end.id : end;

    const startX = typeof start === 'object' ? start.x : 0;
    const startY = typeof start === 'object' ? start.y : 0;
    const endX = typeof end === 'object' ? end.x : 0;
    const endY = typeof end === 'object' ? end.y : 0;

    // Guard: skip drawing if edge coordinates are not yet initialized
    if (!isFinite(startX) || !isFinite(startY) || !isFinite(endX) || !isFinite(endY)) return;

    const isMst    = isMstEdge(mstEdges, fromId, toId);
    const isCur    = isCurrentEdge(currentEdge, fromId, toId);
    const isRej    = isCurrentEdge(rejectedEdge, fromId, toId);

    let strokeColor = colors.edgeDefault;
    let lineWidth = 1.5 / globalScale;
    let dashPattern = [];

    if (isRej) {
      strokeColor = colors.edgeRejected;
      lineWidth = 3 / globalScale;
      dashPattern = [6 / globalScale, 4 / globalScale];
    } else if (isCur) {
      strokeColor = colors.edgeCurrent;
      lineWidth = 3.5 / globalScale;
    } else if (isMst) {
      strokeColor = colors.edgeMst;
      lineWidth = 3 / globalScale;
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dashPattern);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw weight label
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const fontSize = 10 / globalScale;

    const labelPad = 4 / globalScale;
    ctx.font = `600 ${fontSize}px JetBrains Mono, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(link.weight).width;

    ctx.fillStyle = 'rgba(10, 14, 26, 0.8)';
    ctx.fillRect(midX - textWidth / 2 - labelPad, midY - fontSize / 2 - labelPad, textWidth + labelPad * 2, fontSize + labelPad * 2);

    ctx.fillStyle = isMst || isCur ? '#f59e0b' : isRej ? '#ef4444' : 'rgba(140, 163, 204, 0.8)';
    ctx.fillText(link.weight, midX, midY);
  }, [mstEdges, currentEdge, rejectedEdge, colors]);

  const linkColor = useCallback((link) => {
    const fromId = typeof link.source === 'object' ? link.source.id : link.source;
    const toId = typeof link.target === 'object' ? link.target.id : link.target;
    return isMstEdge(mstEdges, fromId, toId) ? colors.edgeMst : colors.edgeDefault;
  }, [mstEdges, colors]);

  const showHint = nodes.length === 0;

  return (
    <div ref={containerRef} className="graph-container">
      {/* Floating Run Controls */}
      <div className="canvas-controls">
        <button
          id="btn-run-canvas"
          className={`btn ${algorithm === 'prims' ? 'btn-primary' : 'btn-purple'}`}
          onClick={onRun}
          disabled={loading || nodes.length < 2 || edges.length === 0}
          style={{ boxShadow: algorithm === 'prims' ? 'var(--glow-blue)' : '0 0 20px rgba(139,92,246,0.4)' }}
        >
          {loading ? <><span className="spinner"/> Computing...</> : `▶ Run ${algorithm === 'prims' ? "Prim's" : "Kruskal's"}`}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
          color: '#fca5a5', padding: '10px 20px', borderRadius: 10, fontSize: '0.82rem',
          zIndex: 10, backdropFilter: 'blur(8px)', maxWidth: '90%', textAlign: 'center',
        }}>
          ⚠ {error}
        </div>
      )}

      {/* Legend */}
      {!showHint && (
        <div style={{
          position: 'absolute', bottom: 16, left: 16, zIndex: 5,
          display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
          background: 'rgba(10,14,26,0.7)', backdropFilter: 'blur(8px)',
          border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px',
        }}>
          {[
            { color: algorithm === 'prims' ? '#3b82f6' : '#8b5cf6', label: 'Node' },
            { color: '#10b981', label: 'MST Node/Edge' },
            { color: '#f59e0b', label: 'Current Step' },
            { color: '#ef4444', label: 'Rejected (cycle)', dashed: true },
            { color: 'rgba(99,130,200,0.5)', label: 'Normal Edge' },
          ].map(({ color, label, dashed }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <svg width="20" height="6">
                <line
                  x1="0" y1="3" x2="20" y2="3"
                  stroke={color} strokeWidth="2"
                  strokeDasharray={dashed ? '4 3' : 'none'}
                />
              </svg>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Hint when empty */}
      {showHint && (
        <div className="canvas-hint">
          <div className="hint-icon">🕸</div>
          <h3>Graph is Empty</h3>
          <p>Add nodes and edges from the sidebar,<br/>or click "Sample" to load a demo graph.</p>
        </div>
      )}

      {/* Force Graph */}
      {!showHint && (
        <ForceGraph2D
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeCanvasObject={nodeCanvasObject}
          nodeCanvasObjectMode={() => 'replace'}
          linkCanvasObject={linkCanvasObject}
          linkCanvasObjectMode={() => 'replace'}
          linkColor={linkColor}
          nodeRelSize={8}
          linkDirectionalArrowLength={0}
          cooldownTicks={100}
          linkWidth={link => {
            const fromId = typeof link.source === 'object' ? link.source.id : link.source;
            const toId = typeof link.target === 'object' ? link.target.id : link.target;
            return isMstEdge(mstEdges, fromId, toId) ? 3 : 1.5;
          }}
          backgroundColor="transparent"
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
        />
      )}
    </div>
  );
}

// Utility: lighten a hex color by amt (0-255)
function lighten(hex, amt) {
  try {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amt);
    const g = Math.min(255, ((num >> 8) & 0xFF) + amt);
    const b = Math.min(255, (num & 0xFF) + amt);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  } catch {
    return hex;
  }
}
