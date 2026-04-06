"""
PerfTrack - FastAPI Backend
Uses httpx to call Supabase REST API directly (works on Python 3.13)
"""

import os
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import Optional
from dotenv import load_dotenv
from datetime import date

load_dotenv()

# ─────────────────────────────────────────────
# Supabase config
# ─────────────────────────────────────────────
SUPABASE_URL: str = os.environ.get("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY: str = os.environ.get("SUPABASE_SERVICE_KEY", "")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env")

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation",
}

# ─────────────────────────────────────────────
# Supabase REST helper
# ─────────────────────────────────────────────

def sb_url(table: str) -> str:
    return f"{SUPABASE_URL}/rest/v1/{table}"

def sb_get(table: str, params: dict = None) -> list:
    with httpx.Client() as client:
        r = client.get(sb_url(table), headers=HEADERS, params=params or {})
    if r.status_code >= 400:
        raise HTTPException(status_code=r.status_code, detail=r.text)
    return r.json()

def sb_post(table: str, data: dict) -> dict:
    with httpx.Client() as client:
        r = client.post(sb_url(table), headers=HEADERS, json=data)
    if r.status_code >= 400:
        raise HTTPException(status_code=r.status_code, detail=r.text)
    result = r.json()
    return result[0] if isinstance(result, list) and result else result

def sb_patch(table: str, match: dict, data: dict) -> dict:
    params = {f"{k}": f"eq.{v}" for k, v in match.items()}
    with httpx.Client() as client:
        r = client.patch(sb_url(table), headers=HEADERS, params=params, json=data)
    if r.status_code >= 400:
        raise HTTPException(status_code=r.status_code, detail=r.text)
    result = r.json()
    return result[0] if isinstance(result, list) and result else result

def sb_delete(table: str, match: dict) -> bool:
    params = {f"{k}": f"eq.{v}" for k, v in match.items()}
    with httpx.Client() as client:
        r = client.delete(sb_url(table), headers=HEADERS, params=params)
    if r.status_code >= 400:
        raise HTTPException(status_code=r.status_code, detail=r.text)
    return True

