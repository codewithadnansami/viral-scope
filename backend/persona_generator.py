"""
Persona Generator Module for ViralScope.
Programmatically generates hundreds of diverse, realistic simulated audience personas
with parameterized cognitive, attention, and engagement traits.
"""

import random
import math
from typing import List, Dict, Any, Tuple, Optional

# Name pools for diverse persona synthesis
FIRST_NAMES = [
    "Liam", "Maya", "Marcus", "Chloe", "Devon", "Aaliyah", "Arthur", "Elena",
    "Kaito", "Sarah", "Tariq", "Jessica", "Mateo", "Zoe", "Nigel", "Priya",
    "Lucas", "Hannah", "Jordan", "Carlos", "Emma", "Samir", "Olga", "Jackson",
    "Beatrice", "Kenji", "Fatima", "Tyler", "Valerie", "Dante", "Siddharth",
    "Mei-Ling", "Amara", "Elijah", "Sofia", "Noah", "Camila", "Kai", "Ananya",
    "Gabriel", "Aisha", "Felix", "Nadia", "Rowan", "Leila", "Darius", "Zara",
    "Julian", "Sora", "Freja", "Caleb", "Mira", "Leo", "Tessa", "Ethan"
]

LAST_NAMES = [
    "Chen", "Patel", "Vance", "Dupont", "Miller", "Washington", "Pendelton",
    "Rostova", "Tanaka", "O'Connor", "Al-Mansoor", "Huang", "Silva", "Ross",
    "Thornbury", "Sharma", "Meyer", "Berg", "Bell", "Gomez", "Watson",
    "Khatri", "Ivanova", "Reed", "Holloway", "Sato", "Zahra", "Zimmerman",
    "Nguyen", "Rossi", "Kapoor", "Lin", "Okafor", "Brooks", "Morales",
    "Nakamura", "Dubois", "Fischer", "Kim", "Larsson", "Kovacs", "Sinclair"
]

