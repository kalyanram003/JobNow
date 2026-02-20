import React, { useState, useEffect, useCallback } from 'react';

const STATUS_OPTIONS = [
    'Applied',
    'Interview Scheduled',
    'Rejected',
    'Offer',
    'No Response',
];

export default function ApplyModal({ job, onSave, onClose, editMode = false }) {
    const todayStr = new Date().toISOString().split('T')[0];

    const [form, setForm] = useState({
        appliedDate: job?.appliedDate || todayStr,
        status: job?.status || 'Applied',
        followUpDate: job?.followUpDate || '',
        notes: job?.notes || '',
    });

    const handleEscape = useCallback(
        (e) => {
            if (e.key === 'Escape') onClose();
        },
        [onClose]
    );

    useEffect(() => {
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [handleEscape]);

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSave = () => {
        onSave({
            ...job,
            appliedDate: form.appliedDate,
            status: form.status,
            followUpDate: form.followUpDate,
            notes: form.notes,
            id: editMode ? job.id : Date.now(),
        });
    };

    return (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-title">
                    {editMode ? 'Edit Application' : 'Track Application'}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {/* Company Name */}
                    <div>
                        <label>Company Name</label>
                        <input
                            type="text"
                            value={job?.company_name || ''}
                            readOnly
                            style={{ opacity: 0.7, cursor: 'not-allowed' }}
                        />
                    </div>

                    {/* Job Title */}
                    <div>
                        <label>Job Title</label>
                        <input
                            type="text"
                            value={job?.job_title || ''}
                            readOnly
                            style={{ opacity: 0.7, cursor: 'not-allowed' }}
                        />
                    </div>

                    {/* Apply Link */}
                    <div>
                        <label>Apply Link</label>
                        <input
                            type="text"
                            value={job?.apply_link_direct || ''}
                            readOnly
                            style={{ opacity: 0.7, cursor: 'not-allowed', fontSize: '12px' }}
                        />
                    </div>

                    {/* Applied Date */}
                    <div>
                        <label>Applied Date</label>
                        <input
                            type="date"
                            value={form.appliedDate}
                            onChange={handleChange('appliedDate')}
                        />
                    </div>

                    {/* Status */}
                    <div>
                        <label>Status</label>
                        <select value={form.status} onChange={handleChange('status')}>
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    {/* Follow-up Reminder */}
                    <div>
                        <label>Follow-up Reminder</label>
                        <input
                            type="date"
                            value={form.followUpDate}
                            onChange={handleChange('followUpDate')}
                            placeholder="Optional"
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label>Notes</label>
                        <textarea
                            rows={3}
                            value={form.notes}
                            onChange={handleChange('notes')}
                            placeholder="Any notes about this application..."
                            style={{ resize: 'vertical' }}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '28px',
                        paddingTop: '20px',
                        borderTop: '1px solid var(--border)',
                    }}
                >
                    <button className="btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="btn-primary" onClick={handleSave}>
                        {editMode ? 'Save Changes' : 'Save Application'}
                    </button>
                </div>
            </div>
        </div>
    );
}
