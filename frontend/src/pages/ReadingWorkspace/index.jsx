import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchDocuments, fetchDocument, simplifyText, simplifyPdf } from '../../slices/documentsSlice';
import { api } from '../../services/api';

import WorkspaceToolbar from './WorkspaceToolbar';
import LibrarySidebar from './LibrarySidebar';
import OriginalPanel from './OriginalPanel';
import SimplifiedPanel from './SimplifiedPanel';
import './ReadingWorkspace.css';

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


      <WorkspaceToolbar
        inputText={inputText}
        setInputText={setInputText}
        level={level}
        setLevel={setLevel}
        handleSimplify={handleSimplify}
        loading={loading}
        handlePdfUpload={handlePdfUpload}
      />

      <div style={{ display: 'flex', gap: '20px', flex: 1, minHeight: 0 }}>

        {/* ── Library sidebar ────────────────────────────────── */}
        <LibrarySidebar
          documents={documents}
          currentDocument={currentDocument}
          onDocumentSelect={(id) => dispatch(fetchDocument(id))}
        />

        {/* ── Split panels ───────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flex: 1, overflow: 'hidden' }}>

          {/* ════ ORIGINAL CONTENT PANEL ═══════════════════════ */}
          <OriginalPanel
            panelRef={originalPanelRef}
            isOriginalFS={isOriginalFS}
            exitFullscreen={exitFullscreen}
            readProgress={readProgress}
            readingRuler={readingRuler}
            rulerHeight={rulerHeight}
            fsRulerRef={fsRulerRef}
            enterFullscreen={enterFullscreen}
            currentDocument={currentDocument}
            makeFsBtnStyle={makeFsBtnStyle}
            origWords={origWords}
            readTime={readTime}
            status={status}
          />

          {/* ════ READEASE PROCESSED PANEL ════════════════════ */}
          <SimplifiedPanel
            panelRef={simplifiedPanelRef}
            isSimplifiedFS={isSimplifiedFS}
            exitFullscreen={exitFullscreen}
            readProgress={readProgress}
            readingRuler={readingRuler}
            rulerHeight={rulerHeight}
            fsRulerRef={fsRulerRef}
            enterFullscreen={enterFullscreen}
            currentDocument={currentDocument}
            makeFsBtnStyle={makeFsBtnStyle}
            simpWords={simpWords}
            origWords={origWords}
            readTime={readTime}
            loading={loading}
            syllableMode={syllableMode}
            phonicsMode={phonicsMode}
          />

        </div>
      </div>
    </div>
  );
};

export default ReadingWorkspace;
