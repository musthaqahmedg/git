import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100',
  {
    variants: {
      variant: {
        primary: 'bg-paddy text-white hover:bg-paddy-deep',
        board: 'bg-ink text-turmeric hover:bg-paddy-deep',
        outline: 'border-2 border-ink text-ink hover:bg-ink hover:text-white',
        soft: 'bg-leaf text-paddy hover:bg-line',
        quiet: 'text-muted hover:text-ink underline-offset-4 hover:underline',
      },
      size: {
        md: 'h-11 px-5 text-base',
        lg: 'h-14 px-6 text-lg',
        sm: 'h-9 px-3 text-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonStyles> & { loading?: boolean };

export function Button({ className, variant, size, loading, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonStyles({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
