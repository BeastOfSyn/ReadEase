import { api } from './api';

export const listAnnotations = (search = '') =>
  api.get('/annotations', { params: search ? { search } : {} });

export const createAnnotation = (data) =>
  api.post('/annotations', data);

export const getAnnotation = (id) =>
  api.get(`/annotations/${id}`);

export const updateAnnotation = (id, data) =>
  api.put(`/annotations/${id}`, data);

export const deleteAnnotation = (id) =>
  api.delete(`/annotations/${id}`);