# ─────────────────────────────────────────────
# App
# ─────────────────────────────────────────────
app = FastAPI(
    title="PerfTrack API",
    description="Staff Performance Tracker — Backend API (httpx edition)",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Input Sanitization — SQL Injection Protection
# ─────────────────────────────────────────────
import re

def sanitize(value: str) -> str:
    """Remove SQL injection patterns from string inputs."""
    if not value:
        return value
    # Remove SQL dangerous characters and keywords
    dangerous = ["'", '"', ";", "--", "/*", "*/", "xp_",
                 "DROP", "DELETE", "INSERT", "UPDATE",
                 "SELECT", "UNION", "EXEC", "EXECUTE"]
    result = value
    for d in dangerous:
        result = result.replace(d, "")
    # Remove multiple spaces
    result = re.sub(r'\s+', ' ', result).strip()
    return result

# ─────────────────────────────────────────────
# Pydantic Schemas
# ─────────────────────────────────────────────

class EmployeeCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    role: str
    department: str
    join_date: Optional[str] = None
    avatar: Optional[str] = None

    @validator('name', 'role', 'department', pre=True)
    def sanitize_strings(cls, v):
        if isinstance(v, str):
            return sanitize(v)
        return v

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    is_active: Optional[bool] = None

class ReviewCreate(BaseModel):
    employee_id: str
    period: str
    productivity: int = Field(..., ge=0, le=100)
    quality: int      = Field(..., ge=0, le=100)
    teamwork: int     = Field(..., ge=0, le=100)
    punctuality: int  = Field(..., ge=0, le=100)
    initiative: int   = Field(..., ge=0, le=100)
    notes: Optional[str] = None
    reviewer_name: str = "Manager"

    @validator('notes', 'reviewer_name', pre=True)
    def sanitize_text(cls, v):
        if isinstance(v, str):
            return sanitize(v)
        return v

class GoalCreate(BaseModel):
    employee_id: str
    text: str = Field(..., min_length=3, max_length=300)
    due_date: Optional[str] = None

    @validator('text', pre=True)
    def sanitize_text(cls, v):
        if isinstance(v, str):
            return sanitize(v)
        return v

class GoalUpdate(BaseModel):
    is_done: Optional[bool] = None
    text: Optional[str] = None
    due_date: Optional[str] = None

# ─────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────

def get_dept_id(dept_name: str) -> Optional[str]:
    rows = sb_get("departments", {"name": f"eq.{dept_name}", "select": "id"})
    return rows[0]["id"] if rows else None

# ─────────────────────────────────────────────
# ROOT / HEALTH
# ─────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": "PerfTrack API v1.1"}

@app.get("/health", tags=["Health"])
def health():
    try:
        sb_get("departments", {"select": "id", "limit": "1"})
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB error: {e}")

# ─────────────────────────────────────────────
# DEPARTMENTS
# ─────────────────────────────────────────────

@app.get("/departments", tags=["Departments"])
def list_departments():
    return sb_get("departments", {"select": "*", "order": "name"})

# ─────────────────────────────────────────────
# EMPLOYEES
# ─────────────────────────────────────────────

@app.get("/employees", tags=["Employees"])
def list_employees(
    department: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: str = Query("name"),
):
    params = {"select": "*", "is_active": "eq.true"}

    if department:
        params["department"] = f"eq.{department}"
    if search:
        params["name"] = f"ilike.*{search}*"

    order_col = "latest_score" if sort_by == "score" else sort_by
    desc = sort_by == "score"
    params["order"] = f"{order_col}.{'desc' if desc else 'asc'}"

    return sb_get("employee_summary", params)


@app.get("/employees/{employee_id}", tags=["Employees"])
def get_employee(employee_id: str):
    rows = sb_get("employee_summary", {"select": "*", "id": f"eq.{employee_id}"})
    if not rows:
        raise HTTPException(status_code=404, detail="Employee not found")

    emp = rows[0]

    reviews = sb_get("reviews", {
        "select": "period,overall_score,productivity,quality,teamwork,punctuality,initiative,created_at",
        "employee_id": f"eq.{employee_id}",
        "order": "created_at.asc"
    })

    goals = sb_get("goals", {
        "select": "*",
        "employee_id": f"eq.{employee_id}",
        "order": "created_at.asc"
    })

    return {
        **emp,
        "reviews": reviews,
        "goals": goals,
        "trend": [r["overall_score"] for r in reviews],
    }


@app.post("/employees", tags=["Employees"], status_code=201)
def create_employee(payload: EmployeeCreate):
    dept_id = get_dept_id(payload.department)
    if not dept_id:
        raise HTTPException(status_code=400, detail=f"Department '{payload.department}' not found")

    avatar = payload.avatar or "".join(w[0].upper() for w in payload.name.split()[:2])

    emp = sb_post("employees", {
        "name": payload.name,
        "role": payload.role,
        "department_id": dept_id,
        "avatar": avatar,
        "join_date": payload.join_date or str(date.today()),
    })

    sb_post("reviews", {
        "employee_id": emp["id"],
        "period": "Baseline",
        "productivity": 70, "quality": 70, "teamwork": 70,
        "punctuality": 70, "initiative": 70,
        "notes": "Initial baseline score on joining",
    })

    sb_post("goals", {
        "employee_id": emp["id"],
        "text": "Set initial goals with manager",
    })

    return emp


@app.patch("/employees/{employee_id}", tags=["Employees"])
def update_employee(employee_id: str, payload: EmployeeUpdate):
    data = payload.model_dump(exclude_none=True)
    if "department" in data:
        dept_id = get_dept_id(data.pop("department"))
        if not dept_id:
            raise HTTPException(status_code=400, detail="Department not found")
        data["department_id"] = dept_id
    if not data:
        raise HTTPException(status_code=422, detail="No fields to update")
    return sb_patch("employees", {"id": employee_id}, data)


@app.delete("/employees/{employee_id}", tags=["Employees"])
def deactivate_employee(employee_id: str):
    sb_patch("employees", {"id": employee_id}, {"is_active": False})
    return {"message": "Employee deactivated"}

# ─────────────────────────────────────────────
# REVIEWS
# ─────────────────────────────────────────────

@app.get("/employees/{employee_id}/reviews", tags=["Reviews"])
def get_reviews(employee_id: str):
    return sb_get("reviews", {
        "select": "*",
        "employee_id": f"eq.{employee_id}",
        "order": "created_at.desc"
    })


@app.post("/reviews", tags=["Reviews"], status_code=201)
def create_review(payload: ReviewCreate):
    emp = sb_get("employees", {"select": "id", "id": f"eq.{payload.employee_id}"})
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    return sb_post("reviews", payload.model_dump())


@app.delete("/reviews/{review_id}", tags=["Reviews"])
def delete_review(review_id: str):
    sb_delete("reviews", {"id": review_id})
    return {"message": "Review deleted"}

# ─────────────────────────────────────────────
# GOALS
# ─────────────────────────────────────────────

@app.get("/employees/{employee_id}/goals", tags=["Goals"])
def get_goals(employee_id: str):
    return sb_get("goals", {
        "select": "*",
        "employee_id": f"eq.{employee_id}",
        "order": "created_at.asc"
    })


@app.post("/goals", tags=["Goals"], status_code=201)
def create_goal(payload: GoalCreate):
    return sb_post("goals", payload.model_dump(exclude_none=True))


@app.patch("/goals/{goal_id}", tags=["Goals"])
def update_goal(goal_id: str, payload: GoalUpdate):
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=422, detail="No fields to update")
    return sb_patch("goals", {"id": goal_id}, data)


