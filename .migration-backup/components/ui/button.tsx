import Link from 'next/link';
import {cva} from 'class-variance-authority';
import {type ComponentProps} from 'react';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';

const buttonVariants = cva('button', {
  variants: {variant: {primary: 'button-primary', outline: 'button-outline', light: 'button-light', ink: 'button-ink'}},
  defaultVariants: {variant: 'primary'}
});

export function CTA({variant, className, ...props}: ComponentProps<typeof Link> & {variant?: 'primary'|'outline'|'light'|'ink'}) {
  return <Link className={twMerge(clsx(buttonVariants({variant}), className))} {...props} />;
}
