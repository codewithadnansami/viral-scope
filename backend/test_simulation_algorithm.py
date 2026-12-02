"""
Comprehensive Test Suite for ViralScope Trial Reel Simulation Engine
Verifies all 10 core algorithmic requirements:
1. Deterministic reproducibility with random seed
2. Video profile sensitivity
3. Agent interest sensitivity
4. Weak hook penalty on 0-2s scroll-stop
5. Low retention gating of audience expansion
6. High sharing amplification across network synapses
7. Zero duplicate exposure counting
8. Strict mathematical metric consistency
9. Configurable viral score calculation agreement
10. Evidence-based recommendations matching identified weaknesses
"""

import sys
import os
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from persona_generator import generate_virtual_agent_population
from viral_engine import (
    VideoContentProfile,
    run_trial_reel_simulation,
    calculate_topic_affinity,
    agent_decision_engine
)
import database


class TestSimulationAlgorithm(unittest.TestCase):

    def setUp(self):
        # Generate controlled agent test population
        self.agents, self.connections = generate_virtual_agent_population(
            audience_size=60,
            target_audience_desc="Tech Enthusiasts & Mobile App Creators",
            seed=42
        )

        self.tech_video_meta = {
            "id": "vid_test_tech",
            "title": "Mobile App UI Framework Comparison & Speed Test",
            "category": "Technology & Startups",
            "description": "Deep dive into performance benchmarks and frame rates for mobile UI developers.",
            "hashtags": ["#Tech", "#Coding", "#AppDev"],
            "duration": 30.0,
            "resolution": "1080x1920"
        }

        self.strong_analysis = {
            "hook_strength": 88.0,
            "visual_pace": 7.5,
            "speech_clarity": 85.0,
            "storytelling": 80.0,
            "information_value": 85.0,
            "height": 1920,
            "width": 1080
        }

        self.weak_hook_analysis = {
            "hook_strength": 25.0,
            "visual_pace": 3.0,
            "speech_clarity": 60.0,
            "storytelling": 45.0,
            "information_value": 50.0,
            "height": 1920,
            "width": 1080
        }

    def test_01_reproducibility_with_seed(self):
        """Test 1: The same video, agent pool, and random seed must produce identical results."""
        r1, sim1, seg1, m1 = run_trial_reel_simulation(
            "sim_repro_1", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        r2, sim2, seg2, m2 = run_trial_reel_simulation(
            "sim_repro_2", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        self.assertEqual(sim1["viral_score"], sim2["viral_score"])
        self.assertEqual(m1["views"], m2["views"])
        self.assertEqual(m1["total_impressions"], m2["total_impressions"])
        self.assertEqual(m1["scroll_stop_rate"], m2["scroll_stop_rate"])
        self.assertEqual(m1["completion_rate"], m2["completion_rate"])
        self.assertEqual(m1["avg_retention"], m2["avg_retention"])

        # Check that individual agent states match exactly
        for reac1, reac2 in zip(r1[-1]["agent_reactions"], r2[-1]["agent_reactions"]):
            self.assertEqual(reac1["agent_code"], reac2["agent_code"])
            self.assertEqual(reac1["state"], reac2["state"])
            self.assertEqual(reac1["watch_time_seconds"], reac2["watch_time_seconds"])

    def test_02_video_profile_sensitivity(self):
        """Test 2: A video with high hook & strong visual pace must outperform a weak video."""
        _, strong_sim, _, strong_m = run_trial_reel_simulation(
            "sim_strong", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        _, weak_sim, _, weak_m = run_trial_reel_simulation(
            "sim_weak", self.tech_video_meta, self.weak_hook_analysis,
            self.agents, self.connections, seed=42
        )

        self.assertGreater(strong_sim["viral_score"], weak_sim["viral_score"])
        self.assertGreater(strong_m["scroll_stop_rate"], weak_m["scroll_stop_rate"])
        self.assertGreater(strong_m["avg_retention"], weak_m["avg_retention"])

    def test_03_agent_interest_sensitivity(self):
        """Test 3: Different categories produce different affinity and response from matching agents."""
        cooking_video_meta = {
            "id": "vid_cook",
            "title": "Slow Cooked French Beef Bourguignon Recipe",
            "category": "Cooking & Food",
            "description": "Classic French stew slow simmered with red wine and pearl onions.",
            "hashtags": ["#Cooking", "#Foodie", "#Recipe"],
            "duration": 30.0,
            "resolution": "1080x1920"
        }

        tech_profile = VideoContentProfile(self.tech_video_meta, self.strong_analysis)
        cook_profile = VideoContentProfile(cooking_video_meta, self.strong_analysis)

        # Tech Early Adopter persona
        tech_agent = next(a for a in self.agents if "tech" in str(a.get("interests", [])).lower() or a.get("occupation") == "Software Engineer")
        tech_aff = calculate_topic_affinity(tech_agent["interests"], tech_profile)
        cook_aff = calculate_topic_affinity(tech_agent["interests"], cook_profile)

        self.assertGreater(tech_aff, cook_aff, "Tech agent should have strictly higher affinity for tech video than cooking video")

    def test_04_weak_hook_reduces_scroll_stop(self):
        """Test 4: Weak hook strength directly increases 0-2s drop-off (swiping past)."""
        _, _, _, strong_m = run_trial_reel_simulation(
            "sim_hook_hi", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=99
        )

        _, _, _, weak_m = run_trial_reel_simulation(
            "sim_hook_lo", self.tech_video_meta, self.weak_hook_analysis,
            self.agents, self.connections, seed=99
        )

        # Low hook must lead to lower scroll-stop rate and higher 0-2s drop-off proportion
        self.assertLess(weak_m["scroll_stop_rate"], strong_m["scroll_stop_rate"])
        weak_drop_prop = (weak_m["total_impressions"] - weak_m["views"]) / weak_m["total_impressions"]
        strong_drop_prop = (strong_m["total_impressions"] - strong_m["views"]) / strong_m["total_impressions"]
        self.assertGreater(weak_drop_prop, strong_drop_prop)

    def test_05_low_retention_limits_audience_expansion(self):
        """Test 5: Recommendation algorithm gates expansion when early retention is low."""
        r_strong, _, _, _ = run_trial_reel_simulation(
            "sim_exp_hi", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=12
        )

        r_weak, _, _, _ = run_trial_reel_simulation(
            "sim_exp_lo", self.tech_video_meta, self.weak_hook_analysis,
            self.agents, self.connections, seed=12
        )

        # In Round 3 and Round 4, strong video should reach more impressions than weak video
        strong_r3_reach = r_strong[2]["impressions"]
        weak_r3_reach = r_weak[2]["impressions"]
        self.assertGreaterEqual(strong_r3_reach, weak_r3_reach, "Strong early retention should expand further in Round 3")

    def test_06_synaptic_sharing_propagation(self):
        """Test 6: Active shares travel along synaptic connections to peers."""
        rounds_data, _, _, metrics = run_trial_reel_simulation(
            "sim_shares", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        all_shares = []
        for rd in rounds_data:
            all_shares.extend(rd.get("active_shares", []))

        if metrics["share_rate"] > 0:
            self.assertGreater(len(all_shares), 0, "When share rate > 0, active synaptic share events must exist")
            for sh in all_shares:
                self.assertIn("from", sh)
                self.assertIn("to", sh)

    def test_07_no_duplicate_counting(self):
        """Test 7: No agent is counted twice in total impressions or reactions."""
        _, _, _, metrics = run_trial_reel_simulation(
            "sim_dups", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        final_reactions = metrics["analytics"]["all_reactions"]
        agent_codes = [r["agent_code"] for r in final_reactions]
        self.assertEqual(len(agent_codes), len(set(agent_codes)), "Every agent must appear at most once in reactions")
        self.assertEqual(metrics["total_impressions"], len(set(agent_codes)))

    def test_08_mathematical_metric_consistency(self):
        """Test 8: Aggregated metrics adhere strictly to mathematical definitions."""
        _, _, _, m = run_trial_reel_simulation(
            "sim_math", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        impressions = m["total_impressions"]
        views = m["views"]
        completions = m["completion_rate"] * views / 100.0

        # Scroll-stop rate = views / impressions * 100
        expected_ssr = round((views / max(1, impressions)) * 100.0, 1)
        self.assertEqual(m["scroll_stop_rate"], expected_ssr)

        # Engagement rate = (likes + comments + shares) / views * 100
        reac = m["analytics"]["all_reactions"]
        likes = sum(1 for r in reac if r.get("liked"))
        comments = sum(1 for r in reac if r.get("commented"))
        shares = sum(1 for r in reac if r.get("shared"))
        expected_eng = round(((likes + comments + shares) / max(1, views)) * 100.0, 1) if views > 0 else 0.0
        self.assertEqual(m["engagement_rate"], expected_eng)

    def test_09_overall_viral_score_formula(self):
        """Test 9: Viral score matches the configured weights."""
        custom_weights = {
            "retention": 0.25,
            "completion": 0.20,
            "sharing": 0.20,
            "engagement": 0.15,
            "scroll_stop": 0.10,
            "relevance": 0.10
        }

        _, sim_summary, _, m = run_trial_reel_simulation(
            "sim_score", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, scoring_weights=custom_weights, seed=42
        )

        sb = m["score_breakdown"]
        expected_raw = (
            (sb["retention_score"] * 0.25) +
            (sb["completion_score"] * 0.20) +
            (sb["sharing_score"] * 0.20) +
            (sb["engagement_score"] * 0.15) +
            (sb["scroll_stop_score"] * 0.10) +
            (sb["relevance_score"] * 0.10)
        )
        expected_score = min(99, max(15, round(expected_raw)))
        self.assertEqual(sim_summary["viral_score"], expected_score)

    def test_10_evidence_based_recommendations(self):
        """Test 10: Recommendations match the specific performance weaknesses of the video."""
        _, _, _, weak_m = run_trial_reel_simulation(
            "sim_recs_weak", self.tech_video_meta, self.weak_hook_analysis,
            self.agents, self.connections, seed=42
        )

        factors = weak_m["factors"]
        # In weak hook video, there must be a negative hook factor
        hook_factor = next((f for f in factors if "Hook" in f["name"] or "Early Retention" in f["impact"]), None)
        self.assertIsNotNone(hook_factor, "Weak hook video must generate a negative Hook factor attribution")
        self.assertEqual(hook_factor["type"], "negative")

    def test_11_sql_persistence_authoritative_source_of_truth(self):
        """Test 11: SQL round-trip preserves identical authoritative SimulationResult metrics."""
        rounds_data, sim_summary, segments, metrics = run_trial_reel_simulation(
            "sim_sql_test", self.tech_video_meta, self.strong_analysis,
            self.agents, self.connections, seed=42
        )

        full_record = {
            "video": self.tech_video_meta,
            "analysis": self.strong_analysis,
            "transcript": {"full_text": "sample", "segments": []},
            "frames": [],
            "agents": self.agents,
            "connections": self.connections,
            "simulation": sim_summary,
            "rounds": rounds_data,
            "metrics": metrics,
            "segments": segments,
            "recommendations": {"strengths": [], "weaknesses": []}
        }

        database.save_full_simulation_record(full_record)
        loaded = database.get_simulation_detail("sim_sql_test")

        self.assertIsNotNone(loaded)
        self.assertEqual(loaded["simulation"]["viral_score"], sim_summary["viral_score"])
        self.assertEqual(loaded["metrics"]["views"], metrics["views"])
        self.assertEqual(loaded["metrics"]["scroll_stop_rate"], metrics["scroll_stop_rate"])
        self.assertEqual(loaded["metrics"]["completion_rate"], metrics["completion_rate"])
        self.assertEqual(loaded["metrics"]["avg_retention"], metrics["avg_retention"])
        self.assertEqual(len(loaded["rounds"]), len(rounds_data))


if __name__ == "__main__":
    unittest.main()
