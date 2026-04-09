import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import ttfReducer from './slices/ttfSlice';
import documentsReducer from './slices/documentsSlice';
import uiReducer from './slices/uiSlice';

export default configureStore({
  reducer: {
    user: userReducer,
    ttf: ttfReducer,
    documents: documentsReducer,
    ui: uiReducer,
  },
});