# Archetype templates with baseline behavioral inclinations
ARCHETYPE_TEMPLATES = [
    {
        "persona_type": "Tech Early Adopter",
        "category": "Technology & Startups",
        "avatar_emoji": "💻",
        "interests": ["technology", "gadgets", "hardware", "productivity", "ai", "startups"],
        "topic_familiarity": 0.85,
        "attention_tendency": 0.45,
        "hook_sensitivity": 0.85,
        "like_tendency": 0.70,
        "comment_tendency": 0.40,
        "share_tendency": 0.45,
        "comment_tone": "spec-focused inquiry",
        "bio": "Always hunting for breakthrough tech and hardware. Spots marketing fluff instantly."
    },
    {
        "persona_type": "College Student",
        "category": "Students & Academics",
        "avatar_emoji": "🎒",
        "interests": ["college", "study", "apps", "budget", "lifestyle", "ai", "deals"],
        "topic_familiarity": 0.55,
        "attention_tendency": 0.35,
        "hook_sensitivity": 0.90,
        "like_tendency": 0.75,
        "comment_tendency": 0.35,
        "share_tendency": 0.60,
        "comment_tone": "enthusiastic hype",
        "bio": "Multitasking student looking for fast tools to save study time and money."
    },
    {
        "persona_type": "Software Developer",
        "category": "Technology & Startups",
        "avatar_emoji": "⚡",
        "interests": ["coding", "software", "development", "open source", "developer tools", "productivity"],
        "topic_familiarity": 0.92,
        "attention_tendency": 0.65,
        "hook_sensitivity": 0.70,
        "like_tendency": 0.50,
        "comment_tendency": 0.55,
        "share_tendency": 0.40,
        "comment_tone": "spec-focused inquiry",
        "bio": "Builds applications daily. Wants to see code, architecture, and API capabilities."
    },
    {
        "persona_type": "Startup Founder",
        "category": "Business & Founders",
        "avatar_emoji": "🚀",
        "interests": ["startups", "business", "growth", "saas", "marketing", "productivity"],
        "topic_familiarity": 0.80,
        "attention_tendency": 0.50,
        "hook_sensitivity": 0.80,
        "like_tendency": 0.55,
        "comment_tendency": 0.45,
        "share_tendency": 0.50,
        "comment_tone": "practical advice",
        "bio": "Bootstrapping an MVP. Evaluates product value proposition, onboarding, and ROI."
    },
    {
        "persona_type": "Fitness & Health Biohacker",
        "category": "Lifestyle & Wellness",
        "avatar_emoji": "🏃",
        "interests": ["fitness", "health", "smartwatch", "wearables", "nutrition", "training"],
        "topic_familiarity": 0.78,
        "attention_tendency": 0.55,
        "hook_sensitivity": 0.65,
        "like_tendency": 0.65,
        "comment_tendency": 0.45,
        "share_tendency": 0.35,
        "comment_tone": "practical advice",
        "bio": "Obsessed with heart-rate recovery, biometric sensors, and sleep optimization."
    },
    {
        "persona_type": "Creative Video Editor",
        "category": "Creative & Media",
        "avatar_emoji": "🎬",
        "interests": ["video", "editing", "camera", "creative", "social media", "visuals"],
        "topic_familiarity": 0.88,
        "attention_tendency": 0.40,
        "hook_sensitivity": 0.95,
        "like_tendency": 0.60,
        "comment_tendency": 0.60,
        "share_tendency": 0.45,
        "comment_tone": "practical advice",
        "bio": "Scrutinizes frame pacing, lighting, audio mix, and sound design instantly."
    },
    {
        "persona_type": "Thrifty Deal Hunter",
        "category": "General Consumers",
        "avatar_emoji": "🛍️",
        "interests": ["deals", "shopping", "budget", "discounts", "amazon finds", "reviews"],
        "topic_familiarity": 0.45,
        "attention_tendency": 0.35,
        "hook_sensitivity": 0.88,
        "like_tendency": 0.80,
        "comment_tendency": 0.40,
        "share_tendency": 0.70,
        "comment_tone": "price critic",
        "bio": "Shares instant discount finds into group chats if the value proposition feels like a steal."
    },
    {
        "persona_type": "Skeptical Analyst",
        "category": "Business & Founders",
        "avatar_emoji": "🧐",
        "interests": ["finance", "reviews", "consumer rights", "technology", "truth"],
        "topic_familiarity": 0.85,
        "attention_tendency": 0.75,
        "hook_sensitivity": 0.45,
        "like_tendency": 0.25,
        "comment_tendency": 0.70,
        "share_tendency": 0.25,
        "comment_tone": "skeptic fact-check",
        "bio": "Checks bold claims, tests warranties, and points out sponsored bias in the comments."
    },
    {
        "persona_type": "Busy Working Professional",
        "category": "Business & Founders",
        "avatar_emoji": "☕",
        "interests": ["productivity", "career", "convenience", "time-saving", "apps"],
        "topic_familiarity": 0.50,
        "attention_tendency": 0.30,
        "hook_sensitivity": 0.85,
        "like_tendency": 0.45,
        "comment_tendency": 0.20,
        "share_tendency": 0.35,
        "comment_tone": "practical advice",
        "bio": "Browses short videos during commutes or lunches. Needs immediate utility."
    },
    {
        "persona_type": "Gamer & Streamer",
        "category": "Creative & Media",
        "avatar_emoji": "🎮",
        "interests": ["gaming", "streaming", "hardware", "peripherals", "entertainment"],
        "topic_familiarity": 0.75,
        "attention_tendency": 0.45,
        "hook_sensitivity": 0.75,
        "like_tendency": 0.70,
        "comment_tendency": 0.45,
        "share_tendency": 0.40,
        "comment_tone": "humorous witty observation",
        "bio": "Values high refresh rates, low latency, aesthetic RGB, and witty banter."
    },
    {
        "persona_type": "General Impulsive Scroller",
        "category": "General Consumers",
        "avatar_emoji": "📱",
        "interests": ["entertainment", "viral", "trends", "humor", "lifestyle"],
        "topic_familiarity": 0.35,
        "attention_tendency": 0.25,
        "hook_sensitivity": 0.95,
        "like_tendency": 0.75,
        "comment_tendency": 0.30,
        "share_tendency": 0.50,
        "comment_tone": "enthusiastic hype",
        "bio": "Swipes within 1.5 seconds if the first frame isn't intriguing or entertaining."
    },
    {
        "persona_type": "Mindful Minimalist",
        "category": "Lifestyle & Wellness",
        "avatar_emoji": "🌿",
        "interests": ["minimalism", "wellness", "sustainability", "design", "habits"],
        "topic_familiarity": 0.60,
        "attention_tendency": 0.65,
        "hook_sensitivity": 0.50,
        "like_tendency": 0.40,
        "comment_tendency": 0.35,
        "share_tendency": 0.30,
        "comment_tone": "practical advice",
        "bio": "Cautious consumer. Only supports products that reduce clutter and enhance wellbeing."
    }
]

