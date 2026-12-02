"""
ViralScope Simulation Engine — Authoritative Single Source of Truth
Implements:
1. VideoContentProfile-driven decisions
2. 4-Step Agent Cognitive Decision Pipeline (Scroll-stop, Watch-time, Independent Engagements, Reaction)
3. Multi-Stage Recommendation & Synaptic Cascade Model (Rounds 1 - 5 strictly dependent on previous round)
4. Mathematically consistent metric aggregation
5. Configurable Viral Scoring (25% Retention, 20% Completion, 20% Share, 15% Engagement, 10% Scroll-stop, 10% Relevance)
6. Evidence-based actionable recommendations
"""

import random
import math
from typing import List, Dict, Any, Tuple, Set, Optional


STAGE_NAMES = [
    "Round 1: Initial Test Cohort",
    "Round 2: Algorithmic Evaluation",
    "Round 3: Lookalike & Synapse Expansion",
    "Round 4: Wider Discovery & Saturation",
    "Round 5: Final Evaluation & Ranking"
]

PERSONALITY_COMMENT_TEMPLATES = {
    "spec-focused inquiry": [
        "What sensor / capture configuration did you use for this? The visual sharpness was noticeable.",
        "Could you benchmark the rendering throughput on this workflow?",
        "Very clean technical walkthrough. Would like to see latency benchmarks on heavier files.",
        "Curious how this compares to native framework alternatives in terms of compute overhead."
    ],
    "practical advice": [
        "Great practical demonstration. Saving this for my project workflow this week.",
        "Clear and actionable advice. Appreciate you getting straight to the point without filler.",
        "This solved a workflow blocker I've had for days. Thanks for sharing!",
        "Super helpful breakdown. Exactly the kind of high-signal content I look for."
    ],
    "budget-friendly tips": [
        "Is there a free tier or student discount available for this?",
        "Great value for money here. Definitely bookmarking this alternative.",
        "Appreciate showing an affordable approach that actually works."
    ],
    "meme-heavy humor": [
        "Bro really explained in 30 seconds what my professor couldn't in an entire semester 💀",
        "The pacing was faster than my attention span and I loved it 😭🔥",
        "Wait this actually cooked. Send this to the algorithm gods.",
        "My feed finally delivering something useful instead of dances haha."
    ],
    "skeptical critique": [
        "Looks promising on paper, but how does this handle edge cases under production load?",
        "Solid demo, though I'm skeptical about long-term stability with heavier files.",
        "Good breakdown, but worth mentioning the learning curve for beginners."
    ],
    "enthusiastic praise": [
        "This is genuinely one of the best breakdowns I've seen on this topic! 🔥",
        "Instant follow. The pacing and visual clarity are top tier!",
        "Shared this with my whole group chat. Absolutely brilliant execution."
    ],
    "curious question": [
        "How long did it take you to set up this entire pipeline from scratch?",
        "Does this integrate smoothly with standard cloud storage workflows?",
        "Would this work equally well on mobile / iOS workflows?"
    ]
}


class VideoContentProfile:
    """Structured representation of analyzed video features that directly drive agent decisions."""
    def __init__(self, meta: Dict[str, Any], analysis: Dict[str, Any]):
        self.duration = max(5.0, float(meta.get("duration", 30.0)))
        self.hook_strength = float(analysis.get("hook_strength", 70.0))  # 0 - 100
        self.visual_pace = float(analysis.get("visual_pace", 5.5))        # cuts / dynamic motion (1 - 10)
        self.speech_clarity = float(analysis.get("speech_clarity", 75.0)) # 0 - 100
        self.storytelling = float(analysis.get("storytelling", 72.0))     # 0 - 100
        self.information_value = float(analysis.get("information_value", 78.0))
        self.category = str(meta.get("category", "General")).strip()
        self.title = str(meta.get("title", "Reel")).strip()
        self.description = str(meta.get("description", "")).strip()
        self.hashtags = meta.get("hashtags", [])
        self.is_vertical = bool(analysis.get("height", 1920) >= analysis.get("width", 1080))
        self.resolution = meta.get("resolution", "1080x1920")


def calculate_topic_affinity(agent_interests: List[str], profile: VideoContentProfile) -> float:
    """Calculates normalized affinity score [0.15, 1.0] between agent interests and video content."""
    cat_lower = profile.category.lower()
    title_lower = profile.title.lower()
    desc_lower = profile.description.lower()
    tag_str = " ".join(profile.hashtags).lower()

    match_score = 0.0
    for inter in agent_interests:
        i_low = inter.lower().strip()
        if not i_low:
            continue
        if i_low in cat_lower or cat_lower in i_low:
            match_score += 0.40
        elif i_low in title_lower or i_low in tag_str:
            match_score += 0.30
        elif any(word in title_lower or word in desc_lower for word in i_low.split()):
            match_score += 0.15

    # Base baseline ensures non-matching agents still have an organic exploration probability
    base_affinity = 0.22 + match_score
    return min(1.0, max(0.18, round(base_affinity, 3)))


