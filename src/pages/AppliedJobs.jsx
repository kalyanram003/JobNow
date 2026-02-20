import React, { useState } from 'react';
import ApplyModal from '../components/ApplyModal.jsx';
import { useToast } from '../components/Toast.jsx';
import { exportAppliedJobsCSV } from '../utils/csvExport.js';

const STATUSES = ['All', 'Applied', 'Interview Scheduled', 'Rejected', 'Offer', 'No Response'];

const STATUS_COLORS = {
    'Applied': 'var(--sage)',
    'Interview Scheduled': 'var(--purple)',
    'Rejected': 'var(--error)',
    'Offer': 'var(--success)',
    'No Response': 'var(--text-muted)',
};

const STATUS_BADGE = {
    'Applied': 'badge-sage',
    'Interview Scheduled': 'badge-mid',
    'Rejected': 'badge-low',
    'Offer': 'badge-high',
    'No Response': '',
};

export default function AppliedJobs() {
    const showToast = useToast();

    const [appliedJobs, setAppliedJobs] = useState(() => {
        try { return JSON.parse(localStorage.getItem('applied_jobs') || '[]'); }
        catch { return []; }
    });
    const [viewMode, setViewMode] = useState('kanban');
    const [filterStatus, setFilterStatus] = useState('All');
    const [editingJob, setEditingJob] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const save = (updated) => {
        setAppliedJobs(updated);
        localStorage.setItem('applied_jobs', JSON.stringify(updated));
    };

    const handleEdit = (job) => {
        setEditingJob(job);
        setShowModal(true);
    };

    const handleSave = (updated) => {
        const newList = appliedJobs.map((j) => (j.id === updated.id ? updated : j));
        save(newList);
        setShowModal(false);
        showToast('Application updated!', 'success');
    };

    const handleDelete = (id) => {
        if (!window.confirm('Delete this application?')) return;
        save(appliedJobs.filter((j) => j.id !== id));
        showToast('Application deleted', 'info');
    };

    const filtered = filterStatus === 'All' ? appliedJobs : appliedJobs.filter((j) => j.status === filterStatus);

    // Kanban columns
    const COLUMNS = ['Applied', 'Interview Scheduled', 'Rejected', 'Offer', 'No Response'];

    return (
        <div className="page-container fade-in-up">
            <div className="page-header">
                <div>
                    <div className="page-title">Applied Jobs</div>
                    <div className="page-subtitle">Track your application pipeline</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span
                        style={{
                            background: 'var(--forest)',
                            color: 'var(--cream)',
                            borderRadius: '2px',
                            padding: '4px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                        }}
                    >
                        {appliedJobs.length} total
                    </span>
                    <button
                        className={`btn-ghost${viewMode === 'kanban' ? ' active' : ''}`}
                        style={{ fontSize: '12px', padding: '7px 14px' }}
                        onClick={() => setViewMode('kanban')}
                    >
                        ⊞ Kanban
                    </button>
                    <button
                        className={`btn-ghost${viewMode === 'table' ? ' active' : ''}`}
                        style={{ fontSize: '12px', padding: '7px 14px' }}
                        onClick={() => setViewMode('table')}
                    >
                        ≡ Table
                    </button>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{ width: 'auto', fontSize: '12px', padding: '7px 12px' }}
                    >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button
                        className="btn-secondary"
                        style={{ fontSize: '11px', padding: '8px 16px' }}
                        onClick={() => exportAppliedJobsCSV(appliedJobs)}
                    >
                        ↓ CSV
                    </button>
                </div>
            </div>

            {appliedJobs.length === 0 ? (
                <div
                    style={{
                        textAlign: 'center',
                        padding: '80px 40px',
                        color: 'var(--text-muted)',
                        fontSize: '14px',
                    }}
                >
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                    <div>No applications yet. Mark jobs as applied from Fetch Jobs!</div>
                </div>
            ) : viewMode === 'kanban' ? (
                /* ===== KANBAN ===== */
                <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '20px' }}>
                    {COLUMNS.map((col) => {
                        const colJobs = filtered.filter((j) => j.status === col);
                        const color = STATUS_COLORS[col];
                        return (
                            <div key={col} className="kanban-col">
                                <div className="kanban-col-header" style={{ color, borderBottomColor: color }}>
                                    <span>{col}</span>
                                    <span
                                        style={{
                                            background: color,
                                            color: '#fff',
                                            borderRadius: '2px',
                                            padding: '2px 7px',
                                            fontSize: '10px',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {colJobs.length}
                                    </span>
                                </div>
                                {colJobs.map((job) => (
                                    <div
                                        key={job.id}
                                        className="kanban-card"
                                        onClick={() => handleEdit(job)}
                                    >
                                        <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '4px' }}>
                                            {job.company_name}
                                        </div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                                            {job.job_title}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                            Applied: {job.appliedDate}
                                        </div>
                                        {job.followUpDate && (
                                            <div style={{ fontSize: '11px', color: 'var(--clay)', marginTop: '4px' }}>
                                                Follow-up: {job.followUpDate}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {colJobs.length === 0 && (
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '12px 0', textAlign: 'center' }}>
                                        None
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* ===== TABLE ===== */
                <div className="card" style={{ overflow: 'hidden' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Title</th>
                                <th>Status</th>
                                <th>Applied</th>
                                <th>Follow-up</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((job) => (
                                <tr key={job.id}>
                                    <td style={{ fontWeight: 500 }}>{job.company_name}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{job.job_title}</td>
                                    <td>
                                        <span className={`badge ${STATUS_BADGE[job.status] || ''}`}>
                                            {job.status}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{job.appliedDate}</td>
                                    <td style={{ fontSize: '12px', color: job.followUpDate ? 'var(--clay)' : 'var(--text-muted)' }}>
                                        {job.followUpDate || '—'}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <button
                                                className="btn-ghost"
                                                style={{ padding: '5px 12px', fontSize: '11px' }}
                                                onClick={() => handleEdit(job)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="btn-danger"
                                                style={{ padding: '5px 12px', fontSize: '11px', textTransform: 'none' }}
                                                onClick={() => handleDelete(job.id)}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filtered.length === 0 && (
                        <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            No applications match this filter.
                        </div>
                    )}
                </div>
            )}

            {showModal && editingJob && (
                <ApplyModal
                    job={editingJob}
                    onSave={handleSave}
                    onClose={() => setShowModal(false)}
                    editMode={true}
                />
            )}
        </div>
    );
}
