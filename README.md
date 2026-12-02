# ViralScope — AI Trial Reel Simulator

**Upload a Reel → Understand its Content → Test on Virtual AI People → Simulate Audience Reactions → Predict Performance → Rank the Reel → Recommend Improvements.**

ViralScope is an advanced virtual Instagram Trial Reels testing laboratory designed with a clean, dark YouTube Studio-inspired interface. It allows creators to stress-test short-form video reels across synthetic human agent populations to predict algorithmic reach, retention curves, and viral sharing pathways before publishing.

---

## System Architecture

```
                  ┌───────────────────────────────────────┐
                  │          CREATOR REEL INPUT           │
                  │ (MP4, Caption, Category, Hashtags)    │
                  └──────────────────┬────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │       VIDEO INTELLIGENCE ENGINE       │
                 │  • FFmpeg: Audio & metadata extraction│
                 │  • Whisper: Timecoded speech-to-text  │
                 │  • OpenCV: Contact sheet & keyframes  │
                 │  • 0-2s Hook dynamism & pace score    │
                 └───────────────────┬───────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │     VIRTUAL HUMAN AGENTS SYSTEM       │
                 │  • 60-150 synthetic personas          │
                 │  • Aarav, Meera, Rahul, Ananya, etc.  │
                 │  • Occupations, personalities, spans  │
                 │  • 3D clustered neural network        │
                 └───────────────────┬───────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │       AGENT BEHAVIOUR ENGINE          │
                 │ (Independent Decisions & Reasons):    │
                 │  1. Scroll-Stop  2. Watch %   3. Loop │
                 │  4. Like         5. Comment   6. Share│
                 │  7. Follow       8. Skip      9. Peer │
                 └───────────────────┬───────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │   5-STAGE TRIAL REEL DISTRIBUTION     │
                 │  Stage 1: Initial Testing (Seed)      │
                 │  Stage 2: Audience Evaluation         │
                 │  Stage 3: Distribution Expansion      │
                 │  Stage 4: Secondary Distribution      │
                 │  Stage 5: Final Evaluation & Ranking  │
                 └───────────────────┬───────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 │    RANKING & AI RECOMMENDATION LAB    │
                 │  • 0-100 Viral Ranking (Weighted)     │
                 │  • Confidence Indicator %             │
                 │  • Ollama (qwen2.5:3b) Strategic Recs │
                 │  • 3 Alternative Hooks & Caption Tips │
                 │  • Contact Sheet & Whisper Transcript │
                 └───────────────────────────────────────┘
```

---

## Key Capabilities

1. **Video Intelligence Engine**
   - **FFmpeg:** Extracts 16kHz audio, measures duration, resolution, aspect ratio, and frame rate.
   - **Whisper:** Performs local speech recognition, generating full transcripts with start/end timestamps.
   - **OpenCV:** Detects scene cuts, extracts representative keyframes, and compiles a sequential **Video Contact Sheet** (`contact_sheet.jpg`).
   - **Hook Dynamism (0-2s):** Measures motion differential and contrast to compute hook strength.

2. **Virtual Human Agent System**
   - Diverse synthetic agents with unique names (Aarav, Meera, Rahul, Ananya, Kabir, Maya, Priya, Rohan...), occupations, age brackets, personality types, attention spans, and interest vectors.
   - Positioned in 3D space grouped into cohesive psychographic cohorts.

3. **Agent Behaviour Engine & Explainable Reasons**
   - Each agent independently determines whether to stop scrolling, how long to watch, whether to loop/replay, like, comment, share, or follow.
   - Generates transparent, human-readable explanations (e.g., *"Aarav (College Student) watched 94% and shared the reel with peers because the Tech topic resonated strongly."*).

4. **3D Virtual Audience Environment (Three.js)**
   - Centerpiece visualization with a glowing central red **The Reel** node emitting propagation pulses.
   - Clustered audience nodes displaying real-time states (Watching, Completed, Liked, Commented, Shared, Skipped).
   - Dynamic particle pulses traveling along active peer sharing synapses.
   - Full camera controls: Orbit, zoom, pan, reset view, and round scrubber HUD (Play, Pause, Speed 1x/2x/4x).

5. **Configurable Weighted Ranking Formula**
   - Audience retention: 25%
   - Completion rate: 20%
   - Sharing potential: 20%
   - Engagement rate: 15%
   - Scroll-stop rate: 10%
   - Audience relevance: 10%
   - Performance Grades: Exceptional (90-100), Strong (80-89), Good (70-79), Moderate (55-69), Weak (40-54), Needs Improvement (<40).

6. **Relational SQLite Database**
   - Normalized relational tables: `users`, `videos`, `video_analysis`, `transcripts`, `extracted_frames`, `agents`, `agent_interests`, `agent_connections`, `simulations`, `simulation_rounds`, `agent_reactions`, `engagement_metrics`, `audience_segments`, `recommendations`.

---

## Quick Start

```bash
# Start both Backend (port 8001) and Frontend (port 5180):
./run_viralscope.sh
```

- **Frontend App:** [http://localhost:5180](http://localhost:5180)
- **API Swagger Documentation:** [http://localhost:8001/docs](http://localhost:8001/docs)
