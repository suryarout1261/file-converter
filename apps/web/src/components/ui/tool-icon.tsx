import { FileText, Image, Video, Music, Sparkles, FileSpreadsheet, Presentation, type LucideIcon } from 'lucide-react';
import type { IconName } from '@/lib/tools';

const iconMap: Record<IconName, LucideIcon> = {
  FileText,
  Image,
  Video,
  Music,
  Sparkles,
  FileSpreadsheet,
  Presentation,
};

export function ToolIcon({ name, className, style }: { name: IconName; className?: string; style?: React.CSSProperties }) {
  const Icon = iconMap[name];
  return <Icon className={className} style={style} />;
}

export function getIcon(name: IconName): LucideIcon {
  return iconMap[name];
}

