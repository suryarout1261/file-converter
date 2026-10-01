export type ToolCategory = 'pdf' | 'image' | 'video' | 'audio' | 'document' | 'spreadsheet' | 'presentation' | 'ai';

export type IconName = 'FileText' | 'Image' | 'Video' | 'Music' | 'Sparkles' | 'FileSpreadsheet' | 'Presentation';

export interface Tool {
  slug: string;
  title: string;
  description: string;
  category: ToolCategory;
  iconName: IconName;
  inputFormats: string[];
  outputFormat: string;
  isPremium?: boolean;
  isAI?: boolean;
  popular?: boolean;
}

export const TOOL_CATEGORIES: Record<ToolCategory, { label: string; iconName: IconName; color: string }> = {
  pdf: { label: 'PDF Tools', iconName: 'FileText', color: '#E74C3C' },
  image: { label: 'Image Tools', iconName: 'Image', color: '#3498DB' },
  video: { label: 'Video Tools', iconName: 'Video', color: '#9B59B6' },
  audio: { label: 'Audio Tools', iconName: 'Music', color: '#1ABC9C' },
  document: { label: 'Document Tools', iconName: 'FileText', color: '#2ECC71' },
  spreadsheet: { label: 'Spreadsheet Tools', iconName: 'FileSpreadsheet', color: '#27AE60' },
  presentation: { label: 'Presentation Tools', iconName: 'Presentation', color: '#E67E22' },
  ai: { label: 'AI Tools', iconName: 'Sparkles', color: '#C47A2C' },
};

