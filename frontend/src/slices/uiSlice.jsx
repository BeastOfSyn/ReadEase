import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  fontSizeMultiplier: 1.0,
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
  },
});

export const { zoomIn, zoomOut, resetZoom } = uiSlice.actions;
export default uiSlice.reducer;
