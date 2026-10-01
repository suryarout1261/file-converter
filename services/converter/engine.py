#!/usr/bin/env python3
"""
SHIVARKAA Converter Engine
Unified high-fidelity file conversion and document utility engine.
"""

import sys
import os
import json
import shutil
import tempfile
import subprocess
from pathlib import Path
from typing import Optional, Dict, Any, List

# Core imaging & document packages
import pymupdf
from PIL import Image, ImageOps
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

# HEIF support
try:
    import pillow_heif
    pillow_heif.register_heif_opener()
    HEIF_AVAILABLE = True
except Exception:
    HEIF_AVAILABLE = False

# PDF to Word support
try:
    from pdf2docx import Converter as Pdf2DocxConverter
    PDF2DOCX_AVAILABLE = True
except Exception:
    PDF2DOCX_AVAILABLE = False

# PowerPoint support
try:
    import pptx
    from pptx.util import Inches, Pt
    from pptx.dml.color import RGBColor
    PPTX_AVAILABLE = True
except Exception:
    PPTX_AVAILABLE = False

# Word reading/validation support
try:
    import docx
    DOCX_AVAILABLE = True
except Exception:
    DOCX_AVAILABLE = False

# Jupyter notebook support
try:
    import nbformat
    import nbconvert
    NBCONVERT_AVAILABLE = True
except Exception:
    NBCONVERT_AVAILABLE = False


# =============================================================================
# Helper: Find Headless Browser (Edge, Chrome, Chromium)
# =============================================================================
def find_headless_browser() -> Optional[str]:
    """Find available Chromium/Edge executable for HTML to PDF rendering."""
    candidates = [
        os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%LocalAppData%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
        os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
        os.path.expandvars(r"%LocalAppData%\Google\Chrome\Application\chrome.exe"),
        "msedge",
        "chrome",
        "google-chrome",
        "chromium-browser",
        "chromium",
    ]
    for c in candidates:
        if os.path.isabs(c):
            if os.path.exists(c) and os.path.isfile(c):
                return c
        else:
            resolved = shutil.which(c)
            if resolved:
                return resolved
    return None


