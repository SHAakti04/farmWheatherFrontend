// api.js - small wrapper for backend calls
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export async function fetchWeather(location) {
  const res = await axios.get(`${API_BASE}/api/weather`, { params: { q: location } });
  return res.data;
}

export async function fetchSearches() {
  const res = await axios.get(`${API_BASE}/api/searches`);
  return res.data;
}