# Assign cluster_id to each archetype template
for idx, tmpl in enumerate(ARCHETYPE_TEMPLATES):
    tmpl["cluster_id"] = idx + 1

# Backward compatibility alias
SYNTHETIC_AGENT_TEMPLATES = ARCHETYPE_TEMPLATES


def generate_personas(
    count: int = 30,
    target_audience_desc: str = "",
    seed: int = 42
) -> List[Dict[str, Any]]:
    """
    Programmatically creates `count` diverse, parameterized audience personas.
    Injects stochastic diversity into interests, topic familiarity, attention,
    and action likelihoods.
    """
    rng = random.Random(seed)
    personas = []
    
    target_keywords = [w.lower().strip() for w in target_audience_desc.split() if len(w) > 3]

    for i in range(1, count + 1):
        # Select base archetype with cycling and variation
        base_tmpl = ARCHETYPE_TEMPLATES[(i - 1) % len(ARCHETYPE_TEMPLATES)]
        
        # Pick name
        first_name = FIRST_NAMES[(i * 3 + rng.randint(0, 10)) % len(FIRST_NAMES)]
        last_name = LAST_NAMES[(i * 5 + rng.randint(0, 10)) % len(LAST_NAMES)]
        full_name = f"{first_name} {last_name}"
        
        # Jitter parameters slightly for high individual diversity
        familiarity = min(1.0, max(0.1, round(base_tmpl["topic_familiarity"] + rng.uniform(-0.12, 0.12), 2)))
        attention = min(1.0, max(0.15, round(base_tmpl["attention_tendency"] + rng.uniform(-0.10, 0.10), 2)))
        hook_sens = min(0.99, max(0.20, round(base_tmpl["hook_sensitivity"] + rng.uniform(-0.08, 0.08), 2)))
        like_bias = min(0.95, max(0.10, round(base_tmpl["like_tendency"] + rng.uniform(-0.12, 0.12), 2)))
        comment_bias = min(0.90, max(0.05, round(base_tmpl["comment_tendency"] + rng.uniform(-0.10, 0.10), 2)))
        share_bias = min(0.85, max(0.05, round(base_tmpl["share_tendency"] + rng.uniform(-0.10, 0.10), 2)))

        # Age distribution
        age = rng.randint(18, 62)
        
        # Attention category mapping
        if attention < 0.38:
            attention_span = "Short"
        elif attention > 0.65:
            attention_span = "High"
        else:
            attention_span = "Medium"

        # Topic familiarity category
        if familiarity > 0.80:
            fam_label = "expert"
        elif familiarity > 0.55:
            fam_label = "enthusiast"
        elif familiarity > 0.35:
            fam_label = "casual"
        else:
            fam_label = "novice"

        # Check if this persona falls into the creator's defined target demographic
        is_target = False
        if target_keywords:
            persona_text = f"{base_tmpl['persona_type']} {base_tmpl['category']} {' '.join(base_tmpl['interests'])}".lower()
            if any(k in persona_text for k in target_keywords):
                is_target = True
        else:
            is_target = False

        persona_record = {
            "persona_id": i,
            "id": f"P{i:03d}",
            "agent_code": f"Agent {i:03d}",
            "name": full_name,
            "age": age,
            "occupation": base_tmpl["persona_type"],
            "personality": f"{base_tmpl['category']} • {base_tmpl['comment_tone'].capitalize()}",
            "avatar_emoji": base_tmpl["avatar_emoji"],
            "persona_type": base_tmpl["persona_type"],
            "archetype": base_tmpl["persona_type"],
            "category": base_tmpl["category"],
            "interests": list(base_tmpl["interests"]),
            "topic_familiarity": fam_label,
            "topic_familiarity_score": familiarity,
            "attention_span": attention_span,
            "attention_tendency": attention,
            "hook_sensitivity": hook_sens,
            "like_probability_bias": like_bias,
            "like_tendency": like_bias,
            "engagement_tendency": like_bias,
            "comment_probability_bias": comment_bias,
            "comment_tendency": comment_bias,
            "commenting_tendency": comment_bias,
            "share_probability_bias": share_bias,
            "share_tendency": share_bias,
            "sharing_tendency": share_bias,
            "network_influence": round(rng.uniform(0.35, 0.95), 2),
            "comment_tone": base_tmpl["comment_tone"],
            "typical_watch_ratio": round(0.40 + attention * 0.40, 2),
            "content_preference": f"{base_tmpl['category']} — {', '.join(base_tmpl['interests'][:3])}",
            "bio": base_tmpl["bio"],
            "is_target_demographic": is_target,
            "cluster_id": ((i - 1) % len(ARCHETYPE_TEMPLATES)) + 1
        }
        personas.append(persona_record)

    return personas


