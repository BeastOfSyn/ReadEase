import axios from 'axios';

const instance = axios.create({
  baseURL:
    import.meta.env.MODE === 'development'
      ? 'http://localhost:5000'
      : 'https://readease.herokuapp.com',
  withCredentials: true,
});

export const get_ttf = () => {
  return instance.get('/service/get_ttf');
};

export const generate_ttf = request => {
  return instance.post('/service/generate_ttf', request);
};

export const generate_ttf_from_pdf = request => {
  return instance.post('/service/generate_ttf_from_pdf', request);
};

