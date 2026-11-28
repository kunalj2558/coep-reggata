import { ReactNode, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { playWaterDropletSound, playOarStrokeSound } from '@/utils/audioHaptics';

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
    'bg-gradient-to-r from-molten-gold via-champagne to-amber-500 text-obsidian font-bold shadow-[0_4px_20px_rgba(212,175,55,0.35)] hover:shadow-[0_6px_28px_rgba(212,175,55,0.55)] hover:scale-[1.02] active:scale-[0.98] border border-amber-200/50 transition-all duration-300',
  secondary:
    'border border-molten-gold/40 text-champagne bg-river-surface/40 hover:border-molten-gold hover:bg-molten-gold/15 hover:text-molten-gold backdrop-blur-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-sm',
  ghost:
    'text-steel hover:text-champagne hover:bg-river-surface/60 transition-all duration-200',
  ember:
    'bg-gradient-to-r from-mashaal-ember via-amber-600 to-red-700 !text-white hover:brightness-110 font-bold shadow-[0_4px_25px_rgba(255,69,0,0.4)] hover:shadow-[0_6px_32px_rgba(255,69,0,0.6)] hover:scale-[1.02] active:scale-[0.98] border border-amber-500/40 transition-all duration-300',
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
  onMouseEnter,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      onMouseEnter={(e) => {
        playWaterDropletSound();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        if (variant === 'ember') {
          playOarStrokeSound();
        } else {
          playWaterDropletSound();
        }
        onClick?.(e);
      }}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold uppercase tracking-[0.15em] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-molten-gold focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-50 disabled:cursor-not-allowed',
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
