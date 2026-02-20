import React, { useState, useEffect, useRef } from 'react';
import JobCard from '../components/JobCard.jsx';
import ApplyModal from '../components/ApplyModal.jsx';
import { useToast } from '../components/Toast.jsx';
import { callAI } from '../utils/aiClients.js';
import { buildDefaultPrompt, buildResumeParsePrompt } from '../utils/promptBuilder.js';
import { deduplicateJobs, purgeOldHistory } from '../utils/deduplicator.js';
import { MOCK_JOBS } from '../utils/mockData.js';

const MODELS = [
    { id: 'claude', name: 'Claude', provider: 'Anthropic', emoji: '🤖' },
    { id: 'gpt4o', name: 'GPT-4o', provider: 'OpenAI', emoji: '🧠' },
    { id: 'gemini', name: 'Gemini 1.5 Pro', provider: 'Google', emoji: '💎' },
    { id: 'grok', name: 'Grok', provider: 'xAI', emoji: '⚡' },
    { id: 'mistral', name: 'Mistral Large', provider: 'Mistral AI', emoji: '🌊' },
    { id: 'custom', name: 'Custom', provider: 'Custom Endpoint', emoji: '🔧' },
];

const LOADING_MESSAGES = [
    'Analyzing your profile...',
    'Searching LinkedIn & Naukri...',
    'Checking Wellfound & Cutshort...',
    'Scoring job matches...',
    'Removing duplicates...',
    'Almost done...',
];

