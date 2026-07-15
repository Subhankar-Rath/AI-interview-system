import { useState, useRef } from 'react'
import { resumeAPI } from '../../lib/api'
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

export default function ResumeUpload({ onUploadComplete }) {
    const [uploading, setUploading] = useState(false)
    const [error, setError]         = useState('')
    const [parsed, setParsed]       = useState(null)
    const [fileName, setFileName]   = useState('')
    const [dragActive, setDragActive] = useState(false)
    const inputRef = useRef()

    const handleFile = async (file) => {
        if (!file) return
        setError('')
        setUploading(true)
        setFileName(file.name)
        try {
            const result = await resumeAPI.upload(file)
            setParsed(result.parsed)
            onUploadComplete?.(result.resume_id, result.parsed)
        } catch (err) {
            setError(err.message)
        } finally {
            setUploading(false)
        }
    }

    const onDrop = (e) => {
        e.preventDefault()
        setDragActive(false)
        const file = e.dataTransfer.files?.[0]
        if (file) handleFile(file)
    }

    const onChange = (e) => {
        const file = e.target.files?.[0]
        if (file) handleFile(file)
    }

    return (
        <div style={{ maxWidth: '600px', width: '100%' }}>
            {/* Drag Zone */}
            <div
                onDragOver={e => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                style={{
                    background: '#0d1117',
                    border: parsed ? '2px solid #3fb950' : dragActive ? '2px dashed #58a6ff' : '2px dashed #30363d',
                    borderRadius: '12px',
                    padding: '32px',
                    textAlign: 'center',
                    cursor: uploading ? 'default' : 'pointer',
                    transition: 'all 0.2s',
                }}
                className="group"
            >
                <input ref={inputRef} type="file" accept=".pdf,.docx,.doc" style={{ display: 'none' }} onChange={onChange} disabled={uploading} />
                
                {uploading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#e6edf3' }}>
                        <Loader2 className="animate-spin" size={32} style={{ color: '#58a6ff' }} />
                        <p style={{ fontSize: '14px', fontWeight: '500' }}>Extracting and parsing resume data…</p>
                        <p style={{ fontSize: '11px', color: '#8b949e' }}>Converting: {fileName}</p>
                    </div>
                ) : parsed ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#e6edf3' }}>
                        <CheckCircle size={32} style={{ color: '#3fb950' }} />
                        <p style={{ fontSize: '15px', fontWeight: '600' }}>Resume Processed Successfully!</p>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {parsed.name && <span style={pillStyle}>👤 {parsed.name}</span>}
                            {parsed.skills?.length > 0 && <span style={pillStyle}>🛠️ {parsed.skills.length} Skills</span>}
                            {parsed.projects?.length > 0 && <span style={pillStyle}>📁 {parsed.projects.length} Projects</span>}
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#e6edf3' }}>
                        <Upload size={32} style={{ color: dragActive ? '#58a6ff' : '#8b949e' }} className="group-hover:text-primary-400 transition-colors" />
                        <p style={{ fontSize: '14px', fontWeight: '500' }}>
                            <span style={{ color: '#58a6ff' }}>Click to upload</span> or drag and drop
                        </p>
                        <p style={{ fontSize: '11px', color: '#8b949e' }}>PDF or DOCX, max 5MB</p>
                    </div>
                )}
            </div>

            {error && (
                <div style={{
                    marginTop: '12px', background: '#3d1c1c', border: '1px solid #f8514966', 
                    borderRadius: '8px', padding: '10px 14px', color: '#f85149', fontSize: '13px', 
                    display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}
        </div>
    )
}

const pillStyle = {
    background: 'rgba(56, 139, 253, 0.15)',
    border: '1px solid rgba(56, 139, 253, 0.4)',
    color: '#58a6ff',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '500'
}
