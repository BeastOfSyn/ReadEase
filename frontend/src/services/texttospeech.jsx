import axios from 'axios';

const instance = axios.create({
  baseURL:
    import.meta.env.MODE === 'development'
      ? 'http://localhost:5000'
      : 'https://readease.herokuapp.com',
  withCredentials: true,
});

export const synthesize_speech = request => {
  return instance.post('/texttospeech/synthesize_speech', request);
};
