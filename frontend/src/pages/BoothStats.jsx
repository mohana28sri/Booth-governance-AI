import React, { useEffect, useState } from 'react'
import { MapPin, Users, TrendingUp, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import api from '../lib/api'

const DEMO_BOOTHS = [
    { booth_id: 'BOOTH001', booth_name: 'Community Center North', constituency_name: 'North District 1', actual_voter_count: 500 },
    { booth_id: 'BOOTH002', booth_name: 'School Building North', constituency_name: 'North District 1', actual_voter_count: 450 },
    { booth_id: 'BOOTH003', booth_name: 'Town Hall South', constituency_name: 'South District 1', actual_voter_count: 600 },
    { booth_id: 'BOOTH004', booth_name: 'Library East', constituency_name: 'East District 1', actual_voter_count: 400 },
]

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
        <div className="card !p-3 text-xs shadow-xl">
            <p className="text-slate-400 mb-1">{label}</p>
            {payload.map((p, i) => <p key={i} style={{ color: p.fill }}>{p.dataKey}: <strong>{p.value}</strong></p>)}
        </div>
    )
}

function BoothRow({ booth }) {
    const [open, setOpen] = useState(false)
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(false)

    const toggle = async () => {
        if (!open && !stats) {
            setLoading(true)
            try {
                const { data } = await api.get(`/booths/${booth.booth_id}/statistics`)
                setStats(data.data)
            } catch {
                setStats({ error: true })
            } finally {
                setLoading(false)
            }
        }
        setOpen(v => !v)
    }

    const s = stats?.statistics || {}
    const ageData = [
        { group: '18–25', count: +s.age_18_25 || 0 },
        { group: '26–35', count: +s.age_26_35 || 0 },
        { group: '36–45', count: +s.age_36_45 || 0 },
        { group: '46–60', count: +s.age_46_60 || 0 },
        { group: '60+', count: +s.age_60_plus || 0 },
    ]

    return (
        <div className="card !p-0 overflow-hidden">
            {/* Row header */}
            <button
                onClick={toggle}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-surface-border/20 transition-colors"
            >
                <div className="w-10 h-10 rounded-xl bg-primary-900/50 border border-primary-700/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-200 truncate">{booth.booth_name || booth.booth_id}</p>
                    <p className="text-xs text-slate-500">{booth.constituency_name || 'Unknown constituency'}</p>
                </div>
                <div className="flex items-center gap-6 text-sm text-slate-400 shrink-0">
                    <span className="hidden sm:flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> {(+booth.actual_voter_count || 0).toLocaleString()} voters
                    </span>
                    {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
            </button>

            {/* Expanded stats */}
            {open && (
                <div className="border-t border-surface-border p-5 animate-fade-in">
                    {loading ? (
                        <div className="flex items-center gap-2 text-slate-500 text-sm">
                            <Loader2 className="w-4 h-4 animate-spin" /> Loading statistics…
                        </div>
                    ) : stats?.error ? (
                        <p className="text-slate-500 text-sm">Could not load statistics for this booth.</p>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Summary numbers */}
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Total Voters', value: (+s.total_voters || 0).toLocaleString() },
                                    { label: 'Male', value: (+s.male_count || 0).toLocaleString(), color: 'text-blue-300' },
                                    { label: 'Female', value: (+s.female_count || 0).toLocaleString(), color: 'text-pink-300' },
                                    { label: 'Avg Age', value: s.average_age ? Math.round(+s.average_age) : '—' },
                                ].map(item => (
                                    <div key={item.label} className="bg-surface rounded-xl p-3 border border-surface-border text-center">
                                        <p className={`text-xl font-bold tabular-nums ${item.color || 'text-slate-100'}`}>{item.value}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{item.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Age chart */}
                            <div>
                                <p className="text-xs text-slate-400 font-medium mb-2">Age Breakdown</p>
                                <ResponsiveContainer width="100%" height={130}>
                                    <BarChart data={ageData} barCategoryGap="35%">
                                        <XAxis dataKey="group" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                                        <YAxis hide />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                                        <Bar dataKey="count" name="Voters" radius={[4, 4, 0, 0]}>
                                            {ageData.map((_, i) => <Cell key={i} fill={['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'][i]} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default function BoothStats() {
    const [booths, setBooths] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/booths')
            .then(r => setBooths(r.data.data?.length ? r.data.data : DEMO_BOOTHS))
            .catch(() => { setBooths(DEMO_BOOTHS); setError('Backend unreachable — showing demo data.') })
            .finally(() => setLoading(false))
    }, [])

    return (
        <div className="space-y-5 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-slate-100">Booth Statistics</h1>
                <p className="text-sm text-slate-500 mt-1">Click any booth to expand detailed demographic statistics.</p>
            </div>

            {error && (
                <div className="rounded-xl bg-yellow-900/30 border border-yellow-700/40 text-yellow-300 text-sm px-4 py-3">
                    ⚠️ {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center gap-2 text-slate-400 py-10 justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading booths…
                </div>
            ) : (
                <div className="space-y-3">
                    {booths.map(b => <BoothRow key={b.booth_id} booth={b} />)}
                </div>
            )}
        </div>
    )
}
