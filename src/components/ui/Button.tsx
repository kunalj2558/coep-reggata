import { ReactNode, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'ember';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<Variant, string> = {
  primary:
    'btn-heritage-primary font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out',
  secondary:
    'btn-heritage-secondary hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ease-out shadow-sm',
  ghost:
    'text-steel hover:text-steel-light hover:bg-river-abyss transition-colors duration-200',
  ember:
    'bg-[#8B2630] !text-white hover:bg-[#7A1C24] font-semibold shadow-[0_8px_22px_-6px_rgba(139,38,48,0.45)] hover:-translate-y-0.5 active:translate-y-0 border border-[#8B2630] transition-all duration-200 ease-out',
};

const sizeStyles: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-8 py-3 text-sm',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold uppercase tracking-[0.14em] focus:outline-none focus-visible:ring-2 focus-visible:ring-molten-gold focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
