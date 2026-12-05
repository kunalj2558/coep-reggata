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
    'bg-champagne text-obsidian font-semibold shadow-[0_6px_18px_-6px_rgba(19,41,61,0.38)] hover:opacity-92 hover:-translate-y-0.5 active:translate-y-0 border border-champagne/80 transition-transform duration-200 ease-out',
  secondary:
    'border border-river-mist text-steel-light bg-river-surface hover:border-champagne hover:text-champagne hover:-translate-y-0.5 active:translate-y-0 transition-transform duration-200 ease-out shadow-sm',
  ghost:
    'text-steel hover:text-steel-light hover:bg-river-abyss transition-colors duration-200',
  ember:
    'bg-mashaal-ember !text-white hover:brightness-110 font-semibold shadow-[0_6px_18px_-6px_rgba(139,38,48,0.45)] hover:-translate-y-0.5 active:translate-y-0 border border-mashaal-ember/80 transition-transform duration-200 ease-out',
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
        'inline-flex items-center justify-center rounded-md font-semibold uppercase tracking-[0.14em] focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-50 disabled:cursor-not-allowed',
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
