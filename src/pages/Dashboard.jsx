import React, { useMemo } from 'react';

export default function Dashboard() {
    const today = new Date().toISOString().split('T')[0];

    const jobHistory = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('job_history') || '[]'); }
        catch { return []; }
    }, []);

    const appliedJobs = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('applied_jobs') || '[]'); }
        catch { return []; }
    }, []);

    const fetchStreak = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('fetch_streak') || '{"count":0,"history":[]}'); }
        catch { return { count: 0, history: [] }; }
    }, []);

    // Compute stats
    const allJobs = jobHistory.flatMap((e) => e.jobs || []);
    const jobsToday = (jobHistory.find((e) => e.fetchedDate === today)?.jobs || []).length;
    const strongMatches = allJobs.filter((j) => j.match_score_1_to_10 >= 8).length;
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const appsThisWeek = appliedJobs.filter((j) => j.appliedDate >= sevenDaysAgo).length;
    const offerCount = appliedJobs.filter((j) => j.status === 'Offer').length;
    const successRatio = appliedJobs.length
        ? `${((offerCount / appliedJobs.length) * 100).toFixed(0)}%`
        : '0%';

    // Last 5 recent fetches (newest first)
    const recentJobs = [...allJobs].reverse().slice(0, 5);

    // Skills in demand
    const skillCount = {};
    allJobs.forEach((j) => {
        (j.key_skills || []).forEach((s) => {
            skillCount[s] = (skillCount[s] || 0) + 1;
        });
    });
    const topSkills = Object.entries(skillCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    const maxSkillCount = topSkills[0]?.[1] || 1;

    // Streak
    const streakHistory = fetchStreak.history || [];
    const last14 = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(Date.now() - (13 - i) * 24 * 60 * 60 * 1000);
        return d.toISOString().split('T')[0];
    });

    // Greeting
    const hour = new Date().getHours();
    const greeting =
        hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    const formattedDate = new Date().toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    return (
        <div className="page-container fade-in-up">
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <div className="page-title">{greeting} ✦</div>
                    <div className="page-subtitle">Here's your job hunting overview</div>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'right' }}>
                    {formattedDate}
                </div>
            </div>

            {/* Stat Cards */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '20px',
                    marginBottom: '40px',
                }}
                className="stat-grid"
            >
                <div className="stat-card">
                    <div className="stat-number">{jobsToday}</div>
                    <div className="stat-label">Jobs Fetched Today</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{strongMatches}</div>
                    <div className="stat-label">Strong Matches (8+)</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{appsThisWeek}</div>
                    <div className="stat-label">Apps This Week</div>
                </div>
                <div className="stat-card stat-card-accent">
                    <div className="stat-number">{fetchStreak.count || 0}</div>
                    <div className="stat-label">🔥 Current Streak</div>
                </div>
            </div>

            {/* Success Ratio mini banner */}
            <div
                style={{
                    background: 'var(--cream)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 20px',
                    marginBottom: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Success ratio (offers / total applied)
                </span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600, color: 'var(--sage-dark)' }}>
                    {successRatio}
                </span>
            </div>

            {/* Streak Section */}
            <div style={{ marginBottom: '40px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">14-Day Fetch Streak</span>
                    <div className="section-accent-line" />
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    {last14.map((date) => (
                        <div
                            key={date}
                            title={date}
                            className={`streak-day ${streakHistory.includes(date) ? 'streak-day-active' : 'streak-day-inactive'}`}
                        />
                    ))}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    🔥 {fetchStreak.count || 0} day streak — Keep going!
                </div>
            </div>

            {/* Recent Fetches Table */}
            <div style={{ marginBottom: '40px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">Recent Fetches</span>
                    <div className="section-accent-line" />
                </div>
                <div className="card" style={{ overflow: 'hidden' }}>
                    {recentJobs.length === 0 ? (
                        <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            No jobs fetched yet. Go to Fetch Jobs to get started!
                        </div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Role</th>
                                    <th>Match</th>
                                    <th>Location</th>
                                    <th>Apply</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentJobs.map((job, i) => {
                                    const score = job.match_score_1_to_10;
                                    const badgeCls = score >= 8 ? 'badge-high' : score >= 5 ? 'badge-mid' : 'badge-low';
                                    return (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 500 }}>{job.company_name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{job.job_title}</td>
                                            <td>
                                                <span className={`badge ${badgeCls}`}>
                                                    {score >= 8 ? `★ ${score}` : score}/10
                                                </span>
                                            </td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{job.location}</td>
                                            <td>
                                                <button
                                                    className="btn-ghost"
                                                    style={{ padding: '6px 14px', fontSize: '12px' }}
                                                    onClick={() => window.open(job.apply_link_direct, '_blank')}
                                                >
                                                    Apply →
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Skills In Demand */}
            <div style={{ marginBottom: '40px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">Skills In Demand</span>
                    <div className="section-accent-line" />
                </div>
                {topSkills.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                        Fetch some jobs to see top skills!
                    </div>
                ) : (
                    <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {topSkills.map(([skill, count]) => (
                            <div key={skill}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>{skill}</span>
                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                                        {count} job{count !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className="progress-bar-track">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${(count / maxSkillCount) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
        @media (max-width: 900px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 500px) {
          .stat-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
