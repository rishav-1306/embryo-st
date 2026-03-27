from fastapi import APIRouter, File, UploadFile, HTTPException
from typing import List
from app.schemas.prediction import PredictionResponse
from app.services.preprocessor import preprocessor
from app.services.model_manager import model_manager

router = APIRouter()

@router.post("/predict", response_model=PredictionResponse)
async def predict(files: List[UploadFile] = File(...)):
    """
    Accepts exactly 7 Z-stack focal plane images.
    Returns: AI Stage Classification, Morphokinetic Metrics, and Risk Analysis.
    """
    if len(files) != 7:
        raise HTTPException(
            status_code=400, 
            detail=f"Exactly 7 Z-plane images required for the 4D stack. Received: {len(files)}"
        )
        
    try:
        # Pre-process frames into a 9-channel tensor (7 spatial + 2 temporal/flow)
        tensor = await preprocessor.process(files)
        
        # Execute Vision Mamba inference
        result = model_manager.predict(tensor)
        
        return PredictionResponse(**result)
    except Exception as e:
        # Properly log or handle unexpected errors during inference
        raise HTTPException(status_code=500, detail=f"Inference Engine Error: {str(e)}")