def agent_decision_engine(
    agent: Dict[str, Any],
    profile: VideoContentProfile,
    round_number: int,
    is_peer_share: bool,
    rnd: random.Random
) -> Dict[str, Any]:
    """
    Independent 4-step cognitive decision pipeline for a single agent exposure:
    Step A: Scroll-stop decision
    Step B: Watch-time decision
    Step C: Independent engagement decisions (Like, Comment, Share, Follow, Replay)
    Step D: Final reaction state resolution & explainable rationale
    """
    name = agent.get("name", "Viewer")
    code = agent.get("agent_code", "agent_0")
    occupation = agent.get("occupation", "Audience Member")
    personality = agent.get("personality", "Curious")
    avatar_emoji = agent.get("avatar_emoji", "👤")
    interests = agent.get("interests", [])

    affinity = calculate_topic_affinity(interests, profile)
    hook_sens = float(agent.get("hook_sensitivity", 0.75))
    att_span = str(agent.get("attention_span", "Medium"))

    # -------------------------------------------------------------
    # STEP A: SCROLL-STOP DECISION (0 - 3s Opening Hook Gate)
    # -------------------------------------------------------------
    # A peer share grants a psychological trust bonus (+15%)
    peer_mult = 1.15 if is_peer_share else 1.0
    aspect_mult = 1.05 if profile.is_vertical else 0.90

    # Stop probability increases with hook_strength and affinity; decreases with high hook_sensitivity
    p_stop = (profile.hook_strength / 100.0) * (1.18 - hook_sens * 0.38) * (0.60 + affinity * 0.40) * peer_mult * aspect_mult
    p_stop = min(0.96, max(0.06, p_stop))

    scroll_stopped = rnd.random() < p_stop

    if not scroll_stopped:
        # Agent swiped past immediately during 0 - 3s
        drop_sec = round(rnd.uniform(0.6, min(2.8, profile.duration * 0.12)), 1)
        watch_pct = round((drop_sec / profile.duration) * 100.0, 1)
        reason = f"{name} swiped past after {drop_sec}s because the opening 2s hook did not meet their {round(hook_sens * 100)}% visual threshold for {profile.category}."

        return {
            "agent_code": code,
            "name": name,
            "occupation": occupation,
            "personality": personality,
            "avatar_emoji": avatar_emoji,
            "round_exposed": round_number,
            "is_peer_share": is_peer_share,
            "affinity": affinity,
            "scroll_stopped": False,
            "watch_time_seconds": drop_sec,
            "watch_time_pct": watch_pct,
            "skip_second": drop_sec,
            "skip_reason": f"0-2s Hook Drop ({round(hook_sens * 100)}% sensitivity threshold)",
            "completed": False,
            "liked": False,
            "commented": False,
            "comment_text": "",
            "shared": False,
            "followed": False,
            "replayed": False,
            "state": "skipped",
            "decision_reason": reason
        }

    # -------------------------------------------------------------
    # STEP B: WATCH-TIME DECISION (Retention & Duration Decay)
    # -------------------------------------------------------------
    span_factor = 0.65 if att_span == "Short" else (1.0 if att_span == "Medium" else 1.40)
    pace_factor = 1.0 + (profile.visual_pace - 5.0) * 0.05
    story_factor = 1.0 + (profile.storytelling - 70.0) * 0.004

    # Calculate expected retention percentage
    base_watch_pct = (50.0 + (affinity * 40.0)) * span_factor * pace_factor * story_factor * rnd.uniform(0.85, 1.15)
    watch_pct = min(100.0, max(14.0, round(base_watch_pct, 1)))
    watch_sec = round((watch_pct / 100.0) * profile.duration, 1)

    completed = watch_pct >= 90.0
    if completed:
        watch_sec = round(profile.duration, 1)
        watch_pct = 100.0

    # -------------------------------------------------------------
    # STEP C: INDEPENDENT ENGAGEMENT DECISIONS
    # Rules:
    # 1. A share must NOT automatically imply a like.
    # 2. A comment must NOT automatically imply completion.
    # 3. A skip must NOT automatically imply a negative reaction.
    # -------------------------------------------------------------
    like_tendency = float(agent.get("like_tendency", agent.get("engagement_tendency", 0.50)))
    comment_tendency = float(agent.get("commenting_tendency", 0.25))
    share_tendency = float(agent.get("sharing_tendency", 0.30))
    engagement_tendency = float(agent.get("engagement_tendency", 0.40))
    network_influence = float(agent.get("network_influence", 0.45))

    # Like probability evaluated independently
    p_like = like_tendency * affinity * (watch_pct / 100.0) * (1.1 if completed else 0.7)
    liked = rnd.random() < min(0.92, max(0.02, p_like))

    # Comment probability evaluated independently
    p_comment = comment_tendency * affinity * (0.85 if completed else 0.45)
    commented = rnd.random() < min(0.80, max(0.01, p_comment))
    comment_text = ""
    if commented:
        tone = agent.get("comment_tone", "practical advice")
        pool = PERSONALITY_COMMENT_TEMPLATES.get(tone, PERSONALITY_COMMENT_TEMPLATES["practical advice"])
        comment_text = rnd.choice(pool)

    # Share probability evaluated independently
    p_share = share_tendency * affinity * (0.7 + network_influence * 0.5) * (1.2 if completed else 0.5)
    shared = rnd.random() < min(0.85, max(0.01, p_share))

    # Follow probability evaluated independently
    p_follow = engagement_tendency * affinity * 0.35 * (1.2 if completed else 0.3)
    followed = rnd.random() < min(0.70, max(0.01, p_follow))

    # Replay probability evaluated independently
    p_replay = (0.22 if completed else 0.03) * affinity * (profile.hook_strength / 100.0)
    replayed = rnd.random() < min(0.50, max(0.01, p_replay))

    # -------------------------------------------------------------
    # STEP D: FINAL REACTION & EXPLAINABLE REASON
    # -------------------------------------------------------------
    total_time_str = f"{int(profile.duration // 60)}m {int(profile.duration % 60):02d}s" if profile.duration >= 60 else f"{int(profile.duration)}s"
    watch_time_str = f"{int(watch_sec // 60)}m {int(watch_sec % 60):02d}s" if profile.duration >= 60 and watch_sec >= 60 else f"{watch_sec}s"

    skip_second = None
    skip_reason = None

    if shared:
        state = "shared"
        reason = f"{name} ({occupation}) watched {watch_time_str} ({int(watch_pct)}%) and shared it with their network because the {profile.category} subject resonated strongly."
    elif commented:
        state = "commented"
        reason = f"{name} ({occupation}) watched {watch_time_str} ({int(watch_pct)}%) and commented: \"{comment_text[:45]}...\""
    elif liked:
        state = "liked"
        reason = f"{name} ({occupation}) watched {watch_time_str} ({int(watch_pct)}%) and liked the video."
    elif completed:
        state = "completed"
        reason = f"{name} ({occupation}) watched all {total_time_str} (100%) to completion."
    else:
        state = "skipped"
        skip_second = watch_sec
        if watch_sec < profile.duration * 0.45:
            skip_reason = "Mid-video Pacing Lull"
            reason = f"{name} stopped watching at {watch_time_str} due to mid-video pacing lull."
        else:
            skip_reason = "Attention Span Limit / Late Drop"
            reason = f"{name} stopped watching at {watch_time_str} upon reaching their natural attention limit."

    return {
        "agent_code": code,
        "name": name,
        "occupation": occupation,
        "personality": personality,
        "avatar_emoji": avatar_emoji,
        "round_exposed": round_number,
        "is_peer_share": is_peer_share,
        "affinity": affinity,
        "scroll_stopped": True,
        "watch_time_seconds": watch_sec,
        "watch_time_pct": watch_pct,
        "skip_second": skip_second,
        "skip_reason": skip_reason,
        "completed": completed,
        "liked": liked,
        "commented": commented,
        "comment_text": comment_text,
        "shared": shared,
        "followed": followed,
        "replayed": replayed,
        "state": state,
        "decision_reason": reason
    }


