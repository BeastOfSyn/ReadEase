import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import documentsReducer from './slices/documentsSlice';
import uiReducer from './slices/uiSlice';

export default configureStore({
  reducer: {
    user: userReducer,
    documents: documentsReducer,
    ui: uiReducer,
  },
});
