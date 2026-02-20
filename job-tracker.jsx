import { useState, useEffect, useCallback } from "react";

const STORAGE_KEYS = {
  jobs: "jt_jobs",
  applied: "jt_applied",
  apiKeys: "jt_apikeys",
  resume: "jt_resume",
  lastFetch: "jt_lastfetch",
  history: "jt_history",
};

const STATUS_CONFIG = {
  Applied: { color: "#3b82f6", bg: "#1e3a5f", icon: "📤" },
  "Interview Scheduled": { color: "#a78bfa", bg: "#2d1f5e", icon: "🗓" },
  Rejected: { color: "#ef4444", bg: "#3b1515", icon: "❌" },
  Offer: { color: "#22c55e", bg: "#14391e", icon: "🎉" },
  "No Response": { color: "#6b7280", bg: "#1f2937", icon: "🔇" },
};

const AI_MODELS = [
  { id: "claude", name: "Claude", provider: "Anthropic", icon: "◈" },
  { id: "gpt4", name: "GPT-4o", provider: "OpenAI", icon: "◎" },
  { id: "gemini", name: "Gemini Pro", provider: "Google", icon: "◇" },
  { id: "grok", name: "Grok", provider: "xAI", icon: "✕" },
  { id: "mistral", name: "Mistral", provider: "Mistral AI", icon: "◈" },
  { id: "llama", name: "Llama 3", provider: "Meta", icon: "◉" },
];

const MOCK_JOBS = [
  {
    id: "j1",
    company_name: "Razorpay",
    job_title: "Java Backend Developer",
    location: "Bangalore, India (Hybrid)",
    experience_required: "0-2 years",
    key_skills: ["Java 17", "Spring Boot", "REST APIs", "MySQL", "Docker"],
    salary_range: "8-14 LPA",
    job_description_summary: "Build scalable payment processing microservices using Spring Boot and Java 17. Work with high-throughput systems handling millions of transactions. Strong CS fundamentals required.",
    apply_link_direct: "https://razorpay.com/jobs/backend-developer-2024",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 9,
    fresher_or_immediate_joiner_flag: "Yes",
    source: "LinkedIn",
  },
  {
    id: "j2",
    company_name: "Freshworks",
    job_title: "Software Engineer - Cloud",
    location: "Chennai, India (Remote)",
    experience_required: "0-1 years",
    key_skills: ["AWS", "Docker", "CI/CD", "Java", "Microservices"],
    salary_range: "10-16 LPA",
    job_description_summary: "Join the cloud platform team to build AWS-native services. Experience with containers and orchestration preferred. Freshers with strong cloud certifications welcome.",
    apply_link_direct: "https://careers.freshworks.com/cloud-engineer-2024",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 8,
    fresher_or_immediate_joiner_flag: "Yes",
    source: "Naukri",
  },
  {
    id: "j3",
    company_name: "Postman",
    job_title: "DevOps Engineer",
    location: "Bangalore, India (Remote)",
    experience_required: "1-2 years",
    key_skills: ["Docker", "Kubernetes", "CI/CD", "AWS", "Git", "Jenkins"],
    salary_range: "12-18 LPA",
    job_description_summary: "Manage and scale cloud infrastructure for Postman's developer platform. Work with Kubernetes clusters, CI/CD pipelines, and AWS services in a fast-moving environment.",
    apply_link_direct: "https://postman.com/careers/devops-engineer",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 8,
    fresher_or_immediate_joiner_flag: "No",
    source: "Wellfound",
  },
  {
    id: "j4",
    company_name: "Zoho",
    job_title: "Java Developer - Fresher",
    location: "Chennai, India",
    experience_required: "0 years (Fresher)",
    key_skills: ["Java", "Spring Boot", "REST APIs", "MySQL", "Maven"],
    salary_range: "6-10 LPA",
    job_description_summary: "Entry-level Java developer role focused on building SaaS product features. Comprehensive training provided. Strong Java fundamentals and problem-solving skills required.",
    apply_link_direct: "https://careers.zoho.com/java-developer-fresher",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 9,
    fresher_or_immediate_joiner_flag: "Yes",
    source: "Cutshort",
  },
  {
    id: "j5",
    company_name: "Hasura",
    job_title: "Backend Engineer",
    location: "Hyderabad, India (Remote)",
    experience_required: "0-2 years",
    key_skills: ["Java", "Spring Boot", "PostgreSQL", "GraphQL", "Docker"],
    salary_range: "15-22 LPA",
    job_description_summary: "Build GraphQL engine features and backend services. Work with a globally distributed team on open-source and enterprise products. Immediate joiners preferred.",
    apply_link_direct: "https://hasura.io/careers/backend-engineer",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 7,
    fresher_or_immediate_joiner_flag: "Yes",
    source: "Instahyre",
  },
  {
    id: "j6",
    company_name: "Atlassian",
    job_title: "Cloud Infrastructure Engineer",
    location: "Pune, India (Hybrid)",
    experience_required: "1-2 years",
    key_skills: ["AWS", "Oracle Cloud", "Docker", "CI/CD", "Java", "Spring Boot"],
    salary_range: "18-25 LPA",
    job_description_summary: "Work on Atlassian cloud platform infrastructure powering Jira, Confluence. Handle large-scale AWS deployments with microservices architecture. Oracle Cloud experience is a plus.",
    apply_link_direct: "https://atlassian.com/company/careers/infrastructure-engineer",
    posted_date: new Date().toISOString().split("T")[0],
    match_score_1_to_10: 8,
    fresher_or_immediate_joiner_flag: "No",
    source: "LinkedIn",
  },
];

function useStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch { return defaultValue; }
  });
  const set = useCallback((v) => {
    setValue(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
  }, [key]);
  return [value, set];
}

export default function JobTracker() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [jobs, setJobs] = useStorage(STORAGE_KEYS.jobs, []);
  const [applied, setApplied] = useStorage(STORAGE_KEYS.applied, {});
  const [apiKeys, setApiKeys] = useStorage(STORAGE_KEYS.apiKeys, {});
  const [resume, setResume] = useStorage(STORAGE_KEYS.resume, null);
  const [lastFetch, setLastFetch] = useStorage(STORAGE_KEYS.lastFetch, null);
  const [history, setHistory] = useStorage(STORAGE_KEYS.history, []);

  // Fetch modal state
  const [showFetchModal, setShowFetchModal] = useState(false);
  const [fetchStep, setFetchStep] = useState(1); // 1=model, 2=resume, 3=prompt, 4=fetching
  const [selectedModel, setSelectedModel] = useState(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [resumeJson, setResumeJson] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchProgress, setFetchProgress] = useState(0);

  // Applied job modal
  const [selectedAppliedJob, setSelectedAppliedJob] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("match");
  const [streak, setStreak] = useState(3);

  // Settings
  const [tempApiKeys, setTempApiKeys] = useState({});
  const [activeSettingsModel, setActiveSettingsModel] = useState(null);

  // Prune history older than 5 days
  useEffect(() => {
    const cutoff = Date.now() - 5 * 24 * 60 * 60 * 1000;
    const pruned = history.filter(h => new Date(h.date).getTime() > cutoff);
    if (pruned.length !== history.length) setHistory(pruned);
  }, []);

  const handleResumeUpload = async (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result;
      const mockJson = {
        candidate_profile: {
          name: "Candidate",
          education: "B.Tech CSE",
          experience_level: "Fresher / Entry-Level (0-2 years)",
          location_preference: ["India - Remote", "Hyderabad", "Bangalore", "Chennai", "Pune"],
          core_skills: ["Java 17+", "Spring Boot 3.x", "REST APIs", "Microservices", "MySQL", "PostgreSQL", "Docker", "AWS"],
          source_file: file.name,
        },
        search_filters: {
          role_focus: ["Java Backend Developer", "Cloud Engineer", "DevOps Engineer"],
          company_type: ["Product-based", "SaaS startup", "Cloud-native"],
          mandatory_requirements: { must_include_any: ["Java", "Spring Boot", "Cloud", "DevOps"], experience_not_more_than: "2 years" },
        },
      };
      setResumeJson(mockJson);
      setResume({ name: file.name, json: mockJson, uploadedAt: new Date().toISOString() });
    };
    reader.readAsText(file);
  };

  const handleFetch = async () => {
    setFetchStep(4);
    setIsFetching(true);
    setFetchProgress(0);

    // Simulate API call with progress
    const interval = setInterval(() => {
      setFetchProgress(p => {
        if (p >= 95) { clearInterval(interval); return 95; }
        return p + Math.random() * 15;
      });
    }, 200);

    await new Promise(r => setTimeout(r, 3000));
    clearInterval(interval);
    setFetchProgress(100);

    // Add today's fetch to history
    const today = new Date().toISOString().split("T")[0];
    const newHistory = [...history.filter(h => h.date !== today), { date: today, count: MOCK_JOBS.length, model: selectedModel }];
    setHistory(newHistory);
    setJobs(MOCK_JOBS);
    setLastFetch(new Date().toISOString());
    setIsFetching(false);
    setShowFetchModal(false);
    setFetchStep(1);
    setFetchProgress(0);
    setActiveTab("jobs");
  };

  const markApplied = (jobId, status = "Applied") => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    setApplied({
      ...applied,
      [jobId]: {
        jobId,
        status,
        appliedDate: applied[jobId]?.appliedDate || new Date().toISOString().split("T")[0],
        followupDate: null,
        notes: applied[jobId]?.notes || "",
        job,
        ...(applied[jobId] || {}),
        status,
      }
    });
  };

  const updateApplied = (jobId, updates) => {
    setApplied({ ...applied, [jobId]: { ...applied[jobId], ...updates } });
  };

  const appliedJobs = Object.values(applied);
  const filteredJobs = jobs
    .filter(j => !searchQuery || j.company_name.toLowerCase().includes(searchQuery.toLowerCase()) || j.job_title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => sortBy === "match" ? b.match_score_1_to_10 - a.match_score_1_to_10 : new Date(b.posted_date) - new Date(a.posted_date));

  const analytics = {
    totalFetched: jobs.length,
    strongMatches: jobs.filter(j => j.match_score_1_to_10 >= 8).length,
    thisWeek: appliedJobs.filter(a => {
      const d = new Date(a.appliedDate);
      return (Date.now() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
    }).length,
    successRatio: appliedJobs.length ? Math.round((appliedJobs.filter(a => a.status === "Offer").length / appliedJobs.length) * 100) : 0,
    topSkills: ["Java", "Spring Boot", "Docker", "AWS", "Microservices"],
  };

  const styles = {
    app: {
      minHeight: "100vh",
      background: "#080c14",
      color: "#e2e8f0",
      fontFamily: "'DM Mono', 'Fira Code', 'Courier New', monospace",
      display: "flex",
    },
    sidebar: {
      width: "220px",
      minHeight: "100vh",
      background: "#0d1320",
      borderRight: "1px solid #1e2d4a",
      display: "flex",
      flexDirection: "column",
      padding: "24px 0",
      position: "fixed",
      top: 0,
      left: 0,
      bottom: 0,
    },
    logo: {
      padding: "0 20px 28px",
      borderBottom: "1px solid #1e2d4a",
      marginBottom: "16px",
    },
    logoText: {
      fontSize: "18px",
      fontWeight: "700",
      color: "#38bdf8",
      letterSpacing: "-0.5px",
      fontFamily: "'DM Mono', monospace",
    },
    logoSub: { fontSize: "10px", color: "#4a6080", marginTop: "2px", letterSpacing: "2px" },
    navItem: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 20px",
      cursor: "pointer",
      color: active ? "#38bdf8" : "#6b8aad",
      background: active ? "#0f2035" : "transparent",
      borderLeft: active ? "2px solid #38bdf8" : "2px solid transparent",
      fontSize: "13px",
      letterSpacing: "0.5px",
      transition: "all 0.15s",
      userSelect: "none",
    }),
    main: {
      marginLeft: "220px",
      flex: 1,
      padding: "32px",
      minHeight: "100vh",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "32px",
    },
    pageTitle: { fontSize: "24px", fontWeight: "700", color: "#e2e8f0", letterSpacing: "-0.5px" },
    fetchBtn: {
      background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
      border: "none",
      borderRadius: "8px",
      color: "white",
      padding: "10px 20px",
      fontSize: "13px",
      fontWeight: "600",
      cursor: "pointer",
      letterSpacing: "0.5px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontFamily: "inherit",
    },
    card: {
      background: "#0d1320",
      border: "1px solid #1e2d4a",
      borderRadius: "12px",
      padding: "20px",
    },
    statCard: {
      background: "#0d1320",
      border: "1px solid #1e2d4a",
      borderRadius: "12px",
      padding: "20px 24px",
    },
    jobCard: {
      background: "#0d1320",
      border: "1px solid #1e2d4a",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "12px",
      transition: "border-color 0.2s",
      cursor: "default",
    },
    badge: (color, bg) => ({
      background: bg || "#1e2d4a",
      color: color || "#38bdf8",
      padding: "3px 8px",
      borderRadius: "4px",
      fontSize: "11px",
      fontWeight: "600",
      letterSpacing: "0.5px",
    }),
    applyBtn: {
      background: "#0ea5e9",
      border: "none",
      borderRadius: "6px",
      color: "white",
      padding: "8px 16px",
      fontSize: "12px",
      fontWeight: "600",
      cursor: "pointer",
      fontFamily: "inherit",
      textDecoration: "none",
      display: "inline-block",
    },
    input: {
      background: "#0a0f1a",
      border: "1px solid #1e2d4a",
      borderRadius: "8px",
      color: "#e2e8f0",
      padding: "10px 14px",
      fontSize: "13px",
      fontFamily: "inherit",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
    },
    modal: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.85)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      backdropFilter: "blur(4px)",
    },
    modalBox: {
      background: "#0d1320",
      border: "1px solid #1e2d4a",
      borderRadius: "16px",
      padding: "32px",
      width: "600px",
      maxWidth: "95vw",
      maxHeight: "90vh",
      overflow: "auto",
    },
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▣" },
    { id: "jobs", label: "Job Feed", icon: "◈" },
    { id: "applied", label: "Applications", icon: "◎" },
    { id: "analytics", label: "Analytics", icon: "◇" },
    { id: "resume", label: "Resume", icon: "▤" },
    { id: "settings", label: "Settings", icon: "◉" },
  ];

  return (
    <div style={styles.app}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoText}>⬡ JobRadar</div>
          <div style={styles.logoSub}>AI JOB TRACKER</div>
        </div>
        {navItems.map(item => (
          <div key={item.id} style={styles.navItem(activeTab === item.id)} onClick={() => setActiveTab(item.id)}>
            <span style={{ fontSize: "14px" }}>{item.icon}</span>
            {item.label}
            {item.id === "jobs" && jobs.length > 0 && (
              <span style={{ ...styles.badge("#38bdf8", "#0f2035"), marginLeft: "auto" }}>{jobs.length}</span>
            )}
            {item.id === "applied" && appliedJobs.length > 0 && (
              <span style={{ ...styles.badge("#a78bfa", "#2d1f5e"), marginLeft: "auto" }}>{appliedJobs.length}</span>
            )}
          </div>
        ))}
        <div style={{ marginTop: "auto", padding: "20px", borderTop: "1px solid #1e2d4a" }}>
          <div style={{ fontSize: "11px", color: "#3a5070" }}>🔥 {streak} day streak</div>
          {lastFetch && <div style={{ fontSize: "10px", color: "#2a4060", marginTop: "4px" }}>Last fetch: {new Date(lastFetch).toLocaleDateString()}</div>}
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div>
            <div style={styles.header}>
              <div>
                <div style={styles.pageTitle}>Mission Control</div>
                <div style={{ fontSize: "12px", color: "#4a6080", marginTop: "4px" }}>{new Date().toDateString()}</div>
              </div>
              <button style={styles.fetchBtn} onClick={() => setShowFetchModal(true)}>
                ⬡ Fetch Jobs
              </button>
            </div>

            {/* Streak Banner */}
            <div style={{ ...styles.card, background: "linear-gradient(135deg, #0f2035, #1a1040)", borderColor: "#2d4a8a", marginBottom: "24px", display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ fontSize: "40px" }}>🔥</div>
              <div>
                <div style={{ fontSize: "22px", fontWeight: "700", color: "#38bdf8" }}>{streak} Day Streak!</div>
                <div style={{ fontSize: "12px", color: "#6b8aad" }}>Keep applying daily to maintain your streak and stay ahead</div>
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
              {[
                { label: "Jobs Fetched", value: analytics.totalFetched, color: "#38bdf8", icon: "◈" },
                { label: "Strong Matches", value: analytics.strongMatches, color: "#22c55e", icon: "◎" },
                { label: "Applied This Week", value: analytics.thisWeek, color: "#a78bfa", icon: "◇" },
                { label: "Success Rate", value: `${analytics.successRatio}%`, color: "#f59e0b", icon: "◉" },
              ].map((s, i) => (
                <div key={i} style={styles.statCard}>
                  <div style={{ fontSize: "24px", marginBottom: "4px" }}>{s.icon}</div>
                  <div style={{ fontSize: "28px", fontWeight: "700", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: "11px", color: "#4a6080", marginTop: "4px", letterSpacing: "1px" }}>{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>

            {/* Recent + Top Skills */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px", letterSpacing: "2px" }}>RECENT APPLICATIONS</div>
                {appliedJobs.length === 0 ? (
                  <div style={{ color: "#3a5070", fontSize: "13px" }}>No applications yet. Start applying!</div>
                ) : appliedJobs.slice(0, 4).map((a, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1e2d4a" }}>
                    <div>
                      <div style={{ fontSize: "13px", color: "#e2e8f0" }}>{a.job?.company_name}</div>
                      <div style={{ fontSize: "11px", color: "#4a6080" }}>{a.job?.job_title}</div>
                    </div>
                    <span style={styles.badge(STATUS_CONFIG[a.status]?.color, STATUS_CONFIG[a.status]?.bg)}>
                      {STATUS_CONFIG[a.status]?.icon} {a.status}
                    </span>
                  </div>
                ))}
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px", letterSpacing: "2px" }}>TOP SKILLS IN DEMAND</div>
                {analytics.topSkills.map((skill, i) => (
                  <div key={i} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "12px" }}>
                      <span style={{ color: "#a0b4cc" }}>{skill}</span>
                      <span style={{ color: "#38bdf8" }}>{90 - i * 10}%</span>
                    </div>
                    <div style={{ height: "4px", background: "#1e2d4a", borderRadius: "2px" }}>
                      <div style={{ height: "100%", width: `${90 - i * 10}%`, background: "linear-gradient(90deg, #0ea5e9, #6366f1)", borderRadius: "2px" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Job Feed */}
        {activeTab === "jobs" && (
          <div>
            <div style={styles.header}>
              <div style={styles.pageTitle}>Job Feed <span style={{ fontSize: "14px", color: "#4a6080" }}>({filteredJobs.length} jobs)</span></div>
              <button style={styles.fetchBtn} onClick={() => setShowFetchModal(true)}>⬡ Fetch New Jobs</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center" }}>
              <input style={{ ...styles.input, width: "280px" }} placeholder="Search companies or roles..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              <select style={{ ...styles.input, width: "150px" }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="match">Sort: Match Score</option>
                <option value="date">Sort: Date Posted</option>
              </select>
            </div>

            {jobs.length === 0 ? (
              <div style={{ ...styles.card, textAlign: "center", padding: "60px" }}>
                <div style={{ fontSize: "40px", marginBottom: "16px" }}>◈</div>
                <div style={{ color: "#4a6080", fontSize: "14px" }}>No jobs fetched yet. Click "Fetch New Jobs" to get started.</div>
              </div>
            ) : filteredJobs.map(job => (
              <div key={job.id} style={{ ...styles.jobCard, borderColor: applied[job.id] ? "#1e3a5f" : "#1e2d4a" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0" }}>{job.company_name}</span>
                      <span style={styles.badge("#38bdf8")}>{job.source}</span>
                      {job.fresher_or_immediate_joiner_flag === "Yes" && <span style={styles.badge("#22c55e", "#14391e")}>✓ Fresher OK</span>}
                      {applied[job.id] && <span style={styles.badge(STATUS_CONFIG[applied[job.id].status]?.color, STATUS_CONFIG[applied[job.id].status]?.bg)}>{STATUS_CONFIG[applied[job.id].status]?.icon} {applied[job.id].status}</span>}
                    </div>
                    <div style={{ fontSize: "14px", color: "#a0b4cc" }}>{job.job_title}</div>
                    <div style={{ fontSize: "12px", color: "#4a6080", marginTop: "2px" }}>📍 {job.location} · ⏱ {job.experience_required}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "28px", fontWeight: "700", color: job.match_score_1_to_10 >= 8 ? "#22c55e" : job.match_score_1_to_10 >= 6 ? "#f59e0b" : "#ef4444" }}>
                      {job.match_score_1_to_10}<span style={{ fontSize: "14px", color: "#4a6080" }}>/10</span>
                    </div>
                    <div style={{ fontSize: "10px", color: "#4a6080", letterSpacing: "1px" }}>MATCH SCORE</div>
                  </div>
                </div>

                <div style={{ fontSize: "12px", color: "#6b8aad", marginBottom: "12px", lineHeight: "1.6" }}>{job.job_description_summary}</div>

                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
                  {job.key_skills.map((s, i) => (
                    <span key={i} style={styles.badge("#8ab4d4", "#112035")}>{s}</span>
                  ))}
                  {job.salary_range && <span style={styles.badge("#f59e0b", "#2a1f00")}>💰 {job.salary_range}</span>}
                </div>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <a href={job.apply_link_direct} target="_blank" rel="noopener noreferrer" style={styles.applyBtn} onClick={() => !applied[job.id] && markApplied(job.id)}>
                    → Apply Now
                  </a>
                  {!applied[job.id] ? (
                    <button style={{ ...styles.applyBtn, background: "#1e2d4a", color: "#6b8aad" }} onClick={() => markApplied(job.id)}>Mark Applied</button>
                  ) : (
                    <select
                      style={{ ...styles.input, width: "auto", padding: "7px 12px", fontSize: "12px" }}
                      value={applied[job.id].status}
                      onChange={e => markApplied(job.id, e.target.value)}
                    >
                      {Object.keys(STATUS_CONFIG).map(s => <option key={s}>{s}</option>)}
                    </select>
                  )}
                  <span style={{ fontSize: "11px", color: "#3a5070", marginLeft: "auto" }}>Posted: {job.posted_date}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Applied Jobs */}
        {activeTab === "applied" && (
          <div>
            <div style={styles.header}>
              <div style={styles.pageTitle}>Applications <span style={{ fontSize: "14px", color: "#4a6080" }}>({appliedJobs.length} total)</span></div>
            </div>

            {/* Status Filter */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
              {["All", ...Object.keys(STATUS_CONFIG)].map(s => (
                <button key={s} style={{ ...styles.badge(filterStatus === s ? "#38bdf8" : "#4a6080", filterStatus === s ? "#0f2035" : "#0d1320"), cursor: "pointer", padding: "6px 12px", border: filterStatus === s ? "1px solid #38bdf8" : "1px solid #1e2d4a", fontFamily: "inherit", fontSize: "12px" }} onClick={() => setFilterStatus(s)}>
                  {STATUS_CONFIG[s]?.icon} {s}
                </button>
              ))}
            </div>

            {appliedJobs.length === 0 ? (
              <div style={{ ...styles.card, textAlign: "center", padding: "60px" }}>
                <div style={{ fontSize: "13px", color: "#4a6080" }}>No applications tracked yet.</div>
              </div>
            ) : appliedJobs.filter(a => filterStatus === "All" || a.status === filterStatus).map((a, i) => (
              <div key={i} style={{ ...styles.jobCard, borderLeft: `3px solid ${STATUS_CONFIG[a.status]?.color || "#38bdf8"}` }} onClick={() => setSelectedAppliedJob(a)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: "700", color: "#e2e8f0" }}>{a.job?.company_name}</div>
                    <div style={{ fontSize: "13px", color: "#a0b4cc" }}>{a.job?.job_title}</div>
                    <div style={{ fontSize: "11px", color: "#4a6080", marginTop: "4px" }}>Applied: {a.appliedDate} · {a.job?.location}</div>
                    {a.followupDate && <div style={{ fontSize: "11px", color: "#f59e0b", marginTop: "2px" }}>⏰ Follow-up: {a.followupDate}</div>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                    <span style={styles.badge(STATUS_CONFIG[a.status]?.color, STATUS_CONFIG[a.status]?.bg)}>
                      {STATUS_CONFIG[a.status]?.icon} {a.status}
                    </span>
                    <select
                      style={{ ...styles.input, width: "160px", padding: "5px 8px", fontSize: "11px" }}
                      value={a.status}
                      onChange={e => { e.stopPropagation(); updateApplied(a.jobId, { status: e.target.value }); }}
                    >
                      {Object.keys(STATUS_CONFIG).map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                {a.notes && <div style={{ fontSize: "12px", color: "#4a6080", marginTop: "10px", padding: "8px 12px", background: "#080c14", borderRadius: "6px" }}>📝 {a.notes}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <div>
            <div style={styles.header}>
              <div style={styles.pageTitle}>Analytics</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px" }}>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px", letterSpacing: "2px" }}>APPLICATION STATUS BREAKDOWN</div>
                {Object.keys(STATUS_CONFIG).map(s => {
                  const count = appliedJobs.filter(a => a.status === s).length;
                  const pct = appliedJobs.length ? (count / appliedJobs.length) * 100 : 0;
                  return (
                    <div key={s} style={{ marginBottom: "14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "12px" }}>
                        <span style={{ color: STATUS_CONFIG[s].color }}>{STATUS_CONFIG[s].icon} {s}</span>
                        <span style={{ color: "#4a6080" }}>{count}</span>
                      </div>
                      <div style={{ height: "5px", background: "#1e2d4a", borderRadius: "3px" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: STATUS_CONFIG[s].color, borderRadius: "3px", transition: "width 0.5s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px", letterSpacing: "2px" }}>FETCH HISTORY (5 DAYS)</div>
                {history.length === 0 ? <div style={{ color: "#3a5070", fontSize: "13px" }}>No fetch history yet.</div> : history.map((h, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1e2d4a", fontSize: "12px" }}>
                    <span style={{ color: "#a0b4cc" }}>{h.date}</span>
                    <span style={{ color: "#38bdf8" }}>{h.count} jobs</span>
                    <span style={{ color: "#4a6080" }}>{h.model}</span>
                  </div>
                ))}
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px", letterSpacing: "2px" }}>MOST DEMANDED SKILLS</div>
                {analytics.topSkills.map((skill, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #1e2d4a" }}>
                    <span style={{ fontSize: "13px", color: "#a0b4cc" }}>{skill}</span>
                    <div style={{ display: "flex", gap: "4px" }}>
                      {[...Array(10)].map((_, j) => (
                        <div key={j} style={{ width: "8px", height: "8px", borderRadius: "2px", background: j < (9 - i) ? "#0ea5e9" : "#1e2d4a" }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={styles.card}>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "20px", letterSpacing: "2px" }}>KEY METRICS</div>
                {[
                  { label: "Total Jobs Fetched", value: analytics.totalFetched, color: "#38bdf8" },
                  { label: "Strong Matches (8+)", value: analytics.strongMatches, color: "#22c55e" },
                  { label: "Total Applications", value: appliedJobs.length, color: "#a78bfa" },
                  { label: "Applied This Week", value: analytics.thisWeek, color: "#f59e0b" },
                  { label: "Success Rate", value: `${analytics.successRatio}%`, color: "#22c55e" },
                  { label: "Day Streak", value: `🔥 ${streak}`, color: "#f59e0b" },
                ].map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1e2d4a", fontSize: "13px" }}>
                    <span style={{ color: "#6b8aad" }}>{m.label}</span>
                    <span style={{ color: m.color, fontWeight: "700" }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Resume Manager */}
        {activeTab === "resume" && (
          <div>
            <div style={styles.header}>
              <div style={styles.pageTitle}>Resume Manager</div>
            </div>
            <div style={styles.card}>
              <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "20px", letterSpacing: "2px" }}>UPLOAD & PARSE RESUME</div>
              <div
                style={{ border: "2px dashed #1e2d4a", borderRadius: "12px", padding: "48px", textAlign: "center", cursor: "pointer", transition: "border-color 0.2s" }}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleResumeUpload(f); }}
                onClick={() => document.getElementById("resumeFile").click()}
              >
                <div style={{ fontSize: "36px", marginBottom: "12px" }}>▤</div>
                <div style={{ color: "#6b8aad", fontSize: "14px" }}>Drop your resume here or click to upload</div>
                <div style={{ color: "#3a5070", fontSize: "12px", marginTop: "4px" }}>PDF, DOCX, or TXT supported</div>
                <input id="resumeFile" type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) handleResumeUpload(f); }} />
              </div>
              {resume && (
                <div style={{ marginTop: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                    <span style={styles.badge("#22c55e", "#14391e")}>✓ Parsed</span>
                    <span style={{ fontSize: "13px", color: "#a0b4cc" }}>{resume.name}</span>
                    <span style={{ fontSize: "11px", color: "#3a5070", marginLeft: "auto" }}>{new Date(resume.uploadedAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ ...styles.input, padding: "16px", height: "300px", overflowY: "auto", whiteSpace: "pre-wrap", fontSize: "11px", color: "#6b8aad", lineHeight: "1.6" }}>
                    {JSON.stringify(resume.json, null, 2)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings */}
        {activeTab === "settings" && (
          <div>
            <div style={styles.header}>
              <div style={styles.pageTitle}>API Settings</div>
            </div>
            <div style={styles.card}>
              <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "20px", letterSpacing: "2px" }}>AI MODEL API KEYS</div>
              <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "20px", padding: "12px", background: "#080c14", borderRadius: "8px", lineHeight: "1.6" }}>
                ⚠ API keys are stored locally in your browser. They are never sent to any server except the AI provider you select.
              </div>
              {AI_MODELS.map(model => (
                <div key={model.id} style={{ marginBottom: "16px", padding: "16px", background: "#080c14", borderRadius: "8px", border: "1px solid #1e2d4a" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                    <span style={{ fontSize: "20px", color: "#38bdf8" }}>{model.icon}</span>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#e2e8f0" }}>{model.name}</div>
                      <div style={{ fontSize: "11px", color: "#4a6080" }}>{model.provider}</div>
                    </div>
                    {apiKeys[model.id] && <span style={{ ...styles.badge("#22c55e", "#14391e"), marginLeft: "auto" }}>✓ Connected</span>}
                  </div>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <input
                      style={styles.input}
                      type="password"
                      placeholder={`Enter ${model.name} API key...`}
                      value={tempApiKeys[model.id] || ""}
                      onChange={e => setTempApiKeys({ ...tempApiKeys, [model.id]: e.target.value })}
                    />
                    <button
                      style={{ ...styles.applyBtn, whiteSpace: "nowrap" }}
                      onClick={() => {
                        if (tempApiKeys[model.id]) {
                          setApiKeys({ ...apiKeys, [model.id]: tempApiKeys[model.id] });
                          setTempApiKeys({ ...tempApiKeys, [model.id]: "" });
                        }
                      }}
                    >Save</button>
                    {apiKeys[model.id] && (
                      <button style={{ ...styles.applyBtn, background: "#3b1515", color: "#ef4444" }} onClick={() => { const k = { ...apiKeys }; delete k[model.id]; setApiKeys(k); }}>Remove</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fetch Modal */}
      {showFetchModal && (
        <div style={styles.modal} onClick={e => { if (e.target === e.currentTarget) { setShowFetchModal(false); setFetchStep(1); }}}>
          <div style={styles.modalBox}>
            {fetchStep === 1 && (
              <>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#e2e8f0", marginBottom: "6px" }}>⬡ Fetch Jobs</div>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "24px" }}>Select an AI model to power your job search</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {AI_MODELS.map(model => (
                    <div
                      key={model.id}
                      style={{ padding: "16px", background: "#080c14", border: `1px solid ${selectedModel === model.id ? "#38bdf8" : "#1e2d4a"}`, borderRadius: "10px", cursor: "pointer", transition: "all 0.15s" }}
                      onClick={() => setSelectedModel(model.id)}
                    >
                      <div style={{ fontSize: "20px", marginBottom: "6px", color: selectedModel === model.id ? "#38bdf8" : "#4a6080" }}>{model.icon}</div>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#e2e8f0" }}>{model.name}</div>
                      <div style={{ fontSize: "11px", color: "#4a6080" }}>{model.provider}</div>
                      {!apiKeys[model.id] && <div style={{ fontSize: "10px", color: "#ef4444", marginTop: "4px" }}>⚠ No API key</div>}
                      {apiKeys[model.id] && <div style={{ fontSize: "10px", color: "#22c55e", marginTop: "4px" }}>✓ Ready</div>}
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "24px", justifyContent: "flex-end" }}>
                  <button style={{ ...styles.applyBtn, background: "#1e2d4a", color: "#6b8aad" }} onClick={() => { setShowFetchModal(false); setFetchStep(1); }}>Cancel</button>
                  <button style={{ ...styles.fetchBtn, opacity: !selectedModel ? 0.5 : 1 }} disabled={!selectedModel} onClick={() => { if (selectedModel) setFetchStep(2); }}>Next →</button>
                </div>
              </>
            )}

            {fetchStep === 2 && (
              <>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#e2e8f0", marginBottom: "6px" }}>▤ Resume</div>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "24px" }}>Upload your resume to extract candidate profile for matching</div>
                {resume ? (
                  <div style={{ padding: "16px", background: "#080c14", border: "1px solid #22c55e", borderRadius: "10px", marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={styles.badge("#22c55e", "#14391e")}>✓ Ready</span>
                      <span style={{ fontSize: "13px", color: "#a0b4cc" }}>{resume.name}</span>
                    </div>
                    <div style={{ fontSize: "11px", color: "#4a6080", marginTop: "6px" }}>Profile extracted: {resume.json?.candidate_profile?.core_skills?.length || 0} skills detected</div>
                  </div>
                ) : (
                  <div
                    style={{ border: "2px dashed #1e2d4a", borderRadius: "10px", padding: "32px", textAlign: "center", cursor: "pointer", marginBottom: "16px" }}
                    onClick={() => document.getElementById("modalResumeFile").click()}
                  >
                    <div style={{ fontSize: "28px", marginBottom: "8px" }}>▤</div>
                    <div style={{ fontSize: "13px", color: "#6b8aad" }}>Click to upload resume</div>
                    <input id="modalResumeFile" type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) handleResumeUpload(f); }} />
                  </div>
                )}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                  <button style={{ ...styles.applyBtn, background: "#1e2d4a", color: "#6b8aad" }} onClick={() => setFetchStep(1)}>← Back</button>
                  <button style={{ ...styles.fetchBtn, opacity: !resume ? 0.5 : 1 }} disabled={!resume} onClick={() => { if (resume) setFetchStep(3); }}>Next →</button>
                </div>
              </>
            )}

            {fetchStep === 3 && (
              <>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#e2e8f0", marginBottom: "6px" }}>◈ Search Prompt</div>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "16px" }}>Customize the AI prompt or leave blank to use the default based on your resume</div>
                <textarea
                  style={{ ...styles.input, height: "200px", resize: "vertical", lineHeight: "1.6" }}
                  placeholder='Leave empty to use default prompt generated from your resume. Or customize: "Focus on remote Java roles at fintech companies with immediate joining..."'
                  value={customPrompt}
                  onChange={e => setCustomPrompt(e.target.value)}
                />
                <div style={{ fontSize: "11px", color: "#3a5070", marginTop: "8px", padding: "8px 12px", background: "#080c14", borderRadius: "6px" }}>
                  Default prompt includes: Role focus (Java Backend, Cloud, DevOps), location preferences (India Remote, Hyderabad, Bangalore, Chennai, Pune), experience filter (0-2 years), skill matching, and match scoring.
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "20px", justifyContent: "flex-end" }}>
                  <button style={{ ...styles.applyBtn, background: "#1e2d4a", color: "#6b8aad" }} onClick={() => setFetchStep(2)}>← Back</button>
                  <button style={styles.fetchBtn} onClick={handleFetch}>⬡ Start Fetching</button>
                </div>
              </>
            )}

            {fetchStep === 4 && (
              <div style={{ textAlign: "center", padding: "20px" }}>
                <div style={{ fontSize: "48px", marginBottom: "20px", animation: "spin 2s linear infinite" }}>◈</div>
                <div style={{ fontSize: "16px", fontWeight: "700", color: "#e2e8f0", marginBottom: "8px" }}>
                  {fetchProgress < 30 ? "Initializing AI model..." : fetchProgress < 60 ? "Searching job boards..." : fetchProgress < 85 ? "Scoring & deduplicating..." : "Finalizing results..."}
                </div>
                <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "24px" }}>Using {AI_MODELS.find(m => m.id === selectedModel)?.name} to search LinkedIn, Naukri, Wellfound & more</div>
                <div style={{ height: "6px", background: "#1e2d4a", borderRadius: "3px", marginBottom: "8px" }}>
                  <div style={{ height: "100%", width: `${fetchProgress}%`, background: "linear-gradient(90deg, #0ea5e9, #6366f1)", borderRadius: "3px", transition: "width 0.3s" }} />
                </div>
                <div style={{ fontSize: "12px", color: "#38bdf8" }}>{Math.round(fetchProgress)}%</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Applied Job Detail Modal */}
      {selectedAppliedJob && (
        <div style={styles.modal} onClick={e => { if (e.target === e.currentTarget) setSelectedAppliedJob(null); }}>
          <div style={styles.modalBox}>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>{selectedAppliedJob.job?.company_name}</div>
            <div style={{ fontSize: "14px", color: "#6b8aad", marginBottom: "20px" }}>{selectedAppliedJob.job?.job_title}</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
              <div>
                <div style={{ fontSize: "11px", color: "#4a6080", marginBottom: "4px", letterSpacing: "1px" }}>STATUS</div>
                <select
                  style={styles.input}
                  value={selectedAppliedJob.status}
                  onChange={e => { const s = e.target.value; updateApplied(selectedAppliedJob.jobId, { status: s }); setSelectedAppliedJob({ ...selectedAppliedJob, status: s }); }}
                >
                  {Object.keys(STATUS_CONFIG).map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: "11px", color: "#4a6080", marginBottom: "4px", letterSpacing: "1px" }}>APPLIED DATE</div>
                <input type="date" style={styles.input} value={selectedAppliedJob.appliedDate} onChange={e => { updateApplied(selectedAppliedJob.jobId, { appliedDate: e.target.value }); setSelectedAppliedJob({ ...selectedAppliedJob, appliedDate: e.target.value }); }} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ fontSize: "11px", color: "#4a6080", marginBottom: "4px", letterSpacing: "1px" }}>FOLLOW-UP REMINDER DATE</div>
                <input type="date" style={styles.input} value={selectedAppliedJob.followupDate || ""} onChange={e => { updateApplied(selectedAppliedJob.jobId, { followupDate: e.target.value }); setSelectedAppliedJob({ ...selectedAppliedJob, followupDate: e.target.value }); }} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ fontSize: "11px", color: "#4a6080", marginBottom: "4px", letterSpacing: "1px" }}>NOTES</div>
                <textarea
                  style={{ ...styles.input, height: "80px", resize: "vertical" }}
                  placeholder="Recruiter name, interview notes, salary discussed..."
                  value={selectedAppliedJob.notes || ""}
                  onChange={e => { updateApplied(selectedAppliedJob.jobId, { notes: e.target.value }); setSelectedAppliedJob({ ...selectedAppliedJob, notes: e.target.value }); }}
                />
              </div>
            </div>

            {selectedAppliedJob.job?.apply_link_direct && (
              <a href={selectedAppliedJob.job.apply_link_direct} target="_blank" rel="noopener noreferrer" style={{ ...styles.applyBtn, display: "block", textAlign: "center", marginBottom: "12px" }}>
                → Open Job Posting
              </a>
            )}
            <button style={{ ...styles.applyBtn, background: "#1e2d4a", color: "#6b8aad", width: "100%", textAlign: "center" }} onClick={() => setSelectedAppliedJob(null)}>Close</button>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #080c14; }
        ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 3px; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select option { background: #0d1320; }
      `}</style>
    </div>
  );
}