export default function FetchJobs() {
    const showToast = useToast();
    const fileInputRef = useRef(null);

    const [selectedModel, setSelectedModel] = useState('gemini');
    const [customPrompt, setCustomPrompt] = useState('');
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [resumeParsed, setResumeParsed] = useState(() => {
        try { return JSON.parse(localStorage.getItem('resume_profile') || 'null'); }
        catch { return null; }
    });
    const [showResumePreview, setShowResumePreview] = useState(false);
    const [fetchResult, setFetchResult] = useState(null);
    const [sortMode, setSortMode] = useState('match');
    const [showModal, setShowModal] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [appliedJobs, setAppliedJobs] = useState(() => {
        try { return JSON.parse(localStorage.getItem('applied_jobs') || '[]'); }
        catch { return []; }
    });

    const getApiKey = (model) => localStorage.getItem(`api_key_${model}`) || '';

    // Loading message cycling
    useEffect(() => {
        if (!isLoading) return;
        const interval = setInterval(() => {
            setLoadingMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
        }, 2000);
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) parseResume(file);
    };

    const parseResume = (file) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target.result;
            const apiKey = getApiKey(selectedModel);
            if (!apiKey || selectedModel === 'custom') {
                // If no API key, do a basic parse
                const fakeProfile = {
                    candidate_profile: { name: 'Candidate', skills: [], experience_years: '0-2 years', current_role: 'Software Engineer' },
                    search_filters: { preferred_locations: [], preferred_roles: [], mandatory_requirements: { must_include_any: ['Java', 'Spring Boot'] } },
                };
                localStorage.setItem('resume_profile', JSON.stringify(fakeProfile));
                setResumeParsed(fakeProfile);
                showToast('Resume uploaded! (Add an API key for AI parsing)', 'warning');
                return;
            }
            try {
                const prompt = buildResumeParsePrompt(text);
                const result = await callAI(selectedModel, apiKey, prompt);
                localStorage.setItem('resume_profile', JSON.stringify(result));
                setResumeParsed(result);
                showToast('Resume parsed successfully!', 'success');
            } catch (err) {
                showToast(`Resume parse failed: ${err.message}`, 'error');
            }
        };
        reader.readAsText(file);
    };

    const handleFetchJobs = async () => {
        const apiKey = getApiKey(selectedModel);
        if (!apiKey && selectedModel !== 'custom') {
            showToast(`No API key set for ${selectedModel}. Using demo data.`, 'warning');
            // Demo mode: use mock data
            injectMockResults();
            return;
        }

        setIsLoading(true);
        setLoadingMsgIndex(0);
        try {
            const profile = resumeParsed || {};
            const prompt = customPrompt.trim() || buildDefaultPrompt(profile);
            const result = await callAI(selectedModel, apiKey, prompt);

            const newJobs = Array.isArray(result) ? result : (result.jobs || result.top_10_strongest_matches || []);
            const history = (() => { try { return JSON.parse(localStorage.getItem('job_history') || '[]'); } catch { return []; } })();
            const { uniqueJobs, removedCount } = deduplicateJobs(newJobs, history);

            const today = new Date().toISOString().split('T')[0];
            const updated = purgeOldHistory([...history, { jobs: uniqueJobs, fetchedDate: today }]);
            localStorage.setItem('job_history', JSON.stringify(updated));
            updateStreak(today);

            setJobs(uniqueJobs);
            setFetchResult({ total: newJobs.length, removed: removedCount, unique: uniqueJobs.length });
            showToast(`Fetched ${uniqueJobs.length} new jobs!`, 'success');
        } catch (err) {
            showToast(`Fetch failed: ${err.message}`, 'error');
            injectMockResults();
        } finally {
            setIsLoading(false);
        }
    };

    const injectMockResults = () => {
        const today = new Date().toISOString().split('T')[0];
        const history = (() => { try { return JSON.parse(localStorage.getItem('job_history') || '[]'); } catch { return []; } })();
        const { uniqueJobs, removedCount } = deduplicateJobs(MOCK_JOBS, history);
        const updated = purgeOldHistory([...history, { jobs: uniqueJobs, fetchedDate: today }]);
        localStorage.setItem('job_history', JSON.stringify(updated));
        updateStreak(today);
        setJobs(uniqueJobs);
        setFetchResult({ total: MOCK_JOBS.length, removed: removedCount, unique: uniqueJobs.length });
    };

    const updateStreak = (today) => {
        try {
            const streak = JSON.parse(localStorage.getItem('fetch_streak') || '{"count":0,"history":[]}');
            if (!streak.history.includes(today)) {
                const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
                const newCount = streak.lastFetchDate === yesterday ? streak.count + 1 : 1;
                const newStreak = { count: newCount, lastFetchDate: today, history: [...(streak.history || []), today] };
                localStorage.setItem('fetch_streak', JSON.stringify(newStreak));
            }
        } catch { /* ignore */ }
    };

    const handleMarkApplied = (job) => {
        setSelectedJob(job);
        setShowModal(true);
    };

    const handleSaveApplication = (appData) => {
        const updated = [...appliedJobs, appData];
        setAppliedJobs(updated);
        localStorage.setItem('applied_jobs', JSON.stringify(updated));
        setShowModal(false);
        showToast('Application saved!', 'success');
    };

    const isJobApplied = (job) =>
        appliedJobs.some(
            (a) => a.apply_link_direct === job.apply_link_direct || a.company_name === job.company_name && a.job_title === job.job_title
        );

    const sortedJobs = [...jobs].sort((a, b) => {
        if (sortMode === 'match') return b.match_score_1_to_10 - a.match_score_1_to_10;
        if (sortMode === 'newest') return new Date(b.posted_date) - new Date(a.posted_date);
        if (sortMode === 'salary') {
            const sa = parseInt((a.salary_range || '0').replace(/\D.*/, '')) || 0;
            const sb = parseInt((b.salary_range || '0').replace(/\D.*/, '')) || 0;
            return sb - sa;
        }
        return 0;
    });

    return (
        <div className="page-container fade-in-up">
            <div className="page-header">
                <div>
                    <div className="page-title">Fetch Jobs</div>
                    <div className="page-subtitle">Let AI search jobs for you</div>
                </div>
            </div>

            {/* Step 1 — Choose Model */}
            <div style={{ marginBottom: '36px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">01 — Choose AI Model</span>
                    <div className="section-accent-line" />
                </div>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '14px',
                    }}
                    className="model-grid"
                >
                    {MODELS.map((m) => {
                        const hasKey = !!getApiKey(m.id) || m.id === 'custom';
                        return (
                            <div
                                key={m.id}
                                className={`model-card${selectedModel === m.id ? ' selected' : ''}`}
                                onClick={() => setSelectedModel(m.id)}
                            >
                                {!hasKey && m.id !== 'custom' && (
                                    <span
                                        className="badge badge-mid"
                                        style={{ position: 'absolute', top: 8, right: 8, fontSize: '9px', padding: '2px 6px' }}
                                    >
                                        ⚠ No key
                                    </span>
                                )}
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>{m.emoji}</div>
                                <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>{m.name}</div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{m.provider}</div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Step 2 — Upload Resume */}
            <div style={{ marginBottom: '36px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">02 — Upload Resume</span>
                    <div className="section-accent-line" />
                </div>
                {resumeParsed ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            padding: '16px 20px',
                            background: 'rgba(125,155,118,0.06)',
                            border: '1px solid rgba(125,155,118,0.2)',
                            borderRadius: 'var(--radius-md)',
                        }}
                    >
                        <span className="chip chip-sage">✦ Resume loaded</span>
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', flex: 1 }}>
                            {resumeParsed?.candidate_profile?.name || 'Profile parsed'}
                        </span>
                        <button
                            className="btn-ghost"
                            style={{ fontSize: '11px', padding: '6px 12px' }}
                            onClick={() => setShowResumePreview(!showResumePreview)}
                        >
                            {showResumePreview ? 'Hide' : 'Preview'}
                        </button>
                        <button
                            className="btn-ghost"
                            style={{ fontSize: '11px', padding: '6px 12px' }}
                            onClick={() => { setResumeParsed(null); localStorage.removeItem('resume_profile'); }}
                        >
                            Re-upload
                        </button>
                    </div>
                ) : (
                    <div
                        className={`drag-zone${isDragging ? ' dragging' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>📄</div>
                        <div style={{ fontWeight: 500, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                            Drop your resume here or click to upload
                        </div>
                        <div style={{ fontSize: '12px' }}>Supports .txt, .pdf (text extraction), .md</div>
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.pdf,.md"
                    style={{ display: 'none' }}
                    onChange={(e) => e.target.files[0] && parseResume(e.target.files[0])}
                />
                {showResumePreview && resumeParsed && (
                    <div className="json-preview" style={{ marginTop: '12px' }}>
                        {JSON.stringify(resumeParsed, null, 2)}
                    </div>
                )}
            </div>

            {/* Step 3 — Custom Prompt */}
            <div style={{ marginBottom: '36px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">03 — Custom Prompt (Optional)</span>
                    <div className="section-accent-line" />
                </div>
                <div>
                    <textarea
                        rows={5}
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="Leave empty to auto-generate from your resume profile..."
                        style={{ resize: 'vertical' }}
                    />
                    <div style={{ textAlign: 'right', fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {customPrompt.length} characters
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Leave empty to auto-generate from resume
                    </div>
                </div>
            </div>

            {/* Step 4 — Fetch */}
            <div style={{ marginBottom: '28px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">04 — Fetch Jobs</span>
                    <div className="section-accent-line" />
                </div>
                <button
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '14px' }}
                    onClick={handleFetchJobs}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <span className="spinner" />
                            {LOADING_MESSAGES[loadingMsgIndex]}
                        </>
                    ) : (
                        '✦ Fetch Jobs'
                    )}
                </button>
            </div>

            {/* Warning Banner */}
            <div className="banner-warning" style={{ marginBottom: '32px' }}>
                ⚠ AI job listings may not be real-time. Always verify on the company's career page before applying.
                If no API key is set, demo jobs will be shown.
            </div>

            {/* Results */}
            {jobs.length > 0 && (
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: 12 }}>
                        {fetchResult && (
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                Found <strong style={{ color: 'var(--text-primary)' }}>{fetchResult.total}</strong> jobs ·{' '}
                                <span>{fetchResult.removed} duplicates removed</span> ·{' '}
                                <strong style={{ color: 'var(--sage-dark)' }}>{fetchResult.unique} new</strong>
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {['match', 'newest', 'salary'].map((mode) => (
                                <button
                                    key={mode}
                                    className={`btn-ghost${sortMode === mode ? ' active' : ''}`}
                                    style={{ padding: '6px 14px', fontSize: '12px', textTransform: 'capitalize' }}
                                    onClick={() => setSortMode(mode)}
                                >
                                    {mode === 'match' ? 'Best Match' : mode === 'newest' ? 'Newest' : 'Salary'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                            gap: '24px',
                        }}
                    >
                        {sortedJobs.map((job, i) => (
                            <JobCard
                                key={i}
                                job={job}
                                index={i}
                                isApplied={isJobApplied(job)}
                                onMarkApplied={handleMarkApplied}
                            />
                        ))}
                    </div>
                </div>
            )}

            {showModal && selectedJob && (
                <ApplyModal
                    job={selectedJob}
                    onSave={handleSaveApplication}
                    onClose={() => setShowModal(false)}
                    editMode={false}
                />
            )}

            <style>{`
        @media (max-width: 768px) {
          .model-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .model-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
