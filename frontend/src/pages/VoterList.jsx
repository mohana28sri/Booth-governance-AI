import React, { useEffect, useState, useCallback } from 'react'
import { Search, Filter, ChevronLeft, ChevronRight, Loader2, User } from 'lucide-react'
import api from '../lib/api'

const GENDERS = ['', 'male', 'female', 'other']

export default function VoterList() {
    const [voters, setVoters] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Filters
    const [search, setSearch] = useState('')
    const [gender, setGender] = useState('')
    const [boothId, setBoothId] = useState('')
    const [ageMin, setAgeMin] = useState('')
    const [ageMax, setAgeMax] = useState('')

    // Pagination
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState({ totalCount: 0, totalPages: 1 })

    const fetchVoters = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            const params = new URLSearchParams({
                page, limit: 25,
                ...(search && { search }),
                ...(gender && { gender }),
                ...(boothId && { booth_id: boothId }),
                ...(ageMin && { age_min: ageMin }),
                ...(ageMax && { age_max: ageMax }),
            })
            const { data } = await api.get(`/voters?${params}`)
            setVoters(data.data.voters || [])
            setPagination(data.data.pagination || { totalCount: 0, totalPages: 1 })
        } catch {
            setError('Could not load voters. Make sure the backend is running.')
            setVoters([])
        } finally {
            setLoading(false)
        }
    }, [page, search, gender, boothId, ageMin, ageMax])

    useEffect(() => { fetchVoters() }, [fetchVoters])

    const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchVoters() }

    return (
        <div className="space-y-5 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-slate-100">Voter List</h1>
                <p className="text-sm text-slate-500 mt-1">Search, filter, and browse all registered voter records.</p>
            </div>

            {/* Filters */}
            <form onSubmit={handleSearch} className="card !p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            className="input pl-9"
                            placeholder="Search by name or voter ID…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <input
                        className="input"
                        placeholder="Booth ID"
                        value={boothId}
                        onChange={e => setBoothId(e.target.value)}
                    />
                    <select
                        className="input"
                        value={gender}
                        onChange={e => setGender(e.target.value)}
                    >
                        <option value="">All genders</option>
                        {GENDERS.filter(Boolean).map(g => (
                            <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <input className="input" placeholder="Age min" value={ageMin} onChange={e => setAgeMin(e.target.value)} type="number" min={18} max={120} />
                        <input className="input" placeholder="Age max" value={ageMax} onChange={e => setAgeMax(e.target.value)} type="number" min={18} max={120} />
                    </div>
                </div>
                <button type="submit" className="btn-primary mt-3">
                    <Filter className="w-4 h-4" /> Apply Filters
                </button>
            </form>

            {error && (
                <div className="rounded-xl bg-yellow-900/30 border border-yellow-700/40 text-yellow-300 text-sm px-4 py-3">
                    ⚠️ {error}
                </div>
            )}

            {/* Table */}
            <div className="card !p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 text-slate-400 py-16">
                            <Loader2 className="w-5 h-5 animate-spin" /> Loading voters…
                        </div>
                    ) : voters.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
                            <User className="w-10 h-10 opacity-30" />
                            <p className="text-sm">No voters found. Upload a CSV file to get started.</p>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Voter ID</th>
                                    <th>Name</th>
                                    <th>Age</th>
                                    <th>Gender</th>
                                    <th>Booth</th>
                                    <th>Constituency</th>
                                    <th>Occupation</th>
                                    <th>Key Issue</th>
                                    <th>Education</th>
                                </tr>
                            </thead>
                            <tbody>
                                {voters.map(v => (
                                    <tr key={v.id}>
                                        <td className="font-mono text-primary-300 text-xs">{v.voter_id}</td>
                                        <td className="text-slate-200 font-medium">{v.name}</td>
                                        <td>{v.age || '—'}</td>
                                        <td className="capitalize">{v.gender || '—'}</td>
                                        <td>
                                            <span className="badge-primary">{v.booth_id || '—'}</span>
                                        </td>
                                        <td className="text-slate-400 text-xs">{v.constituency || '—'}</td>
                                        <td className="text-slate-400">{v.occupation || '—'}</td>
                                        <td>{v.key_issue || '—'}</td>
                                        <td className="text-slate-400">{v.education || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination */}
                {!loading && voters.length > 0 && (
                    <div className="flex items-center justify-between px-5 py-3 border-t border-surface-border">
                        <p className="text-xs text-slate-500">
                            {pagination.totalCount.toLocaleString()} voters · Page {page} of {pagination.totalPages}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page <= 1}
                                className="btn-ghost !px-2 !py-1.5 disabled:opacity-30"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                                disabled={page >= pagination.totalPages}
                                className="btn-ghost !px-2 !py-1.5 disabled:opacity-30"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
