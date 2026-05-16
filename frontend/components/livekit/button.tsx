import * as React from 'react';
import { type VariantProps, cva } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'text-xs font-bold tracking-wider uppercase whitespace-nowrap',
    'inline-flex items-center justify-center gap-2 shrink-0 rounded-full cursor-pointer',
    'outline-none transition-colors duration-300',
    'disabled:pointer-events-none disabled:opacity-50',
    'focus-visible:border-[var(--brand-color,#3B82F6)] focus-visible:ring-[var(--brand-color,#3B82F6)]/50 focus-visible:ring-[3px]',
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: 'bg-muted text-foreground hover:bg-muted/80',
        destructive: [
          'bg-destructive/10 text-destructive',
          'hover:bg-destructive/20 focus:bg-destructive/20',
          'dark:focus-visible:ring-destructive/40',
        ],
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        primary: 'bg-[var(--brand-color,#3B82F6)] text-white hover:bg-[var(--brand-color,#3B82F6)]/90',
        secondary: 'bg-foreground/15 text-secondary-foreground hover:bg-foreground/20',
        ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
        brand: `
          bg-[var(--brand-color,#3B82F6)]
          text-white
          hover:bg-[var(--brand-color,#3B82F6)]/90
          active:bg-[var(--brand-color,#3B82F6)]/80
          focus-visible:border-[var(--brand-color,#3B82F6)]
          focus-visible:ring-[var(--brand-color,#3B82F6)]/50
        `,
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 px-6 has-[>svg]:px-4',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
