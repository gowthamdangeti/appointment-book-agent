'use client';

import * as React from 'react';
import * as TogglePrimitive from '@radix-ui/react-toggle';
import { type VariantProps, cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const toggleVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap',
    'transition-colors duration-300',
    'hover:bg-muted hover:text-muted-foreground',
    'data-[state=on]:bg-accent data-[state=on]:text-accent-foreground',
    'disabled:pointer-events-none disabled:opacity-50',
    'focus-visible:border-[var(--brand-color,#3B82F6)] focus-visible:ring-[var(--brand-color,#3B82F6)]/50 focus-visible:ring-[3px] focus-visible:outline-none',
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        secondary: 'bg-foreground/15 text-secondary-foreground hover:bg-foreground/20',
      },
      size: {
        default: 'h-9 px-3',
        sm: 'h-8 px-2',
        lg: 'h-10 px-3',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
