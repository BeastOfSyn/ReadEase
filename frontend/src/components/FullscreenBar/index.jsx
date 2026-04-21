import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setTheme, setFontFamily,
  toggleSyllableMode, togglePhonicsMode, toggleReadingRuler,
  setRulerHeight, setLineSpacing, setLetterSpacing,
  zoomIn, zoomOut, resetZoom,
} from '../../slices/uiSlice';

/* ─── tiny helpers ─────────────────────────────────────────── */
const Divider = () => (
  <div style={{ width: '1px', height: '22px', background: 'rgba(255,255,255,0.12)', flexShrink: 0 }} />
);
const Label = ({ children }) => (
  <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.38)', letterSpacing: '0.06em', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
    {children}
  </span>
);

/* ─── FullscreenBar ─────────────────────────────────────────── */
const FullscreenBar = ({ onExit }) => {
  const dispatch = useDispatch();
  const {
    theme = 'cream',
    fontFamily = 'Inter',
    syllableMode = false,
    phonicsMode = false,
    readingRuler = false,
    rulerHeight = 80,
    lineSpacing = 1.8,
    letterSpacing = 0,
  } = useSelector(s => s.ui);

  /* base styles */
  const btn = {
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: '#e2e8f0',
    borderRadius: '6px',
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    transition: 'background 0.15s, border-color 0.15s',
  };
  const btnActive = {
    ...btn,
    background: 'rgba(99,102,241,0.35)',
    border: '1px solid rgba(99,102,241,0.7)',
    color: '#a5b4fc',
  };
  const btnExit = {
    ...btn,
    background: 'rgba(239,68,68,0.12)',
    border: '1px solid rgba(239,68,68,0.35)',
    color: '#f87171',
    padding: '4px 14px',
  };

  const sliderStyle = { width: '58px', accentColor: '#6366f1', cursor: 'pointer' };
  const valStyle = { fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', minWidth: '30px', textAlign: 'center' };

  return (
    <div
      id="readease-fullscreen-bar"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 2147483647,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 18px',
        background: 'rgba(8, 8, 20, 0.93)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(99,102,241,0.3)',
        flexWrap: 'wrap',
        boxSizing: 'border-box',
      }}
    >
      {/* ── Exit ── */}
      <button style={btnExit} onClick={onExit} title="Exit Fullscreen (ESC)">
        ✕ Exit
      </button>

      <Divider />

      {/* ── Font Size ── */}
      <Label>Size</Label>
      <button style={btn} onClick={() => dispatch(zoomOut())} title="Decrease font size">A−</button>
      <button style={btn} onClick={() => dispatch(resetZoom())} title="Reset font size">A</button>
      <button style={btn} onClick={() => dispatch(zoomIn())} title="Increase font size">A+</button>

      <Divider />

      {/* ── Theme ── */}
      <Label>Theme</Label>
      <button style={theme === 'cream'  ? btnActive : btn} onClick={() => dispatch(setTheme('cream'))}>Cream</button>
      <button style={theme === 'pastel' ? btnActive : btn} onClick={() => dispatch(setTheme('pastel'))}>Pastel</button>
      <button style={theme === 'dark'   ? btnActive : btn} onClick={() => dispatch(setTheme('dark'))}>Dark</button>

      <Divider />

      {/* ── Font ── */}
      <Label>Font</Label>
      <select
        value={fontFamily}
        onChange={e => dispatch(setFontFamily(e.target.value))}
        style={{
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.12)',
          color: '#e2e8f0',
          borderRadius: '6px',
          padding: '4px 8px',
          fontSize: '0.75rem',
          cursor: 'pointer',
          outline: 'none',
        }}
      >
        <option value="Inter">Inter</option>
        <option value="OpenDyslexic">OpenDyslexic</option>
        <option value="Comic Sans">Comic Sans</option>
      </select>

      <Divider />

      {/* ── Spacing ── */}
      <Label>Line</Label>
      <input type="range" min="1.2" max="3.0" step="0.2" value={lineSpacing}
        onChange={e => dispatch(setLineSpacing(Number(e.target.value)))}
        style={sliderStyle} title="Line spacing"
      />
      <span style={valStyle}>{lineSpacing}×</span>

      <Label>Abc</Label>
      <input type="range" min="0" max="6" step="1" value={letterSpacing}
        onChange={e => dispatch(setLetterSpacing(Number(e.target.value)))}
        style={sliderStyle} title="Letter spacing"
      />
      <span style={valStyle}>{letterSpacing}px</span>

      <Divider />

      {/* ── Reading Tools ── */}
      <Label>Tools</Label>
      {[
        { label: 'Syllable', checked: syllableMode,  action: toggleSyllableMode },
        { label: 'Phonics',  checked: phonicsMode,   action: togglePhonicsMode  },
        { label: '📏 Ruler', checked: readingRuler,  action: toggleReadingRuler },
      ].map(({ label, checked, action }) => (
        <label
          key={label}
          style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            cursor: 'pointer', fontSize: '0.75rem', color: checked ? '#a5b4fc' : '#e2e8f0',
            whiteSpace: 'nowrap', userSelect: 'none',
          }}
        >
          <input
            type="checkbox"
            checked={checked}
            onChange={() => dispatch(action())}
            style={{ accentColor: '#6366f1', cursor: 'pointer' }}
          />
          {label}
        </label>
      ))}

      {/* ── Ruler height slider (only when ruler is on) ── */}
      {readingRuler && (
        <>
          <input type="range" min="40" max="160" step="10" value={rulerHeight}
            onChange={e => dispatch(setRulerHeight(Number(e.target.value)))}
            style={{ ...sliderStyle, width: '52px' }}
          />
          <span style={valStyle}>{rulerHeight}px</span>
        </>
      )}
    </div>
  );
};

export default FullscreenBar;
