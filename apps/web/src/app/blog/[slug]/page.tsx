import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SITE } from '@/lib/utils';

const blogContent: Record<string, { title: string; category: string; date: string; readTime: string; content: string }> = {
  'how-to-compress-pdf-without-losing-quality': {
    title: 'How to Compress PDF Without Losing Quality',
    category: 'PDF Tools',
    date: 'May 15, 2026',
    readTime: '5 min read',
    content: `
## Why Compress PDFs?

Large PDF files are a common challenge. Whether you're trying to send a document via email, upload it to a website, or simply save storage space, reducing PDF file size is essential.

## Methods to Compress PDF

### 1. Online Compression Tools
The fastest way to compress a PDF is using an online tool like **Shivarkaa Convert**. Simply upload your file, and our AI-powered engine will optimize it while maintaining quality.

### 2. Reduce Image Quality
Most PDF file size comes from embedded images. By reducing image resolution from 300 DPI to 150 DPI, you can often cut file size by 50% or more.

### 3. Remove Unnecessary Elements
- Remove embedded fonts (use standard fonts)
- Remove metadata
- Flatten form fields
- Remove annotations

### 4. Use PDF/A Format
PDF/A is an archival format that's often smaller than standard PDFs because it removes interactive elements.

## Best Practices

- Always keep a backup of the original file
- Test the compressed version to ensure readability
- Use lossless compression for text-heavy documents
- Use lossy compression for image-heavy documents

## Try Shivarkaa Convert

Our AI-powered PDF compressor can reduce file sizes by up to 80% while maintaining visual quality. Try it free today!
    `,
  },
  'best-free-pdf-to-word-converter-2026': {
    title: 'Best Free PDF to Word Converter in 2026',
    category: 'Guides',
    date: 'May 12, 2026',
    readTime: '7 min read',
    content: `
## Why Convert PDF to Word?

PDFs are great for sharing, but editing them is difficult. Converting to Word format allows you to modify text, images, and formatting easily.

## Top PDF to Word Converters

### 1. Shivarkaa Convert (Recommended)
- AI-powered conversion preserves formatting
- Handles tables, images, and complex layouts
- Free tier available
- No software installation needed

### 2. Adobe Acrobat Online
- Industry standard
- Good formatting preservation
- Requires subscription for full features

### 3. Google Docs
- Free to use
- Basic conversion capabilities
- May lose complex formatting

## What to Look For

- **Formatting preservation**: Tables, headers, fonts
- **Image handling**: Embedded images should transfer correctly
- **Speed**: Quick processing without long waits
- **Security**: Files should be encrypted and auto-deleted
- **Batch processing**: Convert multiple files at once

## Tips for Best Results

1. Use high-quality source PDFs
2. Simple layouts convert better
3. Scanned PDFs need OCR first
4. Check the output for formatting issues

## Conclusion

For the best combination of quality, speed, and security, try Shivarkaa Convert's AI-powered PDF to Word converter.
    `,
  },
  'jpg-vs-png-when-to-use-which-format': {
    title: 'JPG vs PNG: When to Use Which Format',
    category: 'Image Tools',
    date: 'May 10, 2026',
    readTime: '4 min read',
    content: `
## Understanding Image Formats

Choosing the right image format can significantly impact file size, quality, and loading speed.

## JPG (JPEG)

**Best for:** Photographs, complex images with many colors

**Pros:**
- Smaller file sizes
- Excellent for photos
- Widely supported

**Cons:**
- Lossy compression (quality degrades)
- No transparency support
- Not ideal for text or graphics

## PNG

**Best for:** Graphics, logos, screenshots, images needing transparency

**Pros:**
- Lossless compression
- Supports transparency
- Sharp text and edges

**Cons:**
- Larger file sizes
- Overkill for photographs

## When to Use Each

| Use Case | Recommended Format |
|----------|-------------------|
| Website photos | JPG |
| Logo | PNG |
| Screenshot | PNG |
| Social media photo | JPG |
| Icon | PNG |
| Print photo | JPG (high quality) |

## Converting Between Formats

Use Shivarkaa Convert to easily switch between JPG and PNG formats while optimizing file size.
    `,
  },
  'how-to-convert-mp4-to-mp3-online': {
    title: 'How to Convert MP4 to MP3 Online — Complete Guide',
    category: 'Video Tools',
    date: 'May 8, 2026',
    readTime: '4 min read',
    content: `
## Extract Audio from Video

Need just the audio from a video? Converting MP4 to MP3 is the fastest way to get it done.

## Step-by-Step Guide

1. **Go to Shivarkaa Convert** MP4 to MP3 tool
2. **Upload your video** file (drag & drop or click to browse)
3. **Choose quality** settings (128kbps, 192kbps, or 320kbps)
4. **Click Convert** and wait for processing
5. **Download** your MP3 file

## Quality Settings Explained

- **128 kbps**: Good for speech, podcasts, audiobooks
- **192 kbps**: Balanced quality for music
- **320 kbps**: Maximum quality, larger file size

## Common Use Cases

- Extract podcast audio from video recordings
- Save music from video clips
- Create audio files for presentations
- Reduce file size for audio-only content

## Tips

- Higher quality video = better audio output
- Consider the source audio quality before choosing bitrate
- Batch convert multiple videos at once with Premium
    `,
  },
  'what-is-ocr-and-how-does-it-work': {
    title: 'What is OCR and How Does It Work?',
    category: 'AI Tools',
    date: 'May 5, 2026',
    readTime: '6 min read',
    content: `
## What is OCR?

**Optical Character Recognition (OCR)** is a technology that converts images of text into machine-readable text. It allows you to extract text from scanned documents, photos, and PDFs.

## How Does OCR Work?

### 1. Image Preprocessing
- Noise removal
- Deskewing (straightening)
- Binarization (converting to black & white)

### 2. Text Detection
- Identify regions containing text
- Segment individual characters

### 3. Character Recognition
- Pattern matching against known characters
- AI/ML models for improved accuracy

### 4. Post-Processing
- Spell checking
- Context analysis
- Formatting preservation

## AI-Powered OCR

Modern OCR uses deep learning to achieve:
- 99%+ accuracy on printed text
- Handwriting recognition
- Multi-language support
- Table and form recognition

## Use Cases

- Digitize paper documents
- Extract data from invoices
- Convert scanned PDFs to editable text
- Process forms and applications
- Archive historical documents

## Try AI OCR on Shivarkaa Convert

Our AI-powered OCR extracts text from any image or scanned PDF with industry-leading accuracy.
    `,
  },
  'merge-pdf-files-online-free': {
    title: 'How to Merge PDF Files Online for Free',
    category: 'PDF Tools',
    date: 'May 3, 2026',
    readTime: '3 min read',
    content: `
## Why Merge PDFs?

Combining multiple PDFs into a single document makes sharing and organizing files much easier.

## How to Merge PDFs with Shivarkaa Convert

1. Go to the **Merge PDF** tool
2. Upload your PDF files (drag & drop multiple)
3. Arrange the order by dragging
4. Click **Merge**
5. Download your combined PDF

## Features

- **No file limit**: Merge as many PDFs as you need
- **Drag to reorder**: Arrange pages in any order
- **Preserve quality**: No compression or quality loss
- **Fast processing**: Results in seconds
- **Secure**: Files auto-deleted after processing

## Tips for Merging

- Name your files clearly before merging
- Check page orientation consistency
- Remove blank pages before combining
- Use the preview feature to verify order

## Free vs Premium

- **Free**: Up to 5 files, 25MB each
- **Premium**: Unlimited files, 500MB each, batch processing
    `,
  },
};

