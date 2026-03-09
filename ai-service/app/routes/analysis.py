from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.data_processor import DataProcessor
from app.services.graph_service import GraphService

router = APIRouter()
data_processor = DataProcessor()
graph_service = GraphService()


class BatchAnalysisRequest(BaseModel):
    batch_id: str


class InsightsRequest(BaseModel):
    booth_id: Optional[str] = None
    constituency: Optional[str] = None


@router.post("/analyze/batch")
async def analyze_batch(request: BatchAnalysisRequest):
    """Trigger AI analysis on an uploaded batch."""
    try:
        result = await data_processor.analyze_batch(request.batch_id)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/insights/voters")
async def get_voter_insights(request: InsightsRequest):
    """Get AI-powered insights about voters."""
    try:
        insights = await data_processor.get_insights(
            booth_id=request.booth_id,
            constituency=request.constituency
        )
        return {"success": True, "data": insights}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predictions/booth/{booth_id}")
async def get_booth_predictions(booth_id: str):
    """Get engagement predictions for a specific booth."""
    try:
        predictions = await data_processor.predict_booth(booth_id)
        return {"success": True, "data": predictions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/graph/booth/{booth_id}")
async def get_booth_graph(booth_id: str):
    """Get Neo4j knowledge graph data for a booth."""
    try:
        graph_data = await graph_service.get_booth_network(booth_id)
        return {"success": True, "data": graph_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