# =============================================================================
# 1. PDF -> Word (DOCX)
# =============================================================================
def convert_pdf_to_word(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Convert PDF to Word DOCX preserving original layout, alignment, paragraphs,
    headings, columns, tables (editable Word tables), images and page breaks.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input PDF not found: {input_path}")
    if os.path.getsize(input_path) == 0:
        raise ValueError("Input PDF file is empty.")

    # 1. Inspect PDF pages with PyMuPDF to check if scanned
    doc = pymupdf.open(input_path)
    total_pages = len(doc)
    if total_pages == 0:
        doc.close()
        raise ValueError("PDF has 0 pages.")

    total_text_len = 0
    total_images = 0
    for page in doc:
        total_text_len += len(page.get_text().strip())
        total_images += len(page.get_images())
    doc.close()

    is_scanned = (total_text_len < 30 and total_images > 0)

    # 2. Convert using pdf2docx for editable layout reconstruction
    if not PDF2DOCX_AVAILABLE:
        raise RuntimeError("pdf2docx library is not installed.")

    cv = Pdf2DocxConverter(input_path)
    try:
        cv.convert(output_path, multi_processing=False, cpu_count=1)
    finally:
        cv.close()

    # 3. Validate generated DOCX
    if not os.path.exists(output_path) or os.path.getsize(output_path) < 500:
        raise RuntimeError("Generated DOCX is empty or corrupted.")

    if DOCX_AVAILABLE:
        try:
            docx_doc = docx.Document(output_path)
            num_paras = len(docx_doc.paragraphs)
            num_tables = len(docx_doc.tables)
            if num_paras == 0 and num_tables == 0:
                raise RuntimeError("Generated DOCX contains no content.")
        except Exception as e:
            raise RuntimeError(f"DOCX validation error: {e}")

    return {
        "status": "success",
        "tool": "pdf-to-word",
        "pages": total_pages,
        "is_scanned": is_scanned,
        "output_size": os.path.getsize(output_path)
    }


# =============================================================================
# 2. Compress PDF
# =============================================================================
def compress_pdf(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Format-aware PDF optimizer with distinct compression levels:
    - low: minimal quality loss, moderate compression (target DPI 150, quality 82)
    - medium: balanced compression/quality (target DPI 120, quality 65)
    - high: significantly smaller file (target DPI 72, quality 40)
    """
    options = options or {}
    level = str(options.get("compressionLevel", "medium")).lower()
    percent = options.get("compressionPercent")

    if percent is not None:
        try:
            pct = int(percent)
            if pct >= 70:
                level = "high"
            elif pct <= 35:
                level = "low"
            else:
                level = "medium"
        except (ValueError, TypeError):
            pass

    if level in ["extreme", "high"]:
        target_dpi = 72
        target_quality = 40
        min_dim_threshold = 200
    elif level == "low":
        target_dpi = 150
        target_quality = 82
        min_dim_threshold = 800
    else:  # medium / recommended
        target_dpi = 120
        target_quality = 65
        min_dim_threshold = 400

    orig_size = os.path.getsize(input_path)
    doc = pymupdf.open(input_path)
    if len(doc) == 0:
        doc.close()
        shutil.copy(input_path, output_path)
        return {"status": "success", "original_size": orig_size, "compressed_size": orig_size, "reduction_percent": 0}

    # Iterate over pages and downsample images
    replaced_count = 0
    import io
    for page in doc:
        img_list = page.get_images()
        for img_info in img_list:
            xref = img_info[0]
            try:
                base_image = doc.extract_image(xref)
                if not base_image:
                    continue

                img_bytes = base_image.get("image")
                img_w = base_image.get("width", 0)
                img_h = base_image.get("height", 0)

                if not img_bytes or img_w <= min_dim_threshold or img_h <= min_dim_threshold:
                    continue

                # Load into Pillow for downsampling & recompression
                with Image.open(io.BytesIO(img_bytes)) as pil_img:
                    # Convert CMYK/RGBA to RGB for JPEG encoding
                    if pil_img.mode in ("RGBA", "LA", "P"):
                        bg = Image.new("RGB", pil_img.size, (255, 255, 255))
                        if pil_img.mode == "P":
                            pil_img = pil_img.convert("RGBA")
                        bg.paste(pil_img, mask=pil_img.split()[-1] if pil_img.mode == "RGBA" else None)
                        conv_img = bg
                    elif pil_img.mode != "RGB":
                        conv_img = pil_img.convert("RGB")
                    else:
                        conv_img = pil_img

                    # Calculate target downsampled dimensions
                    max_dim = int(target_dpi * 10)
                    new_w, new_h = conv_img.size
                    if new_w > max_dim or new_h > max_dim:
                        scaling = min(max_dim / new_w, max_dim / new_h)
                        new_w = max(64, int(new_w * scaling))
                        new_h = max(64, int(new_h * scaling))
                        conv_img = conv_img.resize((new_w, new_h), Image.Resampling.LANCZOS)

                    out_stream = io.BytesIO()
                    conv_img.save(out_stream, format="JPEG", quality=target_quality, optimize=True)
                    compressed_bytes = out_stream.getvalue()

                    if len(compressed_bytes) < len(img_bytes):
                        page.replace_image(xref, stream=compressed_bytes)
                        replaced_count += 1
            except Exception:
                continue

    # Save document with maximal garbage collection and stream deflation
    doc.save(output_path, garbage=4, deflate=True, clean=True)
    doc.close()

    # Validate output PDF
    if not os.path.exists(output_path) or os.path.getsize(output_path) < 100:
        shutil.copy(input_path, output_path)

    new_size = os.path.getsize(output_path)
    if new_size > orig_size:
        shutil.copy(input_path, output_path)
        new_size = orig_size

    reduction_pct = round((orig_size - new_size) / max(1, orig_size) * 100, 1)

    return {
        "status": "success",
        "tool": "compress-pdf",
        "level": level,
        "original_size": orig_size,
        "compressed_size": new_size,
        "reduction_percent": reduction_pct,
        "images_recompressed": replaced_count
    }


# =============================================================================
# 3. PDF -> Excel (XLSX)
# =============================================================================
def _parse_cell_value(val_str: str) -> Any:
    """Parse text into typed numbers, currencies, percentages, dates or strings."""
    val = val_str.strip()
    if not val:
        return ""

    if val.lower() == "true":
        return True
    if val.lower() == "false":
        return False

    if val.endswith("%"):
        clean = val[:-1].strip().replace(",", "")
        try:
            return float(clean) / 100.0
        except ValueError:
            pass

    import re
    curr_match = re.match(r"^[\$€£₹¥]\s*(-?[\d,]+(\.\d+)?)$", val)
    if curr_match:
        try:
            return float(curr_match.group(1).replace(",", ""))
        except ValueError:
            pass

    clean_num = val.replace(",", "")
    if re.match(r"^-?\d+(\.\d+)?$", clean_num):
        try:
            if "." in clean_num:
                return float(clean_num)
            return int(clean_num)
        except ValueError:
            pass

    return val


def convert_pdf_to_excel(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Detect and reconstruct tables from PDF into native Excel rows/cells,
    preserving numbers, dates, currencies and percentages.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input PDF not found: {input_path}")

    doc = pymupdf.open(input_path)
    if len(doc) == 0:
        doc.close()
        raise ValueError("PDF document has 0 pages.")

    wb = openpyxl.Workbook()
    wb.remove(wb.active)

    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
    regular_font = Font(name="Calibri", size=11)
    thin_border = Border(
        left=Side(style='thin', color='D9D9D9'),
        right=Side(style='thin', color='D9D9D9'),
        top=Side(style='thin', color='D9D9D9'),
        bottom=Side(style='thin', color='D9D9D9')
    )

    total_tables_extracted = 0

    for page_idx, page in enumerate(doc):
        sheet_name = f"Page_{page_idx + 1}"
        ws = wb.create_sheet(title=sheet_name)

        tabs = page.find_tables()
        current_row = 1

        if tabs.tables:
            for tab in tabs:
                data = tab.extract()
                if not data:
                    continue

                total_tables_extracted += 1
                for r_idx, row in enumerate(data):
                    is_header = (r_idx == 0)
                    for c_idx, cell in enumerate(row):
                        cell_val = str(cell or "").strip()
                        typed_val = _parse_cell_value(cell_val)
                        target_cell = ws.cell(row=current_row, column=c_idx + 1, value=typed_val)

                        if is_header:
                            target_cell.font = header_font
                            target_cell.fill = header_fill
                            target_cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
                        else:
                            target_cell.font = regular_font
                            target_cell.border = thin_border
                            if isinstance(typed_val, float):
                                if cell_val.endswith("%"):
                                    target_cell.number_format = "0.0%"
                                elif any(c in cell_val for c in "$€£₹¥"):
                                    target_cell.number_format = "$#,##0.00"
                                else:
                                    target_cell.number_format = "#,##0.00"
                                target_cell.alignment = Alignment(horizontal="right", vertical="center")
                            elif isinstance(typed_val, int):
                                target_cell.number_format = "#,##0"
                                target_cell.alignment = Alignment(horizontal="right", vertical="center")
                            else:
                                target_cell.alignment = Alignment(horizontal="left", vertical="center")

                    current_row += 1
                current_row += 2
        else:
            words = page.get_text("words")
            if words:
                lines: List[List[Any]] = []
                for w in sorted(words, key=lambda x: (x[1], x[0])):
                    matched = False
                    for l in lines:
                        if abs(l[0][1] - w[1]) <= 4:
                            l.append(w)
                            matched = True
                            break
                    if not matched:
                        lines.append([w])

                lines.sort(key=lambda l: l[0][1])

                for l in lines:
                    l.sort(key=lambda w: w[0])
                    cols = []
                    curr_col = [l[0][4]]
                    for prev, curr in zip(l[:-1], l[1:]):
                        if curr[0] - prev[2] > 15:
                            cols.append(" ".join(curr_col))
                            curr_col = [curr[4]]
                        else:
                            curr_col.append(curr[4])
                    cols.append(" ".join(curr_col))

                    for c_idx, val in enumerate(cols):
                        typed_val = _parse_cell_value(val)
                        c = ws.cell(row=current_row, column=c_idx + 1, value=typed_val)
                        c.font = regular_font
                        c.border = thin_border
                    current_row += 1
            else:
                ws.cell(row=1, column=1, value="No table or text data detected on this page")

        for col in ws.columns:
            max_len = 0
            col_letter = get_column_letter(col[0].column)
            for cell in col:
                val_str = str(cell.value or "")
                if val_str:
                    max_len = max(max_len, len(val_str))
            ws.column_dimensions[col_letter].width = max(10, min(50, max_len + 3))

    doc.close()

    if len(wb.sheetnames) == 0:
        ws = wb.create_sheet(title="Extracted_Data")
        ws.cell(row=1, column=1, value="No tables detected in document")

    wb.save(output_path)

    if not os.path.exists(output_path) or os.path.getsize(output_path) < 500:
        raise RuntimeError("Generated XLSX file is empty or corrupted.")

    wb_test = openpyxl.load_workbook(output_path, read_only=True)
    valid_sheets = len(wb_test.sheetnames)
    wb_test.close()

    if valid_sheets == 0:
        raise RuntimeError("Generated XLSX has no sheets.")

    return {
        "status": "success",
        "tool": "pdf-to-excel",
        "sheets": valid_sheets,
        "tables_extracted": total_tables_extracted,
        "output_size": os.path.getsize(output_path)
    }


# =============================================================================
# 4. PDF -> PowerPoint (PPTX)
# =============================================================================
def convert_pdf_to_ppt(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Generate a 100% valid PPTX that opens cleanly in PowerPoint and LibreOffice.
    Each PDF page becomes a slide, preserving text, images, and layout, with a
    high-quality visual slide fallback to ensure zero visual distortion or corrupt files.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input PDF not found: {input_path}")
    if not PPTX_AVAILABLE:
        raise RuntimeError("python-pptx library is not installed.")

    doc = pymupdf.open(input_path)
    total_pages = len(doc)
    if total_pages == 0:
        doc.close()
        raise ValueError("PDF document has 0 pages.")

    prs = pptx.Presentation()
    blank_layout = prs.slide_layouts[6]

    first_page = doc[0]
    p_w = first_page.rect.width
    p_h = first_page.rect.height

    if p_w > p_h:
        prs.slide_width = Inches(13.333)
        prs.slide_height = Inches(7.5)
    else:
        prs.slide_width = Inches(8.5)
        prs.slide_height = Inches(11.0)

    scale_x = prs.slide_width / p_w
    scale_y = prs.slide_height / p_h

    import io

    for page_idx, page in enumerate(doc):
        slide = prs.slides.add_slide(blank_layout)

        # High-DPI background image for 100% layout and graphics preservation
        pix = page.get_pixmap(dpi=200)
        img_bytes = pix.tobytes("png")

        img_stream = io.BytesIO(img_bytes)
        slide.shapes.add_picture(img_stream, Inches(0), Inches(0), width=prs.slide_width, height=prs.slide_height)

        # Extract text blocks and overlay editable text boxes
        blocks = page.get_text("blocks")
        for b in blocks:
            if b[6] == 0:
                bx0, by0, bx1, by1, btext = b[0], b[1], b[2], b[3], b[4].strip()
                if not btext:
                    continue

                left = Inches(bx0 * scale_x / 72.0)
                top = Inches(by0 * scale_y / 72.0)
                width = Inches(max(10, (bx1 - bx0)) * scale_x / 72.0)
                height = Inches(max(10, (by1 - by0)) * scale_y / 72.0)

                txBox = slide.shapes.add_textbox(left, top, width, height)
                tf = txBox.text_frame
                tf.word_wrap = True
                tf.margin_left = Inches(0.02)
                tf.margin_right = Inches(0.02)
                tf.margin_top = Inches(0.02)
                tf.margin_bottom = Inches(0.02)

                p = tf.paragraphs[0]
                p.text = btext
                p.font.size = Pt(max(9, min(24, int(11 * scale_y))))
                p.font.color.rgb = RGBColor(0, 0, 0)

    doc.close()
    prs.save(output_path)

    if not os.path.exists(output_path) or os.path.getsize(output_path) < 1000:
        raise RuntimeError("Generated PPTX is empty or corrupted.")

    test_prs = pptx.Presentation(output_path)
    if len(test_prs.slides) != total_pages:
        raise RuntimeError(f"Slide count mismatch: expected {total_pages}, got {len(test_prs.slides)}")

    return {
        "status": "success",
        "tool": "pdf-to-ppt",
        "slides": len(test_prs.slides),
        "output_size": os.path.getsize(output_path)
    }


# =============================================================================
# 5. HEIC -> JPG
# =============================================================================
def convert_heic_to_jpg(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Convert HEIC/HEVC photos to high-quality JPG using pillow-heif or ffmpeg.
    Preserves EXIF orientation, full dimensions, and color fidelity.
    """
    options = options or {}
    quality = int(options.get("quality", 95))

    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input file not found: {input_path}")

    # Method A: pillow-heif
    if HEIF_AVAILABLE:
        try:
            with Image.open(input_path) as img:
                img = ImageOps.exif_transpose(img)
                if img.mode != "RGB":
                    img = img.convert("RGB")
                img.save(output_path, "JPEG", quality=quality, optimize=True, subsampling=0)

            if os.path.exists(output_path) and os.path.getsize(output_path) > 500:
                with Image.open(output_path) as out_img:
                    w, h = out_img.size
                return {
                    "status": "success",
                    "tool": "heic-to-jpg",
                    "width": w,
                    "height": h,
                    "output_size": os.path.getsize(output_path),
                    "engine": "pillow-heif"
                }
        except Exception:
            pass

    # Method B: FFmpeg
    ffmpeg_bin = shutil.which("ffmpeg") or "ffmpeg"
    cmd = [
        ffmpeg_bin, "-y",
        "-i", input_path,
        "-q:v", "2",
        output_path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not os.path.exists(output_path) or os.path.getsize(output_path) < 500:
        raise RuntimeError(f"HEIC to JPG decoder error: {res.stderr or 'Conversion failed'}")

    with Image.open(output_path) as out_img:
        w, h = out_img.size

    return {
        "status": "success",
        "tool": "heic-to-jpg",
        "width": w,
        "height": h,
        "output_size": os.path.getsize(output_path),
        "engine": "ffmpeg"
    }


# =============================================================================
# 6. IPYNB -> PDF
# =============================================================================
def convert_ipynb_to_pdf(input_path: str, output_path: str, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Render Jupyter Notebook (.ipynb) to authentic PDF using nbconvert HTML pipeline
    and Chromium/Edge headless print-to-pdf, preserving code highlighting,
    Markdown, In/Out prompts, tables, plots and equations.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input notebook not found: {input_path}")
    if not NBCONVERT_AVAILABLE:
        raise RuntimeError("nbconvert and nbformat are required.")

    with open(input_path, "r", encoding="utf-8") as f:
        try:
            raw_data = json.load(f)
        except Exception:
            raw_data = {}

    if not isinstance(raw_data, dict):
        raw_data = {}

    if "cells" not in raw_data or not isinstance(raw_data["cells"], list):
        raw_data["cells"] = []
    if "metadata" not in raw_data or not isinstance(raw_data["metadata"], dict):
        raw_data["metadata"] = {}
    if "nbformat" not in raw_data:
        raw_data["nbformat"] = 4
    if "nbformat_minor" not in raw_data:
        raw_data["nbformat_minor"] = 5

    for c_idx, cell in enumerate(raw_data["cells"]):
        if isinstance(cell, dict):
            if "metadata" not in cell or not isinstance(cell["metadata"], dict):
                cell["metadata"] = {}
            if "source" not in cell:
                cell["source"] = ""
            if "cell_type" not in cell:
                cell["cell_type"] = "code"
            if cell["cell_type"] == "code":
                if "outputs" not in cell:
                    cell["outputs"] = []
                if "execution_count" not in cell:
                    cell["execution_count"] = c_idx + 1

    nb = nbformat.from_dict(raw_data)

    exporter = nbconvert.HTMLExporter()
    exporter.template_name = "classic"
    body, resources = exporter.from_notebook_node(nb)

    custom_css = """
    <style>
      @media print {
        body { margin: 15mm 15mm 15mm 15mm !important; }
        .jp-Cell, .cell { break-inside: avoid; page-break-inside: avoid; }
        .input_area, .output_area { break-inside: avoid; }
        pre { white-space: pre-wrap !important; word-break: break-word !important; }
        .dataframe { font-size: 11px !important; border-collapse: collapse !important; }
        .dataframe th, .dataframe td { border: 1px solid #ddd !important; padding: 4px 8px !important; }
      }
    </style>
    """
    if "</head>" in body:
        body = body.replace("</head>", f"{custom_css}</head>")
    else:
        body = f"{custom_css}\n{body}"

    temp_dir = tempfile.mkdtemp(prefix="ipynb_conv_")
    html_path = os.path.join(temp_dir, "notebook.html")

    try:
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(body)

        browser = find_headless_browser()
        if not browser:
            raise RuntimeError("Chromium or Microsoft Edge is required to print notebook HTML to PDF.")

        cmd = [
            browser,
            "--headless",
            "--disable-gpu",
            "--run-all-compositor-stages-before-draw",
            "--no-pdf-header-footer",
            f"--print-to-pdf={output_path}",
            html_path
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        if not os.path.exists(output_path) or os.path.getsize(output_path) < 1000:
            raise RuntimeError(f"Browser PDF rendering failed: {res.stderr or 'Output PDF empty'}")

    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

    doc = pymupdf.open(output_path)
    pages = len(doc)
    doc.close()
    if pages == 0:
        raise RuntimeError("Generated PDF has 0 pages.")

    return {
        "status": "success",
        "tool": "ipynb-to-pdf",
        "pages": pages,
        "output_size": os.path.getsize(output_path)
    }


# =============================================================================
# CLI Dispatcher
# =============================================================================
def main():
    if len(sys.argv) < 4:
        print(json.dumps({
            "error": "Usage: engine.py <command> <input_path> <output_path> [options_json]"
        }))
        sys.exit(1)

    command = sys.argv[1]
    input_path = sys.argv[2]
    output_path = sys.argv[3]
    options: Dict[str, Any] = {}

    if len(sys.argv) >= 5:
        try:
            options = json.loads(sys.argv[4])
        except Exception:
            options = {}

    try:
        if command == "pdf-to-word":
            res = convert_pdf_to_word(input_path, output_path, options)
        elif command == "compress-pdf":
            res = compress_pdf(input_path, output_path, options)
        elif command == "pdf-to-excel":
            res = convert_pdf_to_excel(input_path, output_path, options)
        elif command == "pdf-to-ppt":
            res = convert_pdf_to_ppt(input_path, output_path, options)
        elif command == "heic-to-jpg":
            res = convert_heic_to_jpg(input_path, output_path, options)
        elif command == "ipynb-to-pdf":
            res = convert_ipynb_to_pdf(input_path, output_path, options)
        else:
            raise ValueError(f"Unknown command: {command}")

        print(json.dumps(res))
        sys.exit(0)

    except Exception as e:
        import traceback
        err_msg = str(e)
        tb = traceback.format_exc()
        print(json.dumps({
            "error": err_msg,
            "traceback": tb
        }), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
