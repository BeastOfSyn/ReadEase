import React from 'react';
import FullscreenBar from '../../components/FullscreenBar';

const OriginalPanel = ({
  panelRef,
  isOriginalFS,
  exitFullscreen,
  readProgress,
  readingRuler,
  rulerHeight,
  fsRulerRef,
  enterFullscreen,
  currentDocument,
  makeFsBtnStyle,
  origWords,
  readTime,
  status
}) => {
  return (
    <div
      ref={panelRef}
      className={`glass-box${isOriginalFS ? ' readease-css-fullscreen' : ''}`}
      style={isOriginalFS ? {} : { 
        overflowY: 'auto', padding: '24px', 
        display: 'flex', flexDirection: 'column', position: 'relative',
        borderRadius: '16px',
        border: '1px solid var(--glass-border)'
      }}
    >
      {isOriginalFS && <FullscreenBar onExit={exitFullscreen} />}
      {isOriginalFS && <div style={{ height: '56px', flexShrink: 0 }} />}
      {isOriginalFS && (
        <div className="reading-progress-bar">
          <div className="reading-progress-bar-fill" style={{ width: `${readProgress}%` }} />
        </div>
      )}
      {isOriginalFS && readingRuler && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none', zIndex: 2147483646, overflow: 'hidden',
        }}>
          <div ref={fsRulerRef} style={{
            position: 'absolute', left: 0, width: '100%',
            height: `${rulerHeight}px`,
            top: `${window.innerHeight / 2 - rulerHeight / 2}px`,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.55)',
            borderTop: '2px solid rgba(255,255,255,0.35)',
            borderBottom: '2px solid rgba(255,255,255,0.35)',
          }} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexShrink: 0 }}>
        <h3 style={{ color: isOriginalFS ? '#94a3b8' : 'var(--text-secondary)', margin: 0 }}>Original Content</h3>
        <button
          className="readease-fs-btn"
          type="button"
          onClick={() => enterFullscreen('original')}
          disabled={!currentDocument?.original}
          title="Open Original in Fullscreen"
          style={makeFsBtnStyle('#64748b', !!currentDocument?.original)}
        >
          ⛶ Fullscreen
        </button>
      </div>

      {currentDocument?.original && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <span className="word-stat-pill">📝 {origWords} words</span>
          <span className="word-stat-pill">⏱ {readTime(origWords)} read</span>
        </div>
      )}

      {status === 'loading' && !currentDocument ? (
        <div>Loading document…</div>
      ) : currentDocument?.original ? (
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
          {currentDocument.original}
        </div>
      ) : (
        <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
          Select a document or simplify new text.
        </div>
      )}
    </div>
  );
};

export default OriginalPanel;
