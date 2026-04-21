import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setTheme, setFontFamily,
  toggleSyllableMode, togglePhonicsMode, toggleReadingRuler,
  setRulerHeight, setLineSpacing, setLetterSpacing,
  zoomIn, zoomOut, resetZoom,
} from '../../slices/uiSlice';

const DyslexiaToolbar = () => {
  const dispatch = useDispatch();
  const theme = useSelector(state => state.ui?.theme);
  const fontFamily = useSelector(state => state.ui?.fontFamily);
  const syllableMode = useSelector(state => state.ui?.syllableMode);
  const phonicsMode = useSelector(state => state.ui?.phonicsMode);
  const readingRuler = useSelector(state => state.ui?.readingRuler);
  const rulerHeight = useSelector(state => state.ui?.rulerHeight || 80);
  const lineSpacing = useSelector(state => state.ui?.lineSpacing || 1.8);
  const letterSpacing = useSelector(state => state.ui?.letterSpacing || 0);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{
      position: 'fixed',
      right: '20px',
      bottom: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '10px'
    }}>
      {isOpen && (
        <div className="glass-box" style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Accessibility Tools</h3>
          
          <div>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Text Size</p>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button className="btn-glass" onClick={() => dispatch(zoomOut())}>A-</button>
              <button className="btn-glass" onClick={() => dispatch(resetZoom())}>A</button>
              <button className="btn-glass" onClick={() => dispatch(zoomIn())}>A+</button>
            </div>
          </div>

          <div>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Color Theme</p>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              <button className={`btn-glass ${theme === 'cream' ? 'btn-primary' : ''}`} onClick={() => dispatch(setTheme('cream'))}>Cream</button>
              <button className={`btn-glass ${theme === 'pastel' ? 'btn-primary' : ''}`} onClick={() => dispatch(setTheme('pastel'))}>Pastel</button>
              <button className={`btn-glass ${theme === 'dark' ? 'btn-primary' : ''}`} onClick={() => dispatch(setTheme('dark'))}>Dark</button>
            </div>
          </div>

          <div>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Font</p>
            <select className="input-field" value={fontFamily} onChange={(e) => dispatch(setFontFamily(e.target.value))}>
              <option value="Inter">Inter</option>
              <option value="OpenDyslexic">OpenDyslexic</option>
              <option value="Comic Sans">Comic Sans</option>
            </select>
          </div>

          {/* ── Spacing Controls ── */}
          <div>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Spacing</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Line height: <strong>{lineSpacing}×</strong>
                </p>
                <input
                  type="range" min="1.2" max="3.0" step="0.2" value={lineSpacing}
                  onChange={(e) => dispatch(setLineSpacing(Number(e.target.value)))}
                  style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                />
              </div>
              <div>
                <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Letter spacing: <strong>{letterSpacing}px</strong>
                </p>
                <input
                  type="range" min="0" max="6" step="1" value={letterSpacing}
                  onChange={(e) => dispatch(setLetterSpacing(Number(e.target.value)))}
                  style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>

          <div>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Reading Tools</p>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: '5px' }}>
              <input type="checkbox" checked={syllableMode} onChange={() => dispatch(toggleSyllableMode())} />
              Syllable Separator
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: '5px' }}>
              <input type="checkbox" checked={phonicsMode} onChange={() => dispatch(togglePhonicsMode())} />
              Phonics Highlight
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
              <input type="checkbox" checked={readingRuler} onChange={() => dispatch(toggleReadingRuler())} />
              Reading Ruler Focus
            </label>
            {readingRuler && (
              <div style={{ marginTop: '8px' }}>
                <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Focus band height: <strong>{rulerHeight}px</strong>
                </p>
                <input
                  type="range"
                  min="40"
                  max="160"
                  step="10"
                  value={rulerHeight}
                  onChange={(e) => dispatch(setRulerHeight(Number(e.target.value)))}
                  style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                />
              </div>
            )}
          </div>
        </div>
      )}
      <button className="btn-primary" style={{ borderRadius: '50%', width: '60px', height: '60px', fontSize: '1.5rem', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }} onClick={() => setIsOpen(!isOpen)}>
        Aa
      </button>
    </div>
  );
};

export default DyslexiaToolbar;
