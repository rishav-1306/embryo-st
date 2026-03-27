from pydantic import BaseModel
from typing import Dict, Any, List, Optional

class MorphokineticParams(BaseModel):
    """
    Morphokinetic Parameters (The "Kinetics")
    Track the developmental transitions and cell-cycle durations.
    """
    hpi: float  # Hours post-insemination
    tpna: Optional[float] = None
    tpnf: Optional[float] = None
    t2: Optional[float] = None
    t3: Optional[float] = None
    t4: Optional[float] = None
    t5: Optional[float] = None
    t8: Optional[float] = None
    cc2: Optional[float] = None
    s2: Optional[float] = None
    developmental_velocity: str  # Normal/Fast/Slow

class MorphologicalAnalysis(BaseModel):
    """
    Morphological & 4D Analysis (The "Physicality")
    Extracted from the 7 focal planes and optical flow.
    """
    viability_score: float # 0.0 - 1.0 (Gold standard health index)
    fragmentation_index: float # % of cellular debris
    symmetry_ratio: float # Blastomere size balance
    multinucleation_flag: bool # Nuclei count detection
    expansion_status: Optional[int] = None # For blastocysts (1-6)

class AutomatedRiskFactors(BaseModel):
    """
    Automated Risk Factors (The "Alerts")
    Clinical flags when developmental markers are outside safe ranges.
    """
    delayed_cleavage_alert: bool
    abnormal_pna_detection: bool
    direct_cleavage_flag: bool

class PredictionResponse(BaseModel):
    """
    Main response containing high-level AI Stage classification 
    and detailed clinical telemetry.
    """
    # 1. AI Output
    predicted_stage: str # Milestone Label: e.g. t2, tB, tEB
    confidence: float # Numerical top-rank probability (0-1)
    probabilities: Dict[str, float] # Full 17-stage probability distribution
    latency_ms: int # GPU Inference Latency
    
    # 2. Parameters (Clinical Analytics)
    kinetics: MorphokineticParams
    physicality: MorphologicalAnalysis
    alerts: AutomatedRiskFactors