def calculate_interest_similarity(persona_interests: List[str], video_tags: List[str]) -> float:
    """
    Computes Jaccard/overlap affinity score between persona interests and video tags.
    Returns float between 0.25 (baseline general audience curiosity) and 1.0 (perfect match).
    """
    if not video_tags or not persona_interests:
        return 0.30  # neutral general audience baseline

    p_set = set(t.lower().strip() for t in persona_interests)
    v_set = set(t.lower().strip() for t in video_tags)
    
    intersection = len(p_set.intersection(v_set))
    if intersection == 0:
        # Check partial substring matches
        partial_matches = 0
        for p in p_set:
            for v in v_set:
                if p in v or v in p:
                    partial_matches += 1
        return min(0.75, 0.28 + (partial_matches * 0.15))
    
    union = len(p_set.union(v_set))
    similarity = intersection / union
    return min(1.0, max(0.30, 0.35 + (similarity * 0.9)))


def generate_virtual_agent_population(
    audience_size: int = 80,
    target_audience_desc: str = "",
    seed: int = 42
) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Generates a population of synthetic virtual human agents positioned in a 3D clustered
    network topology around a central Reel node (origin 0,0,0).
    Uses the 12 archetype templates with realistic cognitive, attention, and engagement traits.
    """
    rnd = random.Random(seed)
    raw_personas = generate_personas(count=audience_size, target_audience_desc=target_audience_desc, seed=seed)

    num_clusters = len(ARCHETYPE_TEMPLATES)
    cluster_centers = []
    golden_ratio = (1 + 5 ** 0.5) / 2

    # Spherical cluster centers around origin (0,0,0)
    for i in range(num_clusters):
        theta = 2 * math.pi * i / golden_ratio
        phi = math.acos(1 - 2 * (i + 0.5) / num_clusters)
        radius = 88.0
        cx = radius * math.sin(phi) * math.cos(theta)
        cy = radius * math.sin(phi) * math.sin(theta)
        cz = radius * math.cos(phi)
        cluster_centers.append((cx, cy, cz))

    agents = []
    for idx, p in enumerate(raw_personas):
        cluster_idx = (p["cluster_id"] - 1) % num_clusters
        center = cluster_centers[cluster_idx]
        jitter_radius = 24.0

        u, v = rnd.random(), rnd.random()
        th = u * 2.0 * math.pi
        ph = math.acos(2.0 * v - 1.0)
        r = (rnd.random() ** (1.0 / 3.0)) * jitter_radius

        px = round(center[0] + r * math.sin(ph) * math.cos(th), 2)
        py = round(center[1] + r * math.sin(ph) * math.sin(th), 2)
        pz = round(center[2] + r * math.cos(ph), 2)

        p["position"] = {"x": px, "y": py, "z": pz}
        agents.append(p)

    # Generate Synaptic Connections (Small-world network)
    connections = []
    connected_pairs = set()

    for i in range(len(agents)):
        a1 = agents[i]
        target_deg = 8 if a1["network_influence"] > 0.70 else 4

        distances = []
        for j in range(len(agents)):
            if i == j:
                continue
            a2 = agents[j]
            dx = a1["position"]["x"] - a2["position"]["x"]
            dy = a1["position"]["y"] - a2["position"]["y"]
            dz = a1["position"]["z"] - a2["position"]["z"]
            dist = math.sqrt(dx * dx + dy * dy + dz * dz)
            cluster_bonus = 0.45 if a1["cluster_id"] == a2["cluster_id"] else 1.0
            distances.append((dist * cluster_bonus, j))

        distances.sort(key=lambda x: x[0])
        for _, neighbor_idx in distances[:target_deg]:
            pair = tuple(sorted([a1["agent_code"], agents[neighbor_idx]["agent_code"]]))
            if pair not in connected_pairs:
                connected_pairs.add(pair)
                connections.append({
                    "source": pair[0],
                    "target": pair[1],
                    "weight": round(rnd.uniform(0.65, 1.0), 2)
                })

    return agents, connections
