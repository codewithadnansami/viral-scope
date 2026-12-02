import sqlite3
import json
import os
from typing import Dict, List, Any, Optional
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "viralscope.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # 1. Users
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        email TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 2. Videos
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS videos (
        id TEXT PRIMARY KEY,
        user_id TEXT DEFAULT 'creator_01',
        title TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        hashtags_json TEXT,
        target_audience TEXT,
        filename TEXT,
        filepath TEXT,
        duration REAL DEFAULT 0,
        resolution TEXT,
        fps REAL DEFAULT 0,
        audio_extracted INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 3. Video Analysis
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS video_analysis (
        id TEXT PRIMARY KEY,
        video_id TEXT NOT NULL,
        hook_strength REAL DEFAULT 0,
        content_category TEXT,
        main_topic TEXT,
        speech_clarity REAL DEFAULT 0,
        visual_quality REAL DEFAULT 0,
        storytelling REAL DEFAULT 0,
        emotional_tone TEXT,
        information_value REAL DEFAULT 0,
        audience_relevance REAL DEFAULT 0,
        cta_quality REAL DEFAULT 0,
        visual_pace REAL DEFAULT 0,
        cuts_count INTEGER DEFAULT 0,
        contact_sheet_path TEXT,
        retention_problems_json TEXT,
        summary_json TEXT,
        FOREIGN KEY (video_id) REFERENCES videos (id) ON DELETE CASCADE
    )
    """)

    # 4. Transcripts
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transcripts (
        id TEXT PRIMARY KEY,
        video_id TEXT NOT NULL,
        full_text TEXT,
        segments_json TEXT,
        FOREIGN KEY (video_id) REFERENCES videos (id) ON DELETE CASCADE
    )
    """)

    # 5. Extracted Frames
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS extracted_frames (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        video_id TEXT NOT NULL,
        frame_index INTEGER,
        timestamp_sec REAL,
        image_path TEXT,
        scene_change INTEGER DEFAULT 0,
        is_keyframe INTEGER DEFAULT 0,
        FOREIGN KEY (video_id) REFERENCES videos (id) ON DELETE CASCADE
    )
    """)

    # 6. Agents (Virtual Human Agents)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agents (
        id TEXT PRIMARY KEY,
        simulation_id TEXT NOT NULL,
        agent_code TEXT NOT NULL,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        occupation TEXT NOT NULL,
        personality TEXT NOT NULL,
        attention_span TEXT NOT NULL,
        content_preference TEXT NOT NULL,
        engagement_tendency REAL DEFAULT 0.5,
        sharing_tendency REAL DEFAULT 0.3,
        commenting_tendency REAL DEFAULT 0.2,
        network_influence REAL DEFAULT 0.4,
        cluster_id INTEGER DEFAULT 1,
        position_x REAL DEFAULT 0,
        position_y REAL DEFAULT 0,
        position_z REAL DEFAULT 0,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 7. Agent Interests
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agent_interests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_id TEXT NOT NULL,
        interest_name TEXT NOT NULL,
        affinity_score REAL DEFAULT 1.0,
        FOREIGN KEY (agent_id) REFERENCES agents (id) ON DELETE CASCADE
    )
    """)

    # Connections table for network topology
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agent_connections (
        simulation_id TEXT NOT NULL,
        source_id TEXT NOT NULL,
        target_id TEXT NOT NULL,
        weight REAL DEFAULT 1.0,
        PRIMARY KEY (simulation_id, source_id, target_id),
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 8. Simulations
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS simulations (
        id TEXT PRIMARY KEY,
        video_id TEXT NOT NULL,
        audience_size INTEGER DEFAULT 80,
        rounds_count INTEGER DEFAULT 5,
        viral_score INTEGER DEFAULT 0,
        performance_grade TEXT DEFAULT 'Good Potential',
        confidence_score REAL DEFAULT 85.0,
        status TEXT DEFAULT 'completed',
        scoring_weights_json TEXT,
        ai_provider TEXT DEFAULT 'ollama:qwen2.5:3b',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (video_id) REFERENCES videos (id) ON DELETE CASCADE
    )
    """)

    # 9. Simulation Rounds (5-Stage Staged Distribution)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS simulation_rounds (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        simulation_id TEXT NOT NULL,
        round_number INTEGER NOT NULL,
        stage_name TEXT NOT NULL,
        impressions INTEGER DEFAULT 0,
        views INTEGER DEFAULT 0,
        scroll_stops INTEGER DEFAULT 0,
        completions INTEGER DEFAULT 0,
        replays INTEGER DEFAULT 0,
        likes INTEGER DEFAULT 0,
        comments INTEGER DEFAULT 0,
        shares INTEGER DEFAULT 0,
        follows INTEGER DEFAULT 0,
        skips INTEGER DEFAULT 0,
        avg_retention_pct REAL DEFAULT 0,
        reach_pct REAL DEFAULT 0,
        active_shares_json TEXT,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 10. Agent Reactions & Decision Reasons
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agent_reactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        simulation_id TEXT NOT NULL,
        round_number INTEGER NOT NULL,
        agent_id TEXT NOT NULL,
        state TEXT NOT NULL,
        scroll_stopped INTEGER DEFAULT 1,
        watch_time_pct REAL DEFAULT 0,
        completed INTEGER DEFAULT 0,
        replayed INTEGER DEFAULT 0,
        liked INTEGER DEFAULT 0,
        commented INTEGER DEFAULT 0,
        comment_text TEXT,
        shared INTEGER DEFAULT 0,
        followed INTEGER DEFAULT 0,
        decision_reason TEXT,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 11. Engagement Metrics
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS engagement_metrics (
        simulation_id TEXT PRIMARY KEY,
        total_impressions INTEGER DEFAULT 0,
        views INTEGER DEFAULT 0,
        scroll_stop_rate REAL DEFAULT 0,
        completion_rate REAL DEFAULT 0,
        replay_rate REAL DEFAULT 0,
        engagement_rate REAL DEFAULT 0,
        share_rate REAL DEFAULT 0,
        avg_watch_time REAL DEFAULT 0,
        avg_retention REAL DEFAULT 0,
        retention_curve_json TEXT,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 12. Audience Segments Performance
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS audience_segments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        simulation_id TEXT NOT NULL,
        segment_name TEXT NOT NULL,
        total_agents INTEGER DEFAULT 0,
        reach_rate REAL DEFAULT 0,
        avg_retention REAL DEFAULT 0,
        engagement_rate REAL DEFAULT 0,
        shares_count INTEGER DEFAULT 0,
        compatibility_score REAL DEFAULT 0,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    # 13. Recommendations
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS recommendations (
        simulation_id TEXT PRIMARY KEY,
        strengths_json TEXT,
        weaknesses_json TEXT,
        recommended_changes_json TEXT,
        alternative_hooks_json TEXT,
        caption_improvements_json TEXT,
        target_audience_advice TEXT,
        optimal_duration TEXT,
        next_experiment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (simulation_id) REFERENCES simulations (id) ON DELETE CASCADE
    )
    """)

    conn.commit()
    conn.close()

