import { useEffect, useState } from 'react';
import { listJDs, addJD } from '../api/client';

export default function JobsPage() {
    const [jobs, setJobs] = useState([]);
    const [text, setText] = useState('');
    const [jobId, setJobId] = useState('');
    const [role, setRole] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [expanded, setExpanded] = useState({});

    const [searchTerm, setSearchTerm] = useState('');

    const load = async () => {
        try { const r = await listJDs(); setJobs(r.data.data || []); } catch { }
    };

    useEffect(() => { load(); }, []);

    const filteredJobs = jobs.filter(job =>
        (job.role || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!text.trim()) { setError('JD text is required.'); return; }
        setLoading(true); setError(''); setSuccess('');
        try {
            await addJD({ text, jobId: jobId || undefined, role: role || undefined });
            setSuccess('Job description added and parsed successfully! ✅');
            setText(''); setJobId(''); setRole('');
            load();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add JD.');
        } finally { setLoading(false); }
    };

    return (
        <div className="page fade-in">
            <div style={{ marginBottom: 64, textAlign: 'left' }}>
                <div style={{ display: 'inline-block', padding: '6px 14px', borderRadius: 8, background: 'rgba(124, 58, 237, 0.08)', border: '1px solid rgba(124, 58, 237, 0.15)', marginBottom: 16, fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Management Portal
                </div>
                <h1 style={{ marginBottom: 16, letterSpacing: '-0.03em' }}>
                    <span className="gradient-text">Job Library</span>
                </h1>
                <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', maxWidth: 600, lineHeight: 1.6, opacity: 0.9 }}>
                    Centralize and curate your job descriptions. Our rule-based NLP extracts core requirements to ensure perfect candidate alignment.
                </p>
            </div>

            <div className="grid-2" style={{ alignItems: 'flex-start', gap: 48 }}>
                {/* Add JD form */}
                <div className="card" style={{ padding: 40, position: 'sticky', top: 100 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(124, 58, 237, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>Create Job Profile</h2>
                    </div>

                    {error && <div className="alert alert-error" style={{ marginBottom: 24 }}>{error}</div>}
                    {success && <div className="alert alert-success" style={{ marginBottom: 24 }}>{success}</div>}

                    <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <div className="grid-2" style={{ gap: 20 }}>
                            <div>
                                <label>Internal Job ID</label>
                                <input value={jobId} onChange={e => setJobId(e.target.value)} placeholder="e.g. ENG-2024" />
                            </div>
                            <div>
                                <label>Target Role Title</label>
                                <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Senior Frontend" />
                            </div>
                        </div>
                        <div>
                            <label>Contextual Job Description *</label>
                            <textarea value={text} onChange={e => setText(e.target.value)} rows={12} placeholder="Paste full JD text here to extract skills and requirements…" />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', height: 56 }}>
                            {loading ? <><span className="spinner" /> Analyzing JD Requirements…</> : (
                                <>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
                                    Add & Index Description
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* JD list */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                        <h2 style={{ fontSize: '1.5rem' }}>Active Index <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({filteredJobs.length})</span></h2>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="Search by job title..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ paddingLeft: 44 }}
                            />
                            <svg
                                width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}
                            >
                                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </div>
                    </div>

                    {filteredJobs.length === 0 && (
                        <div className="card" style={{ padding: 48, textAlign: 'center', borderStyle: 'dashed' }}>
                            <p style={{ color: 'var(--text-muted)' }}>
                                {searchTerm ? `No jobs found matching "${searchTerm}"` : 'No job descriptions indexed yet.'}
                            </p>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {filteredJobs.map((job, idx) => {
                            const isOpen = expanded[job.jobId];
                            const skills = job.all_skills || [];

                            return (
                                <div key={job.jobId} className="card fade-in" style={{ padding: 0, animationDelay: `${idx * 0.05}s` }}>
                                    <div style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: 200 }}>
                                            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                                                <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>{job.jobId}</span>
                                                {job.salary && <span className="badge badge-green">💰 {job.salary}</span>}
                                                {job.yearOfExperience != null && <span className="badge badge-blue">🕒 {job.yearOfExperience}+ yrs exp</span>}
                                            </div>
                                            <div style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 4, letterSpacing: '-0.01em' }}>{job.role}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                                                {skills.length} core skills detected
                                            </div>
                                        </div>
                                        <button
                                            className={`btn ${isOpen ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                                            onClick={() => setExpanded(p => ({ ...p, [job.jobId]: !isOpen }))}
                                            style={{ height: 44, width: 44, padding: 0, justifyContent: 'center' }}
                                        >
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}><polyline points="6 9 12 15 18 9" /></svg>
                                        </button>
                                    </div>

                                    {isOpen && (
                                        <div className="fade-in" style={{ padding: '32px', borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.01)' }}>
                                            {job.aboutRole && (
                                                <div style={{ marginBottom: 24 }}>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Role Summary</div>
                                                    <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{job.aboutRole}</p>
                                                </div>
                                            )}

                                            <div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Extracted Requirements</div>
                                                <div className="tag-cloud">
                                                    {skills.map(s => <span key={s} className="tag">{s}</span>)}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
