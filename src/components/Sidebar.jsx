import React from 'react';

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', emoji: '🏠' },
    { id: 'fetch', label: 'Fetch Jobs', emoji: '🔍' },
    { id: 'applied', label: 'Applied Jobs', emoji: '✓' },
    { id: 'analytics', label: 'Analytics', emoji: '◎' },
    { id: 'settings', label: 'Settings', emoji: '⚙' },
];

export default function Sidebar({ activePage, setActivePage }) {
    const today = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

    return (
        <aside
            style={{
                width: 'var(--sidebar-width)',
                minWidth: 'var(--sidebar-width)',
                height: '100vh',
                background: 'var(--bg-sidebar)',
                display: 'flex',
                flexDirection: 'column',
                position: 'sticky',
                top: 0,
                boxShadow: '4px 0 20px rgba(0,0,0,0.12)',
                zIndex: 100,
                flexShrink: 0,
                overflowY: 'auto',
            }}
            className="sidebar-root"
        >
            {/* Logo */}
            <div style={{ padding: '28px 20px 16px' }}>
                <div
                    style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.5rem',
                        fontStyle: 'italic',
                        color: 'var(--cream)',
                        fontWeight: 500,
                        letterSpacing: '-0.01em',
                    }}
                >
                    JobNow
                </div>
                <div
                    style={{
                        fontSize: '10px',
                        letterSpacing: '0.14em',
                        color: 'var(--text-on-dark-muted)',
                        textTransform: 'uppercase',
                        marginTop: '4px',
                    }}
                >
                    AI Job Hunter
                </div>
            </div>

            <div className="sidebar-divider" />

            {/* Navigation */}
            <nav style={{ paddingTop: '8px', flex: 1 }}>
                {NAV_ITEMS.map((item) => (
                    <div
                        key={item.id}
                        className={`sidebar-item${activePage === item.id ? ' active' : ''}`}
                        onClick={() => setActivePage(item.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setActivePage(item.id)}
                    >
                        <span
                            style={{ fontSize: '16px', width: '20px', textAlign: 'center', flexShrink: 0 }}
                            className="sidebar-emoji"
                        >
                            {item.emoji}
                        </span>
                        <span className="sidebar-label">{item.label}</span>
                    </div>
                ))}
            </nav>

            {/* Bottom section */}
            <div style={{ marginTop: 'auto', padding: '20px' }}>
                <div className="sidebar-divider" style={{ margin: '0 0 16px' }} />
                <div style={{ fontSize: '11px', color: 'var(--text-on-dark-muted)', marginBottom: '6px' }}>
                    {today}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-on-dark-muted)', opacity: 0.6, marginBottom: '12px' }}>
                    v1.0.0
                </div>
                <div
                    style={{
                        textAlign: 'center',
                        color: 'var(--sage-light)',
                        fontSize: '10px',
                        letterSpacing: '0.2em',
                        opacity: 0.6,
                    }}
                >
                    ✦ ✦ ✦
                </div>
            </div>

            {/* Responsive CSS */}
            <style>{`
        @media (max-width: 768px) {
          .sidebar-root {
            min-width: 60px !important;
            width: 60px !important;
          }
          .sidebar-label { display: none; }
          .sidebar-item { padding: 14px; justify-content: center; gap: 0; }
          .sidebar-emoji { font-size: 18px !important; }
        }
      `}</style>
        </aside>
    );
}
