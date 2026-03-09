import React, { useState, useEffect } from 'react'
import { Map as MapIcon, ShieldAlert, Target, Info, AlertTriangle, CheckCircle2 } from 'lucide-react'
import api from '../lib/api'

export default function GeoSpatialMap() {
    const [selectedBooth, setSelectedBooth] = useState(null)
    const [booths, setBooths] = useState([])
    const [loading, setLoading] = useState(true)

    // Mock spatial data for the hackathon demo
    const MOCK_MAP_BOOTHS = [
        { id: 'B1', name: 'Booth 01', x: 200, y: 150, risk: 'high', lead: 'Challenger', margin: '2.4%' },
        { id: 'B2', name: 'Booth 02', x: 450, y: 120, risk: 'low', lead: 'Incumbent', margin: '15.1%' },
        { id: 'B3', name: 'Booth 03', x: 300, y: 280, risk: 'medium', lead: 'Neutral', margin: '0.8%' },
        { id: 'B4', name: 'Booth 04', x: 600, y: 250, risk: 'low', lead: 'Incumbent', margin: '12.3%' },
        { id: 'B5', name: 'Booth 05', x: 150, y: 350, risk: 'high', lead: 'Challenger', margin: '4.2%' },
        { id: 'B6', name: 'Booth 06', x: 400, y: 380, risk: 'medium', lead: 'Neutral', margin: '1.2%' },
        { id: 'B7', name: 'Booth 07', x: 750, y: 180, risk: 'low', lead: 'Incumbent', margin: '8.7%' },
        { id: 'B8', name: 'Booth 08', x: 550, y: 420, risk: 'medium', lead: 'Challenger', margin: '1.5%' },
    ]

    useEffect(() => {
        // Fetch real booth data if available, otherwise use mock
        api.get('/booths')
            .then(res => {
                // In a real app, we'd map API booths to coordinates
                setBooths(MOCK_MAP_BOOTHS)
            })
            .catch(() => setBooths(MOCK_MAP_BOOTHS))
            .finally(() => setLoading(false))
    }, [])

    const getRiskColor = (risk) => {
        switch (risk) {
            case 'high': return '#f43f5e'; // red-500
            case 'medium': return '#fbbf24'; // amber-400
            case 'low': return '#10b981'; // emerald-500
            default: return '#6366f1';
        }
    }

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                        <MapIcon className="w-6 h-6 text-primary-400" />
                        Geo-Spatial Risk Map
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Spatial visualization of win probabilities and risk factors across booths.</p>
                </div>

                <div className="flex gap-2">
                    <div className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-2 text-[10px] text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-[#f43f5e]"></div> High Risk
                    </div>
                    <div className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-2 text-[10px] text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-[#fbbf24]"></div> Medium Risk
                    </div>
                    <div className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 flex items-center gap-2 text-[10px] text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-[#10b981]"></div> Safe
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Map Area */}
                <div className="lg:col-span-3 card !p-0 overflow-hidden bg-slate-950 relative min-h-[500px] border-slate-800/50 shadow-inner">
                    {/* Stylized SVG Map Background */}
                    <svg viewBox="0 0 900 600" className="w-full h-full opacity-30 pointer-events-none">
                        <path d="M100,100 Q450,50 800,100 T800,500 T100,500 Z" fill="none" stroke="#1e293b" strokeWidth="2" strokeDasharray="5,5" />
                        <circle cx="450" cy="300" r="250" fill="url(#grad1)" opacity="0.1" />
                        <defs>
                            <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                                <stop offset="0%" stopColor="#6366f1" stopOpacity="1" />
                                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                            </radialGradient>
                        </defs>
                        {/* Fake district lines */}
                        <line x1="450" y1="50" x2="450" y2="550" stroke="#1e293b" strokeWidth="1" />
                        <line x1="50" y1="300" x2="850" y2="300" stroke="#1e293b" strokeWidth="1" />
                    </svg>

                    {/* Booth Markers */}
                    <div className="absolute inset-0">
                        {booths.map(booth => (
                            <button
                                key={booth.id}
                                onClick={() => setSelectedBooth(booth)}
                                className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-4 border-slate-950 shadow-lg transition-all hover:scale-125 hover:z-10 group`}
                                style={{
                                    left: `${(booth.x / 900) * 100}%`,
                                    top: `${(booth.y / 600) * 100}%`,
                                    backgroundColor: getRiskColor(booth.risk)
                                }}
                            >
                                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 px-2 py-0.5 rounded text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-800">
                                    {booth.name}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Legend Overlay */}
                    <div className="absolute top-4 left-4 glass backdrop-blur-md p-3 rounded-xl text-[11px] text-slate-400 space-y-1">
                        <p className="font-semibold text-slate-300 mb-1">Constituency A-1</p>
                        <p>Scale: 1:50,000</p>
                        <p>Last Sync: Just now</p>
                    </div>
                </div>

                {/* Info Panel */}
                <div className="lg:col-span-1 space-y-4">
                    {selectedBooth ? (
                        <div className="card h-full animate-in fade-in slide-in-from-right-4 duration-300 glass">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 rounded-lg" style={{ backgroundColor: `${getRiskColor(selectedBooth.risk)}20` }}>
                                    <Target className="w-5 h-5" style={{ color: getRiskColor(selectedBooth.risk) }} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-100">{selectedBooth.name}</h2>
                                    <p className="text-xs text-slate-500">Spatial District ID: {selectedBooth.id}</p>
                                </div>
                            </div>

                            <div className="space-y-4 pt-2">
                                <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Predicted Lead</p>
                                    <div className="flex justify-between items-end mt-1">
                                        <p className="text-lg font-bold text-slate-100">{selectedBooth.lead}</p>
                                        <p className={`text-xs font-semibold ${selectedBooth.lead === 'Incumbent' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {selectedBooth.margin} margin
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs text-slate-400">Risk Assessment</p>
                                    <div className="flex items-center gap-2 p-2 bg-slate-900 rounded-lg border border-slate-800">
                                        {selectedBooth.risk === 'high' ? (
                                            <ShieldAlert className="w-4 h-4 text-rose-500" />
                                        ) : selectedBooth.risk === 'medium' ? (
                                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                                        ) : (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                        )}
                                        <span className="text-sm text-slate-300 capitalize">{selectedBooth.risk} Priority</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-800">
                                    <p className="text-xs text-slate-400 mb-2">AI Recommendations</p>
                                    <ul className="text-xs text-slate-500 space-y-2">
                                        <li className="flex gap-2">
                                            <div className="w-1 h-1 rounded-full bg-primary-500 mt-1.5"></div>
                                            {selectedBooth.risk === 'high'
                                                ? 'Immediate booth-level ground canvassing needed.'
                                                : 'Monitor for further demographic shifts.'}
                                        </li>
                                        <li className="flex gap-2">
                                            <div className="w-1 h-1 rounded-full bg-primary-500 mt-1.5"></div>
                                            Focus on neutralizing competitor lead in 35-45 age group.
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="card h-full flex flex-col items-center justify-center text-center p-8 opacity-50 grayscale transition-all hover:opacity-100">
                            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                                <Info className="w-8 h-8 text-slate-600" />
                            </div>
                            <h2 className="text-slate-300 font-medium">No Booth Selected</h2>
                            <p className="text-xs text-slate-500 mt-2">Click on a spatial point on the map to view detailed risk analysis.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
