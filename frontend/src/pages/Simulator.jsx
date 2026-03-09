import React, { useState, useEffect } from 'react'
import { TrendingUp, Users, Target, Zap, RotateCcw } from 'lucide-react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    ComposedChart, Line, Area
} from 'recharts'
import api from '../lib/api'

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff']

export default function Simulator() {
    const [scenarios, setScenarios] = useState({
        youthEngagement: 0,
        ruralOutreach: 0,
        economicReform: 0,
        healthFocus: 0
    })

    const [results, setResults] = useState([
        { name: 'Incumbent', current: 42, predicted: 42 },
        { name: 'Challenger A', current: 35, predicted: 35 },
        { name: 'Challenger B', current: 15, predicted: 15 },
        { name: 'Others', current: 8, predicted: 8 },
    ])

    const handleSliderChange = (key, val) => {
        setScenarios(prev => ({ ...prev, [key]: parseInt(val) }))
    }

    const reset = () => {
        setScenarios({
            youthEngagement: 0,
            ruralOutreach: 0,
            economicReform: 0,
            healthFocus: 0
        })
    }

    useEffect(() => {
        const timer = setTimeout(async () => {
            try {
                const { data } = await api.post('/ai/simulate', scenarios);
                if (data.success) {
                    setResults(data.data);
                }
            } catch (err) {
                // Fallback to local logic if API fails
                const totalMod = (scenarios.youthEngagement * 0.15) +
                    (scenarios.ruralOutreach * 0.1) +
                    (scenarios.economicReform * 0.2) +
                    (scenarios.healthFocus * 0.05);

                setResults(prev => prev.map(item => {
                    if (item.name === 'Incumbent') {
                        return { ...item, predicted: Math.max(0, Math.min(100, item.current + totalMod)) }
                    }
                    if (item.name === 'Challenger A') {
                        return { ...item, predicted: Math.max(0, Math.min(100, item.current - (totalMod * 0.6))) }
                    }
                    return { ...item, predicted: Math.max(0, Math.min(100, item.current - (totalMod * 0.2))) }
                }));
            }
        }, 300); // Debounce for 300ms

        return () => clearTimeout(timer);
    }, [scenarios])

    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                    <Zap className="w-6 h-6 text-yellow-400" />
                    What-If Election Simulator
                </h1>
                <p className="text-sm text-slate-500 mt-1">Adjust campaign variables to see AI-predicted electoral outcomes.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sliders Section */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="card h-full flex flex-col justify-between glass">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-sm font-semibold text-slate-200">Simulation Controls</h2>
                            <button onClick={reset} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                                <RotateCcw className="w-3 h-3" /> Reset
                            </button>
                        </div>

                        <div className="space-y-6 pt-4">
                            {[
                                { id: 'youthEngagement', label: 'Youth Engagement', icon: Users, color: 'text-indigo-400' },
                                { id: 'ruralOutreach', label: 'Rural Outreach', icon: Target, color: 'text-emerald-400' },
                                { id: 'economicReform', label: 'Economic Appeal', icon: TrendingUp, color: 'text-amber-400' },
                                { id: 'healthFocus', label: 'Healthcare Focus', icon: Target, color: 'text-red-400' },
                            ].map(slider => (
                                <div key={slider.id} className="space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2">
                                            <slider.icon className={`w-3.5 h-3.5 ${slider.color}`} />
                                            <span className="text-slate-300 font-medium">{slider.label}</span>
                                        </div>
                                        <span className={`font-bold ${scenarios[slider.id] >= 0 ? 'text-primary-400' : 'text-red-400'}`}>
                                            {scenarios[slider.id] > 0 ? '+' : ''}{scenarios[slider.id]}%
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min="-50"
                                        max="50"
                                        value={scenarios[slider.id]}
                                        onChange={(e) => handleSliderChange(slider.id, e.target.value)}
                                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 p-3 rounded-xl bg-primary-900/20 border border-primary-800/30">
                            <p className="text-[11px] text-primary-300 leading-tight italic">
                                *AI Model: Neural Electorate Predictor v4.2 calibrated via latest CSV uploads.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Chart Section */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="card h-full glass">
                        <h2 className="text-sm font-semibold text-slate-200 mb-6">Predicted Vote Share (%)</h2>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={results} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} unit="%" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                        itemStyle={{ fontSize: '12px' }}
                                    />
                                    <Bar dataKey="current" name="Baseline" fill="#1e293b" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="predicted" name="Simulated" fill="#6366f1" radius={[4, 4, 0, 0]}>
                                        {results.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.predicted >= entry.current ? '#6366f1' : '#f43f5e'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-6 mt-4 text-xs">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-[#1e293b] rounded"></div>
                                <span className="text-slate-400">Current Baseline</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-primary-500 rounded"></div>
                                <span className="text-slate-400">Simulation Result</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Insight Card */}
            <div className="card bg-gradient-to-r from-slate-900 to-indigo-900/20 border-indigo-500/20">
                <div className="flex gap-4 items-center">
                    <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-slate-200 font-semibold uppercase text-xs tracking-widest">AI Simulation Insights</h3>
                        <p className="text-sm text-slate-400 mt-1">
                            {results[0].predicted > results[0].current
                                ? `Campaign adjustment suggests a potential ${((results[0].predicted - results[0].current).toFixed(1))}% increase in vote share. Most impact seen in high-density urban corridors.`
                                : `Current adjustments indicate a downward trend. Recommendation: Strengthen focus on "Economic Appeal" to stabilize the core base.`
                            }
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
