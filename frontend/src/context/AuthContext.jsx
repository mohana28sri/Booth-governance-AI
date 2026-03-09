import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const stored = localStorage.getItem('gov_user')
        if (stored) {
            try { setUser(JSON.parse(stored)) } catch (_) { }
        }
        setLoading(false)
    }, [])

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        localStorage.setItem('gov_token', data.data.token)
        localStorage.setItem('gov_user', JSON.stringify(data.data.user))
        setUser(data.data.user)
        return data.data.user
    }

    const logout = () => {
        localStorage.removeItem('gov_token')
        localStorage.removeItem('gov_user')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
