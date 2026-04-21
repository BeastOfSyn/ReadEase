import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ProcessedText } from '../../components/DyslexiaEngines/TextProcessor';
import TTSPlayer from '../../components/TTSPlayer';
import { fetchDocuments, fetchDocument, simplifyText, simplifyPdf } from '../../slices/documentsSlice';
import { api } from '../../services/api';
import FullscreenBar from '../../components/FullscreenBar';

/* ────────────────────────────────────────────────────────────── */

const WORKSPACE_CSS = `
  .readease-fs-btn {
    transition: all 0.2s ease !important;
  }
  .readease-fs-btn:hover:not(:disabled) {
    transform: scale(1.05);
    box-shadow: 0 2px 12px rgba(99,102,241,0.25);
  }
  .readease-fs-btn:active:not(:disabled) {
    transform: scale(0.97);
  }
  .reading-progress-bar {
    position: sticky; top: 0; left: 0; width: 100%; height: 3px;
    background: rgba(255,255,255,0.06); z-index: 10; flex-shrink: 0;
  }
  .reading-progress-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #6366f1, #a78bfa);
    border-radius: 0 2px 2px 0;
    transition: width 0.15s ease-out;
  }
  .word-stat-pill {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 0.72rem; color: var(--text-secondary);
    background: rgba(99,102,241,0.08);
    border: 1px solid rgba(99,102,241,0.15);
    border-radius: 20px; padding: 2px 10px; white-space: nowrap;
  }

  /* ── CSS-based fullscreen overlay ── */
  .readease-css-fullscreen {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    z-index: 99999 !important;
    border-radius: 0 !important;
    border: none !important;
    margin: 0 !important;
    max-width: none !important;
    max-height: none !important;
    background: #0f0f1e !important;
    color: #e2e8f0 !important;
    padding: 0 8vw 48px !important;
    overflow-y: auto !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 16px !important;
  }
  .readease-css-fullscreen h3 {
    color: #818cf8 !important;
  }
`;

/* ────────────────────────────────────────────────────────────── */

