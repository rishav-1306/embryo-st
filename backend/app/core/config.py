import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Core AI configuration
    MODEL_PATH: str = "./models/best_model.pth"
    DEVICE: str = "auto" # Or "cuda", "cpu"
    IMAGE_SIZE: int = 224
    
    # Environment & Roots
    EMBRYOGEN4D_ROOT: str = os.getenv("EMBRYOGEN4D_ROOT", "./research")
    
    # Pydantic Model Settings config
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