@app.delete("/goals/{goal_id}", tags=["Goals"])
def delete_goal(goal_id: str):
    sb_delete("goals", {"id": goal_id})
    return {"message": "Goal deleted"}

# ─────────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────────

@app.get("/analytics/team", tags=["Analytics"])
def team_analytics():
    summary = sb_get("employee_summary", {"select": "*"})

    if not summary:
        return {"team_avg": 0, "total_staff": 0, "departments": []}

    scores = [e["latest_score"] for e in summary]
    team_avg = round(sum(scores) / len(scores))
    top = max(summary, key=lambda e: e["latest_score"])
    low = min(summary, key=lambda e: e["latest_score"])

    dept_map: dict = {}
    for e in summary:
        d = e.get("department") or "Unknown"
        dept_map.setdefault(d, []).append(e["latest_score"])

    dept_data = [
        {"department": k, "avg_score": round(sum(v) / len(v))}
        for k, v in dept_map.items()
    ]

    kpi_cols = ["productivity", "quality", "teamwork", "punctuality", "initiative"]
    kpi_avgs = {
        k: round(sum(e.get(k, 70) for e in summary) / len(summary))
        for k in kpi_cols
    }

    return {
        "team_avg": team_avg,
        "total_staff": len(summary),
        "top_performer": {"id": top["id"], "name": top["name"], "score": top["latest_score"]},
        "needs_attention": {"id": low["id"], "name": low["name"], "score": low["latest_score"]},
        "departments": dept_data,
        "kpi_averages": kpi_avgs,
    }


# ══════════════════════════════════════════════════════════
# STAFF LOGIN + TASK PROOF SYSTEM
# ══════════════════════════════════════════════════════════

import re

# ─── Pydantic Models ───────────────────────────────────────

class StaffLoginRequest(BaseModel):
    username: str
    password: str

class TaskProofCreate(BaseModel):
    goal_id: str
    employee_id: str
    description: str = Field(..., min_length=10, max_length=1000)
    proof_text: str = Field(..., min_length=10, max_length=2000)

    @validator('description', 'proof_text', pre=True)
    def sanitize_proof(cls, v):
        if isinstance(v, str):
            dangerous = ["'", '"', ";", "--", "DROP", "DELETE", "INSERT", "SELECT", "UNION"]
            for d in dangerous:
                v = v.replace(d, "")
        return v

class ProofReviewRequest(BaseModel):
    status: str = Field(..., pattern="^(approved|rejected)$")
    manager_comment: Optional[str] = None

# ─── Staff Login Endpoint ──────────────────────────────────

