import os
import uuid
import subprocess
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from core.config import UPLOAD_DIR

router = APIRouter()


def ensure_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/mp4-to-mp3")
async def mp4_to_mp3(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.mp4")
    output_path = input_path.replace(".mp4", ".mp3")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run([
            "ffmpeg", "-i", input_path, "-vn", "-acodec", "libmp3lame",
            "-ab", "192k", "-ar", "44100", "-y", output_path
        ], check=True, timeout=300)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/compress-video")
async def compress_video(file: UploadFile = File(...)):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".mp4")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_compressed.mp4")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run([
            "ffmpeg", "-i", input_path, "-vcodec", "libx264", "-crf", "28",
            "-preset", "fast", "-acodec", "aac", "-b:a", "128k", "-y", output_path
        ], check=True, timeout=600)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/convert-video")
async def convert_video(file: UploadFile = File(...), output_format: str = Form("mp4")):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".mp4")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.{output_format}")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run([
            "ffmpeg", "-i", input_path, "-y", output_path
        ], check=True, timeout=600)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/audio-convert")
async def audio_convert(file: UploadFile = File(...)):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".wav")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.mp3")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run([
            "ffmpeg", "-i", input_path, "-acodec", "libmp3lame",
            "-ab", "192k", "-y", output_path
        ], check=True, timeout=120)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}

