import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    LayoutDashboard, Upload, MapPin, Users,
    ShieldCheck, LogOut, Menu, X, ChevronRight, Zap, Map as MapIcon
} from 'lucide-react'
import GovAIChatbot from '../components/GovAIChatbot'

const NAV = [
    { to: '/overview', icon: LayoutDashboard, label: 'Overview' },
    { to: '/upload', icon: Upload, label: 'Upload Data' },
    { to: '/booths', icon: MapPin, label: 'Booth Stats' },
    { to: '/voters', icon: Users, label: 'Voter List' },
    { to: '/simulator', icon: Zap, label: 'AI Simulator' },
    { to: '/map', icon: MapIcon, label: 'Spatial Map' },
]

export default function DashboardLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [mobileOpen, setMobileOpen] = useState(false)

    const handleLogout = () => { logout(); navigate('/login') }

    const Sidebar = ({ mobile }) => (
        <nav className={`flex flex-col h-full ${mobile ? '' : ''}`}>
            {/* Brand */}
            <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-border">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                    <p className="font-semibold text-slate-100 text-sm leading-tight truncate">Governance AI</p>
                    <p className="text-[11px] text-slate-500 truncate">Admin Portal</p>
                </div>
                {mobile && (
                    <button onClick={() => setMobileOpen(false)} className="ml-auto text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Nav links */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {NAV.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        onClick={() => mobile && setMobileOpen(false)}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1">{label}</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                    </NavLink>
                ))}
            </div>

            {/* User */}
            <div className="px-3 py-4 border-t border-surface-border">
                <div className="flex items-center gap-3 px-3 py-2 rounded-xl mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary-600/40 border border-primary-500/30 flex items-center justify-center text-xs font-bold text-primary-300 shrink-0">
                        {user?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{user?.fullName || 'Admin'}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="btn-ghost w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
        </nav>
    )

    return (
        <div className="flex h-screen overflow-hidden bg-surface">
            {/* Desktop sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-surface-card border-r border-surface-border shrink-0">
                <Sidebar />
            </aside>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
                    <aside className="relative z-10 flex flex-col w-64 bg-surface-card border-r border-surface-border">
                        <Sidebar mobile />
                    </aside>
                </div>
            )}

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile header */}
                <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-surface-card border-b border-surface-border">
                    <button onClick={() => setMobileOpen(true)} className="text-slate-400 hover:text-white">
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-primary-400" />
                        <span className="font-semibold text-sm text-slate-100">Governance AI</span>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 relative">
                    <Outlet />
                </main>
            </div>

            {/* Global Chatbot */}
            <GovAIChatbot />
        </div>
    )
}
