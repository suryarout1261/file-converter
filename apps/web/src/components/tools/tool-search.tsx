'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles, Filter, FileText, CheckCircle2 } from 'lucide-react';
import { TOOLS, TOOL_CATEGORIES, type Tool, type ToolCategory } from '@/lib/tools';
import { ToolIcon } from '@/components/ui/tool-icon';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ToolSearchProps {
  className?: string;
  autoFocus?: boolean;
}

const POPULAR_SEARCHES = [
  'PDF to Word',
  'JPG to PNG',
  'Image Compressor',
  'MP4 to MP3',
  'AI OCR',
  'Merge PDF',
  'AI Resume Analyzer',
  'Excel to PDF',
];

export function ToolSearch({ className = '', autoFocus = false }: ToolSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter tools based on query & category
  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter(tool => {
      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'media') {
          if (tool.category !== 'video' && tool.category !== 'audio') return false;
        } else if (selectedCategory === 'docs') {
          if (tool.category !== 'document' && tool.category !== 'spreadsheet' && tool.category !== 'presentation') return false;
        } else if (tool.category !== selectedCategory) {
          return false;
        }
      }

      if (!q) return true;

      // Query match
      const titleMatch = tool.title.toLowerCase().includes(q);
      const descMatch = tool.description.toLowerCase().includes(q);
      const slugMatch = tool.slug.toLowerCase().includes(q);
      const inputFormatMatch = tool.inputFormats.some(f => f.toLowerCase().includes(q) || f.replace('.', '').toLowerCase().includes(q));
      const outputFormatMatch = tool.outputFormat.toLowerCase().includes(q) || tool.outputFormat.replace('.', '').toLowerCase().includes(q);
      const catLabel = TOOL_CATEGORIES[tool.category]?.label.toLowerCase() || '';
      const catMatch = catLabel.includes(q);

      return titleMatch || descMatch || slugMatch || inputFormatMatch || outputFormatMatch || catMatch;
    });
  }, [query, selectedCategory]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut (Ctrl+K or Cmd+K or /) to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Search Submission
  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (filteredTools.length > 0) {
      const targetIndex = selectedIndex >= 0 && selectedIndex < filteredTools.length ? selectedIndex : 0;
      const targetTool = filteredTools[targetIndex];
      setIsOpen(false);
      router.push(`/${targetTool.slug}`);
    } else if (query.trim()) {
      router.push(`/tools`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filteredTools.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredTools.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={searchContainerRef} className={`relative w-full max-w-2xl mx-auto ${className}`}>
      {/* Search Input Bar */}
      <form onSubmit={handleSearchSubmit} className="relative z-20">
        <div className="relative flex items-center rounded-2xl border-2 border-brand-sapphire/30 bg-card/90 backdrop-blur-xl shadow-xl shadow-brand-sapphire/5 transition-all duration-300 focus-within:border-brand-gold focus-within:ring-4 focus-within:ring-brand-gold/15 hover:border-brand-sapphire/50">
          <div className="pl-4.5 pr-2 flex items-center pointer-events-none text-muted-foreground">
            <Search className="h-5 w-5 text-brand-sapphire" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(-1);
              if (!isOpen) setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            autoFocus={autoFocus}
            placeholder="Search 37 free tools (e.g. PDF to Word, Image Compressor, OCR)..."
            className="w-full bg-transparent py-3.5 sm:py-4 pl-1 pr-3 text-sm sm:text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            aria-label="Search conversion tools"
          />

          {/* Clear Button */}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1.5 mr-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              aria-label="Clear search query"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* Search Button */}
          <div className="pr-2 py-1.5">
            <Button
              type="submit"
              variant="gold"
              size="default"
              className="font-bold gap-1.5 shadow-md px-4 sm:px-5 py-2.5 h-auto text-xs sm:text-sm rounded-xl"
            >
              <Search className="h-4 w-4" />
              <span>Search Tools</span>
            </Button>
          </div>
        </div>
      </form>

      {/* Popular Quick Suggestions (when not typing) */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs"
        >
          <span className="text-muted-foreground font-medium mr-1 hidden sm:inline">Popular:</span>
          {POPULAR_SEARCHES.slice(0, 5).map(item => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                setIsOpen(true);
                inputRef.current?.focus();
              }}
              className="rounded-full bg-muted/70 hover:bg-brand-gold/15 hover:text-brand-gold hover:border-brand-gold/30 border border-border px-2.5 py-1 font-medium text-muted-foreground transition-all duration-150"
            >
              {item}
            </button>
          ))}
        </motion.div>
      )}

      {/* Live Dropdown / Results Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 top-full mt-2 z-30 max-h-[480px] overflow-hidden rounded-2xl border border-border bg-card/95 backdrop-blur-2xl shadow-2xl flex flex-col"
          >
            {/* Filter Category Tabs */}
            <div className="flex items-center gap-1.5 p-3 border-b border-border/80 overflow-x-auto bg-muted/40 scrollbar-none text-xs">
              {[
                { id: 'all', label: `All (${TOOLS.length})` },
                { id: 'pdf', label: `PDF (${TOOLS.filter(t => t.category === 'pdf').length})` },
                { id: 'image', label: `Image (${TOOLS.filter(t => t.category === 'image').length})` },
                { id: 'media', label: `Video & Audio (5)` },
                { id: 'ai', label: `AI Tools (3)` },
                { id: 'docs', label: `Docs & Sheets (4)` },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all duration-150 ${
                    selectedCategory === tab.id
                      ? 'bg-brand-sapphire text-white shadow-sm'
                      : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div className="overflow-y-auto p-2 divide-y divide-border/40 max-h-[360px] scrollbar-thin">
              {filteredTools.length > 0 ? (
                filteredTools.map((tool, idx) => {
                  const category = TOOL_CATEGORIES[tool.category];
                  const isSelected = selectedIndex === idx;

                  return (
                    <Link
                      key={tool.slug}
                      href={`/${tool.slug}`}
                      onClick={() => setIsOpen(false)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`flex items-center justify-between p-3 rounded-xl transition-all duration-150 group ${
                        isSelected ? 'bg-brand-gold/10 border-brand-gold/20' : 'hover:bg-muted/70'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                          style={{ backgroundColor: `${category?.color || '#333'}15` }}
                        >
                          <ToolIcon name={tool.iconName} className="h-5 w-5" style={{ color: category?.color }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground group-hover:text-brand-sapphire transition-colors truncate">
                              {tool.title}
                            </span>
                            {tool.isAI && (
                              <span className="shrink-0 text-[10px] font-bold text-brand-gold bg-brand-gold/10 px-1.5 py-0.5 rounded border border-brand-gold/20">
                                AI
                              </span>
                            )}
                            {tool.popular && (
                              <span className="shrink-0 text-[10px] font-medium text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5 max-w-md">
                            {tool.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                          <span>{tool.inputFormats[0]}</span>
                          <span>→</span>
                          <span className="font-bold text-brand-gold">{tool.outputFormat}</span>
                        </div>
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-background border border-border group-hover:border-brand-sapphire/40 group-hover:text-brand-sapphire transition-colors">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="py-8 px-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground mb-3">
                    <Search className="h-6 w-6" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground">No tools found matching &quot;{query}&quot;</h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                    Try searching for format extensions like &quot;pdf&quot;, &quot;docx&quot;, &quot;mp3&quot;, or keywords like &quot;compress&quot;, &quot;ocr&quot;.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {['PDF to Word', 'JPG to PNG', 'MP4 to MP3', 'AI OCR'].map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQuery(s)}
                        className="text-xs px-2.5 py-1 rounded-full bg-muted hover:bg-brand-gold/15 text-foreground hover:text-brand-gold transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown Footer */}
            <div className="p-2.5 bg-muted/60 border-t border-border/80 flex items-center justify-between text-xs text-muted-foreground px-4">
              <div className="flex items-center gap-3">
                <span>
                  Showing <strong className="text-foreground">{filteredTools.length}</strong> of 37 free tools
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/tools"
                  onClick={() => setIsOpen(false)}
                  className="font-medium text-brand-sapphire hover:text-brand-indigo hover:underline flex items-center gap-1"
                >
                  View All Tools <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
