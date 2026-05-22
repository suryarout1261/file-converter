import { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS, TOOL_CATEGORIES, type ToolCategory } from '@/lib/tools';
import { ToolIcon } from '@/components/ui/tool-icon';
import { SITE } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'All Tools — Free Online File Converter & Document Tools',
  description: 'Browse 50+ free online tools: PDF converter, image compressor, video converter, AI OCR, and more.',
  alternates: { canonical: `${SITE.url}/tools` },
};

export default function ToolsPage() {
  const categories = Object.entries(TOOL_CATEGORIES) as [ToolCategory, typeof TOOL_CATEGORIES[ToolCategory]][];

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">All Tools</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">50+ free online tools to convert, compress, and transform your files.</p>
        </div>

        {categories.map(([key, cat]) => {
          const tools = TOOLS.filter(t => t.category === key);
          if (!tools.length) return null;

          return (
            <section key={key} className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${cat.color}15` }}>
                  <ToolIcon name={cat.iconName} className="h-5 w-5" style={{ color: cat.color }} />
                </div>
                <h2 className="text-xl font-bold font-display">{cat.label}</h2>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{tools.length}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {tools.map(tool => (
                  <Link key={tool.slug} href={`/${tool.slug}`} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-brand-gold/30 hover:shadow-md hover:-translate-y-0.5">
                    <ToolIcon name={tool.iconName} className="h-5 w-5 flex-shrink-0" style={{ color: cat.color }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{tool.title}</p>
                    </div>
                    {tool.isAI && (
                      <span className="ml-auto text-[10px] font-semibold text-brand-gold bg-brand-gold/10 px-1.5 py-0.5 rounded">AI</span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
