'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPopularTools, type Tool, TOOL_CATEGORIES } from '@/lib/tools';
import { ToolIcon } from '@/components/ui/tool-icon';

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
  const category = TOOL_CATEGORIES[tool.category];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link
        href={`/${tool.slug}`}
        className="group relative flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-brand-gold/30 hover:shadow-xl hover:shadow-brand-gold/5 hover:-translate-y-1"
      >
        {tool.isAI && (
          <span className="absolute top-3 right-3 rounded-full bg-brand-gold/10 px-2 py-0.5 text-[10px] font-semibold text-brand-gold">
            AI
          </span>
        )}
        <div
          className="flex h-14 w-14 items-center justify-center rounded-xl transition-colors duration-300"
          style={{ backgroundColor: `${category.color}15` }}
        >
          <ToolIcon name={tool.iconName} className="h-7 w-7" style={{ color: category.color }} />
        </div>
        <div>
          <h3 className="font-semibold text-sm">{tool.title}</h3>
          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{tool.description}</p>
        </div>
        <span className="inline-flex items-center text-xs font-medium text-brand-sapphire opacity-0 transition-opacity group-hover:opacity-100">
          Use Tool <ArrowRight className="ml-1 h-3 w-3" />
        </span>
      </Link>
    </motion.div>
  );
}

export function PopularTools() {
  const tools = getPopularTools();

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-display">Most Popular Tools</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Trusted by millions. Convert, compress, and transform files with enterprise-grade reliability.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {tools.map((tool, i) => (
            <ToolCard key={tool.slug} tool={tool} index={i} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-sapphire hover:text-brand-indigo transition-colors"
          >
            View All 50+ Tools <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

