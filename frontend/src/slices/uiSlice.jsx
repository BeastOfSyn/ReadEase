import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  fontSizeMultiplier: 1.0,
  theme: 'cream',
  fontFamily: 'Inter',
  syllableMode: false,
  phonicsMode: false,
  readingRuler: false,
  rulerHeight: 80,
  lineSpacing: 1.8,
  letterSpacing: 0,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    zoomIn: state => {
      if (state.fontSizeMultiplier < 2.5) state.fontSizeMultiplier += 0.1;
    },
    zoomOut: state => {
      if (state.fontSizeMultiplier > 0.8) state.fontSizeMultiplier -= 0.1;
    },
    resetZoom: state => {
      state.fontSizeMultiplier = 1.0;
    },
    setTheme: (state, action) => { state.theme = action.payload; },
    setFontFamily: (state, action) => { state.fontFamily = action.payload; },
    toggleSyllableMode: state => { state.syllableMode = !state.syllableMode; },
    togglePhonicsMode: state => { state.phonicsMode = !state.phonicsMode; },
    toggleReadingRuler: state => { state.readingRuler = !state.readingRuler; },
    setRulerHeight: (state, action) => { state.rulerHeight = action.payload; },
    setLineSpacing: (state, action) => { state.lineSpacing = action.payload; },
    setLetterSpacing: (state, action) => { state.letterSpacing = action.payload; },
  },
});

export const {
  zoomIn, zoomOut, resetZoom,
  setTheme, setFontFamily,
  toggleSyllableMode, togglePhonicsMode,
  toggleReadingRuler, setRulerHeight,
  setLineSpacing, setLetterSpacing,
} = uiSlice.actions;
export default uiSlice.reducer;
