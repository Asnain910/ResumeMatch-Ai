import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadResume, runMatch } from '../api/client';

const ACCEPTED = '.pdf,.docx,.doc,.txt';

export default function HomePage() {
    const nav = useNavigate();
    const [file, setFile] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /* —— Drag & drop —— */
    const onDrop = useCallback((e) => {
        e.preventDefault(); setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) setFile(f);
    }, []);

    const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
    const onDragLeave = () => setDragging(false);

    const onFileChange = (e) => {
        if (e.target.files[0]) setFile(e.target.files[0]);
    };

    /* —— Upload & match —— */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) { setError('Please select a resume file.'); return; }
        setError(''); setLoading(true);
        try {
            const fd = new FormData();
            fd.append('resume', file);
            const { data: up } = await uploadResume(fd);
            const resumeId = up.data.resumeId;
            // Run match against all stored JDs
            await runMatch({ resumeId });
            nav(`/results/${resumeId}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Upload failed. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page fade-in">
            {/* Hero Section */}
            <div style={{ textAlign: 'center', marginBottom: 64, paddingTop: 48 }}>
                <div style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 100, background: 'rgba(124, 58, 237, 0.08)', border: '1px solid rgba(124, 58, 237, 0.15)', marginBottom: 24, fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)' }}>
                    ✨ Rule-Based NLP · No LLMs
                </div>
                <h1><span className="gradient-text">Precision Resume</span><br />Parser & Matcher</h1>
                <p style={{ marginTop: 20, fontSize: '1.1rem', maxWidth: 600, margin: '20px auto 0', color: 'var(--text-secondary)' }}>
                    Instantly extract structured data and match candidates against job descriptions with 100% transparency.
                </p>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' }}>
                    {['PDF / DOCX / TXT', 'Skill Extraction', 'Matching Score'].map(t => (
                        <span key={t} className="badge badge-accent">{t}</span>
                    ))}
                </div>
            </div>

            {/* Upload Section */}
            <div className="card" style={{ maxWidth: 680, margin: '0 auto', padding: 40 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                    <h2 style={{ fontSize: '1.5rem', letterSpacing: '-0.02em' }}>Resume Submission</h2>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Step 1 of 2</span>
                </div>

                {error && <div className="alert alert-error">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    {error}
                </div>}

                <form onSubmit={handleSubmit}>
                    <label
                        className={`drop-zone${dragging ? ' drag-over' : ''}`}
                        onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                        htmlFor="resume-input"
                        style={{ marginBottom: 28, display: 'block' }}
                    >
                        <div className="drop-icon" style={{ marginBottom: 16 }}>
                            {file ?
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                                :
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                            }
                        </div>
                        {file ? (
                            <div className="fade-in">
                                <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: 4 }}>{file.name}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB · Ready to parse</div>
                            </div>
                        ) : (
                            <div className="fade-in">
                                <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 8, color: 'var(--text-primary)' }}>Click or drop resume file</div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Supports PDF, DOCX, and TXT up to 10 MB</div>
                            </div>
                        )}
                        <input id="resume-input" type="file" accept={ACCEPTED} onChange={onFileChange} style={{ display: 'none' }} />
                    </label>

                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', height: 56 }}>
                        {loading ? <><span className="spinner" /> Analyzing Candidate Data…</> : (
                            <>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></svg>
                                Parse & Match Resume
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Feature Highlights */}
            <div className="grid-3" style={{ marginTop: 80, marginBottom: 40 }}>
                {[
                    {
                        icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
                        title: 'Extraction Pipeline',
                        desc: 'Advanced rule-based entity extraction for contact info, skills, and experience without LLM costs or biases.'
                    },
                    {
                        icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>,
                        title: 'Section Detection',
                        desc: 'Smart logic to separate required vs. optional skills by analyzing JD structure and keyword weights.'
                    },
                    {
                        icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
                        title: 'Scoring Weights',
                        desc: 'Transparent scoring formulas that breakdown exact skill coverage, missing gaps, and salary alignment.'
                    },
                ].map(({ icon, title, desc }, idx) => (
                    <div key={title} className="card fade-in" style={{ padding: 32, animationDelay: `${idx * 0.1}s` }}>
                        <div style={{ marginBottom: 20 }}>{icon}</div>
                        <h3 style={{ marginBottom: 12 }}>{title}</h3>
                        <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
