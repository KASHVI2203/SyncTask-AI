import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getItem, setItem } from '../storage/secureStorage';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'web' ? 'http://localhost:4000' : Constants.expoConfig?.extra?.apiUrl) ||
  'http://10.0.2.2:4000';

export const apiClient = axios.create({ baseURL: API_URL });

let refreshInFlight: Promise<string> | null = null;

async function doRefresh(): Promise<string> {
  const refreshToken = await getItem('refreshToken');
  const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
  await setItem('accessToken', data.accessToken);
  await setItem('refreshToken', data.refreshToken);
  return data.accessToken;
}

apiClient.interceptors.request.use(async (config) => {
  const accessToken = await getItem('accessToken');
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshInFlight = refreshInFlight || doRefresh();
      const accessToken = await refreshInFlight;
      refreshInFlight = null;
      original.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(original);
    }
    return Promise.reject(error);
  }
);

export { API_URL };
