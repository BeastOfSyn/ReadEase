import { api } from './api';

export const synthesize = (text, options = {}) =>
  api.post('/tts/synthesize', {
    text,
    voice_gender: options.voiceGender || 'female',
    speaking_rate: options.speakingRate ?? 1.0,
    document_id: options.documentId,
  });

export const exportMp3 = (text, options = {}) =>
  api.post(
    '/tts/synthesize/export',
    {
      text,
      voice_gender: options.voiceGender || 'female',
      speaking_rate: options.speakingRate ?? 1.0,
    },
    { responseType: 'blob' }
  );
