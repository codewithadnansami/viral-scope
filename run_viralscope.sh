#!/bin/bash
# ViralScope Launcher Script
# Starts FastAPI backend (port 8001) and Vite frontend (port 5180)

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"

echo "=================================================="
echo " Starting ViralScope Studio v2.0"
echo " Virtual Social Media Audience Simulator"
echo "=================================================="

# Activate virtualenv and start backend
cd "$DIR/backend"
PYTHONPATH=. "$DIR/venv/bin/uvicorn" app:app --host 0.0.0.0 --port 8001 &
BACKEND_PID=$!
echo "✓ Backend API running on http://localhost:8001 (PID $BACKEND_PID)"

# Start frontend
cd "$DIR/frontend"
npm run dev -- --host 0.0.0.0 --port 5180 &
FRONTEND_PID=$!
echo "✓ Frontend Studio running on http://localhost:5180 (PID $FRONTEND_PID)"

echo "--------------------------------------------------"
echo "Open ViralScope in your browser: http://localhost:5180"
echo "Press CTRL+C to stop all services."
echo "--------------------------------------------------"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
