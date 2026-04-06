import { useState, useEffect, useMemo } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from "recharts";

// ─── API CONFIG ────────────────────────────────────────────
const API = "http://localhost:8000";

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `API error ${res.status}`);
  }
  return res.json();
}

// ─── AUTHORIZED USERS ─────────────────────────────────────
// Only these users can log in. Staff cannot access the system.
const USERS = [
  { username: "admin",    password: "admin123",   role: "HR Admin",    name: "HR Administrator", color: "#6366f1", canAdd: true,  canDelete: true,  canReview: true  },
  { username: "manager",  password: "manager123", role: "Manager",     name: "Team Manager",     color: "#10b981", canAdd: true,  canDelete: false, canReview: true  },
  { username: "teamlead", password: "lead123",    role: "Team Lead",   name: "Team Lead",        color: "#f59e0b", canAdd: false, canDelete: false, canReview: true  },
];

// ─── CONSTANTS ────────────────────────────────────────────
const DEPARTMENTS = ["Engineering", "Marketing", "Sales", "Design", "Operations"];
const ROLES = ["Junior", "Mid-level", "Senior", "Lead", "Manager"];
const KPIs = [
  { key: "productivity", label: "Productivity", icon: "⚡" },
  { key: "quality",      label: "Quality",      icon: "✨" },
  { key: "teamwork",     label: "Teamwork",     icon: "🤝" },
  { key: "punctuality",  label: "Punctuality",  icon: "🕐" },
  { key: "initiative",   label: "Initiative",   icon: "🚀" },
];
const PERIODS = ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"];

const scoreColor = (s) => s >= 85 ? "#10b981" : s >= 70 ? "#f59e0b" : "#ef4444";
const scoreBg    = (s) => s >= 85 ? "#10b98120" : s >= 70 ? "#f59e0b20" : "#ef444420";
const scoreLabel = (s) => s >= 85 ? "Excellent" : s >= 70 ? "Good" : "Needs Work";
const avg = (obj) => {
  const vals = KPIs.map(k => obj?.[k.key] ?? 70);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
};

