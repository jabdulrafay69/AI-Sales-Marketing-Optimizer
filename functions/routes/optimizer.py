import sys
from pathlib import Path
from fastapi import APIRouter

# Add the parent directory (functions) to sys.path so it can find ga_agent and models
sys.path.append(str(Path(__file__).resolve().parent.parent))

from ga_agent import run_optimization
from models import OptimizeRequest

router = APIRouter(prefix="/api", tags=["optimizer"])

# Hardcoded presets to avoid any path issues
PRESETS_DATA = {
  "channels": [
    { "key": "social_media", "label": "Social Media", "saturation": 300000 },
    { "key": "search_ads", "label": "Search Ads", "saturation": 250000 },
    { "key": "email_sms", "label": "Email/SMS", "saturation": 120000 },
    { "key": "influencer", "label": "Influencer", "saturation": 200000 }
  ],
  "note": "ROI and saturation values are synthetic demonstration parameters.",
  "presets": {
    "general": {
      "label": "General Monthly Marketing",
      "campaign_type": "General Monthly Marketing",
      "budget": 500000,
      "roi": [4.0, 3.1, 4.3, 2.4],
      "minimums": [25000, 25000, 25000, 25000],
      "maximums": [500000, 500000, 75000, 500000],
      "saturation": [300000, 250000, 120000, 200000]
    },
    "winter": {
      "label": "Winter Collection",
      "campaign_type": "Winter Collection",
      "budget": 750000,
      "roi": [3.8, 3.4, 4.6, 2.9],
      "minimums": [40000, 40000, 40000, 40000],
      "maximums": [400000, 350000, 100000, 300000],
      "saturation": [320000, 260000, 130000, 210000]
    },
    "summer": {
      "label": "Summer Collection",
      "campaign_type": "Summer Collection",
      "budget": 600000,
      "roi": [4.4, 3.0, 3.9, 3.2],
      "minimums": [30000, 30000, 30000, 30000],
      "maximums": [350000, 300000, 90000, 300000],
      "saturation": [310000, 240000, 110000, 220000]
    },
    "launch": {
      "label": "New Product Launch",
      "campaign_type": "New Product Launch",
      "budget": 1000000,
      "roi": [3.9, 3.2, 3.5, 4.1],
      "minimums": [50000, 50000, 50000, 50000],
      "maximums": [450000, 350000, 150000, 450000],
      "saturation": [380000, 280000, 140000, 260000]
    }
  }
}

@router.get("/presets")
def get_presets():
    """Channel defaults and campaign presets (Winter, Summer, Launch, General)."""
    return PRESETS_DATA

@router.post("/optimize")
def optimize(req: OptimizeRequest):
    """Validate inputs, run the Genetic Algorithm and return the full result."""
    return run_optimization(req.model_dump())