import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface IconComponentProps {
  name: string;
  size?: number;
  className?: string;
}

export function IconComponent({ name, size = 20, className = '' }: IconComponentProps) {
  const icon = (Icons as unknown as Record<string, LucideIcon>)[name];
  const Icon: LucideIcon = icon ?? Icons.HelpCircle;
  return <Icon size={size} className={className} />;
}