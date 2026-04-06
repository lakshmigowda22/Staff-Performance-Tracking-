"""
PerfTrack - Single Command Launcher
Runs both backend and frontend together
"""

import subprocess
import threading
import time
import os
import webbrowser
import sys
import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

def print_colored(text, color="white"):
    colors = {
        "green":  "\033[92m",
        "blue":   "\033[94m",
        "yellow": "\033[93m",
        "red":    "\033[91m",
        "cyan":   "\033[96m",
        "white":  "\033[97m",
        "reset":  "\033[0m",
    }
    print(f"{colors.get(color, '')}{text}{colors['reset']}")

def stream_output(process, label, color):
    """Print output from a subprocess with a label."""
    for line in iter(process.stdout.readline, b""):
        text = line.decode("utf-8", errors="ignore").rstrip()
        if text:
            print(f"{chr(27)}[{93}m[{label}]{chr(27)}[0m {text}")

def run_backend():
    print_colored("\n[1/2] Starting Backend (FastAPI)...", "cyan")
    activate = os.path.join(BACKEND_DIR, "venv", "Scripts", "activate.bat")
    cmd = f'cmd /c "cd /d {BACKEND_DIR} && call venv\\Scripts\\activate.bat && uvicorn main:app --port 8000"'
    process = subprocess.Popen(
        cmd,
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        cwd=BACKEND_DIR,
    )
    stream_output(process, "BACKEND", "cyan")

def run_frontend():
    print_colored("[2/2] Starting Frontend (React/Vite)...", "blue")
    process = subprocess.Popen(
        "npm run dev",
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        cwd=FRONTEND_DIR,
    )
    stream_output(process, "FRONTEND", "blue")

def open_browser():
    time.sleep(6)
    print_colored("\n✅ Opening app in browser...", "green")
    webbrowser.open("http://localhost:5173")

# ── Main ──────────────────────────────────────────
if __name__ == "__main__":
    os.system("cls" if os.name == "nt" else "clear")

    print_colored("=" * 50, "yellow")
    print_colored("   ⚡ PerfTrack - Staff Performance Tracker", "yellow")
    print_colored("=" * 50, "yellow")
    print_colored("   Backend  → http://localhost:8000", "cyan")
    print_colored("   Frontend → http://localhost:5173", "blue")
    print_colored("   API Docs → http://localhost:8000/docs", "green")
    print_colored("=" * 50, "yellow")
    print_colored("\nStarting all services...\n", "white")

    # Start backend in background thread
    backend_thread = threading.Thread(target=run_backend, daemon=True)
    backend_thread.start()

    # Wait a moment then start frontend
    time.sleep(2)
    frontend_thread = threading.Thread(target=run_frontend, daemon=True)
    frontend_thread.start()

    # Open browser after everything loads
    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()

    print_colored("\n🚀 Both servers running! Press Ctrl+C to stop.\n", "green")

    try:
        # Keep main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print_colored("\n\n🛑 Shutting down PerfTrack...", "red")
        print_colored("Goodbye!\n", "yellow")
        sys.exit(0)