@app.post("/staff/login", tags=["Staff"])
def staff_login(payload: StaffLoginRequest):
    """Staff login — returns employee details if credentials match"""
    rows = sb_get("staff_users", {
        "username": f"eq.{payload.username.strip().lower()}",
        "password": f"eq.{payload.password}",
        "is_active": "eq.true",
        "select": "*, employees(*,departments(name))"
    })
    if not rows:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    user = rows[0]
    emp = user.get("employees", {})
    dept = emp.get("departments", {})
    
    return {
        "staff_user_id": user["id"],
        "employee_id": emp["id"],
        "name": emp["name"],
        "role": emp["role"],
        "department": dept.get("name", ""),
        "avatar": emp.get("avatar", ""),
        "username": user["username"]
    }

# ─── Staff: Get Own Profile ────────────────────────────────

@app.get("/staff/{employee_id}/profile", tags=["Staff"])
def get_staff_profile(employee_id: str):
    """Returns employee profile with goals and reviews"""
    rows = sb_get("employee_summary", {
        "id": f"eq.{employee_id}",
        "select": "*"
    })
    if not rows:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    emp = rows[0]
    
    # Get goals with proof status
    goals = sb_get("goals", {
        "employee_id": f"eq.{employee_id}",
        "select": "*, task_proofs(id,status,submitted_at,description)"
    })
    
    # Get reviews
    reviews = sb_get("reviews", {
        "employee_id": f"eq.{employee_id}",
        "select": "period,overall_score,productivity,quality,teamwork,punctuality,initiative,notes,created_at",
        "order": "created_at.asc"
    })
    
    emp["goals"] = goals or []
    emp["reviews"] = reviews or []
    return emp

# ─── Staff: Submit Task Proof ──────────────────────────────

@app.post("/staff/proof", tags=["Staff"])
def submit_proof(payload: TaskProofCreate):
    """Staff submits proof of task completion"""
    # Check goal exists and belongs to employee
    goals = sb_get("goals", {
        "id": f"eq.{payload.goal_id}",
        "employee_id": f"eq.{payload.employee_id}",
        "select": "id,text,is_done"
    })
    if not goals:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    # Check if proof already submitted
    existing = sb_get("task_proofs", {
        "goal_id": f"eq.{payload.goal_id}",
        "employee_id": f"eq.{payload.employee_id}",
        "status": "eq.pending",
        "select": "id"
    })
    if existing:
        raise HTTPException(status_code=400, detail="Proof already submitted and pending review")
    
    proof = sb_post("task_proofs", {
        "goal_id": payload.goal_id,
        "employee_id": payload.employee_id,
        "description": payload.description,
        "proof_text": payload.proof_text,
        "status": "pending"
    })
    return proof

# ─── Manager: Get All Pending Proofs ──────────────────────

@app.get("/manager/proofs", tags=["Manager"])
def get_all_proofs(status: str = "pending"):
    """Manager sees all submitted proofs"""
    proofs = sb_get("task_proofs", {
        "status": f"eq.{status}",
        "select": "*, goals(text), employees(name,role,department_id,departments(name))",
        "order": "submitted_at.desc"
    })
    return proofs or []

# ─── Manager: Get Proofs for One Employee ─────────────────

@app.get("/manager/proofs/{employee_id}", tags=["Manager"])
def get_employee_proofs(employee_id: str):
    """Manager sees all proofs for one specific employee"""
    proofs = sb_get("task_proofs", {
        "employee_id": f"eq.{employee_id}",
        "select": "*, goals(text)",
        "order": "submitted_at.desc"
    })
    return proofs or []

# ─── Manager: Approve or Reject Proof ─────────────────────

@app.patch("/manager/proofs/{proof_id}", tags=["Manager"])
def review_proof(proof_id: str, payload: ProofReviewRequest):
    """Manager approves or rejects a proof submission"""
    from datetime import datetime
    updated = sb_patch("task_proofs", proof_id, {
        "status": payload.status,
        "manager_comment": payload.manager_comment or "",
        "reviewed_at": datetime.utcnow().isoformat()
    })
    
    # If approved → mark goal as done automatically
    if payload.status == "approved":
        proofs = sb_get("task_proofs", {"id": f"eq.{proof_id}", "select": "goal_id"})
        if proofs:
            sb_patch("goals", proofs[0]["goal_id"], {"is_done": True})
    
    return updated
