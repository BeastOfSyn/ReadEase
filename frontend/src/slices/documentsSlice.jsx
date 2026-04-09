import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as textApi from '../services/text';

const initialState = {
  documents: [],
  currentDocument: null,
  status: 'idle',
  error: null,
};

export const fetchDocuments = createAsyncThunk(
  'documents/fetch',
  async (_, { rejectWithValue }) => {
    const res = await textApi.listDocuments();
    return res.data;
  },
  { rejectWithValue: true }
);

export const fetchDocument = createAsyncThunk(
  'documents/fetchOne',
  async (id, { rejectWithValue }) => {
    const res = await textApi.getDocument(id);
    return res.data;
  },
  { rejectWithValue: true }
);

export const simplifyText = createAsyncThunk(
  'documents/simplifyText',
  async ({ text, level }, { rejectWithValue }) => {
    const res = await textApi.simplifyText(text, level);
    return res.data;
  },
  { rejectWithValue: true }
);

export const simplifyPdf = createAsyncThunk(
  'documents/simplifyPdf',
  async ({ file, level }, { rejectWithValue }) => {
    const res = await textApi.simplifyPdf(file, level);
    return res.data;
  },
  { rejectWithValue: true }
);

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearCurrent: state => {
      state.currentDocument = null;
    },
  },
  extraReducers: {
    [fetchDocuments.pending]: state => {
      state.status = 'loading';
    },
    [fetchDocuments.fulfilled]: (state, { payload }) => {
      state.documents = Array.isArray(payload) ? payload : [];
      state.status = 'success';
    },
    [fetchDocuments.rejected]: (state, { payload }) => {
      state.status = 'failure';
      state.error = payload?.message;
    },
    [fetchDocument.pending]: state => {
      state.status = 'loading';
    },
    [fetchDocument.fulfilled]: (state, { payload }) => {
      state.currentDocument = payload;
      state.status = 'success';
    },
    [fetchDocument.rejected]: (state, { payload }) => {
      state.status = 'failure';
      state.error = payload?.message;
    },
    [simplifyText.pending]: state => {
      state.status = 'loading';
    },
    [simplifyText.fulfilled]: (state, { payload }) => {
      state.currentDocument = { ...payload, id: payload.document_id };
      const newDoc = {
        id: payload.document_id,
        original_preview: payload.original?.slice(0, 200) + '...',
        created_at: new Date().toISOString(),
      };
      state.documents = [newDoc, ...state.documents.filter(d => d.id !== newDoc.id)];
      state.status = 'success';
    },
    [simplifyText.rejected]: (state, { payload }) => {
      state.status = 'failure';
      state.error = payload?.message;
    },
    [simplifyPdf.pending]: state => {
      state.status = 'loading';
    },
    [simplifyPdf.fulfilled]: (state, { payload }) => {
      state.currentDocument = { ...payload, id: payload.document_id };
      const newDoc = {
        id: payload.document_id,
        original_preview: payload.original?.slice(0, 200) + '...',
        created_at: new Date().toISOString(),
      };
      state.documents = [newDoc, ...state.documents.filter(d => d.id !== newDoc.id)];
      state.status = 'success';
    },
    [simplifyPdf.rejected]: (state, { payload }) => {
      state.status = 'failure';
      state.error = payload?.message;
    },
  },
});

export const { clearCurrent } = documentsSlice.actions;
export default documentsSlice.reducer;
