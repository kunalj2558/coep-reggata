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
    <div className={cn('mb-10 sm:mb-14', alignClass, className)}>
      {kicker && (
        <div
          className={cn(
            'mb-3.5 flex items-center gap-3',
            align === 'center' ? 'justify-center' : 'justify-start',
          )}
        >
          <span className="h-[1px] w-8 bg-mashaal-ember/50" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.32em] text-mashaal-ember">
            {kicker}
          </span>
          <span className="h-[1px] w-8 bg-mashaal-ember/50" />
        </div>
      )}
      <h2 className="font-cinzel text-3xl font-semibold tracking-tight text-steel-light sm:text-4xl md:text-5xl lg:text-[3.35rem] leading-[1.08]">
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-3.5 max-w-2xl text-sm leading-relaxed text-steel sm:text-base md:text-[17px]',
            align === 'center' && 'mx-auto',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
