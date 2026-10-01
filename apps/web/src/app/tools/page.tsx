import { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS, TOOL_CATEGORIES, type ToolCategory } from '@/lib/tools';
import { ToolIcon } from '@/components/ui/tool-icon';
import { SITE } from '@/lib/utils';
import { AdBanner } from '@/components/ads/ad-banner';
import { ToolSearch } from '@/components/tools/tool-search';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'All 37 Free Tools — file2file365',
  description: 'Browse all 37 free online file tools: PDF tools, image compressor, video converter, AI OCR, and spreadsheet tools. No sign in required.',
  alternates: { canonical: `${SITE.url}/tools` },
};

export default function ToolsPage() {
  const categories = Object.entries(TOOL_CATEGORIES) as [ToolCategory, typeof TOOL_CATEGORIES[ToolCategory]][];

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-1.5 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="text-xs font-semibold text-brand-gold">All 37 Tools • 100% Free Access</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-foreground">
            All 37 Conversion Tools
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            No sign in, no premium, all handled by ads. Convert, edit, analyze, and optimize any file format.
          </p>

          <div className="mt-8 max-w-2xl mx-auto">
            <ToolSearch />
          </div>
        </div>


        {categories.map(([key, cat]) => {
          const tools = TOOLS.filter(t => t.category === key);
          if (!tools.length) return null;

          return (
            <section key={key} id={key} className="mb-14 scroll-mt-24">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${cat.color}18` }}>
                  <ToolIcon name={cat.iconName} className="h-6 w-6" style={{ color: cat.color }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display text-foreground">{cat.label}</h2>
                  <p className="text-xs text-muted-foreground">{tools.length} free tools available</p>
                </div>
                <span className="ml-auto text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border">
                  {tools.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {tools.map(tool => (
                  <Link
                    key={tool.slug}
                    href={`/${tool.slug}`}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:border-brand-gold/40 hover:shadow-lg hover:-translate-y-1 group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-background border border-border group-hover:border-brand-gold/30">
                          <ToolIcon name={tool.iconName} className="h-5 w-5" style={{ color: cat.color }} />
                        </div>
                        {tool.isAI && (
                          <span className="text-[10px] font-bold text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded-full border border-brand-gold/20">
                            AI
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-foreground group-hover:text-brand-sapphire transition-colors">
                        {tool.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{tool.inputFormats.join(', ')}</span>
                      <span className="font-semibold text-brand-gold">→ {tool.outputFormat}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        {/* Bottom Banner */}
        <div className="mt-16">
          <AdBanner format="in-feed" />
        </div>
      </div>
    </div>
  );
}
