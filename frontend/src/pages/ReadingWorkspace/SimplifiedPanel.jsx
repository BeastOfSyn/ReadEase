import React from 'react';
import FullscreenBar from '../../components/FullscreenBar';
import { ProcessedText } from '../../components/DyslexiaEngines/TextProcessor';
import TTSPlayer from '../../components/TTSPlayer';

const SimplifiedPanel = ({
  panelRef,
  isSimplifiedFS,
  exitFullscreen,
  readProgress,
  readingRuler,
  rulerHeight,
  fsRulerRef,
  enterFullscreen,
  currentDocument,
  makeFsBtnStyle,
  simpWords,
  origWords,
  readTime,
  loading,
  syllableMode,
  phonicsMode
}) => {
  return (
    <div
      ref={panelRef}
      className={`glass-box${isSimplifiedFS ? ' readease-css-fullscreen' : ''}`}
      style={isSimplifiedFS ? {} : {
        overflowY: 'auto', padding: '24px',
        border: '1px solid rgba(99, 102, 241, 0.4)',
        boxShadow: '0 8px 32px rgba(99, 102, 241, 0.12)',
        display: 'flex', flexDirection: 'column', position: 'relative',
        borderRadius: '16px'
      }}
    >
      {isSimplifiedFS && <FullscreenBar onExit={exitFullscreen} />}
      {isSimplifiedFS && <div style={{ height: '56px', flexShrink: 0 }} />}
      {isSimplifiedFS && (
        <div className="reading-progress-bar">
          <div className="reading-progress-bar-fill" style={{ width: `${readProgress}%` }} />
        </div>
      )}
      {isSimplifiedFS && readingRuler && (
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
        <h3 style={{ color: isSimplifiedFS ? '#818cf8' : 'var(--accent-color)', margin: 0 }}>ReadEase Processed</h3>
        <button
          className="readease-fs-btn"
          type="button"
          onClick={() => enterFullscreen('simplified')}
          disabled={!currentDocument?.simplified}
          title="Open Processed in Fullscreen"
          style={makeFsBtnStyle('var(--accent-color)', !!currentDocument?.simplified)}
        >
          ⛶ Fullscreen
        </button>
      </div>

      {currentDocument?.simplified && (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
          <span className="word-stat-pill">📝 {simpWords} words</span>
          <span className="word-stat-pill">⏱ {readTime(simpWords)} read</span>
          {origWords > 0 && simpWords > 0 && (
            <span className="word-stat-pill" style={{ background: 'rgba(34,197,94,0.08)', borderColor: 'rgba(34,197,94,0.2)' }}>
              {origWords > simpWords ? '↓' : '↑'} {Math.abs(Math.round(((origWords - simpWords) / origWords) * 100))}% words
            </span>
          )}
        </div>
      )}

      {currentDocument?.simplified && (
        <TTSPlayer text={currentDocument.simplified} disabled={loading} />
      )}

      {currentDocument?.readability_metrics && (
        <div style={{ marginBottom: '12px', fontSize: '0.88rem', color: isSimplifiedFS ? '#94a3b8' : 'var(--text-secondary)' }}>
          Flesch-Kincaid Grade: {currentDocument.readability_metrics.flesch_kincaid_grade}
          {' | '}
          Semantic Preservation: {(currentDocument.semantic_score * 100).toFixed(1)}%
        </div>
      )}

      {currentDocument?.simplified ? (
        <ProcessedText
          content={currentDocument.simplified}
          syllableMode={syllableMode}
          phonicsMode={phonicsMode}
        />
      ) : (
        <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
          Simplified output will appear here with applied Dyslexia filters.
        </div>
      )}
    </div>
  );
};

export default SimplifiedPanel;
