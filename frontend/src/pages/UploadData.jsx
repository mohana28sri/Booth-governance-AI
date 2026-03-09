import React, { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle2, XCircle, Loader2, AlertCircle, Clock } from 'lucide-react'
import api from '../lib/api'

function FileDropzone({ onFile, disabled }) {
    const inputRef = useRef(null)
    const [dragging, setDragging] = useState(false)

    const handleDrop = (e) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) onFile(file)
    }

    return (
        <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !disabled && inputRef.current?.click()}
            className={`
        border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
        ${dragging ? 'border-primary-500 bg-primary-900/20' : 'border-surface-border hover:border-primary-600/60 hover:bg-surface-border/20'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={e => onFile(e.target.files[0])}
                disabled={disabled}
            />
            <Upload className="w-10 h-10 mx-auto text-primary-400 mb-3" />
            <p className="text-slate-200 font-medium">Drop your CSV file here</p>
            <p className="text-slate-500 text-sm mt-1">or click to browse · Max 10 MB</p>
        </div>
    )
}

function StatusBadge({ status }) {
    const map = {
        processing: { color: 'text-yellow-300 bg-yellow-900/30 border-yellow-700/40', icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> },
        completed: { color: 'text-green-300  bg-green-900/30  border-green-700/40', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
        failed: { color: 'text-red-300    bg-red-900/30    border-red-700/40', icon: <XCircle className="w-3.5 h-3.5" /> },
    }
    const { color, icon } = map[status] || map.processing
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${color}`}>
            {icon} {status}
        </span>
    )
}

export default function UploadData() {
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState(null)
    const [error, setError] = useState('')
    const [history, setHistory] = useState([])
    const [histLoading, setHistLoading] = useState(false)

    const loadHistory = () => {
        setHistLoading(true)
        api.get('/voters/uploads/history')
            .then(r => setHistory(r.data.data || []))
            .catch(() => { })
            .finally(() => setHistLoading(false))
    }

    React.useEffect(() => { loadHistory() }, [])

    const handleUpload = async () => {
        if (!file) return
        setUploading(true)
        setError('')
        setResult(null)

        const formData = new FormData()
        formData.append('file', file)

        try {
            const { data } = await api.post('/voters/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            setResult(data.data)
            loadHistory()
        } catch (err) {
            setError(err?.response?.data?.error || 'Upload failed. Please try again.')
        } finally {
            setUploading(false)
        }
    }

    const handleClear = () => { setFile(null); setResult(null); setError('') }

    return (
        <div className="space-y-6 animate-slide-up max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-slate-100">Upload Voter Data</h1>
                <p className="text-sm text-slate-500 mt-1">Upload a CSV file with voter records. Additional columns beyond the 12 core fields are detected automatically.</p>
            </div>

            {/* Core fields info */}
            <div className="card !p-4 border-primary-700/30 bg-primary-900/10">
                <div className="flex gap-2">
                    <AlertCircle className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-primary-300">Expected core CSV columns</p>
                        <p className="text-xs text-slate-400 mt-1 font-mono leading-relaxed">
                            voter_id · name · age · gender · occupation · income · booth_id · address · constituency · education · phone · key_issue
                        </p>
                    </div>
                </div>
            </div>

            {/* Upload area */}
            {!result ? (
                <div className="card space-y-4">
                    <FileDropzone onFile={setFile} disabled={uploading} />

                    {file && (
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface border border-surface-border">
                            <FileText className="w-5 h-5 text-primary-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                                <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                            </div>
                            <button onClick={handleClear} className="text-slate-500 hover:text-red-400 transition-colors">
                                <XCircle className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl bg-red-900/30 border border-red-700/40 text-red-300 text-sm px-4 py-3">
                            {error}
                        </div>
                    )}

                    <button
                        id="upload-submit-btn"
                        onClick={handleUpload}
                        disabled={!file || uploading}
                        className="btn-primary w-full py-3"
                    >
                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        {uploading ? 'Processing…' : 'Upload & Process'}
                    </button>
                </div>
            ) : (
                /* Result card */
                <div className="card space-y-5 animate-fade-in">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-green-400" />
                        <h2 className="text-lg font-semibold text-slate-100">Upload Complete</h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: 'Total Records', value: result.totalRecords, color: 'text-slate-200' },
                            { label: 'Imported', value: result.successCount, color: 'text-green-400' },
                            { label: 'Skipped', value: result.failCount, color: 'text-red-400' },
                            { label: 'Extra Columns', value: result.dynamicColumns?.length || 0, color: 'text-primary-300' },
                        ].map(s => (
                            <div key={s.label} className="bg-surface rounded-xl p-3 border border-surface-border text-center">
                                <p className={`text-2xl font-bold tabular-nums ${s.color}`}>{s.value}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                            </div>
                        ))}
                    </div>

                    {result.dynamicColumns?.length > 0 && (
                        <div className="bg-surface rounded-xl p-4 border border-surface-border">
                            <p className="text-xs text-slate-400 font-medium mb-1">Auto-detected extra columns</p>
                            <div className="flex flex-wrap gap-1.5">
                                {result.dynamicColumns.map(c => (
                                    <span key={c} className="badge-primary">{c}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {result.errors?.length > 0 && (
                        <div className="bg-surface rounded-xl p-4 border border-red-700/30 space-y-1">
                            <p className="text-xs text-red-400 font-medium mb-2">First {result.errors.length} row errors</p>
                            {result.errors.map((e, i) => (
                                <p key={i} className="text-xs text-slate-400">Row {e.row}: {e.errors.join(', ')}</p>
                            ))}
                        </div>
                    )}

                    <button onClick={handleClear} className="btn-ghost">Upload another file</button>
                </div>
            )}

            {/* Upload history */}
            <div className="card">
                <h2 className="text-base font-semibold text-slate-200 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" /> Upload History
                </h2>
                {histLoading ? (
                    <div className="flex items-center gap-2 text-slate-500 text-sm py-4">
                        <Loader2 className="w-4 h-4 animate-spin" /> Loading…
                    </div>
                ) : history.length === 0 ? (
                    <p className="text-slate-500 text-sm py-4 text-center">No uploads yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="data-table">
                            <thead><tr><th>File</th><th>Total</th><th>OK</th><th>Error</th><th>Status</th><th>Date</th></tr></thead>
                            <tbody>
                                {history.map(h => (
                                    <tr key={h.id}>
                                        <td className="text-slate-200 font-medium">{h.filename}</td>
                                        <td>{h.total_records}</td>
                                        <td className="text-green-400">{h.successful_records}</td>
                                        <td className="text-red-400">{h.failed_records}</td>
                                        <td><StatusBadge status={h.status} /></td>
                                        <td className="text-slate-500">{new Date(h.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
