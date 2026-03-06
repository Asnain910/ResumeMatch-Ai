import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ScoreRing from '../components/ScoreRing';
import { getMatch, runMatch } from '../api/client';

export default function ResultsPage() {
    const { resumeId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expanded, setExpanded] = useState({});

    useEffect(() => {
        async function load() {
            try {
                // Try fetching stored match
                let res = await getMatch(resumeId).catch(() => null);
                if (!res || !res.data?.data?.matchingJobs?.length) {
                    // Re-run matching
                    res = await runMatch({ resumeId });
                }
                setData(res.data.data);
            } catch (err) {
                setError(err.response?.data?.error || 'Failed to load results.');
            } finally { setLoading(false); }
        }
        load();
    }, [resumeId]);

    const scoreColor = (s) => s >= 70 ? 'var(--green)' : s >= 40 ? 'var(--amber)' : 'var(--red)';

    if (loading) return (
        <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
            <div className="spinner" style={{ width: 48, height: 48, margin: '0 auto 20px', borderWidth: 5 }} />
            <p>Analyzing resume against job descriptions…</p>
        </div>
    );

    if (error) return (
        <div className="page">
            <div className="alert alert-error">{error}</div>
            <Link to="/" className="btn btn-secondary">← Back to Upload</Link>
        </div>
    );

    if (!data) return null;

    const { name, salary, yearOfExperience, resumeSkills = [], matchingJobs = [] } = data;

    return (
        <div className="page fade-in">
            {/* Candidate Identity Card */}
            <div className="card" style={{ padding: 40, marginBottom: 48, background: 'linear-gradient(135deg, var(--bg-card), rgba(124, 58, 237, 0.05))' }}>
                <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ flex: '0 0 auto', width: 80, height: 80, borderRadius: 100, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#fff', boxShadow: '0 0 30px var(--accent-glow)' }}>
                        {name ? name.charAt(0) : '?'}
                    </div>
                    <div style={{ flex: 1, minWidth: 260 }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Candidate Profile</div>
                        <h1 style={{ marginBottom: 16, fontSize: '2.25rem' }}>{name || 'Unknown Candidate'}</h1>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            {yearOfExperience != null && (
                                <span className="badge badge-accent">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                                    {yearOfExperience} Years Exp
                                </span>
                            )}
                            {salary && (
                                <span className="badge badge-green">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                                    {salary}
                                </span>
                            )}
                            <span className="badge badge-blue">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                                {resumeSkills.length} Skills Detected
                            </span>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: 32, borderTop: '1px solid var(--border)', paddingTop: 24 }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 16, textTransform: 'uppercase' }}>Extracted Skill DNA</div>
                    <div className="tag-cloud">
                        {resumeSkills.map(s => <span key={s} className="tag">{s}</span>)}
                    </div>
                </div>
            </div>

            {/* Results Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32, padding: '0 4px' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Job Matches</h2>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>Top results based on skill overlap and requirements.</p>
                </div>
                <Link to="/" className="btn btn-secondary btn-sm" style={{ height: 44 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
                    New Upload
                </Link>
            </div>

            {matchingJobs.length === 0 && (
                <div className="card fade-in" style={{ padding: 48, textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 20 }}>🔍</div>
                    <h3 style={{ marginBottom: 12 }}>No Matching Jobs Found</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Try adding more job descriptions to see matches.</p>
                    <Link to="/jobs" className="btn btn-primary btn-sm">Manage Job Descriptions</Link>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {matchingJobs.map((job, i) => {
                    const isOpen = expanded[job.jobId];
                    const matchedCount = job.skillsAnalysis.filter(s => s.presentInResume).length;
                    const statusColor = scoreColor(job.matchingScore);
                    const statusLabel = job.matchingScore >= 70 ? 'Strong Match' : job.matchingScore >= 40 ? 'Moderate Match' : 'Gap Identified';

                    return (
                        <div key={job.jobId} className="card fade-in" style={{ padding: 0, animationDelay: `${i * 0.08}s` }}>
                            {/* Card Header Row */}
                            <div style={{ padding: '32px 40px', display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
                                <ScoreRing score={job.matchingScore} size={90} />

                                <div style={{ flex: 1, minWidth: 260 }}>
                                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
                                        <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>{job.jobId}</span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: 100, background: statusColor, boxShadow: `0 0 10px ${statusColor}` }}></div>
                                            <span style={{ color: statusColor, fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                {statusLabel}
                                            </span>
                                        </div>
                                    </div>
                                    <h3 style={{ fontSize: '1.4rem', marginBottom: 8, letterSpacing: '-0.01em' }}>{job.role}</h3>
                                    {job.aboutRole && (
                                        <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {job.aboutRole}
                                        </p>
                                    )}
                                </div>

                                <div style={{ textAlign: 'right', minWidth: 120 }}>
                                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: statusColor }}>{matchedCount}/{job.skillsAnalysis.length}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginTop: 2 }}>Relevant Skills</div>
                                </div>

                                <button
                                    className={`btn ${isOpen ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                                    onClick={() => setExpanded(p => ({ ...p, [job.jobId]: !isOpen }))}
                                    style={{ height: 44, width: 110, justifyContent: 'center' }}
                                >
                                    {isOpen ? 'Close' : 'Analysis'}
                                </button>
                            </div>

                            {/* Detailed Analysis Section */}
                            {isOpen && (
                                <div className="fade-in" style={{ borderTop: '1px solid var(--border)', padding: '32px 40px', background: 'rgba(255,255,255,0.01)' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Requirements Met</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                                {job.skillsAnalysis.filter(s => s.presentInResume).map(s => (
                                                    <span key={s.skill} className="badge badge-green">✓ {s.skill}</span>
                                                ))}
                                                {matchedCount === 0 && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>None detected</span>}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>Missing Gaps</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                                {job.skillsAnalysis.filter(s => !s.presentInResume).map(s => (
                                                    <span key={s.skill} className="badge badge-red">✗ {s.skill}</span>
                                                ))}
                                                {matchedCount === job.skillsAnalysis.length && <span style={{ fontSize: '0.9rem', color: 'var(--green)', fontWeight: 600 }}>Full skill coverage!</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
