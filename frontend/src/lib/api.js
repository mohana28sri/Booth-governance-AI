import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({
    baseURL: `${API_BASE}/api`,
    headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('gov_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Global error handling
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('gov_token')
            localStorage.removeItem('gov_user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export default api
