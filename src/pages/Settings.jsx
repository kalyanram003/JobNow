import React, { useState } from 'react';
import { useToast } from '../components/Toast.jsx';
import { exportAppliedJobsCSV } from '../utils/csvExport.js';

const MODELS = [
    { id: 'claude', label: 'Claude', emoji: '🤖' },
    { id: 'gpt4o', label: 'GPT-4o', emoji: '🧠' },
    { id: 'gemini', label: 'Gemini 1.5 Pro', emoji: '💎' },
    { id: 'grok', label: 'Grok', emoji: '⚡' },
    { id: 'mistral', label: 'Mistral Large', emoji: '🌊' },
    { id: 'serpapi', label: 'SerpAPI', emoji: '🔎' },
];

export default function Settings() {
    const showToast = useToast();

    const [apiKeys, setApiKeys] = useState(() => {
        const keys = {};
        MODELS.forEach((m) => {
            keys[m.id] = localStorage.getItem(`api_key_${m.id}`) || '';
        });
        return keys;
    });
    const [showKeys, setShowKeys] = useState({});
    const [resumeParsed, setResumeParsed] = useState(() => {
        try { return JSON.parse(localStorage.getItem('resume_profile') || 'null'); }
        catch { return null; }
    });
    const [showResumeJson, setShowResumeJson] = useState(false);
    const [useSerpAPI, setUseSerpAPI] = useState(
        localStorage.getItem('use_serpapi') === 'true'
    );

    const handleSaveKey = (modelId) => {
        localStorage.setItem(`api_key_${modelId}`, apiKeys[modelId]);
        showToast(`${modelId} API key saved!`, 'success');
    };

    const toggleShow = (id) => setShowKeys((prev) => ({ ...prev, [id]: !prev[id] }));

    const handleClearHistory = () => {
        if (!window.confirm('Clear all job history? This cannot be undone.')) return;
        localStorage.removeItem('job_history');
        localStorage.setItem('jobnow_initialized', '');
        showToast('Job history cleared', 'info');
    };

    const handleClearApplied = () => {
        if (!window.confirm('Clear all applied jobs? This cannot be undone.')) return;
        localStorage.removeItem('applied_jobs');
        showToast('Applied jobs cleared', 'info');
    };

    const handleExportCSV = () => {
        try {
            const applied = JSON.parse(localStorage.getItem('applied_jobs') || '[]');
            exportAppliedJobsCSV(applied);
            showToast('CSV exported!', 'success');
        } catch (err) {
            showToast('Export failed: ' + err.message, 'error');
        }
    };

    const handleClearResume = () => {
        if (!window.confirm('Clear saved resume profile?')) return;
        localStorage.removeItem('resume_profile');
        setResumeParsed(null);
        showToast('Resume profile cleared', 'info');
    };

    const handleToggleSerpAPI = () => {
        const newVal = !useSerpAPI;
        setUseSerpAPI(newVal);
        localStorage.setItem('use_serpapi', String(newVal));
        showToast(`SerpAPI ${newVal ? 'enabled' : 'disabled'}`, 'info');
    };

    return (
        <div className="page-container fade-in-up">
            <div className="page-header">
                <div>
                    <div className="page-title">Settings</div>
                    <div className="page-subtitle">Configure API keys and manage data</div>
                </div>
            </div>

            {/* API Keys */}
            <div className="card-premium" style={{ padding: '28px', marginBottom: '28px' }}>
                <div className="section-accent" style={{ marginBottom: '24px' }}>
                    <span className="section-accent-label">API Keys</span>
                    <div className="section-accent-line" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {MODELS.map((m) => {
                        const hasKey = !!apiKeys[m.id];
                        return (
                            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        minWidth: '160px',
                                        flexShrink: 0,
                                    }}
                                >
                                    <span style={{ fontSize: '18px' }}>{m.emoji}</span>
                                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                                        {m.label}
                                    </span>
                                </div>
                                <input
                                    type={showKeys[m.id] ? 'text' : 'password'}
                                    value={apiKeys[m.id]}
                                    onChange={(e) => setApiKeys((prev) => ({ ...prev, [m.id]: e.target.value }))}
                                    placeholder={`Enter ${m.label} API key...`}
                                    style={{ flex: 1, minWidth: '180px' }}
                                />
                                <button className="btn-ghost" style={{ padding: '8px 14px', flexShrink: 0 }} onClick={() => toggleShow(m.id)}>
                                    {showKeys[m.id] ? '🙈' : '👁'}
                                </button>
                                <button
                                    className="btn-primary"
                                    style={{ padding: '9px 18px', fontSize: '12px', flexShrink: 0 }}
                                    onClick={() => handleSaveKey(m.id)}
                                >
                                    Save
                                </button>
                                <span className={`badge ${hasKey ? 'badge-high' : 'badge-low'}`} style={{ flexShrink: 0 }}>
                                    {hasKey ? '✓ Set' : 'Not set'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Resume Manager */}
            <div className="card" style={{ padding: '28px', marginBottom: '28px' }}>
                <div className="section-accent" style={{ marginBottom: '20px' }}>
                    <span className="section-accent-label">Resume Profile</span>
                    <div className="section-accent-line" />
                </div>
                {resumeParsed ? (
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <span className="chip chip-sage">✦ Profile loaded</span>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                {resumeParsed?.candidate_profile?.name || 'Resume parsed'}
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button
                                className="btn-ghost"
                                style={{ fontSize: '12px' }}
                                onClick={() => setShowResumeJson(!showResumeJson)}
                            >
                                {showResumeJson ? 'Hide JSON' : 'Preview JSON'}
                            </button>
                            <button className="btn-danger" style={{ fontSize: '12px', padding: '8px 16px' }} onClick={handleClearResume}>
                                Clear Resume
                            </button>
                        </div>
                        {showResumeJson && (
                            <div className="json-preview" style={{ marginTop: '12px' }}>
                                {JSON.stringify(resumeParsed, null, 2)}
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        No resume uploaded. Go to Fetch Jobs → Upload Resume.
                    </div>
                )}
            </div>

            {/* SerpAPI */}
            <div className="card" style={{ padding: '28px', marginBottom: '28px' }}>
                <div className="section-accent" style={{ marginBottom: '16px' }}>
                    <span className="section-accent-label">SerpAPI (Real-time Search)</span>
                    <div className="section-accent-line" />
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.6 }}>
                    SerpAPI enables real-time job scraping from Google Jobs. Enter your SerpAPI key above,
                    then enable it here to use it instead of AI to fetch jobs.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Use SerpAPI instead of AI
                    </span>
                    <button
                        onClick={handleToggleSerpAPI}
                        style={{
                            width: '44px',
                            height: '24px',
                            borderRadius: '12px',
                            border: 'none',
                            cursor: 'pointer',
                            background: useSerpAPI ? 'var(--sage)' : 'var(--border-dark)',
                            position: 'relative',
                            transition: 'background 0.2s',
                            flexShrink: 0,
                        }}
                    >
                        <span
                            style={{
                                position: 'absolute',
                                top: '2px',
                                left: useSerpAPI ? '22px' : '2px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                background: '#fff',
                                transition: 'left 0.2s',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                            }}
                        />
                    </button>
                    <span className={`badge ${useSerpAPI ? 'badge-high' : 'badge-low'}`}>
                        {useSerpAPI ? 'Enabled' : 'Disabled'}
                    </span>
                </div>
            </div>

            {/* Danger Zone */}
            <div
                className="card"
                style={{
                    padding: '28px',
                    marginBottom: '28px',
                    borderTopColor: 'var(--error)',
                    borderTopWidth: '2px',
                    borderTopStyle: 'solid',
                }}
            >
                <div
                    style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.2rem',
                        fontWeight: 500,
                        color: 'var(--error)',
                        marginBottom: '20px',
                        letterSpacing: '-0.01em',
                    }}
                >
                    Danger Zone
                </div>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn-danger" onClick={handleClearHistory}>
                        Clear Job History
                    </button>
                    <button className="btn-danger" onClick={handleClearApplied}>
                        Clear Applied Jobs
                    </button>
                    <button className="btn-secondary" onClick={handleExportCSV}>
                        ↓ Export CSV
                    </button>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '14px' }}>
                    ⚠ Destructive actions cannot be undone.
                </p>
            </div>
        </div>
    );
}
