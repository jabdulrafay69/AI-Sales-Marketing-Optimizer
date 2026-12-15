import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))

from fastapi import APIRouter, Depends, HTTPException

from auth import get_current_user
from database import db, new_id, now_iso
from models import SaveCampaignRequest

router = APIRouter(prefix="/api", tags=["campaigns"])


def summarize(camp: dict, res: dict | None) -> dict:
    out = dict(camp)
    out.pop("user_id", None)
    if res:
        r = res["result"]
        out["projected_sales"] = r.get("projected_sales", 0)
        out["overall_roi"] = r.get("overall_roi", 0)
        out["improvement_percent"] = (r.get("improvement") or {}).get("percent", 0)
        out["best_channel"] = (r.get("best_channel") or {}).get("label", "-")
        out["allocation"] = r.get("allocation", {})
    return out


@router.post("/campaigns")
def create_campaign(req: SaveCampaignRequest, user: dict = Depends(get_current_user)):
    camp = {
        "id": new_id(),
        "user_id": user["id"],
        "name": req.name.strip(),
        "campaign_type": req.campaign_type,
        "budget": req.config.budget,
        "created_at": now_iso(),
    }
    res = {
        "id": new_id(),
        "campaign_id": camp["id"],
        "user_id": user["id"],
        "config": req.config.model_dump(),
        "result": req.result,
        "created_at": now_iso(),
    }
    db.insert("campaigns", camp)
    db.insert("results", res)
    return summarize(camp, res)


@router.get("/campaigns")
def list_campaigns(user: dict = Depends(get_current_user)):
    camps = db.find("campaigns", {"user_id": user["id"]})
    out = []
    for c in camps:
        res = db.find_one("results", {"campaign_id": c["id"]})
        out.append(summarize(c, res))
    return out


@router.get("/campaigns/{campaign_id}")
def get_campaign(campaign_id: str, user: dict = Depends(get_current_user)):
    camp = db.find_one("campaigns", {"id": campaign_id, "user_id": user["id"]})
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found.")
    res = db.find_one("results", {"campaign_id": campaign_id})
    return {
        "campaign": summarize(camp, res),
        "config": res["config"] if res else None,
        "result": res["result"] if res else None,
    }


@router.delete("/campaigns/{campaign_id}")
def delete_campaign(campaign_id: str, user: dict = Depends(get_current_user)):
    removed = db.delete("campaigns", {"id": campaign_id, "user_id": user["id"]})
    if not removed:
        raise HTTPException(status_code=404, detail="Campaign not found.")
    db.delete("results", {"campaign_id": campaign_id})
    return {"deleted": True}


@router.get("/dashboard/stats")
def dashboard_stats(user: dict = Depends(get_current_user)):
    camps = db.find("campaigns", {"user_id": user["id"]})
    rows = [summarize(c, db.find_one("results", {"campaign_id": c["id"]})) for c in camps]
    total_budget = sum(r.get("budget", 0) for r in rows)
    total_sales = sum(r.get("projected_sales", 0) for r in rows)
    rois = [r["overall_roi"] for r in rows if r.get("overall_roi")]
    return {
        "total_campaigns": len(rows),
        "total_budget": total_budget,
        "total_projected_sales": total_sales,
        "average_roi": (sum(rois) / len(rois)) if rois else 0,
        "recent": rows[:5],
        "series": [
            {"name": r["name"], "budget": r.get("budget", 0), "sales": r.get("projected_sales", 0)}
            for r in reversed(rows[:8])
        ],
    }