import httpx
import json
from typing import Dict, Any, List

OLLAMA_ENDPOINT = "http://localhost:11434/api/generate"
DEFAULT_MODEL = "qwen2.5:3b"

def generate_trial_reel_recommendations(
    video_meta: Dict[str, Any],
    video_analysis: Dict[str, Any],
    metrics: Dict[str, Any],
    sim_summary: Dict[str, Any],
    segments: List[Dict[str, Any]],
    transcript_text: str
) -> Dict[str, Any]:
    """
    Synthesizes deep creator recommendations, alternative hooks, caption optimizations,
    strengths, weaknesses, and next experiments using Ollama qwen2.5:3b with rule fallback.
    """
    viral_score = sim_summary.get("viral_score", 75)
    grade = sim_summary.get("performance_grade", "Good Potential")
    top_seg = segments[0]["segment_name"] if segments else "Tech Enthusiasts"
    weak_seg = segments[-1]["segment_name"] if segments else "Passive Observers"
    hook_strength = video_analysis.get("hook_strength", 75.0)
    dur = video_meta.get("duration", 30.0)

    prompt = f"""You are a senior short-form video recommendation scientist and Instagram Trial Reel consultant.
Video Data:
- Title: {video_meta.get('title')}
- Category: {video_meta.get('category')}
- Duration: {dur}s
- Hook Dynamism Score: {hook_strength}/100
- Measured Visual Pacing: {video_analysis.get('visual_pace', 6.0)}/10
- Transcript Snippet: {transcript_text[:280] if transcript_text else 'N/A'}
- Predicted Viral Score: {viral_score}/100 ({grade})
- Scroll-Stop Rate: {metrics.get('scroll_stop_rate')}%
- Completion Rate: {metrics.get('completion_rate')}%
- Share Rate: {metrics.get('share_rate')}%
- Top Segment: {top_seg}
- Lowest Segment: {weak_seg}

Respond in valid JSON ONLY with this schema:
{{
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "weaknesses": ["Weakness 1", "Weakness 2", "Weakness 3"],
  "recommended_changes": ["Change 1", "Change 2", "Change 3"],
  "alternative_hooks": [
    "Hook 1: High curiosity cold-open sentence",
    "Hook 2: Relatable problem-first statement",
    "Hook 3: Contrarian takeaway teaser"
  ],
  "caption_improvements": [
    "Punchy caption line with call-to-action",
    "Suggested hashtags list"
  ],
  "target_audience_advice": "Recommended niche to target",
  "optimal_duration": "Recommended duration in seconds (e.g. 24-32s)",
  "next_experiment": "Specific test to run in the next Trial Reel upload"
}}
No other text outside JSON."""

    try:
        with httpx.Client(timeout=25.0) as client:
            resp = client.post(
                OLLAMA_ENDPOINT,
                json={
                    "model": DEFAULT_MODEL,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                    "options": {"temperature": 0.4, "num_predict": 500}
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                raw = data.get("response", "{}")
                parsed = json.loads(raw)
                return {
                    "simulation_id": sim_summary.get("id"),
                    "ai_provider": f"ollama:{DEFAULT_MODEL}",
                    "strengths": parsed.get("strengths", []),
                    "weaknesses": parsed.get("weaknesses", []),
                    "recommended_changes": parsed.get("recommended_changes", []),
                    "alternative_hooks": parsed.get("alternative_hooks", []),
                    "caption_improvements": parsed.get("caption_improvements", []),
                    "target_audience_advice": parsed.get("target_audience_advice", f"Focus primary distribution on {top_seg}."),
                    "optimal_duration": parsed.get("optimal_duration", f"{max(15, int(dur * 0.75))}-{int(dur)}s"),
                    "next_experiment": parsed.get("next_experiment", "A/B test an immediate text-hook banner in the first 1.5 seconds.")
                }
    except Exception as e:
        print(f"Ollama recommendation fallback engaged: {e}")

    # Rule-Based Engine Fallback
    strengths = [
        f"Solid topical appeal within {top_seg} clusters, driving steady initial retention.",
        f"Visual pace of {video_analysis.get('visual_pace', 6.0)}/10 prevents immediate viewer fatigue during the midsection.",
        f"High completion among engaged viewers indicates genuine informational substance."
    ]

    weaknesses = []
    if hook_strength < 78:
        weaknesses.append("0-2s scroll-stop velocity is vulnerable to rapid thumb-swipe drop-off.")
    if metrics.get("completion_rate", 50) < 65:
        weaknesses.append("Significant retention drop observed between the 40% and 70% duration mark.")
    if metrics.get("share_rate", 10) < 15:
        weaknesses.append("Low viral sharing velocity: content informs but lacks an explicit emotional or debate trigger.")
    if not weaknesses:
        weaknesses = [
            "Secondary audience expansion slows down when transitioning beyond the core niche.",
            "Closing CTA does not strongly encourage peer-to-peer sharing or comments."
        ]

    recs = [
        "Front-load the core conflict or promise in the first 1.5 seconds before establishing context.",
        f"Inject dynamic pattern interrupts (punch zooms, sound effects) every 6-8 seconds to retain {weak_seg}.",
        "Conclude with an open-ended debate question to trigger algorithmic comment velocity."
    ]

    title_clean = video_meta.get("title", "this topic")
    cat = video_meta.get("category", "Tech")
    alt_hooks = [
        f"\"Stop doing {title_clean} the hard way — try this instead.\"",
        f"\"The 1 mistake 99% of creators make with {title_clean} in 2026.\"",
        f"\"Here is the exact framework I used to master {title_clean} in 48 hours.\""
    ]

    caption_impr = [
        f"Ever wondered how {title_clean} actually works behind the scenes? Watch until the end for the breakdown 👇",
        f"#{cat.replace(' & ', '').replace(' ', '')} #ViralReels #CreatorTips #TrialReels"
    ]

    return {
        "simulation_id": sim_summary.get("id"),
        "ai_provider": "rule_engine",
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommended_changes": recs,
        "alternative_hooks": alt_hooks,
        "caption_improvements": caption_impr,
        "target_audience_advice": f"Align targeting toward {top_seg} with broad lifestyle appeal.",
        "optimal_duration": f"{max(18, int(dur * 0.70))}-{min(60, int(dur * 0.90))}s",
        "next_experiment": "Run a 2-second hook cold open with large typography captions to test scroll-stop lift."
    }