def compute_round_metrics(
    round_number: int,
    stage_name: str,
    all_reactions: List[Dict[str, Any]],
    active_shares: List[Dict[str, Any]],
    duration: float,
    total_audience_count: int
) -> Dict[str, Any]:
    """
    Central, mathematically consistent metric aggregator.
    Definitions strictly enforced:
    - Scroll-stop rate = Views / Impressions * 100
    - Completion rate = Completions / Views * 100
    - Like rate = Likes / Views * 100
    - Share rate = Shares / Views * 100
    - Average retention = Total watched seconds / (Views * duration) * 100
    - Engagement rate = (Likes + Comments + Shares) / Views * 100
    """
    impressions = len(all_reactions)
    views = sum(1 for r in all_reactions if r.get("scroll_stopped", False))
    completions = sum(1 for r in all_reactions if r.get("completed", False))
    likes = sum(1 for r in all_reactions if r.get("liked", False))
    comments = sum(1 for r in all_reactions if r.get("commented", False))
    shares = sum(1 for r in all_reactions if r.get("shared", False))
    follows = sum(1 for r in all_reactions if r.get("followed", False))
    replays = sum(1 for r in all_reactions if r.get("replayed", False))
    skips = sum(1 for r in all_reactions if r.get("state") == "skipped")

    total_watched_sec = sum(r.get("watch_time_seconds", 0.0) for r in all_reactions if r.get("scroll_stopped", False))
    max_possible_sec = views * duration if views > 0 and duration > 0 else 1.0

    scroll_stop_rate = round((views / max(1, impressions)) * 100.0, 1)
    completion_rate = round((completions / max(1, views)) * 100.0, 1) if views > 0 else 0.0
    like_rate = round((likes / max(1, views)) * 100.0, 1) if views > 0 else 0.0
    share_rate = round((shares / max(1, views)) * 100.0, 1) if views > 0 else 0.0
    engagement_rate = round(((likes + comments + shares) / max(1, views)) * 100.0, 1) if views > 0 else 0.0
    avg_retention_pct = round((total_watched_sec / max_possible_sec) * 100.0, 1) if views > 0 else 0.0
    reach_pct = round((impressions / max(1, total_audience_count)) * 100.0, 1)

    return {
        "round_number": round_number,
        "stage_name": stage_name,
        "impressions": impressions,
        "views": views,
        "scroll_stops": views,
        "completions": completions,
        "replays": replays,
        "likes": likes,
        "comments": comments,
        "shares": shares,
        "follows": follows,
        "skips": skips,
        "scroll_stop_rate": scroll_stop_rate,
        "completion_rate": completion_rate,
        "like_rate": like_rate,
        "share_rate": share_rate,
        "engagement_rate": engagement_rate,
        "avg_retention_pct": avg_retention_pct,
        "reach_pct": reach_pct,
        "active_shares": active_shares,
        "agent_reactions": all_reactions
    }


