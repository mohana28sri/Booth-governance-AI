import React, { useEffect, useState } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts'
import { Users, MapPin, Building2, TrendingUp, Upload, Loader2 } from 'lucide-react'
import api from '../lib/api'

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff']

function StatCard({ icon: Icon, label, value, sub, color = 'primary' }) {
    return (
        <div className="stat-card flex items-start gap-4 glass">
            <div className={`w-11 h-11 rounded-xl bg-${color}-900/50 border border-${color}-700/30 flex items-center justify-center shrink-0 animate-float`}>
                <Icon className={`w-5 h-5 text-${color}-400`} />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
                <p className="text-2xl font-bold text-slate-100 mt-0.5 tabular-nums">
                    {value ?? <span className="text-slate-600 text-base">—</span>}
                </p>
                {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
            </div>
        </div>
    )
}

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
        <div className="card !p-3 text-xs shadow-xl">
            <p className="text-slate-400 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.fill || p.stroke }}>{p.name}: <strong>{p.value}</strong></p>
            ))}
        </div>
    )
}

export default function Overview() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/booths/dashboard/overview')
            .then(r => setData(r.data.data))
            .catch(() => setError('Could not load dashboard data. Make sure the backend is running.'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div className="flex items-center justify-center h-64 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading dashboard…</span>
        </div>
    )

    // Demo/fallback data when backend isn't reachable
    const ov = data?.overview || {}
    const ageDist = data?.ageDistribution
        ? [
            { name: '18–25', value: +ov?.age_18_25 || 0 },
            { name: '26–35', value: +ov?.age_26_35 || 0 },
            { name: '36–45', value: +ov?.age_36_45 || 0 },
            { name: '46–60', value: +ov?.age_46_60 || 0 },
            { name: '60+', value: +ov?.age_60_plus || 0 },
        ]
        : [
            { name: '18–25', value: 1200 },
            { name: '26–35', value: 2800 },
            { name: '36–45', value: 2100 },
            { name: '46–60', value: 1800 },
            { name: '60+', value: 900 },
        ]

    const genderData = [
        { name: 'Male', value: +(ov?.total_male || 4500) },
        { name: 'Female', value: +(ov?.total_female || 4200) },
    ]

    const topBooths = data?.topBooths?.length
        ? data.topBooths.map(b => ({ name: b.booth_id, voters: +b.voter_count }))
        : [
            { name: 'BOOTH001', voters: 500 },
            { name: 'BOOTH002', voters: 450 },
            { name: 'BOOTH003', voters: 600 },
            { name: 'BOOTH004', voters: 400 },
        ]

    const keyIssues = data?.keyIssues?.length
        ? data.keyIssues
        : [
            { key_issue: 'Infrastructure', count: 1800 },
            { key_issue: 'Education', count: 1500 },
            { key_issue: 'Economy', count: 1300 },
            { key_issue: 'Agriculture', count: 1100 },
            { key_issue: 'Healthcare', count: 900 },
        ]

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-100">Dashboard Overview</h1>
                <p className="text-sm text-slate-500 mt-1">Booth-level voter demographics at a glance</p>
            </div>

            {error && (
                <div className="rounded-xl bg-yellow-900/30 border border-yellow-700/40 text-yellow-300 text-sm px-4 py-3">
                    ⚠️ {error} — showing demo data.
                </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon={Users} label="Total Voters" value={(+ov?.total_voters || 8700).toLocaleString()} sub="across all booths" />
                <StatCard icon={MapPin} label="Active Booths" value={ov?.total_booths || 4} sub="registered booths" />
                <StatCard icon={Building2} label="Constituencies" value={ov?.total_constituencies || 3} sub="covered areas" />
                <StatCard icon={TrendingUp} label="Avg. Voter Age" value={ov?.average_age ? Math.round(+ov.average_age) : 38} sub="years" />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Age distribution bar chart */}
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-200 mb-4">Age Distribution</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={ageDist} barCategoryGap="35%">
                            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                            <Bar dataKey="value" name="Voters" fill="#6366f1" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Gender pie chart */}
                <div className="card glass">
                    <h2 className="text-base font-semibold text-slate-200 mb-4">Gender Split</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={genderData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                {genderData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top booths */}
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-200 mb-4">Top Booths by Voters</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={topBooths} layout="vertical" barCategoryGap="30%">
                            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                            <Bar dataKey="voters" name="Voters" fill="#818cf8" radius={[0, 6, 6, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Key issues */}
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-200 mb-3">Top Key Issues</h2>
                    <div className="space-y-2.5">
                        {keyIssues.slice(0, 5).map((item, i) => {
                            const max = keyIssues[0]?.count || 1
                            const pct = Math.round((item.count / max) * 100)
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                                        <span>{item.key_issue}</span>
                                        <span>{(+item.count).toLocaleString()}</span>
                                    </div>
                                    <div className="h-1.5 bg-surface-border rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-primary-600 to-indigo-400 rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Recent uploads */}
            {data?.recentUploads?.length > 0 && (
                <div className="card">
                    <h2 className="text-base font-semibold text-slate-200 mb-3">Recent Uploads</h2>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>File</th><th>Records</th><th>Success</th><th>Failed</th><th>Status</th><th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.recentUploads.map(u => (
                                <tr key={u.id}>
                                    <td className="text-slate-200">{u.filename}</td>
                                    <td>{u.total_records}</td>
                                    <td className="text-green-400">{u.successful_records}</td>
                                    <td className="text-red-400">{u.failed_records}</td>
                                    <td>
                                        <span className={`badge-primary ${u.status === 'completed' ? 'text-green-300' : u.status === 'failed' ? 'text-red-300' : ''}`}>
                                            {u.status}
                                        </span>
                                    </td>
                                    <td className="text-slate-500">{new Date(u.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
