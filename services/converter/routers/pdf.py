import os
import uuid
import subprocess
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from core.config import UPLOAD_DIR

router = APIRouter()


def ensure_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/pdf-to-word")
async def pdf_to_word(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
    output_path = input_path.replace(".pdf", ".docx")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        from pdf2docx import Converter
        cv = Converter(input_path)
        cv.convert(output_path)
        cv.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/word-to-pdf")
async def word_to_pdf(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.docx")
    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run(
            ["libreoffice", "--headless", "--convert-to", "pdf", "--outdir", UPLOAD_DIR, input_path],
            check=True, timeout=120
        )
        output_path = input_path.replace(".docx", ".pdf")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/compress-pdf")
async def compress_pdf(file: UploadFile = File(...)):
    ensure_dir()
    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_compressed.pdf")

    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        subprocess.run([
            "gs", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.4",
            "-dPDFSETTINGS=/ebook", "-dNOPAUSE", "-dBATCH",
            f"-sOutputFile={output_path}", input_path
        ], check=True, timeout=120)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/merge-pdf")
async def merge_pdf(files: list[UploadFile] = File(...)):
    ensure_dir()
    import fitz  # PyMuPDF

    output_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_merged.pdf")
    merged = fitz.open()
    input_paths = []

    try:
        for file in files:
            path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
            content = await file.read()
            with open(path, "wb") as f:
                f.write(content)
            input_paths.append(path)
            doc = fitz.open(path)
            merged.insert_pdf(doc)
            doc.close()

        merged.save(output_path)
        merged.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        for p in input_paths:
            if os.path.exists(p):
                os.remove(p)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}


@router.post("/split-pdf")
async def split_pdf(file: UploadFile = File(...), pages: str = Form("1")):
    ensure_dir()
    import fitz

    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    outputs = []
    try:
        doc = fitz.open(input_path)
        page_nums = [int(p.strip()) - 1 for p in pages.split(",")]

        for pn in page_nums:
            if 0 <= pn < len(doc):
                out = fitz.open()
                out.insert_pdf(doc, from_page=pn, to_page=pn)
                out_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}_page{pn+1}.pdf")
                out.save(out_path)
                out.close()
                outputs.append(out_path)
        doc.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_paths": outputs}


@router.post("/ocr-pdf")
async def ocr_pdf(file: UploadFile = File(...)):
    ensure_dir()
    import fitz
    import pytesseract
    from PIL import Image as PILImage
    import io

    input_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
    content = await file.read()
    with open(input_path, "wb") as f:
        f.write(content)

    try:
        doc = fitz.open(input_path)
        full_text = []
        for page in doc:
            pix = page.get_pixmap(dpi=300)
            img = PILImage.open(io.BytesIO(pix.tobytes("png")))
            text = pytesseract.image_to_string(img)
            full_text.append(text)
        doc.close()

        output_path = input_path.replace(".pdf", "_ocr.txt")
        with open(output_path, "w", encoding="utf-8") as f:
            f.write("\n\n---PAGE BREAK---\n\n".join(full_text))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)

    return {"output_path": output_path, "filename": os.path.basename(output_path)}

