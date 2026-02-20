import React, { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
    PieChart, Pie, Cell,
    ResponsiveContainer, Legend
} from 'recharts';

const TOOLTIP_STYLE = {
    contentStyle: {
        background: '#ffffff',
        border: '1px solid #e0dbd0',
        borderRadius: '4px',
        color: '#1e2d1f',
        fontSize: '12px',
    },
};

const PIE_COLORS = {
    'Applied': '#7d9b76',
    'Interview Scheduled': '#8b7b9e',
    'Rejected': '#b05a5a',
    'Offer': '#5a8c6a',
    'No Response': '#8a9e8c',
};

export default function Analytics() {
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

    const allJobs = jobHistory.flatMap((e) => e.jobs || []);
    const totalFetched = allJobs.length;
    const totalApps = appliedJobs.length;
    const interviewCount = appliedJobs.filter((j) => j.status === 'Interview Scheduled').length;
    const offerCount = appliedJobs.filter((j) => j.status === 'Offer').length;
    const interviewRate = totalApps ? `${((interviewCount / totalApps) * 100).toFixed(0)}%` : '0%';
    const offerRate = totalApps ? `${((offerCount / totalApps) * 100).toFixed(0)}%` : '0%';

    // Applications per day (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 86400000);
        return d.toISOString().split('T')[0];
    });
    const appsPerDay = last7Days.map((date) => ({
        date: date.slice(5),
        count: appliedJobs.filter((j) => j.appliedDate === date).length,
    }));

    // Status breakdown
    const statusCounts = {};
    appliedJobs.forEach((j) => {
        statusCounts[j.status] = (statusCounts[j.status] || 0) + 1;
    });
    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Top skills
    const skillCount = {};
    allJobs.forEach((j) => {
        (j.key_skills || []).forEach((s) => {
            skillCount[s] = (skillCount[s] || 0) + 1;
        });
    });
    const topSkills = Object.entries(skillCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count }));

    // Match score distribution
    const scoreDist = Array.from({ length: 10 }, (_, i) => ({
        score: i + 1,
        count: allJobs.filter((j) => j.match_score_1_to_10 === i + 1).length,
    }));

    // 14-day streak
    const last14 = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(Date.now() - (13 - i) * 86400000);
        return d.toISOString().split('T')[0];
    });

    return (
        <div className="page-container fade-in-up">
            <div className="page-header">
                <div>
                    <div className="page-title">Analytics</div>
                    <div className="page-subtitle">Insights from your job hunting activity</div>
                </div>
            </div>

            {/* Section 1 — Key Stats */}
            <div
                style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}
                className="stat-grid"
            >
                {[
                    { label: 'Total Jobs Fetched', value: totalFetched },
                    { label: 'Total Applications', value: totalApps },
                    { label: 'Interview Rate', value: interviewRate },
                    { label: 'Offer Rate', value: offerRate },
                ].map(({ label, value }, i) => (
                    <div key={i} className="card-premium" style={{ padding: '28px 24px' }}>
                        <div
                            style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '2.6rem',
                                fontWeight: 600,
                                color: 'var(--sage-dark)',
                                lineHeight: 1,
                            }}
                        >
                            {value}
                        </div>
                        <div
                            style={{
                                fontSize: '11px',
                                color: 'var(--text-muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                marginTop: '8px',
                                fontWeight: 500,
                            }}
                        >
                            {label}
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 2 — Bar + Pie */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '40px' }} className="chart-row">
                <div className="card" style={{ padding: '24px' }}>
                    <div className="section-accent" style={{ marginBottom: '16px' }}>
                        <span className="section-accent-label">Applications This Week</span>
                        <div className="section-accent-line" />
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={appsPerDay} {...TOOLTIP_STYLE}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={24} />
                            <Tooltip {...TOOLTIP_STYLE} />
                            <Bar dataKey="count" fill="var(--sage)" radius={[3, 3, 0, 0]} name="Applications" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card" style={{ padding: '24px' }}>
                    <div className="section-accent" style={{ marginBottom: '16px' }}>
                        <span className="section-accent-label">Status Breakdown</span>
                        <div className="section-accent-line" />
                    </div>
                    {pieData.length === 0 ? (
                        <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            No applications yet
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                                    {pieData.map((entry, i) => (
                                        <Cell key={i} fill={PIE_COLORS[entry.name] || '#8a9e8c'} />
                                    ))}
                                </Pie>
                                <Tooltip {...TOOLTIP_STYLE} />
                                <Legend wrapperStyle={{ fontSize: '11px', color: 'var(--text-secondary)' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Section 3 — Skills + Score Distribution */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '40px' }} className="chart-row">
                <div className="card" style={{ padding: '24px' }}>
                    <div className="section-accent" style={{ marginBottom: '16px' }}>
                        <span className="section-accent-label">Top Skills In Demand</span>
                        <div className="section-accent-line" />
                    </div>
                    {topSkills.length === 0 ? (
                        <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            Fetch jobs to populate skills
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={topSkills} layout="vertical" {...TOOLTIP_STYLE}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                                <YAxis type="category" dataKey="skill" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} width={90} />
                                <Tooltip {...TOOLTIP_STYLE} />
                                <Bar dataKey="count" fill="var(--gold)" radius={[0, 3, 3, 0]} name="Mentions" />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="card" style={{ padding: '24px' }}>
                    <div className="section-accent" style={{ marginBottom: '16px' }}>
                        <span className="section-accent-label">Match Score Distribution</span>
                        <div className="section-accent-line" />
                    </div>
                    {allJobs.length === 0 ? (
                        <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            Fetch jobs to see scores
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={scoreDist} {...TOOLTIP_STYLE}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="score" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} label={{ value: 'Score', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--text-muted)' }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={24} />
                                <Tooltip {...TOOLTIP_STYLE} />
                                <Bar dataKey="count" fill="var(--sage)" radius={[3, 3, 0, 0]} name="Jobs" />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Section 4 — Streak Grid */}
            <div style={{ marginBottom: '40px' }}>
                <div className="section-accent">
                    <span className="section-accent-label">14-Day Activity Streak</span>
                    <div className="section-accent-line" />
                </div>
                <div className="card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        {last14.map((date) => (
                            <div key={date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <div
                                    className={`streak-day ${fetchStreak.history?.includes(date) ? 'streak-day-active' : 'streak-day-inactive'}`}
                                    title={date}
                                />
                                <span style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: 0 }}>
                                    {date.slice(8)}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        🔥 {fetchStreak.count || 0} day streak — {fetchStreak.count > 5 ? 'Amazing!' : 'Keep it up!'}
                    </div>
                </div>
            </div>

            <style>{`
        @media (max-width: 900px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .chart-row { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 500px) {
          .stat-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}
