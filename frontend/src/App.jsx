import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import DashboardLayout from './pages/DashboardLayout'
import Overview from './pages/Overview'
import UploadData from './pages/UploadData'
import BoothStats from './pages/BoothStats'
import VoterList from './pages/VoterList'
import Simulator from './pages/Simulator'
import GeoSpatialMap from './pages/Map'

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()
    if (loading) return (
        <div className="flex items-center justify-center h-screen bg-surface">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-500 border-t-transparent" />
        </div>
    )
    return user ? children : <Navigate to="/login" replace />
}

export default function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Navigate to="/overview" replace />} />
                    <Route path="overview" element={<Overview />} />
                    <Route path="upload" element={<UploadData />} />
                    <Route path="booths" element={<BoothStats />} />
                    <Route path="voters" element={<VoterList />} />
                    <Route path="simulator" element={<Simulator />} />
                    <Route path="map" element={<GeoSpatialMap />} />
                </Route>
                <Route path="*" element={<Navigate to="/overview" replace />} />
            </Routes>
        </AuthProvider>
    )
}