// ══════════════════════════════════════════════════════════
// LOGIN PAGE COMPONENT
// ══════════════════════════════════════════════════════════
function LoginPage({ onLogin, onStaffLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }
    setLoading(true);
    setError("");
    setTimeout(() => {
      const user = USERS.find(
        u => u.username === username.trim().toLowerCase() &&
             u.password === password
      );
      if (user) {
        onLogin(user);
      } else {
        setError("Invalid username or password. Access denied.");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0f1117",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#e2e8f0"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
        .login-input { width:100%; padding:12px 16px; background:#111318; border:1px solid #2a2d3a;
          color:#e2e8f0; border-radius:10px; font-family:inherit; font-size:14px; outline:none; transition:border .2s; }
        .login-input:focus { border-color:#6366f1; }
        .login-btn { width:100%; padding:13px; background:#6366f1; color:#fff; border:none;
          border-radius:10px; font-family:inherit; font-weight:700; font-size:15px; cursor:pointer; transition:all .2s; }
        .login-btn:hover:not(:disabled) { background:#5558e3; transform:translateY(-1px); }
        .login-btn:disabled { opacity:0.7; cursor:not-allowed; }
        .role-chip { padding:6px 14px; border-radius:20px; font-size:12px; font-weight:600; border:1px solid; cursor:default; }
      `}</style>

      <div style={{ width: "100%", maxWidth: 420, animation: "fadeIn .5s ease" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>⚡</div>
          <div style={{ fontFamily: "'Space Grotesk'", fontSize: 26, fontWeight: 700, color: "#818cf8" }}>PerfTrack</div>
          <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Staff Performance Suite</div>
        </div>

        {/* Card */}
        <div style={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 16, padding: 32 }}>
          <div style={{ fontFamily: "'Space Grotesk'", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>
            Sign in to continue
          </div>
          <div style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>
            Authorized personnel only
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#ef444415", border: "1px solid #ef444430", color: "#ef4444",
              padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 20,
              animation: "shake .4s ease"
            }}>
              🔒 {error}
            </div>
          )}

          {/* Username */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 8, letterSpacing: 0.5 }}>
              USERNAME
            </label>
            <input
              className="login-input"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 8, letterSpacing: 0.5 }}>
              PASSWORD
            </label>
            <div style={{ position: "relative" }}>
              <input
                className="login-input"
                type={showPass ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                autoComplete="current-password"
                style={{ paddingRight: 44 }}
              />
              <button onClick={() => setShowPass(p => !p)} style={{
                position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 16
              }}>{showPass ? "🙈" : "👁"}</button>
            </div>
          </div>

          {/* Login button */}
          <button className="login-btn" onClick={handleLogin} disabled={loading}>
            {loading
              ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={{ width: 16, height: 16, border: "2px solid #ffffff40", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin .7s linear infinite", display: "inline-block" }} />
                  Verifying...
                </span>
              : "→  Sign In"
            }
          </button>

          {/* Role chips */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #1e2130" }}>
            <div style={{ fontSize: 11, color: "#374151", marginBottom: 12, textAlign: "center", fontWeight: 600, letterSpacing: 0.5 }}>
              AUTHORIZED ROLES
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { role: "HR Admin",  desc: "Full access",       color: "#6366f1" },
                { role: "Manager",   desc: "Team management",   color: "#10b981" },
                { role: "Team Lead", desc: "Reviews only",      color: "#f59e0b" },
              ].map(r => (
                <div key={r.role} style={{
                  background: r.color + "10", border: `1px solid ${r.color}30`,
                  borderRadius: 8, padding: "8px 10px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: r.color }}>{r.role}</div>
                  <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button onClick={onStaffLogin} style={{
            background: "transparent", border: "1px solid #10b98130", color: "#10b981",
            padding: "9px 20px", borderRadius: 8, cursor: "pointer", fontSize: 13,
            fontFamily: "inherit", fontWeight: 600, transition: "all .2s"
          }}
            onMouseEnter={e => { e.currentTarget.style.background="#10b98115"; }}
            onMouseLeave={e => { e.currentTarget.style.background="transparent"; }}
          >
            👤 Staff Login →
          </button>
          <div style={{ fontSize:11, color:"#374151", marginTop:8 }}>Staff members use separate login</div>
        </div>
      </div>
    </div>
  );
}
// ══════════════════════════════════════════════════════════
// STAFF PORTAL COMPONENT
// ══════════════════════════════════════════════════════════
function StaffPortal({ onLogout }) {
  const [staffUser, setStaffUser]       = useState(null);
  const [profile, setProfile]           = useState(null);
  const [loading, setLoading]           = useState(false);
  const [toast, setToast]               = useState(null);
  const [loginForm, setLoginForm]       = useState({ username: "", password: "" });
  const [loginError, setLoginError]     = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showPass, setShowPass]         = useState(false);
  const [activeGoal, setActiveGoal]     = useState(null);
  const [proofForm, setProofForm]       = useState({ description: "", proof_text: "" });
  const [submitting, setSubmitting]     = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleStaffLogin = async () => {
    if (!loginForm.username.trim() || !loginForm.password.trim()) {
      setLoginError("Please enter both fields");
      return;
    }
    setLoginLoading(true);
    setLoginError("");
    try {
      const user = await api("/staff/login", {
        method: "POST",
        body: JSON.stringify(loginForm)
      });
      setStaffUser(user);
      loadProfile(user.employee_id);
    } catch (e) {
      setLoginError("Invalid username or password");
    } finally {
      setLoginLoading(false);
    }
  };

  const loadProfile = async (empId) => {
    setLoading(true);
    try {
      const data = await api(`/staff/${empId}/profile`);
      setProfile(data);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProof = async (goal) => {
    if (!proofForm.description.trim() || !proofForm.proof_text.trim()) {
      showToast("Please fill in both fields", "error");
      return;
    }
    if (proofForm.description.length < 10) {
      showToast("Description must be at least 10 characters", "error");
      return;
    }
    setSubmitting(true);
    try {
      await api("/staff/proof", {
        method: "POST",
        body: JSON.stringify({
          goal_id: goal.id,
          employee_id: staffUser.employee_id,
          description: proofForm.description,
          proof_text: proofForm.proof_text
        })
      });
      showToast("Proof submitted successfully! Waiting for manager review.");
      setActiveGoal(null);
      setProofForm({ description: "", proof_text: "" });
      loadProfile(staffUser.employee_id);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const scoreColor = (s) => s >= 85 ? "#10b981" : s >= 70 ? "#f59e0b" : "#ef4444";
  const KPIs = [
    { key: "productivity", label: "Productivity", icon: "⚡" },
    { key: "quality",      label: "Quality",      icon: "✨" },
    { key: "teamwork",     label: "Teamwork",     icon: "🤝" },
    { key: "punctuality",  label: "Punctuality",  icon: "🕐" },
    { key: "initiative",   label: "Initiative",   icon: "🚀" },
  ];

  const trendData = profile?.reviews?.map(r => ({
    period: r.period, score: r.overall_score
  })) || [];

  // ── Staff Login Screen ─────────────────────────────────
  if (!staffUser) {
    return (
      <div style={{ minHeight: "100vh", background: "#0f1117", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans',sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap');
          * { box-sizing:border-box; margin:0; padding:0; }
          @keyframes fadeIn { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
          @keyframes spin { to{transform:rotate(360deg)} }
          @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
          .s-input { width:100%;padding:12px 16px;background:#111318;border:1px solid #2a2d3a;color:#e2e8f0;border-radius:10px;font-family:inherit;font-size:14px;outline:none;transition:border .2s; }
          .s-input:focus { border-color:#10b981; }
          .s-btn { width:100%;padding:13px;background:#10b981;color:#fff;border:none;border-radius:10px;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer;transition:all .2s; }
          .s-btn:hover:not(:disabled) { background:#059669;transform:translateY(-1px); }
          .s-btn:disabled { opacity:0.7;cursor:not-allowed; }
          .back-btn { background:transparent;border:1px solid #2a2d3a;color:#64748b;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:13px;transition:all .2s; }
          .back-btn:hover { background:#2a2d3a;color:#e2e8f0; }
        `}</style>
        <div style={{ width: "100%", maxWidth: 400, animation: "fadeIn .5s ease" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>👤</div>
            <div style={{ fontFamily: "'Space Grotesk'", fontSize: 24, fontWeight: 700, color: "#10b981" }}>Staff Portal</div>
            <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>View your tasks and submit proof</div>
          </div>

          <div style={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 16, padding: 28 }}>
            <div style={{ fontFamily: "'Space Grotesk'", fontSize: 17, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>Sign in</div>
            <div style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>Staff credentials only</div>

            {loginError && (
              <div style={{ background: "#ef444415", border: "1px solid #ef444430", color: "#ef4444", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16, animation: "shake .4s ease" }}>
                🔒 {loginError}
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, letterSpacing: 0.5 }}>USERNAME</label>
              <input className="s-input" placeholder="e.g. priya" value={loginForm.username}
                onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleStaffLogin()} />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ fontSize: 11, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, letterSpacing: 0.5 }}>PASSWORD</label>
              <div style={{ position: "relative" }}>
                <input className="s-input" type={showPass ? "text" : "password"} placeholder="Enter password"
                  value={loginForm.password}
                  onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleStaffLogin()}
                  style={{ paddingRight: 44 }} />
                <button onClick={() => setShowPass(p => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 15 }}>{showPass ? "🙈" : "👁"}</button>
              </div>
            </div>

            <button className="s-btn" onClick={handleStaffLogin} disabled={loginLoading}>
              {loginLoading
                ? <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                    <span style={{ width:16, height:16, border:"2px solid #ffffff40", borderTop:"2px solid #fff", borderRadius:"50%", animation:"spin .7s linear infinite", display:"inline-block" }} />
                    Signing in...
                  </span>
                : "→  Sign In"}
            </button>

            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #1e2130", fontSize: 11, color: "#374151", textAlign: "center" }}>
              Staff credentials: firstname / firstname@123<br/>
              e.g. priya / priya@123
            </div>
          </div>

          <div style={{ textAlign: "center", marginTop: 14 }}>
            <button className="back-btn" onClick={onLogout}>← Back to main login</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Staff Dashboard ────────────────────────────────────
  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: "#0f1117", minHeight: "100vh", color: "#e2e8f0" }}>
      {toast && (
        <div style={{ position:"fixed", top:24, right:24, zIndex:9999, background: toast.type==="error" ? "#ef4444" : "#10b981", color:"#fff", padding:"12px 20px", borderRadius:10, fontSize:14, fontWeight:600, boxShadow:"0 8px 32px #0008", animation:"fadeIn .3s ease" }}>
          {toast.type === "success" ? "✓ " : "✗ "}{toast.msg}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .s-card { background:#1a1d27; border:1px solid #2a2d3a; border-radius:14px; }
        .s-kpi-bar { height:6px; border-radius:3px; background:#1e2130; overflow:hidden; }
        .proof-btn { padding:8px 16px; background:#10b981; color:#fff; border:none; border-radius:8px; cursor:pointer; font-family:inherit; font-weight:600; font-size:13px; transition:all .2s; }
        .proof-btn:hover { background:#059669; transform:translateY(-1px); }
        .proof-btn-cancel { padding:8px 16px; background:transparent; color:#64748b; border:1px solid #2a2d3a; border-radius:8px; cursor:pointer; font-family:inherit; font-weight:600; font-size:13px; }
        .proof-btn-cancel:hover { background:#2a2d3a; }
        .s-textarea { width:100%; padding:12px 14px; background:#111318; border:1px solid #2a2d3a; color:#e2e8f0; border-radius:8px; font-family:inherit; font-size:14px; outline:none; resize:vertical; min-height:90px; transition:border .2s; }
        .s-textarea:focus { border-color:#10b981; }
        .logout-btn { background:transparent; border:1px solid #2a2d3a; color:#64748b; padding:7px 14px; border-radius:8px; cursor:pointer; font-family:inherit; font-size:13px; transition:all .2s; }
        .logout-btn:hover { background:#ef444415; color:#ef4444; border-color:#ef444430; }
      `}</style>

      {/* Header */}
      <div style={{ background:"#13151f", borderBottom:"1px solid #1e2130", padding:"16px 32px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ fontFamily:"'Space Grotesk'", fontWeight:700, fontSize:18, color:"#10b981" }}>⚡ PerfTrack</div>
          <div style={{ width:1, height:20, background:"#2a2d3a" }} />
          <div style={{ fontSize:13, color:"#64748b" }}>Staff Portal</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:8, background:"#10b98130", border:"1px solid #10b98150", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>👤</div>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:"#e2e8f0" }}>{staffUser.name}</div>
              <div style={{ fontSize:11, color:"#10b981" }}>{staffUser.role} · {staffUser.department}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={() => { setStaffUser(null); setProfile(null); onLogout(); }}>⎋ Sign Out</button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>

        {loading && (
          <div style={{ textAlign:"center", padding:60, color:"#475569" }}>
            <div style={{ width:32, height:32, border:"3px solid #2a2d3a", borderTop:"3px solid #10b981", borderRadius:"50%", animation:"spin .8s linear infinite", margin:"0 auto 12px" }} />
            Loading your profile...
          </div>
        )}

        {profile && !loading && (
          <div style={{ animation:"slideUp .4s ease" }}>

            {/* Welcome banner */}
            <div style={{ marginBottom:24 }}>
              <h1 style={{ fontFamily:"'Space Grotesk'", fontSize:24, fontWeight:700, color:"#f1f5f9" }}>
                Welcome back, {staffUser.name.split(" ")[0]} 👋
              </h1>
              <p style={{ color:"#64748b", fontSize:14, marginTop:4 }}>
                {staffUser.role} · {staffUser.department} · View your performance and submit task proof
              </p>
            </div>

            {/* Score card row */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
              {[
                { label:"Overall Score",  value:`${profile.latest_score ?? 70}%`, color: scoreColor(profile.latest_score ?? 70), icon:"🎯" },
                { label:"Tasks Completed", value:`${profile.completed_goals ?? 0}/${profile.total_goals ?? 0}`, color:"#10b981", icon:"✅" },
                { label:"Reviews Given",  value: profile.reviews?.length ?? 0, color:"#6366f1", icon:"📋" },
              ].map((s,i) => (
                <div key={i} className="s-card" style={{ padding:"18px 20px" }}>
                  <div style={{ fontSize:22, marginBottom:6 }}>{s.icon}</div>
                  <div style={{ fontSize:11, color:"#64748b", fontWeight:600, marginBottom:6 }}>{s.label}</div>
                  <div style={{ fontSize:26, fontWeight:700, color:s.color, fontFamily:"'Space Grotesk'" }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* KPI breakdown + Trend */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:24 }}>
              <div className="s-card" style={{ padding:20 }}>
                <div style={{ fontWeight:600, marginBottom:16, fontSize:14 }}>My KPI Scores</div>
                {KPIs.map(k => {
                  const score = profile[k.key] ?? 70;
                  return (
                    <div key={k.key} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                      <span style={{ fontSize:16 }}>{k.icon}</span>
                      <span style={{ fontSize:13, color:"#94a3b8", width:90 }}>{k.label}</span>
                      <div className="s-kpi-bar" style={{ flex:1 }}>
                        <div style={{ height:"100%", width:`${score}%`, background:scoreColor(score), borderRadius:3, transition:"width .8s" }} />
                      </div>
                      <span style={{ fontSize:13, fontWeight:700, color:scoreColor(score), width:38, textAlign:"right" }}>{score}%</span>
                    </div>
                  );
                })}
              </div>

              <div className="s-card" style={{ padding:20 }}>
                <div style={{ fontWeight:600, marginBottom:12, fontSize:14 }}>My Performance Trend</div>
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={trendData}>
                      <CartesianGrid stroke="#1e2130" strokeDasharray="3 3" />
                      <XAxis dataKey="period" tick={{ fill:"#64748b", fontSize:10 }} axisLine={false} />
                      <YAxis domain={[40,100]} tick={{ fill:"#64748b", fontSize:11 }} axisLine={false} />
                      <Tooltip contentStyle={{ background:"#1a1d27", border:"1px solid #2a2d3a", borderRadius:8, color:"#e2e8f0" }} />
                      <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} dot={{ fill:"#10b981", r:4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ color:"#475569", fontSize:13, textAlign:"center", padding:40 }}>No review history yet</div>
                )}
              </div>
            </div>

            {/* Tasks / Goals with Proof Submission */}
            <div className="s-card" style={{ padding:20 }}>
              <div style={{ fontWeight:600, marginBottom:4, fontSize:14 }}>My Tasks & Goals</div>
              <div style={{ fontSize:12, color:"#475569", marginBottom:16 }}>Click Submit Proof on any completed task to notify your manager</div>

              {(profile.goals || []).length === 0 && (
                <div style={{ color:"#475569", fontSize:13, padding:"20px 0", textAlign:"center" }}>No tasks assigned yet</div>
              )}

              {(profile.goals || []).map(g => {
                const proof = g.task_proofs?.[0];
                const proofStatus = proof?.status;

                return (
                  <div key={g.id}>
                    {/* Task row */}
                    <div style={{ display:"flex", alignItems:"center", gap:12, padding:"14px 0", borderBottom:"1px solid #1e2130" }}>
                      {/* Status icon */}
                      <div style={{ width:22, height:22, borderRadius:6, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13,
                        background: g.is_done ? "#10b98120" : "#2a2d3a",
                        border: `2px solid ${g.is_done ? "#10b981" : "#3a3d4d"}`
                      }}>
                        {g.is_done ? "✓" : "○"}
                      </div>

                      {/* Task text */}
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:14, color: g.is_done ? "#94a3b8" : "#e2e8f0", textDecoration: g.is_done ? "line-through" : "none" }}>
                          {g.text}
                        </div>
                        {/* Proof status badge */}
                        {proofStatus && (
                          <div style={{ marginTop:4, display:"inline-flex", alignItems:"center", gap:4, padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:600,
                            background: proofStatus==="approved" ? "#10b98120" : proofStatus==="rejected" ? "#ef444420" : "#f59e0b20",
                            color: proofStatus==="approved" ? "#10b981" : proofStatus==="rejected" ? "#ef4444" : "#f59e0b",
                          }}>
                            {proofStatus==="approved" ? "✓ Approved by manager" : proofStatus==="rejected" ? "✗ Rejected — resubmit" : "⏳ Proof pending review"}
                          </div>
                        )}
                        {proof?.manager_comment && (
                          <div style={{ fontSize:12, color:"#64748b", marginTop:4, fontStyle:"italic" }}>
                            Manager: "{proof.manager_comment}"
                          </div>
                        )}
                      </div>

                      {/* Submit proof button */}
                      {!g.is_done && proofStatus !== "pending" && proofStatus !== "approved" && (
                        <button className="proof-btn" onClick={() => { setActiveGoal(g); setProofForm({ description:"", proof_text:"" }); }}>
                          📎 Submit Proof
                        </button>
                      )}
                      {proofStatus === "pending" && (
                        <span style={{ fontSize:12, color:"#f59e0b", fontWeight:600 }}>Awaiting review</span>
                      )}
                    </div>

                    {/* Proof submission form - expands inline */}
                    {activeGoal?.id === g.id && (
                      <div style={{ background:"#111318", border:"1px solid #2a2d3a", borderRadius:12, padding:20, margin:"8px 0 12px", animation:"slideUp .3s ease" }}>
                        <div style={{ fontWeight:600, fontSize:14, color:"#e2e8f0", marginBottom:4 }}>📎 Submit Proof for: <span style={{ color:"#10b981" }}>{g.text}</span></div>
                        <div style={{ fontSize:12, color:"#475569", marginBottom:16 }}>Describe what you did and provide evidence. Manager will review and assign KPI scores.</div>

                        <div style={{ marginBottom:14 }}>
                          <label style={{ fontSize:12, color:"#94a3b8", fontWeight:600, display:"block", marginBottom:8 }}>WHAT DID YOU DO? *</label>
                          <textarea className="s-textarea" placeholder="Describe what you completed for this task... (min 10 characters)"
                            value={proofForm.description}
                            onChange={e => setProofForm(p => ({ ...p, description: e.target.value }))} />
                          <div style={{ fontSize:11, color:"#374151", marginTop:4 }}>{proofForm.description.length} characters</div>
                        </div>

                        <div style={{ marginBottom:18 }}>
                          <label style={{ fontSize:12, color:"#94a3b8", fontWeight:600, display:"block", marginBottom:8 }}>PROOF / EVIDENCE *</label>
                          <textarea className="s-textarea" style={{ minHeight:110 }}
                            placeholder="Provide detailed evidence — paste links, describe outcomes, list achievements, share metrics, mention colleagues who can verify..."
                            value={proofForm.proof_text}
                            onChange={e => setProofForm(p => ({ ...p, proof_text: e.target.value }))} />
                          <div style={{ fontSize:11, color:"#374151", marginTop:4 }}>{proofForm.proof_text.length} characters</div>
                        </div>

                        <div style={{ display:"flex", gap:10 }}>
                          <button className="proof-btn" style={{ flex:1 }} onClick={() => handleSubmitProof(g)} disabled={submitting}>
                            {submitting ? "Submitting..." : "✓  Submit to Manager"}
                          </button>
                          <button className="proof-btn-cancel" onClick={() => setActiveGoal(null)}>Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════
export default function StaffTracker() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView]               = useState("dashboard");
  const [employees, setEmployees]     = useState([]);
  const [analytics, setAnalytics]     = useState(null);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [loading, setLoading]         = useState(false);
  const [toast, setToast]             = useState(null);
  const [filterDept, setFilterDept]   = useState("All");
  const [search, setSearch]           = useState("");
  const [sortBy, setSortBy]           = useState("name");
  const [newGoalText, setNewGoalText] = useState("");
  const [newStaff, setNewStaff]       = useState({ name: "", role: "Junior", department: "Engineering" });
  const [reviewForm, setReviewForm]   = useState({
    period: "Q1 2026", productivity: 70, quality: 70,
    teamwork: 70, punctuality: 70, initiative: 70, notes: ""
  });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView("dashboard");
    setSelectedEmp(null);
    setEmployees([]);
    setAnalytics(null);
  };

  // ── Data Fetching ──────────────────────────────────────
  const loadDashboard = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDept !== "All") params.set("department", filterDept);
      if (search) params.set("search", search);
      if (sortBy) params.set("sort_by", sortBy === "score" ? "latest_score" : sortBy);
      const [emps, stats] = await Promise.all([
        api(`/employees?${params}`),
        api("/analytics/team"),
      ]);
      setEmployees(emps);
      setAnalytics(stats);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const loadEmployee = async (id) => {
    setLoading(true);
    try {
      const emp = await api(`/employees/${id}`);
      setSelectedEmp(emp);
      setReviewForm(prev => ({
        ...prev,
        productivity: emp.productivity ?? 70,
        quality:      emp.quality      ?? 70,
        teamwork:     emp.teamwork     ?? 70,
        punctuality:  emp.punctuality  ?? 70,
        initiative:   emp.initiative   ?? 70,
      }));
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && view === "dashboard") loadDashboard();
    if (currentUser && view === "proofs") loadProofs("pending");
  }, [currentUser, view, filterDept, search, sortBy]);

  useEffect(() => {
    if (currentUser) loadProofs("pending");
  }, [currentUser]);

  const handleSelectEmployee = (emp) => {
    loadEmployee(emp.id);
    setView("profile");
  };

  // ── Actions ────────────────────────────────────────────
  const handleAddStaff = async () => {
    if (!currentUser.canAdd) return showToast("Your role cannot add employees", "error");
    if (!newStaff.name.trim()) return showToast("Please enter a name", "error");
    try {
      await api("/employees", { method: "POST", body: JSON.stringify(newStaff) });
      showToast(`${newStaff.name} added!`);
      setNewStaff({ name: "", role: "Junior", department: "Engineering" });
      setView("dashboard");
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleSaveReview = async () => {
    if (!currentUser.canReview) return showToast("Your role cannot submit reviews", "error");
    if (!selectedEmp) return;
    try {
      await api("/reviews", {
        method: "POST",
        body: JSON.stringify({ ...reviewForm, employee_id: selectedEmp.id, reviewer_name: currentUser.name }),
      });
      showToast("Review saved!");
      await loadEmployee(selectedEmp.id);
      setView("profile");
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleToggleGoal = async (goalId, currentDone) => {
    try {
      await api(`/goals/${goalId}`, { method: "PATCH", body: JSON.stringify({ is_done: !currentDone }) });
      await loadEmployee(selectedEmp.id);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleAddGoal = async () => {
    if (!newGoalText.trim()) return showToast("Please enter a task", "error");
    try {
      await api("/goals", { method: "POST", body: JSON.stringify({ employee_id: selectedEmp.id, text: newGoalText.trim() }) });
      showToast("Task assigned!");
      setNewGoalText("");
      await loadEmployee(selectedEmp.id);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!confirm("Remove this task?")) return;
    try {
      await api(`/goals/${goalId}`, { method: "DELETE" });
      showToast("Task removed");
      await loadEmployee(selectedEmp.id);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const handleDeactivate = async (empId, name) => {
    if (!currentUser.canDelete) return showToast("Only HR Admin can deactivate employees", "error");
    if (!confirm(`Deactivate ${name}?`)) return;
    try {
      await api(`/employees/${empId}`, { method: "DELETE" });
      showToast(`${name} deactivated`);
      setView("dashboard");
      setSelectedEmp(null);
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const loadProofs = async (status = "pending") => {
    setProofsLoading(true);
    try {
      const data = await api(`/manager/proofs?status=${status}`);
      setPendingProofs(data);
      if (status === "pending") setPendingProofsCount(data.length);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setProofsLoading(false);
    }
  };

  const handleReviewProof = async (proofId, status, comment) => {
    try {
      await api(`/manager/proofs/${proofId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, manager_comment: comment })
      });
      showToast(status === "approved" ? "Proof approved! Goal marked complete." : "Proof rejected.");
      loadProofs("pending");
      setPendingProofsCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  // ── Computed ───────────────────────────────────────────
  const radarData = selectedEmp ? KPIs.map(k => ({ kpi: k.label, score: selectedEmp[k.key] ?? 70 })) : [];
  const trendData = selectedEmp?.reviews?.map(r => ({ period: r.period, score: r.overall_score })) || [];

  // Role badge colors
  const roleBadge = { "HR Admin": "#6366f1", "Manager": "#10b981", "Team Lead": "#f59e0b" };

  // Show login page if not authenticated
  const [showStaffPortal, setShowStaffPortal] = useState(false);
  const [pendingProofs, setPendingProofs]   = useState([]);
  const [pendingProofsCount, setPendingProofsCount] = useState(0);
  const [proofsLoading, setProofsLoading]   = useState(false);

  if (showStaffPortal) {
    return <StaffPortal onLogout={() => setShowStaffPortal(false)} />;
  }

  if (!currentUser) {
    return (
      <LoginPage
        onLogin={(user) => setCurrentUser(user)}
        onStaffLogin={() => setShowStaffPortal(true)}
      />
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#0f1117", minHeight: "100vh", color: "#e2e8f0" }}>
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 9999,
          background: toast.type === "error" ? "#ef4444" : "#10b981",
          color: "#fff", padding: "12px 20px", borderRadius: 10,
          fontSize: 14, fontWeight: 600, boxShadow: "0 8px 32px #0008",
          animation: "fadeIn .3s ease"
        }}>
          {toast.type === "success" ? "✓ " : "✗ "}{toast.msg}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #1a1d27; } ::-webkit-scrollbar-thumb { background: #3a3d4d; border-radius: 3px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .card { background: #1a1d27; border: 1px solid #2a2d3a; border-radius: 14px; }
        .btn { border: none; cursor: pointer; font-family: inherit; font-weight: 600; border-radius: 8px; transition: all .2s; }
        .btn-primary { background: #6366f1; color: #fff; padding: 10px 20px; font-size: 14px; }
        .btn-primary:hover { background: #5558e3; transform: translateY(-1px); }
        .btn-ghost { background: transparent; color: #94a3b8; padding: 8px 14px; font-size: 13px; border: 1px solid #2a2d3a; }
        .btn-ghost:hover { background: #2a2d3a; color: #e2e8f0; }
        .btn-danger { background: transparent; color: #ef4444; padding: 8px 14px; font-size: 13px; border: 1px solid #ef444430; }
        .btn-danger:hover { background: #ef444415; }
        .btn-logout { background: transparent; color: #64748b; padding: 7px 12px; font-size: 12px; border: 1px solid #2a2d3a; border-radius: 7px; cursor: pointer; font-family: inherit; transition: all .2s; }
        .btn-logout:hover { background: #ef444415; color: #ef4444; border-color: #ef444430; }
        input, select, textarea { background: #111318; border: 1px solid #2a2d3a; color: #e2e8f0; border-radius: 8px; padding: 10px 14px; font-family: inherit; font-size: 14px; width: 100%; outline: none; }
        input:focus, select:focus, textarea:focus { border-color: #6366f1; }
        textarea { resize: vertical; min-height: 80px; }
        .nav-item { padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; color: #94a3b8; transition: all .15s; display: flex; align-items: center; gap: 8px; }
        .nav-item:hover { background: #2a2d3a; color: #e2e8f0; }
        .nav-item.active { background: #6366f115; color: #818cf8; }
        .staff-row { display: grid; grid-template-columns: 1.4fr 1fr 0.8fr 1fr 1fr 90px; gap: 0; align-items: center; padding: 12px 18px; border-radius: 12px; cursor: pointer; transition: all .15s; border: 1px solid transparent; }
        .staff-row:hover { background: #1e2130; border-color: #2a2d3a; }
        .kpi-bar { height: 6px; border-radius: 3px; background: #1e2130; overflow: hidden; }
        .range-input { -webkit-appearance: none; height: 6px; border-radius: 3px; background: #2a2d3a; outline: none; width: 100%; }
        .range-input::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #6366f1; cursor: pointer; border: 2px solid #0f1117; }
        .spinner { width: 20px; height: 20px; border: 2px solid #2a2d3a; border-top-color: #6366f1; border-radius: 50%; animation: spin 0.8s linear infinite; }
      `}</style>

      <div style={{ display: "flex", height: "100vh" }}>

        {/* ── SIDEBAR ─────────────────────────────────────── */}
        <div style={{ width: 220, background: "#13151f", borderRight: "1px solid #1e2130", padding: 20, flexShrink: 0, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: 18, color: "#818cf8" }}>⚡ PerfTrack</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Staff Performance Suite</div>
          </div>

          {/* Logged-in user card */}
          <div style={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 10, padding: "12px 14px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: currentUser.color + "30", border: `1px solid ${currentUser.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
                {currentUser.role === "HR Admin" ? "👑" : currentUser.role === "Manager" ? "🧑‍💼" : "⭐"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{currentUser.name}</div>
                <div style={{ fontSize: 10, color: currentUser.color, fontWeight: 600, marginTop: 1 }}>{currentUser.role}</div>
              </div>
            </div>
            {/* Permission indicators */}
            <div style={{ display: "flex", gap: 4, marginTop: 10, flexWrap: "wrap" }}>
              {currentUser.canAdd    && <span style={{ fontSize: 9, padding: "2px 6px", background: "#10b98120", color: "#10b981", borderRadius: 4, fontWeight: 600 }}>ADD</span>}
              {currentUser.canReview && <span style={{ fontSize: 9, padding: "2px 6px", background: "#6366f120", color: "#818cf8", borderRadius: 4, fontWeight: 600 }}>REVIEW</span>}
              {currentUser.canDelete && <span style={{ fontSize: 9, padding: "2px 6px", background: "#ef444420", color: "#ef4444", borderRadius: 4, fontWeight: 600 }}>ADMIN</span>}
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, overflowY: "auto", overflowX: "hidden", paddingRight: 4 }}>
            <div className={`nav-item ${view === "dashboard" ? "active" : ""}`} onClick={() => { setView("dashboard"); setSelectedEmp(null); }}>◉ Dashboard</div>
            {currentUser.canAdd && (
              <div className={`nav-item ${view === "add" ? "active" : ""}`} onClick={() => setView("add")}>＋ Add Employee</div>
            )}
            <div className={`nav-item ${view === "proofs" ? "active" : ""}`} onClick={() => setView("proofs")}>
              📎 Proof Reviews
              {pendingProofsCount > 0 && (
                <span style={{ marginLeft:"auto", background:"#ef4444", color:"#fff", borderRadius:10, fontSize:10, fontWeight:700, padding:"2px 7px" }}>
                  {pendingProofsCount}
                </span>
              )}
            </div>
            <div style={{ margin: "16px 0 8px", fontSize: 11, color: "#475569", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>Team</div>
            {employees.map(e => (
              <div key={e.id} className={`nav-item ${selectedEmp?.id === e.id ? "active" : ""}`}
                style={{ paddingTop: 8, paddingBottom: 8 }}
                onClick={() => handleSelectEmployee(e)}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: `hsl(${e.name.charCodeAt(0) * 17 % 360}, 55%, 38%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{e.avatar}</div>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}>{e.name.split(" ")[0]}</span>
              </div>
            ))}
          </nav>

          {/* Logout button */}
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #1e2130" }}>
            <button className="btn-logout" style={{ width: "100%" }} onClick={handleLogout}>
              ⎋ Sign Out
            </button>
            <div style={{ fontSize: 10, color: "#374151", marginTop: 10, textAlign: "center" }}>
              {employees.length} employees · FastAPI + Supabase
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT ────────────────────────────────── */}
        <div style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}>

          {/* ── DASHBOARD ───────────── */}
          {view === "dashboard" && (
            <div style={{ animation: "slideUp .4s ease" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h1 style={{ fontFamily: "'Space Grotesk'", fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>Team Dashboard</h1>
                  <p style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>Real-time performance · March 2026</p>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {loading && <div className="spinner" />}
                  {currentUser.canAdd && (
                    <button className="btn btn-primary" onClick={() => setView("add")}>+ Add Employee</button>
                  )}
                </div>
              </div>

              {analytics && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                    {[
                      { label: "Team Average",   value: `${analytics.team_avg}%`,                          sub: "Overall score",              color: "#6366f1" },
                      { label: "Total Staff",     value: analytics.total_staff,                             sub: `${analytics.departments?.length} departments`, color: "#10b981" },
                      { label: "Top Performer",  value: analytics.top_performer?.name?.split(" ")[0],      sub: `${analytics.top_performer?.score}% score`,   color: "#f59e0b" },
                      { label: "Needs Support",  value: analytics.needs_attention?.name?.split(" ")[0],    sub: `${analytics.needs_attention?.score}% score`, color: "#ef4444" },
                    ].map((s, i) => (
                      <div key={i} className="card" style={{ padding: "18px 20px" }}>
                        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8, fontWeight: 500 }}>{s.label}</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: "'Space Grotesk'" }}>{s.value}</div>
                        <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{s.sub}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>Avg Score by Department</div>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={analytics.departments}>
                          <CartesianGrid stroke="#1e2130" strokeDasharray="3 3" />
                          <XAxis dataKey="department" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} />
                          <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} />
                          <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8, color: "#e2e8f0" }} />
                          <Bar dataKey="avg_score" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="card" style={{ padding: 20 }}>
                      <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>Team KPI Breakdown</div>
                      {analytics.kpi_averages && KPIs.map(k => {
                        const score = Math.round(analytics.kpi_averages[k.key] ?? 70);
                        return (
                          <div key={k.key} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                            <span style={{ fontSize: 14 }}>{k.icon}</span>
                            <span style={{ fontSize: 13, color: "#94a3b8", width: 90 }}>{k.label}</span>
                            <div className="kpi-bar" style={{ flex: 1 }}>
                              <div style={{ height: "100%", width: `${score}%`, background: scoreColor(score), borderRadius: 3 }} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor(score), width: 38, textAlign: "right" }}>{score}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Employee table */}
              <div className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>All Employees</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input placeholder="🔍 Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 160, padding: "7px 12px", fontSize: 13 }} />
                    <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{ width: 120, padding: "7px 12px", fontSize: 13 }}>
                      <option value="All">All</option>
                      {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 130, padding: "7px 12px", fontSize: 13 }}>
                      <option value="name">Sort: Name</option>
                      <option value="score">Sort: Score</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 0.8fr 1fr 1fr 90px", gap: 0, padding: "0 18px 10px", borderBottom: "1px solid #1e2130" }}>
                  {["EMPLOYEE","DEPARTMENT","ROLE","SCORE","STATUS",""].map((h, i) => (
                    <div key={i} style={{ fontSize: 11, color: "#475569", fontWeight: 600, letterSpacing: 0.5 }}>{h}</div>
                  ))}
                </div>
                {employees.map(e => (
                  <div key={e.id} className="staff-row" onClick={() => handleSelectEmployee(e)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: `hsl(${e.name.charCodeAt(0) * 17 % 360}, 55%, 38%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{e.avatar}</div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{e.name}</div>
                        <div style={{ fontSize: 11, color: "#475569" }}>Since {e.join_date?.slice(0, 10)}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>{e.department}</div>
                    <div style={{ fontSize: 13, color: "#64748b" }}>{e.role}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: scoreColor(e.latest_score) }}>{e.latest_score}%</span>
                      <div className="kpi-bar" style={{ width: 80 }}>
                        <div style={{ height: "100%", width: `${e.latest_score}%`, background: scoreColor(e.latest_score), borderRadius: 3 }} />
                      </div>
                    </div>
                    <div><span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: scoreBg(e.latest_score), color: scoreColor(e.latest_score) }}>{scoreLabel(e.latest_score)}</span></div>
                    {currentUser.canReview && (
                      <button className="btn btn-ghost" style={{ fontSize: 12, padding: "5px 10px" }} onClick={ev => { ev.stopPropagation(); handleSelectEmployee(e); setView("review"); }}>Review</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PROFILE ─────────────── */}
          {view === "profile" && selectedEmp && (
            <div style={{ animation: "slideUp .4s ease" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <button className="btn btn-ghost" onClick={() => { setView("dashboard"); setSelectedEmp(null); }}>← Back</button>
                <div>
                  <h1 style={{ fontFamily: "'Space Grotesk'", fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>{selectedEmp.name}</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>{selectedEmp.role} · {selectedEmp.department}</p>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                  {currentUser.canDelete && (
                    <button className="btn btn-danger" onClick={() => handleDeactivate(selectedEmp.id, selectedEmp.name)}>Deactivate</button>
                  )}
                  {currentUser.canReview && (
                    <button className="btn btn-primary" onClick={() => setView("review")}>+ New Review</button>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>Performance Radar</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#2a2d3a" />
                      <PolarAngleAxis dataKey="kpi" tick={{ fill: "#64748b", fontSize: 12 }} />
                      <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>Performance Trend ({trendData.length} reviews)</div>
                  {trendData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={trendData}>
                        <CartesianGrid stroke="#1e2130" strokeDasharray="3 3" />
                        <XAxis dataKey="period" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} />
                        <YAxis domain={[40, 100]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} />
                        <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8, color: "#e2e8f0" }} />
                        <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} dot={{ fill: "#10b981", r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : <div style={{ color: "#475569", fontSize: 13, padding: 40, textAlign: "center" }}>No review history yet</div>}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>KPI Breakdown</div>
                  {KPIs.map(k => {
                    const score = selectedEmp[k.key] ?? 70;
                    return (
                      <div key={k.key} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: scoreBg(score), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{k.icon}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                            <span style={{ color: "#94a3b8" }}>{k.label}</span>
                            <span style={{ fontWeight: 700, color: scoreColor(score) }}>{score}%</span>
                          </div>
                          <div className="kpi-bar">
                            <div style={{ height: "100%", width: `${score}%`, background: scoreColor(score), borderRadius: 3 }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #1e2130", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b", fontSize: 13 }}>Overall Score</span>
                    <span style={{ fontWeight: 700, fontSize: 22, color: scoreColor(selectedEmp.latest_score), fontFamily: "'Space Grotesk'" }}>{selectedEmp.latest_score}%</span>
                  </div>
                </div>

                {/* Goals */}
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>Goals & Objectives</div>
                  {(selectedEmp.goals || []).map(g => (
                    <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #1e2130" }}>
                      <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${g.is_done ? "#10b981" : "#2a2d3a"}`, background: g.is_done ? "#10b981" : "transparent", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", transition: "all .2s", cursor: "pointer" }}
                        onClick={() => handleToggleGoal(g.id, g.is_done)}>
                        {g.is_done && <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>✓</span>}
                      </div>
                      <div style={{ flex: 1, cursor: "pointer" }} onClick={() => handleToggleGoal(g.id, g.is_done)}>
                        <div style={{ fontSize: 13, color: g.is_done ? "#475569" : "#e2e8f0", textDecoration: g.is_done ? "line-through" : "none" }}>{g.text}</div>
                        {g.due_date && <div style={{ fontSize: 11, color: "#374151", marginTop: 2 }}>Due: {g.due_date}</div>}
                      </div>
                      <button onClick={() => handleDeleteGoal(g.id)} title="Remove task"
                        style={{ background: "transparent", border: "none", color: "#ef444455", cursor: "pointer", fontSize: 15, padding: "2px 6px", borderRadius: 4, flexShrink: 0, transition: "color .2s" }}
                        onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                        onMouseLeave={e => e.currentTarget.style.color = "#ef444455"}>✕</button>
                    </div>
                  ))}
                  {selectedEmp.goals?.length === 0 && <div style={{ color: "#475569", fontSize: 13, padding: "8px 0" }}>No tasks assigned yet</div>}
                  <div style={{ marginTop: 14, fontSize: 12, color: "#475569" }}>
                    {selectedEmp.completed_goals}/{selectedEmp.total_goals} goals completed
                  </div>
                  {selectedEmp.total_goals > 0 && (
                    <div className="kpi-bar" style={{ marginTop: 8, marginBottom: 4 }}>
                      <div style={{ height: "100%", background: "#10b981", borderRadius: 3, width: `${Math.round(selectedEmp.completed_goals / selectedEmp.total_goals * 100)}%`, transition: "width .5s" }} />
                    </div>
                  )}
                  <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #1e2130" }}>
                    <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>+ ASSIGN NEW TASK</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input placeholder="e.g. Complete AWS certification..." value={newGoalText}
                        onChange={e => setNewGoalText(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleAddGoal()}
                        style={{ flex: 1, padding: "8px 12px", fontSize: 13, background: "#0f1117", border: "1px solid #2a2d3a", borderRadius: 8, color: "#e2e8f0" }} />
                      <button onClick={handleAddGoal} className="btn btn-primary" style={{ padding: "8px 16px", fontSize: 13, whiteSpace: "nowrap" }}>Assign</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── REVIEW ──────────────── */}
          {view === "review" && selectedEmp && (
            <div style={{ animation: "slideUp .4s ease", maxWidth: 640, margin: "0 auto" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <button className="btn btn-ghost" onClick={() => setView("profile")}>← Back</button>
                <div>
                  <h1 style={{ fontFamily: "'Space Grotesk'", fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>Performance Review</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>Reviewing: {selectedEmp.name} · By: <span style={{ color: currentUser.color }}>{currentUser.name}</span></p>
                </div>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8, display: "block", fontWeight: 500 }}>Review Period</label>
                  <select value={reviewForm.period} onChange={e => setReviewForm(p => ({ ...p, period: e.target.value }))}>
                    {PERIODS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                {KPIs.map(k => (
                  <div key={k.key} style={{ marginBottom: 24 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <span style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0" }}>{k.icon} {k.label}</span>
                      <span style={{ fontSize: 18, fontWeight: 700, color: scoreColor(reviewForm[k.key]), fontFamily: "'Space Grotesk'" }}>{reviewForm[k.key]}%</span>
                    </div>
                    <input type="range" min="0" max="100" className="range-input"
                      value={reviewForm[k.key]}
                      onChange={e => setReviewForm(p => ({ ...p, [k.key]: +e.target.value }))}
                      style={{ background: `linear-gradient(to right, ${scoreColor(reviewForm[k.key])} ${reviewForm[k.key]}%, #2a2d3a ${reviewForm[k.key]}%)` }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#374151", marginTop: 4 }}>
                      <span>0</span><span>Needs Work → Good → Excellent</span><span>100</span>
                    </div>
                  </div>
                ))}
                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8, display: "block", fontWeight: 500 }}>Notes (optional)</label>
                  <textarea value={reviewForm.notes} onChange={e => setReviewForm(p => ({ ...p, notes: e.target.value }))} placeholder="Add any observations or feedback..." />
                </div>
                <div style={{ padding: "16px 20px", background: "#111318", borderRadius: 10, marginBottom: 20, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b", fontSize: 14 }}>New Overall Score</span>
                  <span style={{ fontWeight: 700, fontSize: 20, color: scoreColor(avg(reviewForm)), fontFamily: "'Space Grotesk'" }}>{avg(reviewForm)}%</span>
                </div>
                <button className="btn btn-primary" style={{ width: "100%", padding: "13px", fontSize: 15 }} onClick={handleSaveReview}>
                  Save Review to Database →
                </button>
              </div>
            </div>
          )}

          {/* ── ADD EMPLOYEE ────────── */}
          {view === "add" && (
            <div style={{ animation: "slideUp .4s ease", maxWidth: 520, margin: "0 auto" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <button className="btn btn-ghost" onClick={() => setView("dashboard")}>← Back</button>
                <div>
                  <h1 style={{ fontFamily: "'Space Grotesk'", fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>Add New Employee</h1>
                  <p style={{ color: "#64748b", fontSize: 13 }}>Will be saved to Supabase with a baseline score of 70%</p>
                </div>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8, display: "block", fontWeight: 500 }}>Full Name *</label>
                  <input placeholder="e.g. Rohan Kapoor" value={newStaff.name} onChange={e => setNewStaff(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
                  <div>
                    <label style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8, display: "block", fontWeight: 500 }}>Department</label>
                    <select value={newStaff.department} onChange={e => setNewStaff(p => ({ ...p, department: e.target.value }))}>
                      {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8, display: "block", fontWeight: 500 }}>Role Level</label>
                    <select value={newStaff.role} onChange={e => setNewStaff(p => ({ ...p, role: e.target.value }))}>
                      {ROLES.map(r => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: "100%", padding: "13px", fontSize: 15 }} onClick={handleAddStaff}>
                  Add Employee to Database →
                </button>
              </div>
            </div>
          )}


          {/* ── PROOF REVIEWS ───────── */}
          {view === "proofs" && (
            <div style={{ animation: "slideUp .4s ease" }}>
              <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontFamily: "'Space Grotesk'", fontSize: 26, fontWeight: 700, color: "#f1f5f9" }}>📎 Proof Reviews</h1>
                <p style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>Review staff submitted task proofs and assign KPI scores</p>
              </div>

              {/* Filter tabs */}
              <div style={{ display:"flex", gap:8, marginBottom:20 }}>
                {["pending","approved","rejected"].map(s => (
                  <button key={s} onClick={() => loadProofs(s)} style={{
                    padding:"8px 18px", borderRadius:8, border:"1px solid #2a2d3a",
                    background: "#1a1d27", color: s==="pending" ? "#f59e0b" : s==="approved" ? "#10b981" : "#ef4444",
                    cursor:"pointer", fontFamily:"inherit", fontWeight:600, fontSize:13, transition:"all .2s"
                  }}>
                    {s==="pending" ? "⏳" : s==="approved" ? "✓" : "✗"} {s.charAt(0).toUpperCase()+s.slice(1)}
                    {s==="pending" && pendingProofsCount > 0 && (
                      <span style={{ marginLeft:6, background:"#ef4444", color:"#fff", borderRadius:10, fontSize:10, padding:"1px 6px" }}>{pendingProofsCount}</span>
                    )}
                  </button>
                ))}
              </div>

              {proofsLoading && (
                <div style={{ textAlign:"center", padding:40, color:"#475569" }}>Loading proofs...</div>
              )}

              {!proofsLoading && pendingProofs.length === 0 && (
                <div className="card" style={{ padding:40, textAlign:"center", color:"#475569", fontSize:14 }}>
                  No proof submissions found
                </div>
              )}

              {pendingProofs.map(proof => (
                <ProofCard key={proof.id} proof={proof} onReview={handleReviewProof} onViewEmployee={(id) => { loadEmployee(id); setView("profile"); }} />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ── Proof Card Component ───────────────────────────────────
function ProofCard({ proof, onReview, onViewEmployee }) {
  const [comment, setComment] = useState("");
  const [expanded, setExpanded] = useState(false);
  const emp = proof.employees || {};
  const dept = emp.departments || {};

  return (
    <div style={{ background:"#1a1d27", border:"1px solid #2a2d3a", borderRadius:14, padding:20, marginBottom:14 }}>
      <div style={{ display:"flex", alignItems:"flex-start", gap:14 }}>
        {/* Avatar */}
        <div style={{ width:40, height:40, borderRadius:10, background:`hsl(${(emp.name||"A").charCodeAt(0)*17%360},55%,38%)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#fff", flexShrink:0 }}>
          {(emp.name||"?")[0]}
        </div>

        <div style={{ flex:1 }}>
          {/* Header row */}
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6, flexWrap:"wrap" }}>
            <span style={{ fontWeight:700, fontSize:15, color:"#f1f5f9" }}>{emp.name || "Unknown"}</span>
            <span style={{ fontSize:12, color:"#64748b" }}>{emp.role}</span>
            <span style={{ fontSize:11, padding:"2px 8px", background:"#6366f120", color:"#818cf8", borderRadius:4 }}>{dept.name || ""}</span>
            <span style={{ fontSize:11, padding:"2px 8px",
              background: proof.status==="approved" ? "#10b98120" : proof.status==="rejected" ? "#ef444420" : "#f59e0b20",
              color: proof.status==="approved" ? "#10b981" : proof.status==="rejected" ? "#ef4444" : "#f59e0b",
              borderRadius:4, fontWeight:600 }}>
              {proof.status==="approved" ? "✓ Approved" : proof.status==="rejected" ? "✗ Rejected" : "⏳ Pending"}
            </span>
          </div>

          {/* Task */}
          <div style={{ fontSize:13, color:"#94a3b8", marginBottom:8 }}>
            Task: <span style={{ color:"#e2e8f0", fontWeight:600 }}>{proof.goals?.text || "Unknown task"}</span>
          </div>

          {/* Description */}
          <div style={{ background:"#111318", borderRadius:8, padding:"12px 14px", marginBottom:8 }}>
            <div style={{ fontSize:11, color:"#475569", fontWeight:600, marginBottom:6 }}>WHAT THEY DID:</div>
            <div style={{ fontSize:13, color:"#e2e8f0", lineHeight:1.6 }}>{proof.description}</div>
          </div>

          {/* Proof text - expandable */}
          <div style={{ background:"#111318", borderRadius:8, padding:"12px 14px", marginBottom:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
              <div style={{ fontSize:11, color:"#475569", fontWeight:600 }}>PROOF / EVIDENCE:</div>
              <button onClick={() => setExpanded(p => !p)} style={{ background:"none", border:"none", color:"#6366f1", cursor:"pointer", fontSize:12 }}>
                {expanded ? "Show less ▲" : "Show more ▼"}
              </button>
            </div>
            <div style={{ fontSize:13, color:"#e2e8f0", lineHeight:1.6, maxHeight: expanded ? "none" : 60, overflow:"hidden" }}>
              {proof.proof_text}
            </div>
          </div>

          <div style={{ fontSize:11, color:"#374151", marginBottom:12 }}>
            Submitted: {new Date(proof.submitted_at).toLocaleString()}
          </div>

          {/* Action buttons - only for pending */}
          {proof.status === "pending" && (
            <div>
              <div style={{ marginBottom:10 }}>
                <input
                  placeholder="Add comment (optional) — e.g. Great work! or Please resubmit with more details"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  style={{ width:"100%", padding:"9px 12px", background:"#0f1117", border:"1px solid #2a2d3a", borderRadius:8, color:"#e2e8f0", fontFamily:"inherit", fontSize:13, outline:"none" }}
                />
              </div>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                <button onClick={() => onReview(proof.id, "approved", comment)} style={{
                  padding:"9px 20px", background:"#10b981", color:"#fff", border:"none", borderRadius:8,
                  cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:13, transition:"all .2s"
                }}>✓ Approve — Mark Task Done</button>
                <button onClick={() => onReview(proof.id, "rejected", comment)} style={{
                  padding:"9px 20px", background:"transparent", color:"#ef4444", border:"1px solid #ef444430",
                  borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:13
                }}>✗ Reject — Ask to Resubmit</button>
                <button onClick={() => onViewEmployee(emp.id)} style={{
                  padding:"9px 20px", background:"transparent", color:"#818cf8", border:"1px solid #6366f130",
                  borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontWeight:600, fontSize:13
                }}>View Profile → Add KPI Review</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
