from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import pdf, image, video
from core.config import UPLOAD_DIR
import os

app = FastAPI(title="SHIVARKAA Converter Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pdf.router, prefix="/convert", tags=["pdf"])
app.include_router(image.router, prefix="/convert", tags=["image"])
app.include_router(video.router, prefix="/convert", tags=["video"])

# Serve converted files
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/files", StaticFiles(directory=UPLOAD_DIR), name="files")


@app.get("/health")
async def health():
    return {"status": "ok", "service": "converter", "upload_dir": UPLOAD_DIR}
