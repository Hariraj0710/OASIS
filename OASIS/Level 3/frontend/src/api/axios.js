import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// userApi: for every request made from the user-facing part of the app.
export const userApi = axios.create({ baseURL: BASE_URL });
userApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// adminApi: for every request made from the admin panel.
export const adminApi = axios.create({ baseURL: BASE_URL });
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default userApi;