export function generateStaticParams() {
  return Object.keys(blogContent).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogContent[slug];
  if (!post) return { title: 'Blog Post Not Found' };
  return {
    title: post.title,
    description: post.content.slice(0, 160).replace(/[#*\n]/g, ''),
    alternates: { canonical: `${SITE.url}/blog/${slug}` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogContent[slug];

  if (!post) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-2xl font-bold">Post not found</h1>
        <Link href="/blog" className="text-brand-gold mt-4 inline-block">← Back to Blog</Link>
      </div>
    );
  }

  return (
    <div className="py-16 sm:py-24">
      <article className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>

        <header className="mb-12">
          <span className="inline-block text-xs font-medium text-brand-gold bg-brand-gold/10 px-2.5 py-1 rounded-full mb-4">
            {post.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold font-display mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{post.date}</span>
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{post.readTime}</span>
          </div>
        </header>

        <div className="prose prose-neutral dark:prose-invert max-w-none">
          {post.content.split('\n').map((line, i) => {
            if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-bold mt-10 mb-4 font-display">{line.replace('## ', '')}</h2>;
            if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-semibold mt-8 mb-3">{line.replace('### ', '')}</h3>;
            if (line.startsWith('- ')) return <li key={i} className="text-muted-foreground ml-4 mb-1">{line.replace('- ', '')}</li>;
            if (line.startsWith('|')) return null; // skip table formatting for simplicity
            if (line.trim() === '') return <br key={i} />;
            return <p key={i} className="text-muted-foreground leading-relaxed mb-3">{line.replace(/\*\*(.*?)\*\*/g, '$1')}</p>;
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-2xl border border-brand-gold/20 bg-brand-gold/5 p-8 text-center">
          <h3 className="text-xl font-bold mb-2">Ready to try it?</h3>
          <p className="text-muted-foreground mb-6">Convert your files instantly with Shivarkaa Convert — free, fast, and secure.</p>
          <Link href="/"><Button variant="gold" size="lg">Try Free Now</Button></Link>
        </div>
      </article>
    </div>
  );
}