const ReadingWorkspace = () => {
  const dispatch = useDispatch();
  const { documents, currentDocument, status } = useSelector(s => s.documents);
  const { syllableMode, phonicsMode, readingRuler, rulerHeight = 80 } = useSelector(s => s.ui);

  const [inputText, setInputText] = useState('');
  const [level, setLevel] = useState('Medium');
  const [loading, setLoading] = useState(false);
  /** null | 'original' | 'simplified' */
  const [fullscreenMode, setFullscreenMode] = useState(null);
  const [readProgress, setReadProgress] = useState(0);

  const fileInputRef       = useRef(null);
  const readStartRef       = useRef(null);
  const originalPanelRef   = useRef(null);
  const simplifiedPanelRef = useRef(null);
  const fsRulerRef         = useRef(null);
  const fsLatestY          = useRef(window.innerHeight / 2);
  const fsRafId            = useRef(null);

  /* ── fullscreen ruler animation ──────────────────────────── */
  const animateFsRuler = useCallback(() => {
    if (fsRulerRef.current) {
      fsRulerRef.current.style.top    = `${fsLatestY.current - rulerHeight / 2}px`;
      fsRulerRef.current.style.height = `${rulerHeight}px`;
    }
    fsRafId.current = requestAnimationFrame(animateFsRuler);
  }, [rulerHeight]);

  useEffect(() => {
    if (!fullscreenMode || !readingRuler) {
      if (fsRafId.current) cancelAnimationFrame(fsRafId.current);
      return;
    }
    const onMove = e => { fsLatestY.current = e.clientY; };
    window.addEventListener('mousemove', onMove);
    fsRafId.current = requestAnimationFrame(animateFsRuler);
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (fsRafId.current) cancelAnimationFrame(fsRafId.current);
    };
  }, [fullscreenMode, readingRuler, animateFsRuler]);

  /* ── reading progress tracker ────────────────────────────── */
  useEffect(() => {
    const panel = fullscreenMode === 'original'   ? originalPanelRef.current
                : fullscreenMode === 'simplified' ? simplifiedPanelRef.current
                : null;
    if (!panel) { setReadProgress(0); return; }
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = panel;
      const max = scrollHeight - clientHeight;
      setReadProgress(max > 0 ? Math.round((scrollTop / max) * 100) : 100);
    };
    panel.addEventListener('scroll', onScroll);
    onScroll();
    return () => panel.removeEventListener('scroll', onScroll);
  }, [fullscreenMode]);

  /* ── ESC key exits CSS fullscreen ────────────────────────── */
  useEffect(() => {
    if (!fullscreenMode) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setFullscreenMode(null);
      }
    };
    window.addEventListener('keydown', onKey);
    // Lock body scroll when in fullscreen
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [fullscreenMode]);

  /* ── enter / exit CSS fullscreen (no browser API needed!) ── */
  const enterFullscreen = useCallback((mode) => {
    setFullscreenMode(mode);
  }, []);

  const exitFullscreen = useCallback(() => {
    setFullscreenMode(null);
  }, []);

  /* ── analytics ───────────────────────────────────────────── */
  useEffect(() => {
    if (currentDocument?.id) {
      readStartRef.current = {
        id: currentDocument.id, start: Date.now(),
        words: (currentDocument?.simplified || '').split(/\s+/).filter(Boolean).length,
      };
    }
    return () => {
      const r = readStartRef.current;
      if (r?.id) {
        const dur = (Date.now() - r.start) / 1000;
        if (dur > 5 && r.words > 0) {
          api.post('/analytics/reading-session', {
            document_id: r.id, word_count: r.words, duration_seconds: dur,
          }).catch(() => {});
        }
        readStartRef.current = null;
      }
    };
  }, [currentDocument?.id]);

  useEffect(() => { dispatch(fetchDocuments()); }, [dispatch]);

  /* ── handlers ────────────────────────────────────────────── */
  const handleSimplify = async () => {
    const trimmed = inputText?.trim();
    if (!trimmed || trimmed.length < 10) { alert('Enter at least 10 characters'); return; }
    setLoading(true);
    const res = await dispatch(simplifyText({ text: trimmed, level }));
    setLoading(false);
    if (simplifyText.fulfilled.match(res)) setInputText('');
    else alert(res?.error?.message || 'Failed to simplify');
  };

  const handlePdfUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) { alert('Only PDF files allowed'); return; }
    setLoading(true);
    dispatch(simplifyPdf({ file, level })).then(res => {
      setLoading(false);
      if (simplifyPdf.fulfilled.match(res)) e.target.value = '';
      else alert(res?.error?.message || 'Failed to process PDF');
    });
  };

  /* ── derived ─────────────────────────────────────────────── */
  const origWords = useMemo(() => (currentDocument?.original || '').split(/\s+/).filter(Boolean).length, [currentDocument?.original]);
  const simpWords = useMemo(() => (currentDocument?.simplified || '').split(/\s+/).filter(Boolean).length, [currentDocument?.simplified]);
  const readTime = (w) => { const m = Math.ceil(w / 200); return m < 1 ? '< 1 min' : `~${m} min`; };

  const isOriginalFS   = fullscreenMode === 'original';
  const isSimplifiedFS = fullscreenMode === 'simplified';

  const makeFsBtnStyle = (accent, hasContent) => ({
    background: hasContent ? `linear-gradient(135deg, ${accent}22, ${accent}11)` : 'transparent',
    border: `1.5px solid ${hasContent ? accent : 'var(--glass-border)'}`,
    color: hasContent ? accent : 'var(--text-secondary)',
    borderRadius: '8px', padding: '6px 14px',
    cursor: hasContent ? 'pointer' : 'not-allowed',
    opacity: hasContent ? 1 : 0.35,
    fontSize: '0.82rem', fontWeight: '600',
    display: 'flex', alignItems: 'center', gap: '6px',
  });

  /* ────────────────────────────────────────────────────────── */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '80vh', gap: '20px' }}>

      <style>{WORKSPACE_CSS}</style>

      {/* ── Top input toolbar ────────────────────────────────── */}
      <div className="glass-box" style={{ display: 'flex', gap: '15px', alignItems: 'center', padding: '15px', flexWrap: 'wrap' }}>
        <textarea
          className="input-field"
          style={{ width: '400px', height: '60px', resize: 'none' }}
          placeholder="Paste text manually to simplify..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
        />
        <select className="input-field" style={{ width: '120px' }} value={level} onChange={e => setLevel(e.target.value)}>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>
        <button className="btn-primary" onClick={handleSimplify} disabled={!inputText?.trim() || loading}>
          {loading ? 'Processing…' : 'Simplify'}
        </button>
        <div style={{ width: '1px', height: '30px', backgroundColor: 'var(--glass-border)', margin: '0 10px' }} />
        <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handlePdfUpload} />
        <button className="btn-glass" onClick={() => fileInputRef.current?.click()} disabled={loading}>
          Upload PDF
        </button>
      </div>

      <div style={{ display: 'flex', gap: '20px', flex: 1, minHeight: 0 }}>

        {/* ── Library sidebar ────────────────────────────────── */}
        <div className="glass-box" style={{ width: '250px', display: 'flex', flexDirection: 'column', padding: '15px', overflowY: 'auto' }}>
          <h3 style={{ marginBottom: '10px', fontSize: '1.1rem' }}>Library</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {documents.map(d => (
              <div
                key={d.id}
                onClick={() => dispatch(fetchDocument(d.id))}
                style={{
                  padding: '10px',
                  backgroundColor: currentDocument?.id === d.id ? 'var(--accent-color)' : 'transparent',
                  color: currentDocument?.id === d.id ? '#fff' : 'inherit',
                  borderRadius: '8px', cursor: 'pointer',
                  border: '1px solid var(--glass-border)',
                  transition: 'background 0.15s',
                }}
              >
                {(d.original_preview || 'Untitled').slice(0, 30)}…
              </div>
            ))}
          </div>
        </div>

        {/* ── Split panels ───────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flex: 1, overflow: 'hidden' }}>

          {/* ════ ORIGINAL CONTENT PANEL ═══════════════════════ */}
          <div
            ref={originalPanelRef}
            className={`glass-box${isOriginalFS ? ' readease-css-fullscreen' : ''}`}
            style={isOriginalFS ? {} : { overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', position: 'relative' }}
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

          {/* ════ READEASE PROCESSED PANEL ════════════════════ */}
          <div
            ref={simplifiedPanelRef}
            className={`glass-box${isSimplifiedFS ? ' readease-css-fullscreen' : ''}`}
            style={isSimplifiedFS ? {} : {
              overflowY: 'auto', padding: '20px',
              border: '2px solid var(--accent-color)',
              display: 'flex', flexDirection: 'column', position: 'relative',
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

        </div>
      </div>
    </div>
  );
};

export default ReadingWorkspace;