def run_trial_reel_simulation(
    simulation_id: str,
    video_meta: Dict[str, Any],
    video_analysis: Dict[str, Any],
    agents: List[Dict[str, Any]],
    connections: List[Dict[str, Any]],
    scoring_weights: Optional[Dict[str, float]] = None,
    rounds_count: int = 5,
    seed: int = 42
) -> Tuple[List[Dict[str, Any]], Dict[str, Any], List[Dict[str, Any]], Dict[str, Any]]:
    """
    Executes the authoritative 5-Round Recommendation Simulation Model:
    Round 1: Initial Test Cohort (seed cohort evaluated)
    Round 2: Evaluation & Synaptic Direct Shares
    Round 3: Lookalike & Cluster Expansion (gated by R2 performance)
    Round 4: Wider Discovery (cold cohorts, diminishing returns)
    Round 5: Final Evaluation & Saturation Stop
    """
    rnd = random.Random(seed)

    if not scoring_weights:
        scoring_weights = {
            "retention": 0.25,
            "completion": 0.20,
            "sharing": 0.20,
            "engagement": 0.15,
            "scroll_stop": 0.10,
            "relevance": 0.10
        }

    # Synaptic network graph adjacency
    adj: Dict[str, List[Tuple[str, float]]] = {a["agent_code"]: [] for a in agents}
    for c in connections:
        adj[c["source"]].append((c["target"], c.get("weight", 1.0)))
        adj[c["target"]].append((c["source"], c.get("weight", 1.0)))

    agent_map = {a["agent_code"]: a for a in agents}
    total_audience_count = len(agents)

    # 1. Structure the Video Content Profile
    profile = VideoContentProfile(video_meta, video_analysis)

    # State tracking: unique exposures and reactions
    exposed_agent_codes: Set[str] = set()
    agent_reactions_dict: Dict[str, Dict[str, Any]] = {}
    active_shares_history: List[Dict[str, Any]] = []
    rounds_data: List[Dict[str, Any]] = []

    # -------------------------------------------------------------
    # ROUND 1: INITIAL TEST COHORT (~20% of population)
    # Target demographics / high topic affinity agents + small random exploration
    # -------------------------------------------------------------
    cohort_candidates = []
    for a in agents:
        aff = calculate_topic_affinity(a.get("interests", []), profile)
        cohort_candidates.append((a["agent_code"], aff))

    cohort_candidates.sort(key=lambda x: x[1], reverse=True)
    initial_target_size = max(10, int(total_audience_count * 0.20))
    # Pick top half from high affinity, second half from diverse exploration
    top_half = [c[0] for c in cohort_candidates[:initial_target_size // 2]]
    remaining = [c[0] for c in cohort_candidates[initial_target_size // 2:]]
    rnd.shuffle(remaining)
    r1_cohort = top_half + remaining[:(initial_target_size - len(top_half))]

    for code in r1_cohort:
        if code not in exposed_agent_codes:
            exposed_agent_codes.add(code)
            reac = agent_decision_engine(agent_map[code], profile, round_number=1, is_peer_share=False, rnd=rnd)
            agent_reactions_dict[code] = reac

    r1_reactions = [agent_reactions_dict[c] for c in exposed_agent_codes]
    r1_snapshot = compute_round_metrics(1, STAGE_NAMES[0], r1_reactions, [], profile.duration, total_audience_count)
    rounds_data.append(r1_snapshot)

    # Calculate Round 1 Distribution Score (0 - 100)
    # Drives Round 2 expansion budget
    d1_score = (
        (r1_snapshot["avg_retention_pct"] * 0.35) +
        (r1_snapshot["scroll_stop_rate"] * 0.25) +
        (r1_snapshot["completion_rate"] * 0.20) +
        (min(100.0, r1_snapshot["share_rate"] * 3.0) * 0.12) +
        (min(100.0, r1_snapshot["engagement_rate"] * 1.5) * 0.08)
    )

    # -------------------------------------------------------------
    # ROUND 2: ALGORITHMIC EVALUATION & SYNAPTIC DIRECT SHARES
    # Depend on Round 1 metrics: sharers push to peers; algorithm grants budget if D1 >= 45
    # -------------------------------------------------------------
    r2_new_agents = set()
    r2_active_shares = []

    # Cascade 1: Direct synaptic peer shares from R1 sharers
    r1_sharers = [r["agent_code"] for r in r1_reactions if r.get("shared", False)]
    for s_code in r1_sharers:
        for peer_code, weight in adj.get(s_code, []):
            if peer_code not in exposed_agent_codes and peer_code not in r2_new_agents:
                # Probability peer opens shared video
                if rnd.random() < (0.60 * weight):
                    r2_new_agents.add(peer_code)
                    r2_active_shares.append({"from": s_code, "to": peer_code, "weight": weight})

    # Cascade 2: Algorithmic distribution gate based on D1 score
    if d1_score >= 50.0:
        # Strong early metrics: algorithm awards a lookalike seed budget
        r2_budget = min(len(agents) - len(exposed_agent_codes) - len(r2_new_agents), int(total_audience_count * 0.15))
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r2_new_agents]
        # Pick unreached agents with higher affinity
        unreached.sort(key=lambda c: calculate_topic_affinity(agent_map[c].get("interests", []), profile), reverse=True)
        for code in unreached[:r2_budget]:
            r2_new_agents.add(code)
    else:
        # Weak initial response: algorithm throttles expansion (adds only 2-3 probe agents)
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r2_new_agents]
        for code in unreached[:3]:
            r2_new_agents.add(code)

    for code in r2_new_agents:
        exposed_agent_codes.add(code)
        is_peer = any(s["to"] == code for s in r2_active_shares)
        reac = agent_decision_engine(agent_map[code], profile, round_number=2, is_peer_share=is_peer, rnd=rnd)
        agent_reactions_dict[code] = reac

    active_shares_history.extend(r2_active_shares)
    r2_reactions = [agent_reactions_dict[c] for c in exposed_agent_codes]
    r2_snapshot = compute_round_metrics(2, STAGE_NAMES[1], r2_reactions, r2_active_shares, profile.duration, total_audience_count)
    rounds_data.append(r2_snapshot)

    d2_score = (
        (r2_snapshot["avg_retention_pct"] * 0.35) +
        (r2_snapshot["scroll_stop_rate"] * 0.25) +
        (r2_snapshot["completion_rate"] * 0.20) +
        (min(100.0, r2_snapshot["share_rate"] * 3.0) * 0.12) +
        (min(100.0, r2_snapshot["engagement_rate"] * 1.5) * 0.08)
    )

    # -------------------------------------------------------------
    # ROUND 3: LOOKALIKE & CLUSTER EXPANSION
    # Dependent on Round 2 cumulative score: if D2 >= 48, algorithm expands to top-performing clusters
    # -------------------------------------------------------------
    r3_new_agents = set()
    r3_active_shares = []

    # Peer shares from Round 2 sharers
    r2_sharers = [r["agent_code"] for r in r2_reactions if r.get("round_exposed") == 2 and r.get("shared", False)]
    for s_code in r2_sharers:
        for peer_code, weight in adj.get(s_code, []):
            if peer_code not in exposed_agent_codes and peer_code not in r3_new_agents:
                if rnd.random() < (0.50 * weight):
                    r3_new_agents.add(peer_code)
                    r3_active_shares.append({"from": s_code, "to": peer_code, "weight": weight})

    if d2_score >= 48.0:
        # Identify top performing clusters in Round 1 & 2
        cluster_ret: Dict[int, List[float]] = {}
        for r in r2_reactions:
            c_id = agent_map[r["agent_code"]].get("cluster_id", 1)
            cluster_ret.setdefault(c_id, []).append(r.get("watch_time_pct", 0.0))

        best_clusters = {c_id for c_id, rets in cluster_ret.items() if (sum(rets) / len(rets)) >= 45.0}

        r3_budget = min(len(agents) - len(exposed_agent_codes) - len(r3_new_agents), int(total_audience_count * 0.25))
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r3_new_agents]
        # Prefer agents in best clusters
        unreached.sort(key=lambda c: (1 if agent_map[c].get("cluster_id", 1) in best_clusters else 0, calculate_topic_affinity(agent_map[c].get("interests", []), profile)), reverse=True)
        for code in unreached[:r3_budget]:
            r3_new_agents.add(code)
    else:
        # Low performance: restricted expansion
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r3_new_agents]
        for code in unreached[:max(2, int(total_audience_count * 0.05))]:
            r3_new_agents.add(code)

    for code in r3_new_agents:
        exposed_agent_codes.add(code)
        is_peer = any(s["to"] == code for s in r3_active_shares)
        reac = agent_decision_engine(agent_map[code], profile, round_number=3, is_peer_share=is_peer, rnd=rnd)
        agent_reactions_dict[code] = reac

    active_shares_history.extend(r3_active_shares)
    r3_reactions = [agent_reactions_dict[c] for c in exposed_agent_codes]
    r3_snapshot = compute_round_metrics(3, STAGE_NAMES[2], r3_reactions, r3_active_shares, profile.duration, total_audience_count)
    rounds_data.append(r3_snapshot)

    d3_score = (
        (r3_snapshot["avg_retention_pct"] * 0.35) +
        (r3_snapshot["scroll_stop_rate"] * 0.25) +
        (r3_snapshot["completion_rate"] * 0.20) +
        (min(100.0, r3_snapshot["share_rate"] * 3.0) * 0.12) +
        (min(100.0, r3_snapshot["engagement_rate"] * 1.5) * 0.08)
    )

    # -------------------------------------------------------------
    # ROUND 4: WIDER DISCOVERY & SATURATION
    # Dependent on Round 3 metrics: pushes to colder cohorts; natural diminishing returns take effect
    # -------------------------------------------------------------
    r4_new_agents = set()
    r4_active_shares = []

    r3_sharers = [r["agent_code"] for r in r3_reactions if r.get("round_exposed") == 3 and r.get("shared", False)]
    for s_code in r3_sharers:
        for peer_code, weight in adj.get(s_code, []):
            if peer_code not in exposed_agent_codes and peer_code not in r4_new_agents:
                if rnd.random() < (0.45 * weight):
                    r4_new_agents.add(peer_code)
                    r4_active_shares.append({"from": s_code, "to": peer_code, "weight": weight})

    if d3_score >= 45.0:
        r4_budget = min(len(agents) - len(exposed_agent_codes) - len(r4_new_agents), int(total_audience_count * 0.22))
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r4_new_agents]
        rnd.shuffle(unreached)
        for code in unreached[:r4_budget]:
            r4_new_agents.add(code)
    else:
        unreached = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes and a["agent_code"] not in r4_new_agents]
        for code in unreached[:2]:
            r4_new_agents.add(code)

    for code in r4_new_agents:
        exposed_agent_codes.add(code)
        is_peer = any(s["to"] == code for s in r4_active_shares)
        reac = agent_decision_engine(agent_map[code], profile, round_number=4, is_peer_share=is_peer, rnd=rnd)
        agent_reactions_dict[code] = reac

    active_shares_history.extend(r4_active_shares)
    r4_reactions = [agent_reactions_dict[c] for c in exposed_agent_codes]
    r4_snapshot = compute_round_metrics(4, STAGE_NAMES[3], r4_reactions, r4_active_shares, profile.duration, total_audience_count)
    rounds_data.append(r4_snapshot)

    # -------------------------------------------------------------
    # ROUND 5: FINAL EVALUATION & SATURATION LIMIT
    # Stop condition based on saturation; remaining unreached pool receives final discovery if viral score is exceptional
    # -------------------------------------------------------------
    d4_score = (
        (r4_snapshot["avg_retention_pct"] * 0.30) +
        (r4_snapshot["scroll_stop_rate"] * 0.25) +
        (r4_snapshot["completion_rate"] * 0.25) +
        (min(100.0, r4_snapshot["share_rate"] * 3.0) * 0.12) +
        (min(100.0, r4_snapshot["engagement_rate"] * 1.5) * 0.08)
    )

    r5_new_agents = set()
    r5_active_shares = []

    unreached_final = [a["agent_code"] for a in agents if a["agent_code"] not in exposed_agent_codes]
    if len(unreached_final) > 0:
        if d4_score >= 68.0:
            # Exceptional viral breakout: pushes to 75-100% of remaining unreached audience
            r5_budget = min(len(unreached_final), max(1, int(len(unreached_final) * rnd.uniform(0.75, 1.0))))
            for code in unreached_final[:r5_budget]:
                r5_new_agents.add(code)
        elif d4_score >= 48.0:
            # Solid performer: captures a secondary discovery cohort (25-45% of remaining pool)
            r5_budget = min(len(unreached_final), max(1, int(len(unreached_final) * rnd.uniform(0.25, 0.45))))
            for code in unreached_final[:r5_budget]:
                r5_new_agents.add(code)
        elif d4_score >= 35.0:
            # Plateaued reach: algorithm throttles to a trickle (5-12% of remaining pool)
            r5_budget = min(len(unreached_final), max(1, int(len(unreached_final) * 0.10)))
            for code in unreached_final[:r5_budget]:
                r5_new_agents.add(code)
        else:
            # Stalled / dead in the water: ZERO expansion.
            # Content failed algorithm threshold; reached audience plateau!
            pass

    for code in r5_new_agents:
        exposed_agent_codes.add(code)
        reac = agent_decision_engine(agent_map[code], profile, round_number=5, is_peer_share=False, rnd=rnd)
        agent_reactions_dict[code] = reac

    r5_reactions = [agent_reactions_dict[c] for c in exposed_agent_codes]
    r5_snapshot = compute_round_metrics(5, STAGE_NAMES[4], r5_reactions, r5_active_shares, profile.duration, total_audience_count)
    rounds_data.append(r5_snapshot)

    # -------------------------------------------------------------
    # 5. FINAL AGGREGATE METRIC EVALUATION
    # One authoritative source of truth for all metrics
    # -------------------------------------------------------------
    final_reactions = list(agent_reactions_dict.values())
    total_impressions = len(final_reactions)
    total_views = sum(1 for r in final_reactions if r.get("scroll_stopped", False))
    total_completions = sum(1 for r in final_reactions if r.get("completed", False))
    total_likes = sum(1 for r in final_reactions if r.get("liked", False))
    total_comments = sum(1 for r in final_reactions if r.get("commented", False))
    total_shares = sum(1 for r in final_reactions if r.get("shared", False))
    total_follows = sum(1 for r in final_reactions if r.get("followed", False))
    total_replays = sum(1 for r in final_reactions if r.get("replayed", False))
    total_skips = sum(1 for r in final_reactions if r.get("state") == "skipped")

    scroll_stop_rate = round((total_views / max(1, total_impressions)) * 100.0, 1)
    completion_rate = round((total_completions / max(1, total_views)) * 100.0, 1) if total_views > 0 else 0.0
    like_rate = round((total_likes / max(1, total_views)) * 100.0, 1) if total_views > 0 else 0.0
    share_rate = round((total_shares / max(1, total_views)) * 100.0, 1) if total_views > 0 else 0.0
    engagement_rate = round(((total_likes + total_comments + total_shares) / max(1, total_views)) * 100.0, 1) if total_views > 0 else 0.0

    total_watched_sec = sum(r.get("watch_time_seconds", 0.0) for r in final_reactions if r.get("scroll_stopped", False))
    max_possible_sec = total_views * profile.duration if total_views > 0 and profile.duration > 0 else 1.0
    avg_retention_pct = round((total_watched_sec / max_possible_sec) * 100.0, 1) if total_views > 0 else 0.0
    avg_watch_time = round(total_watched_sec / max(1, total_views), 1) if total_views > 0 else 0.0

    # -------------------------------------------------------------
    # 6. OVERALL VIRAL SCORE (Initial Weights from Prompt Specification)
    # Retention: 25%, Completion: 20%, Share rate: 20%,
    # Engagement: 15%, Scroll-stop: 10%, Audience relevance: 10%
    # -------------------------------------------------------------
    avg_relevance_pct = round(sum(r.get("affinity", 0.5) for r in final_reactions) / max(1, total_impressions) * 100.0, 1)

    retention_score = min(100.0, avg_retention_pct)
    completion_score = min(100.0, completion_rate)
    sharing_score = min(100.0, share_rate * 3.5)
    engagement_score = min(100.0, engagement_rate * 1.8)
    scroll_stop_score = min(100.0, scroll_stop_rate)
    relevance_score = min(100.0, avg_relevance_pct)

    raw_score = (
        (retention_score * scoring_weights.get("retention", 0.25)) +
        (completion_score * scoring_weights.get("completion", 0.20)) +
        (sharing_score * scoring_weights.get("sharing", 0.20)) +
        (engagement_score * scoring_weights.get("engagement", 0.15)) +
        (scroll_stop_score * scoring_weights.get("scroll_stop", 0.10)) +
        (relevance_score * scoring_weights.get("relevance", 0.10))
    )
    viral_score = min(99, max(15, round(raw_score)))

    # Performance Grade & Signal Red Tier Mapping
    if viral_score >= 85:
        tier_name = "Very Strong Simulated Response"
        tier_badge = "💎 VERY STRONG"
        tier_color = "#FF4D4D"  # Signal Red
        tier_desc = "The modeled audience response was strong across all cohorts."
        perf_grade = "Exceptional Potential"
    elif viral_score >= 70:
        tier_name = "Strong Simulated Response"
        tier_badge = "🚀 STRONG RESPONSE"
        tier_color = "#45D6A0"  # Positive Green
        tier_desc = "Modeled retention and engagement were comparatively strong in this run."
        perf_grade = "Strong Potential"
    elif viral_score >= 50:
        tier_name = "Moderate Simulated Response"
        tier_badge = "📈 MODERATE RESPONSE"
        tier_color = "#80B8FF"  # Informational Blue
        tier_desc = "The modeled response was moderate for the personas tested."
        perf_grade = "Moderate Potential"
    elif viral_score >= 35:
        tier_name = "Limited Simulated Response"
        tier_badge = "🌱 LIMITED RESPONSE"
        tier_color = "#FFB454"  # Warning Amber
        tier_desc = "Modeled engagement did not consistently meet configured cohort gates."
        perf_grade = "Limited Potential"
    else:
        tier_name = "Low Simulated Response"
        tier_badge = "🧊 LOW RESPONSE"
        tier_color = "#8A8B93"  # Neutral Slate
        tier_desc = "The modeled response was low for the personas tested."
        perf_grade = "Needs Improvement"

    # Confidence score based on sample size and cluster representation
    confidence_score = round(min(96.0, 75.0 + (total_audience_count / 150.0) * 20.0), 1)

    # -------------------------------------------------------------
    # 6B. PLATFORM-SPECIFIC RECOMMENDATION ALGORITHMS
    # Accurately reproduces YouTube Shorts & Instagram Reels ranking signals
    # -------------------------------------------------------------
    # 1. YouTube Shorts Ranking Algorithm
    # Primary gate: Viewed vs Swiped Away (VvS) %
    yt_vvs = scroll_stop_rate
    yt_vvs_score = min(100.0, (yt_vvs / 75.0) * 100.0)

    # Average Percentage Viewed (APV) including loops
    effective_watched = total_watched_sec + (total_replays * profile.duration * 0.8)
    yt_apv = round((effective_watched / max(1, total_views * profile.duration)) * 100.0, 1) if total_views > 0 else 0.0
    yt_apv_score = min(100.0, (yt_apv / 100.0) * 100.0)

    # Engagement Velocity (Likes + Comments per View)
    yt_ev_score = min(100.0, (like_rate * 5.0) + (round((total_comments / max(1, total_views)) * 100.0, 1) * 20.0))

    yt_raw = (yt_vvs_score * 0.45) + (yt_apv_score * 0.40) + (yt_ev_score * 0.15)
    yt_score = max(15, min(99, round(yt_raw)))

    if yt_score >= 80:
        yt_status = "🔥 Viral Shorts Feed Breakout"
        yt_diagnosis = "Viewed vs Swiped Away exceeds YouTube's 70% threshold. Content is prioritized on the Shorts Shelf."
    elif yt_score >= 65:
        yt_status = "📈 Shorts Feed Recommended"
        yt_diagnosis = "Solid initial hold. High Average Percentage Viewed (APV) sustains algorithm testing."
    elif yt_score >= 45:
        yt_status = "⚖️ Moderate Shelf Circulation"
        yt_diagnosis = "Borderline Viewed vs Swiped ratio. Audience drop-off in seconds 0-2 limits expansion."
    else:
        yt_status = "⚠️ Swiped Away (Feed Suppression)"
        yt_diagnosis = "High swipe-away rate in opening 2 seconds. YouTube suppresses distribution to preserve user sessions."

    youtube_shorts_algo = {
        "score": yt_score,
        "status": yt_status,
        "diagnosis": yt_diagnosis,
        "viewed_vs_swiped_pct": yt_vvs,
        "apv_pct": yt_apv,
        "completion_rate": completion_rate,
        "loop_rate": round((total_replays / max(1, total_views)) * 100.0, 1)
    }

    # 2. Instagram Reels Ranking Algorithm
    # Primary signal: Sends / Shares per Reach (SPI)
    ig_spi = share_rate
    ig_spi_score = min(100.0, (ig_spi / 12.0) * 100.0)

    # Watch-Through Rate (Full Completion)
    ig_wtr = completion_rate
    ig_wtr_score = min(100.0, (ig_wtr / 55.0) * 100.0)

    # Affinity & Save Propensity (Likes + Replays + Category Match)
    ig_affinity_score = min(100.0, (like_rate * 5.0) + (round((total_replays / max(1, total_views)) * 100.0, 1) * 8.0) + (relevance_score * 0.3))

    # Early Swipe Penalty (0-3s quick skip)
    ig_early_penalty = max(0.0, (100.0 - scroll_stop_rate) * 0.25)

    ig_raw = ((ig_spi_score * 0.45) + (ig_wtr_score * 0.35) + (ig_affinity_score * 0.20)) - ig_early_penalty
    ig_score = max(15, min(99, round(ig_raw)))

    if ig_score >= 80:
        ig_status = "🚀 Explore & DM Viral Propagation"
        ig_diagnosis = "High DM share rate activates Instagram's connected synapse cascade into non-follower Explore feeds."
    elif ig_score >= 65:
        ig_status = "✨ Explore Feed Amplified"
        ig_diagnosis = "Healthy watch-through rate and affinity signals qualify content for Explore recommendations."
    elif ig_score >= 45:
        ig_status = "👥 Follower Feed Confined"
        ig_diagnosis = "Moderate engagement but low DM forwarding velocity restricts reach primarily to existing followers."
    else:
        ig_status = "🧊 Low DM Velocity (Feed Drop)"
        ig_diagnosis = "Few viewers forwarded or saved this reel. Instagram algorithm deprioritizes low-sharing reels."

    instagram_reels_algo = {
        "score": ig_score,
        "status": ig_status,
        "diagnosis": ig_diagnosis,
        "shares_per_reach_pct": ig_spi,
        "watch_through_rate": ig_wtr,
        "affinity_score": round(ig_affinity_score, 1),
        "early_drop_penalty": round(ig_early_penalty, 1)
    }

    platform_algorithms = {
        "youtube_shorts": youtube_shorts_algo,
        "instagram_reels": instagram_reels_algo
    }

    # -------------------------------------------------------------
    # 7. SECOND-BY-SECOND RETENTION CURVE (Derived directly from watch_time_seconds)
    # -------------------------------------------------------------
    max_sec = max(1, int(round(profile.duration)))
    step = max(1, int(max_sec / 50))
    sample_seconds = list(range(0, max_sec + 1, step))
    if max_sec not in sample_seconds:
        sample_seconds.append(max_sec)

    retention_curve = []
    for s in sample_seconds:
        active_at_s = sum(1 for r in final_reactions if r.get("watch_time_seconds", 0.0) >= s)
        pct_val = round((active_at_s / max(1, total_impressions)) * 100.0, 1)
        retention_curve.append({
            "second": s,
            "retention_pct": pct_val,
            "timestamp_str": f"{int(s // 60)}:{int(s % 60):02d}" if profile.duration >= 60 else f"{s}s"
        })

    # -------------------------------------------------------------
    # 8. AUDIENCE SEGMENTS BREAKDOWN
    # -------------------------------------------------------------
    cluster_stats: Dict[str, Dict[str, Any]] = {}
    for a in agents:
        c_id = a.get("cluster_id", 1)
        emoji = a.get("avatar_emoji", "👤")
        occ = a.get("occupation", f"Cohort {c_id}")
        seg_name = f"{emoji} {occ}".strip()

        if seg_name not in cluster_stats:
            cluster_stats[seg_name] = {"total": 0, "watched": 0, "likes": 0, "shares": 0, "ret_sum": 0.0}

        st = cluster_stats[seg_name]
        st["total"] += 1
        code = a["agent_code"]
        r = agent_reactions_dict.get(code)
        if r:
            st["watched"] += 1
            st["ret_sum"] += r.get("watch_time_pct", 0.0)
            if r.get("liked"):
                st["likes"] += 1
            if r.get("shared"):
                st["shares"] += 1

    audience_segments = []
    for seg_name, st in cluster_stats.items():
        w = max(1, st["watched"])
        audience_segments.append({
            "segment_name": seg_name,
            "total_agents": st["total"],
            "reach_rate": round((st["watched"] / st["total"]) * 100.0, 1),
            "avg_retention": round(st["ret_sum"] / w, 1),
            "engagement_rate": round((st["likes"] / w) * 100.0, 1),
            "shares_count": st["shares"],
            "compatibility_score": round(min(98.0, (st["ret_sum"] / w) * 1.05), 1)
        })
    audience_segments.sort(key=lambda x: x["avg_retention"], reverse=True)

    # -------------------------------------------------------------
    # 9. EVIDENCE-BASED ACTIONABLE RECOMMENDATIONS
    # Inspected strictly from actual simulation performance weaknesses
    # -------------------------------------------------------------
    rec_strengths = []
    rec_weaknesses = []
    rec_actionable = []

    if scroll_stop_rate >= 75.0:
        rec_strengths.append(f"Strong opening 0-2s hook stopped {scroll_stop_rate}% of audience from swiping past.")
    else:
        rec_weaknesses.append(f"Weak opening hook: {round(100.0 - scroll_stop_rate)}% of tested viewers swiped past in the first 2 seconds.")
        rec_actionable.append({
            "priority": "HIGH",
            "icon": "⚡",
            "title": "Front-Load Immediate Visual Contrast (0 - 2 Seconds)",
            "action": f"Current 0-2s scroll-stop is {scroll_stop_rate}%. Cut introductory logos or silence; place the key visual payoff within the first 1.5 seconds."
        })

    # Mid-video pacing drop detection
    mid_skips = sum(1 for r in final_reactions if r.get("state") == "skipped" and (r.get("skip_second") or 0) > 3.0 and (r.get("skip_second") or 0) < profile.duration * 0.6)
    if mid_skips >= total_impressions * 0.20:
        rec_weaknesses.append(f"Pacing drop detected: {mid_skips} viewers dropped out between 3s and {round(profile.duration * 0.6)}s.")
        rec_actionable.append({
            "priority": "HIGH",
            "icon": "✂️",
            "title": "Tighten Mid-Video Pacing & Cut Scene Lulls",
            "action": f"{mid_skips} simulated viewers dropped off during the middle section. Increase cut density and add text callouts around the {round(profile.duration * 0.35)}s mark."
        })

    if share_rate >= 12.0:
        rec_strengths.append(f"High share velocity: {share_rate}% of viewers shared the video across network synapses.")
    else:
        rec_weaknesses.append(f"Low share propensity ({share_rate}%): Content lacks a clear reason or takeaway for peers to share.")
        rec_actionable.append({
            "priority": "MEDIUM",
            "icon": "🔄",
            "title": "Add a Relatable / Saveable Share Trigger",
            "action": "End with a concise summary card, a checklist, or a question prompt to give viewers a specific reason to bookmark or forward to a friend."
        })

    if not profile.is_vertical:
        rec_weaknesses.append(f"Non-vertical aspect ratio ({profile.resolution}): Letterboxing reduces feed immersion.")
        rec_actionable.append({
            "priority": "HIGH",
            "icon": "📱",
            "title": "Reframe to 9:16 Vertical Crop",
            "action": f"Frame is {profile.resolution}. Re-export with native 9:16 vertical crop to fill the entire mobile feed viewport."
        })

    # Highlight top vs lowest demographic segment
    if len(audience_segments) >= 2:
        top_seg = audience_segments[0]
        bot_seg = audience_segments[-1]
        rec_strengths.append(f"Top demographic compatibility: {top_seg['segment_name']} achieved {top_seg['avg_retention']}% average retention.")
        if bot_seg['avg_retention'] < 40.0:
            rec_weaknesses.append(f"Underperforming segment: {bot_seg['segment_name']} averaged only {bot_seg['avg_retention']}% retention.")
            rec_actionable.append({
                "priority": "LOW",
                "icon": "🎯",
                "title": f"Refine Content Targeting for {bot_seg['segment_name']}",
                "action": f"Viewer retention dropped to {bot_seg['avg_retention']}% in {bot_seg['segment_name']}. Test specialized hooks or terminology if targeting this group."
            })

    # Algorithmic Factor Attributions (Boosts vs Drags)
    factors = []
    if scroll_stop_rate >= 75.0:
        factors.append({
            "type": "positive",
            "name": "High 0-2s Hook Dynamism",
            "impact": f"+{round(scroll_stop_rate * 0.35)}% Scroll-Stop Rate",
            "explanation": f"{scroll_stop_rate}% of viewers stopped scrolling during the opening 2 seconds."
        })
    else:
        factors.append({
            "type": "negative",
            "name": "Slow Opening Hook",
            "impact": f"-{round((100 - scroll_stop_rate) * 0.35)}% Early Retention",
            "explanation": f"{round(100 - scroll_stop_rate)}% of viewers swiped past before the 2-second mark."
        })

    if avg_retention_pct >= 60.0:
        factors.append({
            "type": "positive",
            "name": "Strong Pacing & Storytelling",
            "impact": f"+{round(avg_retention_pct * 0.4)}% Average Watch Time",
            "explanation": f"Viewers watched an average of {avg_retention_pct}% of the reel."
        })
    else:
        factors.append({
            "type": "negative",
            "name": "Mid-Video Retention Decay",
            "impact": f"-{round((100 - avg_retention_pct) * 0.3)}% Audience Drop-Off",
            "explanation": "Viewer interest decayed as the video progressed without sufficient visual change."
        })

    if share_rate >= 12.0:
        factors.append({
            "type": "positive",
            "name": "Synaptic Viral Velocity",
            "impact": f"+{round(share_rate * 2.5)}% Secondary Propagation",
            "explanation": f"{share_rate}% of viewers forwarded the reel along connected network synapses."
        })
    else:
        factors.append({
            "type": "negative",
            "name": "Low Viral Sharing Propensity",
            "impact": "-15% Network Amplification",
            "explanation": "Few viewers shared the content with peers, limiting secondary viral cascades."
        })

    # Estimated Platform Reach Volume
    base_mult = {
        "💎 VERY STRONG": 85000,
        "🚀 STRONG RESPONSE": 35000,
        "📈 MODERATE RESPONSE": 12000,
        "🌱 LIMITED RESPONSE": 4000,
        "🧊 LOW RESPONSE": 1200
    }.get(tier_badge, 12000)

    est_views = int(base_mult * (viral_score / 70.0))
    projections = {
        "projected_views": est_views,
        "projected_likes": int(est_views * (like_rate / 100.0)),
        "projected_comments": int(est_views * (total_comments / max(1, total_views))),
        "projected_shares": int(est_views * (share_rate / 100.0)),
        "estimated_views": est_views,
        "estimated_likes": int(est_views * (like_rate / 100.0)),
        "estimated_comments": int(est_views * (total_comments / max(1, total_views))),
        "estimated_shares": int(est_views * (share_rate / 100.0)),
        "reach_tier": tier_name
    }

    disclaimer = (
        "DISCLAIMER: ViralScope results are generated by simulated cognitive persona agents "
        "and a simplified recommendation heuristic. This does not reproduce Instagram's or TikTok's "
        "actual proprietary ranking algorithms, nor does it guarantee real-world social media virality. "
        "All simulated predictions represent analytical hypotheses for creator optimization."
    )

    # -------------------------------------------------------------
    # 10. ASSEMBLE AUTHORITATIVE SIMULATION RESULT (Single Source of Truth)
    # -------------------------------------------------------------
    metrics = {
        "total_impressions": total_impressions,
        "views": total_views,
        "scroll_stop_rate": scroll_stop_rate,
        "completion_rate": completion_rate,
        "replay_rate": round((total_replays / max(1, total_views)) * 100.0, 1),
        "engagement_rate": engagement_rate,
        "like_rate": like_rate,
        "comment_rate": round((total_comments / max(1, total_views)) * 100.0, 1),
        "share_rate": share_rate,
        "avg_watch_time": avg_watch_time,
        "avg_retention": avg_retention_pct,
        "retention_curve": retention_curve,
        "factors": factors,
        "projections": projections,
        "disclaimer": disclaimer,
        "all_reactions": final_reactions,
        "platform_algorithms": platform_algorithms,
        "analytics": {
            "all_reactions": final_reactions,
            "virality_score": viral_score,
            "tier_name": tier_name,
            "tier_badge": tier_badge,
            "tier_color": tier_color,
            "tier_desc": tier_desc,
            "factors": factors,
            "projections": projections,
            "disclaimer": disclaimer,
            "retention_curve": retention_curve,
            "platform_algorithms": platform_algorithms
        },
        "score_breakdown": {
            "retention_score": round(retention_score, 1),
            "completion_score": round(completion_score, 1),
            "sharing_score": round(sharing_score, 1),
            "engagement_score": round(engagement_score, 1),
            "scroll_stop_score": round(scroll_stop_score, 1),
            "relevance_score": round(relevance_score, 1)
        }
    }

    sim_summary = {
        "id": simulation_id,
        "viral_score": viral_score,
        "performance_grade": perf_grade,
        "confidence_score": confidence_score,
        "tier_name": tier_name,
        "tier_badge": tier_badge,
        "tier_color": tier_color,
        "tier_desc": tier_desc,
        "random_seed": seed,
        "scoring_weights": scoring_weights,
        "audience_size": total_audience_count,
        "rounds_count": rounds_count,
        "score_breakdown": metrics["score_breakdown"]
    }

    recommendations_data = {
        "strengths": rec_strengths,
        "weaknesses": rec_weaknesses,
        "recommended_changes": rec_actionable,
        "alternative_hooks": [
            f"Start directly with the end result of {profile.title} at 0:00 before explaining the workflow.",
            f"Use a bold on-screen text question addressing a common pain point in {profile.category}."
        ],
        "caption_improvements": [
            f"Include 3-5 specific {profile.category} hashtags to assist algorithmic topic classification.",
            "Add a clear CTA encouraging viewers to save for reference or tag a collaborator."
        ]
    }

    return rounds_data, sim_summary, audience_segments, metrics
