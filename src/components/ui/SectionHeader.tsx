import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string | ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Reusable section header component with kicker, title and optional subtitle.
 * Uses Cinzel for headings and Playfair for subtitles.
 */
export default function SectionHeader({
  kicker,
  title,
  subtitle,
  align = 'center',
  className,
}: SectionHeaderProps) {
  const alignClass = align === 'center' ? 'text-center' : 'text-left';

  return (
    <div className={cn('mb-16', alignClass, className)}>
      {kicker && (
        <div
          className={cn(
            'mb-4 flex items-center gap-3',
            align === 'center' ? 'justify-center' : 'justify-start',
          )}
        >
          <span className="h-[1px] w-10 bg-molten-gold/40" />
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-molten-gold">
            {kicker}
          </span>
          <span className="h-[1px] w-10 bg-molten-gold/40" />
        </div>
      )}
      <h2 className="font-cinzel text-3xl font-bold tracking-tight text-gradient-gold sm:text-4xl md:text-5xl lg:text-6xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-steel sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
