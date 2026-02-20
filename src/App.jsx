import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import FetchJobs from './pages/FetchJobs.jsx';
import AppliedJobs from './pages/AppliedJobs.jsx';
import Analytics from './pages/Analytics.jsx';
import Settings from './pages/Settings.jsx';
import { MOCK_JOBS, MOCK_APPLIED } from './utils/mockData.js';

function getYesterday() {
    const d = new Date(Date.now() - 86400000);
    return d.toISOString().split('T')[0];
}
function getDaysAgo(n) {
    const d = new Date(Date.now() - n * 86400000);
    return d.toISOString().split('T')[0];
}
function getToday() {
    return new Date().toISOString().split('T')[0];
}

export default function App() {
    const [activePage, setActivePage] = useState('dashboard');

    // Initialize mock data on first load
    useEffect(() => {
        const initialized = localStorage.getItem('jobnow_initialized');
        if (!initialized) {
            const today = getToday();
            const yesterday = getYesterday();

            // Seed job history
            localStorage.setItem(
                'job_history',
                JSON.stringify([{ jobs: MOCK_JOBS, fetchedDate: today }])
            );

            // Seed applied jobs
            localStorage.setItem('applied_jobs', JSON.stringify(MOCK_APPLIED));

            // Seed streak
            const history = [getDaysAgo(2), yesterday, today];
            localStorage.setItem(
                'fetch_streak',
                JSON.stringify({ count: 3, lastFetchDate: today, history })
            );

            localStorage.setItem('jobnow_initialized', 'true');
        }
    }, []);

    const renderPage = () => {
        switch (activePage) {
            case 'dashboard': return <Dashboard />;
            case 'fetch': return <FetchJobs />;
            case 'applied': return <AppliedJobs />;
            case 'analytics': return <Analytics />;
            case 'settings': return <Settings />;
            default: return <Dashboard />;
        }
    };

    return (
        <div
            className="page-bg"
            style={{ display: 'flex', flexDirection: 'row', minHeight: '100vh' }}
        >
            <Sidebar activePage={activePage} setActivePage={setActivePage} />
            <main
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    minHeight: '100vh',
                }}
            >
                {renderPage()}
            </main>
        </div>
    );
}
