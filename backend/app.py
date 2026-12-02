import os
import shutil
import uuid
import json
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import (
    init_db, save_full_simulation_record, get_simulations_list,
    get_simulation_detail, delete_simulation, clear_all_simulations
)
from video_analyzer import analyze_video_complete
from persona_generator import generate_virtual_agent_population
from viral_engine import run_trial_reel_simulation
from ai_reasoning import generate_trial_reel_recommendations

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STORAGE_DIR = os.path.join(BASE_DIR, "storage")
VIDEOS_DIR = os.path.join(STORAGE_DIR, "videos")
THUMBNAILS_DIR = os.path.join(STORAGE_DIR, "thumbnails")
FRAMES_DIR = os.path.join(STORAGE_DIR, "frames")
CONTACT_DIR = os.path.join(STORAGE_DIR, "contact_sheets")
AUDIO_DIR = os.path.join(STORAGE_DIR, "audio")
SAMPLE_VIDEO_PATH = os.path.join(BASE_DIR, "sample_data", "sample.mp4")

for d in [VIDEOS_DIR, THUMBNAILS_DIR, FRAMES_DIR, CONTACT_DIR, AUDIO_DIR]:
    os.makedirs(d, exist_ok=True)

# Initialize SQLite database schema
init_db()

app = FastAPI(title="ViralScope AI Trial Reel Simulator API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static media mounts
app.mount("/storage", StaticFiles(directory=STORAGE_DIR), name="storage")

@app.get("/api/health")
def health_check():
    import httpx
    ollama_ready = False
    try:
        r = httpx.get("http://localhost:11434/api/tags", timeout=1.5)
        ollama_ready = r.status_code == 200
    except Exception:
        ollama_ready = False

    return {
        "status": "healthy",
        "service": "ViralScope Trial Reel Engine",
        "ollama_connected": ollama_ready,
        "default_model": "qwen2.5:3b" if ollama_ready else "rule_engine",
        "whisper_enabled": True
    }

@app.get("/api/simulations")
def list_simulations():
    return {"simulations": get_simulations_list()}

@app.get("/api/simulations/{simulation_id}")
def get_simulation(simulation_id: str):
    data = get_simulation_detail(simulation_id)
    if not data:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return data

@app.delete("/api/simulations/{simulation_id}")
def remove_simulation(simulation_id: str):
    delete_simulation(simulation_id)
    return {"status": "deleted", "simulation_id": simulation_id}

@app.post("/api/simulations/clear-all")
def remove_all_simulations():
    clear_all_simulations()
    for d in [VIDEOS_DIR, THUMBNAILS_DIR, CONTACT_DIR, AUDIO_DIR]:
        for f in os.listdir(d):
            if f != "sample.mp4":
                try:
                    os.remove(os.path.join(d, f))
                except Exception:
                    pass
    if os.path.exists(FRAMES_DIR):
        for sub in os.listdir(FRAMES_DIR):
            sub_path = os.path.join(FRAMES_DIR, sub)
            if os.path.isdir(sub_path):
                shutil.rmtree(sub_path, ignore_errors=True)
    return {"status": "cleared"}

@app.get("/api/sample-info")
def get_sample_info():
    has_sample = os.path.exists(SAMPLE_VIDEO_PATH)
    return {
        "has_sample": has_sample,
        "filename": "sample.mp4",
        "title": "SnapYT App First Impressions & UI Breakdown",
        "category": "Tech & Gadgets",
        "description": "Walkthrough of SnapYT mobile application workflow, UX speed, and creator utility.",
        "hashtags": ["#TechTok", "#AppReview", "#CreatorTools", "#MobileUX", "#ViralTech"],
        "target_audience": "Tech Enthusiasts & Mobile Creators"
    }

# In-memory cache for pre-analyzed video intelligence (1 frame/sec + Whisper script)
pre_analyzed_cache = {}

@app.post("/api/videos/analyze")
async def analyze_video_endpoint(
    title: str = Form("Reel"),
    description: str = Form(""),
    category: str = Form("Tech & Gadgets"),
    use_sample: Any = Form(False),
    video: Optional[UploadFile] = File(None)
):
    video_id = f"vid_{uuid.uuid4().hex[:8]}"

    # Determine if using sample video
    is_sample = False
    if isinstance(use_sample, bool):
        is_sample = use_sample
    elif isinstance(use_sample, str):
        is_sample = use_sample.strip().lower() in ("true", "1", "yes")

    if is_sample:
        if not os.path.exists(SAMPLE_VIDEO_PATH):
            raise HTTPException(status_code=400, detail="Sample video not available on server")
        video_filename = f"{video_id}_sample.mp4"
        dest_video_path = os.path.join(VIDEOS_DIR, video_filename)
        shutil.copyfile(SAMPLE_VIDEO_PATH, dest_video_path)
    elif video is not None and getattr(video, "filename", ""):
        safe_filename = re.sub(r'[^a-zA-Z0-9_.-]', '_', video.filename)
        video_filename = f"{video_id}_{safe_filename}"
        dest_video_path = os.path.join(VIDEOS_DIR, video_filename)
        with open(dest_video_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        if not os.path.exists(dest_video_path) or os.path.getsize(dest_video_path) == 0:
            raise HTTPException(status_code=400, detail="Uploaded video file is empty. Please select a valid video.")
    else:
        raise HTTPException(status_code=400, detail="Please upload an MP4 video or select 'Use Bundled Sample Reel'.")

    # Run complete video intelligence: FFmpeg, Whisper, OpenCV 1-sec-per-frame
    try:
        video_meta, video_analysis, frames_list, transcript_data = analyze_video_complete(
            video_path=dest_video_path,
            storage_root=STORAGE_DIR,
            video_id=video_id
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=f"Failed to scan video: {str(e)}")

    video_record = {
        "id": video_id,
        "user_id": "creator_01",
        "title": title,
        "description": description,
        "category": category,
        "hashtags": [],
        "target_audience": "Broad Audience",
        "filename": video_filename,
        "filepath": f"/storage/videos/{video_filename}",
        "duration": video_meta["duration"],
        "resolution": video_meta["resolution"],
        "fps": video_meta["fps"],
        "audio_extracted": video_meta["audio_extracted"]
    }

    pre_analyzed_cache[video_id] = {
        "video_record": video_record,
        "video_analysis": video_analysis,
        "frames_list": frames_list,
        "transcript_data": transcript_data,
        "dest_video_path": dest_video_path
    }

    return {
        "video_id": video_id,
        "video_meta": video_record,
        "video_analysis": video_analysis,
        "frames": frames_list,
        "transcript": transcript_data
    }

@app.post("/api/simulations/create")
async def create_simulation(
    title: str = Form(...),
    description: str = Form(""),
    category: str = Form("Tech & Gadgets"),
    hashtags: str = Form(""),
    target_audience: str = Form("Broad Audience"),
    audience_size: int = Form(80),
    rounds_count: int = Form(5),
    use_sample: bool = Form(False),
    video_id: Optional[str] = Form(None),
    weights_json: Optional[str] = Form(None),
    video: Optional[UploadFile] = File(None)
):
    sim_id = f"sim_{uuid.uuid4().hex[:8]}"
    scoring_weights = None
    if weights_json:
        try:
            scoring_weights = json.loads(weights_json)
        except Exception:
            scoring_weights = None

    # Check if pre-analyzed video exists in cache
    if video_id and video_id in pre_analyzed_cache:
        cached = pre_analyzed_cache[video_id]
        video_record = cached["video_record"]
        video_record["title"] = title or video_record["title"]
        video_record["category"] = category or video_record["category"]
        video_record["description"] = description or video_record["description"]
        video_analysis = cached["video_analysis"]
        frames_list = cached["frames_list"]
        transcript_data = cached["transcript_data"]
        dest_video_path = cached["dest_video_path"]
        video_filename = video_record.get("filename", "")
    else:
        video_id = f"vid_{uuid.uuid4().hex[:8]}"
        # 3. Handle Video File or Sample Video
        is_sample = False
        if isinstance(use_sample, bool):
            is_sample = use_sample
        elif isinstance(use_sample, str):
            is_sample = use_sample.strip().lower() in ("true", "1", "yes")

        if is_sample:
            if not os.path.exists(SAMPLE_VIDEO_PATH):
                raise HTTPException(status_code=400, detail="Sample video not available on server")
            video_filename = f"{video_id}_sample.mp4"
            dest_video_path = os.path.join(VIDEOS_DIR, video_filename)
            shutil.copyfile(SAMPLE_VIDEO_PATH, dest_video_path)
        elif video is not None and getattr(video, "filename", ""):
            safe_filename = re.sub(r'[^a-zA-Z0-9_.-]', '_', video.filename)
            video_filename = f"{video_id}_{safe_filename}"
            dest_video_path = os.path.join(VIDEOS_DIR, video_filename)
            with open(dest_video_path, "wb") as buffer:
                shutil.copyfileobj(video.file, buffer)
            if not os.path.exists(dest_video_path) or os.path.getsize(dest_video_path) == 0:
                raise HTTPException(status_code=400, detail="Uploaded video file is empty. Please select a valid video.")
        else:
            raise HTTPException(status_code=400, detail="Please upload an MP4 video or choose 'use_sample'")

        # 4. Video Intelligence Engine (FFmpeg, Whisper, OpenCV)
        try:
            video_meta, video_analysis, frames_list, transcript_data = analyze_video_complete(
                video_path=dest_video_path,
                storage_root=STORAGE_DIR,
                video_id=video_id
            )
        except Exception as e:
            import traceback
            traceback.print_exc()
            raise HTTPException(status_code=400, detail=f"Failed to scan video: {str(e)}")

        video_record = {
            "id": video_id,
            "user_id": "creator_01",
            "title": title,
            "description": description,
            "category": category,
            "hashtags": [],
            "target_audience": target_audience,
            "filename": video_filename,
            "filepath": f"/storage/videos/{video_filename}",
            "duration": video_meta["duration"],
            "resolution": video_meta["resolution"],
            "fps": video_meta["fps"],
            "audio_extracted": video_meta["audio_extracted"]
        }

    # 5. Virtual Human Agent Population (80-150 Agents in 3D Cluster Topology)
    audience_size = max(30, min(150, audience_size))
    rounds_count = max(3, min(8, rounds_count))
    
    # Generate fresh entropy seed for authentic, unpredictable real-world virality
    import random
    sim_seed = random.randint(1000, 999999)

    agents, connections = generate_virtual_agent_population(
        audience_size=audience_size,
        target_audience_desc=target_audience,
        seed=sim_seed
    )

    # 6. Staged Trial Reel Simulation Engine
    rounds_data, sim_summary, segments, metrics = run_trial_reel_simulation(
        simulation_id=sim_id,
        video_meta=video_record,
        video_analysis=video_analysis,
        agents=agents,
        connections=connections,
        scoring_weights=scoring_weights,
        rounds_count=rounds_count,
        seed=sim_seed
    )

    # 7. AI Recommendation Engine (Ollama / Local Fallback)
    recommendations = generate_trial_reel_recommendations(
        video_meta=video_record,
        video_analysis=video_analysis,
        metrics=metrics,
        sim_summary=sim_summary,
        segments=segments,
        transcript_text=transcript_data.get("full_text", "")
    )
    sim_summary["ai_provider"] = recommendations.get("ai_provider", "ollama:qwen2.5:3b")

    # 8. Save Complete Relational SQLite Record
    full_data = {
        "video": video_record,
        "analysis": video_analysis,
        "transcript": transcript_data,
        "frames": frames_list,
        "agents": agents,
        "connections": connections,
        "simulation": sim_summary,
        "rounds": rounds_data,
        "metrics": metrics,
        "segments": segments,
        "recommendations": recommendations
    }
    save_full_simulation_record(full_data)

    return {
        "simulation_id": sim_id,
        "status": "completed",
        "data": get_simulation_detail(sim_id)
    }

# Mount production frontend build
FRONTEND_DIST_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")
if os.path.exists(FRONTEND_DIST_DIR):
    assets_dir = os.path.join(FRONTEND_DIST_DIR, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/")
    def serve_root():
        from fastapi.responses import FileResponse
        return FileResponse(os.path.join(FRONTEND_DIST_DIR, "index.html"))

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        if full_path.startswith("api") or full_path.startswith("storage"):
            raise HTTPException(status_code=404, detail="Not Found")
        file_path = os.path.join(FRONTEND_DIST_DIR, full_path)
        from fastapi.responses import FileResponse
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIST_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True)
