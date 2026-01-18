"""
AI-Powered Chest CT Scan Diagnostic Platform - FastAPI Backend
Loads a pre-trained Keras model and provides prediction endpoints.
"""

import os
from contextlib import asynccontextmanager
from io import BytesIO

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

# TensorFlow/Keras imports with logging suppression
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
# Use Keras 3 with TensorFlow backend
os.environ["KERAS_BACKEND"] = "tensorflow"

import keras

# Global model variable
model = None
labels = []

# Model and labels paths
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "model", "chest_ct_model.h5")
LABELS_PATH = os.path.join(os.path.dirname(__file__), "..", "labels.txt")


def load_labels() -> list[str]:
    """Load class labels from labels.txt"""
    with open(LABELS_PATH, "r") as f:
        return [line.strip() for line in f.readlines() if line.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model and labels on startup"""
    global model, labels
    print("🔄 Loading Chest CT model...")
    # Load model with Keras 3
    model = keras.models.load_model(MODEL_PATH, compile=False)
    labels = load_labels()
    print(f"✅ Model loaded successfully! Classes: {labels}")
    yield
    # Cleanup on shutdown
    print("👋 Shutting down...")


app = FastAPI(
    title="Chest CT Scan Diagnostic API",
    description="AI-powered chest CT scan analysis for cancer detection",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess the uploaded image for model inference.
    - Resize to 224x224
    - Convert to RGB
    - Normalize pixel values to [0, 1]
    """
    image = Image.open(BytesIO(image_bytes))
    
    # Convert to RGB if necessary (handles grayscale, RGBA, etc.)
    if image.mode != "RGB":
        image = image.convert("RGB")
    
    # Resize to model input size
    image = image.resize((224, 224), Image.Resampling.LANCZOS)
    
    # Convert to numpy array and normalize
    img_array = np.array(image, dtype=np.float32) / 255.0
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "healthy", "message": "Chest CT Diagnostic API is running"}


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "classes": labels,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Analyze a chest CT scan image and return diagnosis.
    
    - **file**: CT scan image (JPEG, PNG, etc.)
    
    Returns:
    - **diagnosis**: Predicted class (Adenocarcinoma, Large Cell, Normal, Squamous Cell)
    - **confidence**: Confidence score as percentage
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/jpg", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Allowed: {allowed_types}",
        )
    
    try:
        # Read and preprocess image
        image_bytes = await file.read()
        processed_image = preprocess_image(image_bytes)
        
        # Run inference
        predictions = model.predict(processed_image, verbose=0)
        
        # Get the predicted class and confidence
        predicted_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_idx]) * 100
        diagnosis = labels[predicted_idx]
        
        return {
            "diagnosis": diagnosis,
            "confidence": round(confidence, 1),
            "all_predictions": {
                label: round(float(predictions[0][i]) * 100, 1)
                for i, label in enumerate(labels)
            },
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image: {str(e)}",
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
