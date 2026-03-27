import cv2
import numpy as np
import torch
from fastapi import UploadFile
from typing import List
from app.core.config import settings

class Preprocessor:
    """
    Image pre-processing for Vision Mamba AI models.
    Converts 7 grayscale depth planes into a 9-channel tensor 
    incorporating temporal optical flow channels.
    """
    def __init__(self):
        self.image_size = settings.IMAGE_SIZE
        # Pre-allocate state for motion tracking between inference requests
        self.prev_gray = None
        
    async def process(self, files: List[UploadFile]) -> torch.Tensor:
        if len(files) != 7:
            raise ValueError(f"Full 4D stack requires 7 Z-planes, received {len(files)}")
            
        images = []
        for file in files:
            content = await file.read()
            nparr = np.frombuffer(content, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
            
            if img is None:
                raise ValueError("Failed to decode focal plane image file")
                
            img_resized = cv2.resize(img, (self.image_size, self.image_size))
            images.append(img_resized)
            
        # 1. Normalize depth planes [0.0 - 1.0]
        images_norm = [img.astype(np.float32) / 255.0 for img in images]
        
        # 2. Stack to 7 channels (Z-Focal Planes)
        stacked = np.stack(images_norm, axis=0)  # [7, 224, 224]
        
        # 3. Calculate 2-channel Optical Flow using Farneback on middle plane (index 3)
        curr_gray = images[3]
        
        if self.prev_gray is None:
            # Cold start: Compute flow relative to focal plane index 4
            flow_prev = images[3]
            flow_next = images[4]
            self.prev_gray = curr_gray
        else:
            # Warm start: Predict motion between current and previous frame sequence
            flow_prev = self.prev_gray
            flow_next = curr_gray
            self.prev_gray = curr_gray
            
        flow = cv2.calcOpticalFlowFarneback(
            flow_prev, flow_next, None, 0.5, 3, 15, 3, 5, 1.2, 0
        ) # output shape [224, 224, 2]
        
        # Normalize and prepare flow channels
        flow = flow.astype(np.float32)
        flow_norm = flow / (np.max(np.abs(flow)) + 1e-5)
        flow_channels = np.transpose(flow_norm, (2, 0, 1)) # [2, 224, 224]
        
        # 4. Merging [7-planes] + [2-flow-channels] = 9-channel tensor
        final_tensor = np.concatenate([stacked, flow_channels], axis=0) # [9, 224, 224]
        
        # Return as batch tensor for PyTorch
        return torch.from_numpy(final_tensor).unsqueeze(0)

preprocessor = Preprocessor()
