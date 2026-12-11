import axios from 'axios';

const baseUrl = (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

const api = axios.create({
    baseURL: baseUrl,
    withCredentials: true,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;