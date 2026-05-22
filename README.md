# SHIVARKAA CONVERT

> AI-Powered File Operating System by SHIVARKAA DIGITAL

A production-grade global file conversion and document utility platform built with Next.js 15+, FastAPI, BullMQ, and PostgreSQL.

## 🏗️ Architecture

```
shivarkaa-convert/
├── apps/web/            → Next.js 15+ frontend + API routes
├── services/converter/  → FastAPI microservice (PDF, image, video processing)
├── workers/queue-worker/ → BullMQ job processor
├── packages/shared/     → Shared types and utilities
└── docker-compose.yml   → Full infrastructure
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.12+
- Docker & Docker Compose
- PostgreSQL 16
- Redis 7

### 1. Clone & Install

```bash
cp .env.example .env
cd apps/web && npm install
cd ../../workers/queue-worker && npm install
cd ../../services/converter && pip install -r requirements.txt
```

### 2. Start Infrastructure

```bash
docker-compose up -d postgres redis
```

### 3. Setup Database

```bash
cd apps/web
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Services

```bash
# Terminal 1 — Next.js
cd apps/web && npm run dev

# Terminal 2 — FastAPI converter
cd services/converter && uvicorn main:app --reload --port 8000

# Terminal 3 — Queue worker
cd workers/queue-worker && npm run dev
```

### 5. Full Docker Setup

```bash
docker-compose up --build
```

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15+, React 19, TypeScript, TailwindCSS, Framer Motion, ShadCN/UI |
| Backend API | Next.js API Routes |
| Processing | FastAPI, LibreOffice, FFmpeg, ImageMagick, Ghostscript, Tesseract, PyMuPDF |
| Database | PostgreSQL 16 + Prisma ORM |
| Queue | Redis 7 + BullMQ |
| Storage | Local / AWS S3 |

## 🔧 Available Tools (50+)

### PDF Tools
PDF to Word, Word to PDF, Merge PDF, Compress PDF, Split PDF, JPG to PDF, PDF to JPG, OCR PDF, Protect PDF, Unlock PDF, PDF to Excel, PDF to PowerPoint, Rotate PDF, Add Page Numbers, Add Watermark

### Image Tools
JPG ↔ PNG, Image Compressor, Remove Background (AI), Resize Image, WebP Converter, HEIC to JPG, SVG to PNG, Crop Image

### Video & Audio Tools
MP4 to MP3, Video Compressor, Video Converter, MP3 Converter, Audio Cutter

### AI Tools
AI OCR Extraction, AI PDF Summarizer, AI Resume Analyzer

## 🔒 Security
- 256-bit SSL encryption
- Auto-delete files after 2 hours
- Rate limiting
- GDPR-ready architecture
- Secure file processing

## 💰 Monetization
- Free tier with ads (10 conversions/day, 25MB limit)
- Premium at $9/month (unlimited, no ads, AI tools, 500MB)
- Premium Yearly at $79/year

## 📈 SEO
- Dynamic metadata per tool page
- JSON-LD structured data
- FAQ schema
- Sitemap generation
- robots.txt
- Semantic HTML
- Breadcrumbs
- Internal linking architecture

## 📝 License

Proprietary — SHIVARKAA DIGITAL © 2026

