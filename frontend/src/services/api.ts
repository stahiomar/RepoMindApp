import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

export const authService = {
    getAuthUrl: async () => {
        const { data } = await api.get('/auth/github');
        return data.redirectUri;
    },

    getCurrentUser: async () => {
        const { data } = await api.get('/auth/me');
        return data.data;
    },
};

export const repositoryService = {
    sync: async () => {
        const { data } = await api.post('/repositories/sync');
        return data;
    },

    getAll: async () => {
        const { data } = await api.get('/repositories');
        return data.data;
    },

    getById: async (id: string) => {
        const { data } = await api.get(`/repositories/${id}`);
        return data.data;
    },

    explain: async (id: string) => {
        const { data } = await api.get(`/repositories/${id}/explain`);
        return data.data;
    },
};

export const digestService = {
    getByRepository: async (repositoryId: string, limit?: number) => {
        const { data } = await api.get(`/digests/repository/${repositoryId}`, {
            params: { limit },
        });
        return data.data;
    },

    getById: async (id: string) => {
        const { data } = await api.get(`/digests/${id}`);
        return data.data;
    },

    generate: async (repositoryId: string) => {
        const { data } = await api.post(`/digests/repository/${repositoryId}/generate`);
        return data;
    },

    getStats: async (repositoryId: string, days?: number) => {
        const { data } = await api.get(`/digests/repository/${repositoryId}/stats`, {
            params: { days },
        });
        return data.data;
    },

    explainCommit: async (repositoryId: string, sha: string) => {
        const { data } = await api.get(`/repositories/${repositoryId}/commits/${sha}/explain`);
        return data.data;
    },
};

export default api;
