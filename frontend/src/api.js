import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API endpoints
export const apiHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};

export const apiChat = async (message, ttsEnabled = true, languageCode = 'en-IN', ttsSpeaker = 'meera') => {
  try {
    const response = await api.post('/chat', {
      message,
      tts_enabled: ttsEnabled,
      language_code: languageCode,
      tts_speaker: ttsSpeaker,
    });
    return response.data;
  } catch (error) {
    console.error('Chat request failed:', error);
    throw error;
  }
};

export const apiVoice = async (audioBlob, languageCode = 'en-IN', ttsSpeaker = 'meera') => {
  try {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('language_code', languageCode);
    formData.append('tts_speaker', ttsSpeaker);

    const response = await api.post('/voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Voice request failed:', error);
    throw error;
  }
};

export const apiReset = async () => {
  try {
    const response = await api.post('/reset');
    return response.data;
  } catch (error) {
    console.error('Reset request failed:', error);
    throw error;
  }
};

export default api;