def save_full_simulation_record(data: Dict[str, Any]):
    """
    Saves complete relational simulation record across all tables with foreign keys.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    video = data["video"]
    analysis = data["analysis"]
    transcript = data.get("transcript", {})
    frames = data.get("frames", [])
    agents = data["agents"]
    connections = data["connections"]
    sim = data["simulation"]
    rounds = data["rounds"]
    metrics = data["metrics"]
    segments = data["segments"]
    recs = data["recommendations"]

    # 1. Video
    cursor.execute("""
        INSERT OR REPLACE INTO videos (
            id, user_id, title, description, category, hashtags_json,
            target_audience, filename, filepath, duration, resolution, fps, audio_extracted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        video["id"], video.get("user_id", "creator_01"), video["title"],
        video.get("description", ""), video["category"],
        json.dumps(video.get("hashtags", [])), video.get("target_audience", "Broad Audience"),
        video.get("filename", ""), video.get("filepath", ""),
        video.get("duration", 0.0), video.get("resolution", "1080p"),
        video.get("fps", 30.0), 1 if video.get("audio_extracted") else 0
    ))

    # 2. Video Analysis
    cursor.execute("""
        INSERT OR REPLACE INTO video_analysis (
            id, video_id, hook_strength, content_category, main_topic,
            speech_clarity, visual_quality, storytelling, emotional_tone,
            information_value, audience_relevance, cta_quality, visual_pace,
            cuts_count, contact_sheet_path, retention_problems_json, summary_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        f"va_{video['id']}", video["id"],
        analysis.get("hook_strength", 75.0), analysis.get("content_category", video["category"]),
        analysis.get("main_topic", "General"), analysis.get("speech_clarity", 80.0),
        analysis.get("visual_quality", 85.0), analysis.get("storytelling", 78.0),
        analysis.get("emotional_tone", "Inspiring / Informative"), analysis.get("information_value", 82.0),
        analysis.get("audience_relevance", 80.0), analysis.get("cta_quality", 70.0),
        analysis.get("visual_pace", 6.5), analysis.get("cuts_count", 4),
        analysis.get("contact_sheet_path", ""), json.dumps(analysis.get("retention_problems", [])),
        json.dumps(analysis)
    ))

    # 3. Transcripts
    if transcript:
        cursor.execute("""
            INSERT OR REPLACE INTO transcripts (id, video_id, full_text, segments_json)
            VALUES (?, ?, ?, ?)
        """, (
            f"tr_{video['id']}", video["id"],
            transcript.get("full_text", ""), json.dumps(transcript.get("segments", []))
        ))

    # 4. Extracted Frames
    cursor.execute("DELETE FROM extracted_frames WHERE video_id = ?", (video["id"],))
    for f in frames:
        cursor.execute("""
            INSERT INTO extracted_frames (video_id, frame_index, timestamp_sec, image_path, scene_change, is_keyframe)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            video["id"], f["frame_index"], f["timestamp_sec"], f["image_path"],
            1 if f.get("scene_change") else 0, 1 if f.get("is_keyframe") else 0
        ))

    # 5. Simulations
    auth_result_obj = {
        "simulation": sim,
        "video": video,
        "analysis": analysis,
        "transcript": transcript,
        "frames": frames,
        "agents": agents,
        "connections": connections,
        "rounds": rounds,
        "metrics": metrics,
        "segments": segments,
        "recommendations": recs
    }
    auth_json = json.dumps(auth_result_obj)

    cursor.execute("""
        INSERT OR REPLACE INTO simulations (
            id, video_id, audience_size, rounds_count, viral_score,
            performance_grade, confidence_score, status, scoring_weights_json, ai_provider,
            authoritative_result_json, random_seed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        sim["id"], video["id"], sim["audience_size"], sim["rounds_count"],
        sim["viral_score"], sim["performance_grade"], sim.get("confidence_score", 88.0),
        sim.get("status", "completed"), json.dumps(sim.get("scoring_weights", {})),
        sim.get("ai_provider", "ollama:qwen2.5:3b"),
        auth_json, sim.get("random_seed", 42)
    ))

    # 6. Agents & Interests
    cursor.execute("DELETE FROM agents WHERE simulation_id = ?", (sim["id"],))
    for a in agents:
        agent_db_id = f"{sim['id']}_{a['agent_code']}"
        cursor.execute("""
            INSERT INTO agents (
                id, simulation_id, agent_code, name, age, occupation,
                personality, attention_span, content_preference,
                engagement_tendency, sharing_tendency, commenting_tendency,
                network_influence, cluster_id, position_x, position_y, position_z
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            agent_db_id, sim["id"], a["agent_code"], a["name"], a["age"], a["occupation"],
            a["personality"], a["attention_span"], a["content_preference"],
            a["engagement_tendency"], a["sharing_tendency"], a["commenting_tendency"],
            a["network_influence"], a.get("cluster_id", 1),
            a["position"]["x"], a["position"]["y"], a["position"]["z"]
        ))
        for interest in a.get("interests", []):
            cursor.execute("""
                INSERT INTO agent_interests (agent_id, interest_name, affinity_score)
                VALUES (?, ?, ?)
            """, (agent_db_id, interest, 1.0))

    # Connections
    cursor.execute("DELETE FROM agent_connections WHERE simulation_id = ?", (sim["id"],))
    conn_tuples = [
        (sim["id"], c["source"], c["target"], c.get("weight", 1.0))
        for c in connections
    ]
    cursor.executemany("""
        INSERT INTO agent_connections (simulation_id, source_id, target_id, weight)
        VALUES (?, ?, ?, ?)
    """, conn_tuples)

    # 7. Simulation Rounds & Agent Reactions
    cursor.execute("DELETE FROM simulation_rounds WHERE simulation_id = ?", (sim["id"],))
    cursor.execute("DELETE FROM agent_reactions WHERE simulation_id = ?", (sim["id"],))
    
    for r in rounds:
        cursor.execute("""
            INSERT INTO simulation_rounds (
                simulation_id, round_number, stage_name, impressions, views,
                scroll_stops, completions, replays, likes, comments, shares,
                follows, skips, avg_retention_pct, reach_pct, active_shares_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sim["id"], r["round_number"], r["stage_name"], r["impressions"],
            r["views"], r["scroll_stops"], r["completions"], r["replays"],
            r["likes"], r["comments"], r["shares"], r["follows"], r["skips"],
            r["avg_retention_pct"], r["reach_pct"], json.dumps(r.get("active_shares", []))
        ))

        reactions = r.get("agent_reactions", [])
        reaction_tuples = [
            (
                sim["id"], r["round_number"], reac["agent_code"], reac["state"],
                1 if reac.get("scroll_stopped") else 0, reac.get("watch_time_pct", 0.0),
                reac.get("watch_time_seconds", 0.0), reac.get("skip_second"), reac.get("skip_reason"),
                f"exp_{sim['id']}_r{r['round_number']}_{reac['agent_code']}",
                1 if reac.get("completed") else 0, 1 if reac.get("replayed") else 0,
                1 if reac.get("liked") else 0, 1 if reac.get("commented") else 0,
                reac.get("comment_text", ""), 1 if reac.get("shared") else 0,
                1 if reac.get("followed") else 0, reac.get("decision_reason", "")
            )
            for reac in reactions
        ]
        cursor.executemany("""
            INSERT INTO agent_reactions (
                simulation_id, round_number, agent_id, state, scroll_stopped,
                watch_time_pct, watch_time_seconds, skip_second, skip_reason, event_id,
                completed, replayed, liked, commented,
                comment_text, shared, followed, decision_reason
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, reaction_tuples)

    # 8. Engagement Metrics
    cursor.execute("""
        INSERT OR REPLACE INTO engagement_metrics (
            simulation_id, total_impressions, views, scroll_stop_rate,
            completion_rate, replay_rate, engagement_rate, share_rate,
            avg_watch_time, avg_retention, retention_curve_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        sim["id"], metrics["total_impressions"], metrics["views"],
        metrics["scroll_stop_rate"], metrics["completion_rate"], metrics["replay_rate"],
        metrics["engagement_rate"], metrics["share_rate"], metrics["avg_watch_time"],
        metrics["avg_retention"], json.dumps(metrics.get("retention_curve", []))
    ))

    # 9. Audience Segments
    cursor.execute("DELETE FROM audience_segments WHERE simulation_id = ?", (sim["id"],))
    for seg in segments:
        cursor.execute("""
            INSERT INTO audience_segments (
                simulation_id, segment_name, total_agents, reach_rate,
                avg_retention, engagement_rate, shares_count, compatibility_score
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sim["id"], seg["segment_name"], seg["total_agents"], seg["reach_rate"],
            seg["avg_retention"], seg["engagement_rate"], seg["shares_count"],
            seg.get("compatibility_score", 85.0)
        ))

    # 10. Recommendations
    cursor.execute("""
        INSERT OR REPLACE INTO recommendations (
            simulation_id, strengths_json, weaknesses_json, recommended_changes_json,
            alternative_hooks_json, caption_improvements_json, target_audience_advice,
            optimal_duration, next_experiment
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        sim["id"], json.dumps(recs.get("strengths", [])), json.dumps(recs.get("weaknesses", [])),
        json.dumps(recs.get("recommended_changes", [])), json.dumps(recs.get("alternative_hooks", [])),
        json.dumps(recs.get("caption_improvements", [])), recs.get("target_audience_advice", ""),
        recs.get("optimal_duration", "35-45s"), recs.get("next_experiment", "")
    ))

    conn.commit()
    conn.close()

def get_simulations_list() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT s.id, s.viral_score, s.performance_grade, s.confidence_score, s.audience_size, s.rounds_count, s.ai_provider, s.created_at,
               v.id as video_id, v.title, v.description, v.category, v.target_audience, v.duration, v.resolution, v.filename,
               va.hook_strength, va.visual_pace, va.main_topic, va.contact_sheet_path,
               em.total_impressions, em.views, em.scroll_stop_rate, em.completion_rate, em.engagement_rate
        FROM simulations s
        JOIN videos v ON s.video_id = v.id
        LEFT JOIN video_analysis va ON v.id = va.video_id
        LEFT JOIN engagement_metrics em ON s.id = em.simulation_id
        ORDER BY s.created_at DESC
    """)
    rows = cursor.fetchall()
    res = [dict(r) for r in rows]
    conn.close()
    return res

def get_simulation_detail(simulation_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM simulations WHERE id = ?", (simulation_id,))
    sim_row = cursor.fetchone()
    if not sim_row:
        conn.close()
        return None
    sim = dict(sim_row)

    # 1. Authoritative Simulation Result (One source of truth)
    if sim.get("authoritative_result_json"):
        try:
            auth_res = json.loads(sim["authoritative_result_json"])
            conn.close()
            return auth_res
        except Exception as e:
            print(f"Error parsing authoritative_result_json: {e}")

    if sim.get("scoring_weights_json"):
        sim["scoring_weights"] = json.loads(sim["scoring_weights_json"])

    # Video & Analysis
    cursor.execute("SELECT * FROM videos WHERE id = ?", (sim["video_id"],))
    video = dict(cursor.fetchone() or {})
    if video.get("hashtags_json"):
        video["hashtags"] = json.loads(video["hashtags_json"])

    cursor.execute("SELECT * FROM video_analysis WHERE video_id = ?", (video["id"],))
    va_row = cursor.fetchone()
    analysis = dict(va_row or {})
    if analysis.get("retention_problems_json"):
        analysis["retention_problems"] = json.loads(analysis["retention_problems_json"])

    # Transcript
    cursor.execute("SELECT * FROM transcripts WHERE video_id = ?", (video["id"],))
    tr_row = cursor.fetchone()
    transcript = None
    if tr_row:
        transcript = dict(tr_row)
        if transcript.get("segments_json"):
            transcript["segments"] = json.loads(transcript["segments_json"])

    # Extracted Frames
    cursor.execute("SELECT * FROM extracted_frames WHERE video_id = ? ORDER BY timestamp_sec ASC", (video["id"],))
    frames = [dict(r) for r in cursor.fetchall()]

    # Agents & Interests
    cursor.execute("SELECT * FROM agents WHERE simulation_id = ?", (simulation_id,))
    agent_rows = cursor.fetchall()
    agents = []
    for a in agent_rows:
        ad = dict(a)
        cursor.execute("SELECT interest_name FROM agent_interests WHERE agent_id = ?", (ad["id"],))
        ad["interests"] = [row["interest_name"] for row in cursor.fetchall()]
        ad["position"] = {"x": ad["position_x"], "y": ad["position_y"], "z": ad["position_z"]}
        agents.append(ad)

    # Agent Connections
    cursor.execute("SELECT source_id, target_id, weight FROM agent_connections WHERE simulation_id = ?", (simulation_id,))
    connections = [{"source": c["source_id"], "target": c["target_id"], "weight": c["weight"]} for c in cursor.fetchall()]

    # Simulation Rounds & Reactions (Joined with Agents table for persistent identity)
    cursor.execute("SELECT * FROM simulation_rounds WHERE simulation_id = ? ORDER BY round_number ASC", (simulation_id,))
    round_rows = cursor.fetchall()
    rounds = []
    for r in round_rows:
        rd = dict(r)
        if rd.get("active_shares_json"):
            rd["active_shares"] = json.loads(rd["active_shares_json"])
        cursor.execute("""
            SELECT ar.*, a.name, a.occupation, a.personality
            FROM agent_reactions ar
            LEFT JOIN agents a ON ar.agent_id = a.agent_code AND a.simulation_id = ar.simulation_id
            WHERE ar.simulation_id = ? AND ar.round_number = ?
        """, (simulation_id, rd["round_number"]))
        rd["agent_reactions"] = [dict(reac) for reac in cursor.fetchall()]
        rounds.append(rd)

    # Engagement Metrics
    cursor.execute("SELECT * FROM engagement_metrics WHERE simulation_id = ?", (simulation_id,))
    em_row = cursor.fetchone()
    metrics = dict(em_row or {})
    if metrics.get("retention_curve_json"):
        metrics["retention_curve"] = json.loads(metrics["retention_curve_json"])

    # Audience Segments
    cursor.execute("SELECT * FROM audience_segments WHERE simulation_id = ?", (simulation_id,))
    segments = [dict(r) for r in cursor.fetchall()]

    # Recommendations
    cursor.execute("SELECT * FROM recommendations WHERE simulation_id = ?", (simulation_id,))
    rec_row = cursor.fetchone()
    recommendations = dict(rec_row or {})
    for k in ["strengths_json", "weaknesses_json", "recommended_changes_json", "alternative_hooks_json", "caption_improvements_json"]:
        plain_k = k.replace("_json", "")
        if recommendations.get(k):
            try:
                recommendations[plain_k] = json.loads(recommendations[k])
            except Exception:
                recommendations[plain_k] = []

    conn.close()

    # Ensure rich Virality Analytics & Audience Lab Summaries are attached
    try:
        from analytics import compute_virality_analytics, compute_audience_lab_summary
        if rounds:
            last_round_reactions = rounds[-1].get("agent_reactions", [])
            dist_res = {
                "all_reactions": last_round_reactions,
                "completed_rounds_count": len(rounds),
                "max_rounds": sim.get("rounds_count", len(rounds)),
                "expanded_all_rounds": True
            }
            vid_feats = {
                "duration": video.get("duration", 30.0),
                "duration_seconds": video.get("duration", 30.0),
                "resolution": video.get("resolution", "1080x1920"),
                "visual_energy_index": analysis.get("visual_pace", 6.0) * 10.0,
                "is_vertical": analysis.get("height", 1920) >= analysis.get("width", 1080)
            }
            analytics_data = compute_virality_analytics(dist_res, vid_feats, analysis)
            audience_lab = compute_audience_lab_summary(last_round_reactions)
            metrics["analytics"] = analytics_data
            metrics["factors"] = analytics_data.get("factors", [])
            metrics["projections"] = analytics_data.get("projections", {})
            metrics["disclaimer"] = analytics_data.get("disclaimer", "")
            metrics["audience_lab_summary"] = audience_lab

            # Platform-Specific Recommendation Algorithms (YouTube Shorts & Instagram Reels)
            views = metrics.get("views", 0)
            ssr = metrics.get("scroll_stop_rate", 0.0)
            comp_rate = metrics.get("completion_rate", 0.0)
            sh_rate = metrics.get("share_rate", 0.0)
            lk_rate = metrics.get("like_rate", 0.0)
            rep_rate = metrics.get("replay_rate", 0.0)

            # YouTube Shorts
            yt_vvs = ssr
            yt_vvs_score = min(100.0, (yt_vvs / 75.0) * 100.0)
            yt_apv = round(comp_rate + (rep_rate * 0.8), 1)
            yt_apv_score = min(100.0, (yt_apv / 100.0) * 100.0)
            yt_ev_score = min(100.0, (lk_rate * 5.0) + (metrics.get("engagement_rate", 0.0) * 0.8))
            yt_score = max(15, min(99, round((yt_vvs_score * 0.45) + (yt_apv_score * 0.40) + (yt_ev_score * 0.15))))

            yt_status = (
                "🔥 Viral Shorts Feed Breakout" if yt_score >= 80 else
                "📈 Shorts Feed Recommended" if yt_score >= 65 else
                "⚖️ Moderate Shelf Circulation" if yt_score >= 45 else
                "⚠️ Swiped Away (Feed Suppression)"
            )
            yt_diagnosis = (
                "Viewed vs Swiped Away exceeds YouTube's 70% threshold. Content is prioritized on the Shorts Shelf." if yt_score >= 80 else
                "Solid initial hold. High Average Percentage Viewed (APV) sustains algorithm testing." if yt_score >= 65 else
                "Borderline Viewed vs Swiped ratio. Audience drop-off in seconds 0-2 limits expansion." if yt_score >= 45 else
                "High swipe-away rate in opening 2 seconds. YouTube suppresses distribution to preserve user sessions."
            )

            # Instagram Reels
            ig_spi = sh_rate
            ig_spi_score = min(100.0, (ig_spi / 12.0) * 100.0)
            ig_wtr = comp_rate
            ig_wtr_score = min(100.0, (ig_wtr / 55.0) * 100.0)
            ig_affinity = min(100.0, (lk_rate * 5.0) + (rep_rate * 8.0) + 15.0)
            ig_early_penalty = max(0.0, (100.0 - ssr) * 0.25)
            ig_score = max(15, min(99, round((ig_spi_score * 0.45) + (ig_wtr_score * 0.35) + (ig_affinity * 0.20) - ig_early_penalty)))

            ig_status = (
                "🚀 Explore & DM Viral Propagation" if ig_score >= 80 else
                "✨ Explore Feed Amplified" if ig_score >= 65 else
                "👥 Follower Feed Confined" if ig_score >= 45 else
                "🧊 Low DM Velocity (Feed Drop)"
            )
            ig_diagnosis = (
                "High DM share rate activates Instagram's connected synapse cascade into non-follower Explore feeds." if ig_score >= 80 else
                "Healthy watch-through rate and affinity signals qualify content for Explore recommendations." if ig_score >= 65 else
                "Moderate engagement but low DM forwarding velocity restricts reach primarily to existing followers." if ig_score >= 45 else
                "Few viewers forwarded or saved this reel. Instagram algorithm deprioritizes low-sharing reels."
            )

            metrics["platform_algorithms"] = {
                "youtube_shorts": {
                    "score": yt_score,
                    "status": yt_status,
                    "diagnosis": yt_diagnosis,
                    "viewed_vs_swiped_pct": yt_vvs,
                    "apv_pct": yt_apv,
                    "completion_rate": comp_rate,
                    "loop_rate": rep_rate
                },
                "instagram_reels": {
                    "score": ig_score,
                    "status": ig_status,
                    "diagnosis": ig_diagnosis,
                    "shares_per_reach_pct": ig_spi,
                    "watch_through_rate": ig_wtr,
                    "affinity_score": round(ig_affinity, 1),
                    "early_drop_penalty": round(ig_early_penalty, 1)
                }
            }
            if not sim.get("tier_badge"):
                sim["tier_badge"] = analytics_data.get("tier_badge", "💎 VERY STRONG")
                sim["tier_name"] = analytics_data.get("tier_name", "Strong Simulated Response")
                sim["tier_color"] = analytics_data.get("tier_color", "#FF4D4D")
                sim["tier_desc"] = analytics_data.get("tier_desc", "")
    except Exception as e:
        print(f"Analytics attachment warning: {e}")

    return {
        "simulation": sim,
        "video": video,
        "analysis": analysis,
        "transcript": transcript,
        "frames": frames,
        "agents": agents,
        "connections": connections,
        "rounds": rounds,
        "metrics": metrics,
        "segments": segments,
        "recommendations": recommendations
    }

def delete_simulation(simulation_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT video_id FROM simulations WHERE id = ?", (simulation_id,))
    sim = cursor.fetchone()
    video_id = sim["video_id"] if sim else None

    cursor.execute("DELETE FROM simulations WHERE id = ?", (simulation_id,))
    cursor.execute("DELETE FROM agents WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM agent_connections WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM simulation_rounds WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM agent_reactions WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM engagement_metrics WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM audience_segments WHERE simulation_id = ?", (simulation_id,))
    cursor.execute("DELETE FROM recommendations WHERE simulation_id = ?", (simulation_id,))

    if video_id:
        cursor.execute("DELETE FROM videos WHERE id = ?", (video_id,))
        cursor.execute("DELETE FROM video_analysis WHERE video_id = ?", (video_id,))
        cursor.execute("DELETE FROM transcripts WHERE video_id = ?", (video_id,))
        cursor.execute("DELETE FROM extracted_frames WHERE video_id = ?", (video_id,))

    conn.commit()
    conn.close()

def clear_all_simulations():
    conn = get_connection()
    cursor = conn.cursor()
    for table in [
        "simulations", "videos", "video_analysis", "transcripts", "extracted_frames",
        "agents", "agent_interests", "agent_connections", "simulation_rounds",
        "agent_reactions", "engagement_metrics", "audience_segments", "recommendations"
    ]:
        cursor.execute(f"DELETE FROM {table}")
    conn.commit()
    conn.close()