export const TOOLS: Tool[] = [
  // PDF Tools
  { slug: 'pdf-to-word', title: 'PDF to Word', description: 'Convert PDF documents to editable Word files instantly', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.docx', popular: true },
  { slug: 'word-to-pdf', title: 'Word to PDF', description: 'Convert Word documents to PDF format', category: 'pdf', iconName: 'FileText', inputFormats: ['.docx', '.doc'], outputFormat: '.pdf', popular: true },
  { slug: 'merge-pdf', title: 'Merge PDF', description: 'Combine multiple PDF files into one document', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf', popular: true },
  { slug: 'compress-pdf', title: 'Compress PDF', description: 'Reduce PDF file size without losing quality', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf', popular: true },
  { slug: 'compress-file', title: 'Compress File', description: 'Compress any file (PDF, Image, Video, Document, Audio) without losing content', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.mp4', '.mov', '.mp3', '.wav', '.docx', '.xlsx', '.pptx', '.zip', '.txt'], outputFormat: '.pdf', popular: true },
  { slug: 'split-pdf', title: 'Split PDF', description: 'Split PDF into multiple documents', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },
  { slug: 'jpg-to-pdf', title: 'JPG to PDF', description: 'Convert JPG images to PDF document', category: 'pdf', iconName: 'FileText', inputFormats: ['.jpg', '.jpeg'], outputFormat: '.pdf', popular: true },
  { slug: 'pdf-to-jpg', title: 'PDF to JPG', description: 'Convert PDF pages to JPG images', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.jpg' },
  { slug: 'ocr-pdf', title: 'OCR PDF', description: 'Extract text from scanned PDFs using AI OCR', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf', isAI: true },
  { slug: 'protect-pdf', title: 'Protect PDF', description: 'Add password protection to PDF files', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },
  { slug: 'unlock-pdf', title: 'Unlock PDF', description: 'Remove password from PDF files', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },
  { slug: 'pdf-to-excel', title: 'PDF to Excel', description: 'Convert PDF tables to Excel spreadsheets', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.xlsx' },
  { slug: 'pdf-to-ppt', title: 'PDF to PowerPoint', description: 'Convert PDF to PowerPoint presentations', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pptx' },
  { slug: 'pdf-to-html', title: 'PDF to HTML', description: 'Convert PDF to HTML web pages', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.html' },
  { slug: 'rotate-pdf', title: 'Rotate PDF', description: 'Rotate PDF pages to any angle', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },
  { slug: 'add-page-numbers', title: 'Add Page Numbers', description: 'Add page numbers to your PDF', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },
  { slug: 'add-watermark-pdf', title: 'Add Watermark', description: 'Add watermark to PDF documents', category: 'pdf', iconName: 'FileText', inputFormats: ['.pdf'], outputFormat: '.pdf' },

  // Image Tools
  { slug: 'jpg-to-png', title: 'JPG to PNG', description: 'Convert JPG images to PNG format', category: 'image', iconName: 'Image', inputFormats: ['.jpg', '.jpeg'], outputFormat: '.png', popular: true },
  { slug: 'png-to-jpg', title: 'PNG to JPG', description: 'Convert PNG images to JPG format', category: 'image', iconName: 'Image', inputFormats: ['.png'], outputFormat: '.jpg', popular: true },
  { slug: 'image-compressor', title: 'Image Compressor', description: 'Compress images without losing quality', category: 'image', iconName: 'Image', inputFormats: ['.jpg', '.jpeg', '.png', '.webp'], outputFormat: '.jpg', popular: true },
  { slug: 'resize-image', title: 'Resize Image', description: 'Resize images to any dimension', category: 'image', iconName: 'Image', inputFormats: ['.jpg', '.jpeg', '.png', '.webp'], outputFormat: '.jpg' },
  { slug: 'webp-converter', title: 'WebP Converter', description: 'Convert images to/from WebP format', category: 'image', iconName: 'Image', inputFormats: ['.jpg', '.jpeg', '.png', '.webp'], outputFormat: '.webp' },
  { slug: 'heic-to-jpg', title: 'HEIC to JPG', description: 'Convert Apple HEIC photos to JPG', category: 'image', iconName: 'Image', inputFormats: ['.heic'], outputFormat: '.jpg' },
  { slug: 'svg-to-png', title: 'SVG to PNG', description: 'Convert SVG vectors to PNG images', category: 'image', iconName: 'Image', inputFormats: ['.svg'], outputFormat: '.png' },
  { slug: 'crop-image', title: 'Crop Image', description: 'Crop images to custom dimensions', category: 'image', iconName: 'Image', inputFormats: ['.jpg', '.jpeg', '.png'], outputFormat: '.png' },

  // Video Tools
  { slug: 'mp4-to-mp3', title: 'MP4 to MP3', description: 'Extract audio from video files', category: 'video', iconName: 'Video', inputFormats: ['.mp4', '.avi', '.mkv'], outputFormat: '.mp3', popular: true },
  { slug: 'video-compressor', title: 'Video Compressor', description: 'Compress videos without losing quality', category: 'video', iconName: 'Video', inputFormats: ['.mp4', '.avi', '.mkv', '.mov'], outputFormat: '.mp4' },
  { slug: 'video-converter', title: 'Video Converter', description: 'Convert videos between formats', category: 'video', iconName: 'Video', inputFormats: ['.mp4', '.avi', '.mkv', '.mov', '.webm'], outputFormat: '.mp4' },

  // Audio Tools
  { slug: 'mp3-converter', title: 'MP3 Converter', description: 'Convert audio files to MP3 format', category: 'audio', iconName: 'Music', inputFormats: ['.wav', '.aac', '.ogg', '.flac', '.m4a'], outputFormat: '.mp3' },

  // Document Tools
  { slug: 'excel-to-pdf', title: 'Excel to PDF', description: 'Convert Excel spreadsheets to PDF', category: 'spreadsheet', iconName: 'FileSpreadsheet', inputFormats: ['.xlsx', '.xls'], outputFormat: '.pdf' },
  { slug: 'ppt-to-pdf', title: 'PPT to PDF', description: 'Convert PowerPoint to PDF', category: 'presentation', iconName: 'Presentation', inputFormats: ['.pptx', '.ppt'], outputFormat: '.pdf' },
  { slug: 'csv-to-excel', title: 'CSV to Excel', description: 'Convert CSV files to Excel', category: 'spreadsheet', iconName: 'FileSpreadsheet', inputFormats: ['.csv'], outputFormat: '.xlsx' },
  { slug: 'html-to-pdf', title: 'HTML to PDF', description: 'Convert web pages to PDF', category: 'document', iconName: 'FileText', inputFormats: ['.html'], outputFormat: '.pdf' },
  { slug: 'ipynb-to-pdf', title: 'IPYNB to PDF', description: 'Convert Jupyter Notebooks (.ipynb) with markdown, code cells, and outputs to PDF', category: 'document', iconName: 'FileText', inputFormats: ['.ipynb', '.json'], outputFormat: '.pdf', popular: true },

  // AI Tools
  { slug: 'ai-ocr', title: 'AI OCR Extraction', description: 'Extract text from images and documents with intelligent OCR', category: 'ai', iconName: 'Sparkles', inputFormats: ['.jpg', '.png', '.pdf'], outputFormat: '.txt', isAI: true, popular: true },
  { slug: 'ai-pdf-summary', title: 'AI PDF Summarizer', description: 'Get intelligent AI summaries and key takeaways of PDF documents', category: 'ai', iconName: 'Sparkles', inputFormats: ['.pdf'], outputFormat: '.txt', isAI: true, popular: true },
  { slug: 'ai-resume-analyzer', title: 'AI Resume Analyzer', description: 'Analyze and optimize your resume with comprehensive ATS audit reports', category: 'ai', iconName: 'Sparkles', inputFormats: ['.pdf', '.docx', '.txt'], outputFormat: '.pdf', isAI: true, popular: true },
];

export function getToolBySlug(slug: string): Tool | undefined {
  return TOOLS.find(t => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return TOOLS.filter(t => t.category === category);
}

export function getPopularTools(): Tool[] {
  return TOOLS.filter(t => t.popular);
}


