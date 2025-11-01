import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://56064a7a-0a89-4b88-9800-fc8157058afe-00-mi6hs80tjxpq.worf.replit.dev:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  getCurrentUser: () => api.get('/auth/me/'),
};

export const tracksAPI = {
  getAll: (params) => api.get('/tracks/', { params }),
  getById: (id) => api.get(`/tracks/${id}/`),
  getPopular: () => api.get('/tracks/popular/'),
  getRecent: () => api.get('/tracks/recent/'),
  search: (query) => api.get(`/tracks/?search=${query}`),
};

export const categoriesAPI = {
  getAll: () => api.get('/categories/'),
  getById: (id) => api.get(`/categories/${id}/`),
};

export const recitersAPI = {
  getAll: (params) => api.get('/reciters/', { params }),
  getById: (id) => api.get(`/reciters/${id}/`),
  getTracks: (id) => api.get(`/reciters/${id}/tracks/`),
  getAlbums: (id) => api.get(`/reciters/${id}/albums/`),
  search: (query) => api.get(`/reciters/?search=${query}`),
};

export const albumsAPI = {
  getAll: (params) => api.get('/albums/', { params }),
  getById: (id) => api.get(`/albums/${id}/`),
  getTracks: (id) => api.get(`/albums/${id}/tracks/`),
  search: (query) => api.get(`/albums/?search=${query}`),
};

export const playlistsAPI = {
  getAll: () => api.get('/playlists/'),
  getById: (id) => api.get(`/playlists/${id}/`),
  create: (data) => api.post('/playlists/', data),
  update: (id, data) => api.put(`/playlists/${id}/`, data),
  delete: (id) => api.delete(`/playlists/${id}/`),
  addTrack: (id, trackId) => api.post(`/playlists/${id}/add_track/`, { track_id: trackId }),
  removeTrack: (id, trackId) => api.post(`/playlists/${id}/remove_track/`, { track_id: trackId }),
};

export const favoritesAPI = {
  getAll: () => api.get('/favorites/'),
  add: (trackId) => api.post('/favorites/', { track_id: trackId }),
  remove: (trackId) => api.post('/favorites/remove/', { track_id: trackId }),
};

export const historyAPI = {
  getAll: () => api.get('/history/'),
};

export const downloadsAPI = {
  getAll: () => api.get('/downloads/'),
  add: (trackId) => api.post('/downloads/', { track_id: trackId }),
};

export default api;
