import React, { useState } from 'react';

export default function JobCard({ job, onMarkApplied, isApplied, index }) {
    const [expanded, setExpanded] = useState(false);

    const score = job.match_score_1_to_10;
    const skills = job.key_skills || [];
    const visibleSkills = skills.slice(0, 5);
    const extraSkills = skills.length - 5;

    const getBadgeClass = () => {
        if (score >= 8) return 'badge badge-high';
        if (score >= 5) return 'badge badge-mid';
        return 'badge badge-low';
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        try {
            return new Date(dateStr).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }).toUpperCase();
        } catch {
            return dateStr;
        }
    };

    return (
        <div
            className="card fade-in-up"
            style={{
                padding: '20px 22px',
                animationDelay: `${index * 0.05}s`,
                animationFillMode: 'both',
            }}
        >
            {/* Top Row: Company + Match Score */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div
                    style={{
                        fontWeight: 600,
                        fontSize: '14px',
                        color: 'var(--text-primary)',
                    }}
                >
                    {job.company_name}
                </div>
                <span className={getBadgeClass()}>
                    {score >= 8 ? `★ ${score}/10` : `${score}/10`}
                </span>
            </div>

            {/* Job Title */}
            <div
                style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.15rem',
                    fontWeight: 500,
                    marginTop: '6px',
                    color: 'var(--text-primary)',
                    lineHeight: 1.25,
                }}
            >
                {job.job_title}
            </div>

            {/* Location + Experience */}
            <div style={{ display: 'flex', gap: 8, marginTop: '10px', flexWrap: 'wrap' }}>
                {job.location && <span className="chip">📍 {job.location}</span>}
                {job.experience_required && <span className="chip">⏱ {job.experience_required}</span>}
                {job.fresher_or_immediate_joiner_flag === 'Yes' && (
                    <span className="chip chip-sage">✦ Fresher Eligible</span>
                )}
            </div>

            {/* Skill Chips */}
            {skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                    {visibleSkills.map((skill, i) => (
                        <span key={i} className="chip">{skill}</span>
                    ))}
                    {extraSkills > 0 && (
                        <span className="chip" style={{ color: 'var(--text-muted)' }}>+{extraSkills} more</span>
                    )}
                </div>
            )}

            {/* Salary + Date Row */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '12px',
                }}
            >
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    💰 {job.salary_range || 'Salary not disclosed'}
                </span>
                <span
                    style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                    }}
                >
                    {formatDate(job.posted_date)}
                </span>
            </div>

            {/* Description with toggle */}
            {job.job_description_summary && (
                <div style={{ marginTop: '12px' }}>
                    <p
                        style={{
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.6,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: expanded ? 'unset' : 2,
                            WebkitBoxOrient: 'vertical',
                        }}
                    >
                        {job.job_description_summary}
                    </p>
                    <button
                        onClick={() => setExpanded(!expanded)}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--sage-dark)',
                            fontSize: '12px',
                            padding: '4px 0 0',
                            fontFamily: 'var(--font-ui)',
                            fontWeight: 500,
                        }}
                    >
                        {expanded ? 'Read less ↑' : 'Read more ↓'}
                    </button>
                </div>
            )}

            <hr style={{ margin: '14px 0' }} />

            {/* Actions Row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <button
                    className="btn-primary"
                    style={{ padding: '10px 20px', fontSize: '12px' }}
                    onClick={() => window.open(job.apply_link_direct, '_blank')}
                >
                    Apply Now →
                </button>
                <div>
                    {isApplied ? (
                        <span className="badge badge-sage">✓ Applied</span>
                    ) : (
                        <button
                            className="btn-secondary"
                            style={{ padding: '9px 18px', fontSize: '12px' }}
                            onClick={() => onMarkApplied(job)}
                        >
                            Mark Applied
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
