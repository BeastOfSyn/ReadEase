import { api } from './api';

export const simplifyText = (text, level = 'Medium') =>
  api.post('/text/simplify/json', { text, level });

export const simplifyPdf = (file, level = 'Medium') => {
  const formData = new FormData();
  formData.append('text', '');
  formData.append('file', file);
  formData.append('level', level);
  return api.post('/text/simplify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const listDocuments = () => api.get('/text/documents');
export const getDocument = id => api.get(`/text/documents/${id}`);
