import os
import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from PIL import Image
from core.config import UPLOAD_DIR

router = APIRouter()


def ensure_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/jpg-to-pdf")
async def jpg_to_pdf(files: list[UploadFile] = File(...)):
    """Convert multiple images to a single PDF."""
    ensure_dir()
    input_paths = []
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")

    try:
        images = []
        for file in files:
            ext = os.path.splitext(file.filename or ".jpg")[1]
            path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
            content = await file.read()
            with open(path, "wb") as f:
                f.write(content)
            input_paths.append(path)
            img = Image.open(path).convert("RGB")
            images.append(img)

        if len(images) == 0:
            raise HTTPException(status_code=400, detail="No images provided")

        # Save all images into a single PDF
        images[0].save(output_path, "PDF", save_all=True, append_images=images[1:])
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        for p in input_paths:
            if os.path.exists(p):
                os.remove(p)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/jpg-to-png")
async def jpg_to_png(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.jpg")
    output_path = input_path.replace(".jpg", ".png")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(input_path).convert("RGBA")
        img.save(output_path, "PNG")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/png-to-jpg")
async def png_to_jpg(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.png")
    output_path = input_path.replace(".png", ".jpg")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(input_path).convert("RGB")
        img.save(output_path, "JPEG", quality=90)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/compress-image")
async def compress_image(file: UploadFile = File(...), quality: int = Form(75)):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".jpg")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_compressed{ext}")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(input_path)
        if img.mode == "RGBA" and ext.lower() in [".jpg", ".jpeg"]:
            img = img.convert("RGB")
        img.save(output_path, quality=quality, optimize=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/resize-image")
async def resize_image(file: UploadFile = File(...), width: int = Form(800), height: int = Form(600)):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".jpg")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_resized{ext}")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(input_path)
        img = img.resize((width, height), Image.LANCZOS)
        img.save(output_path, quality=90)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/remove-background")
async def remove_background(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.png")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_nobg.png")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        from rembg import remove
        inp = Image.open(input_path)
        out = remove(inp)
        out.save(output_path, "PNG")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/webp-convert")
async def webp_convert(file: UploadFile = File(...)):
    ensure_dir()
    ext = os.path.splitext(file.filename or ".jpg")[1]
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}{ext}")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.webp")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(input_path)
        img.save(output_path, "WEBP", quality=85)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}

