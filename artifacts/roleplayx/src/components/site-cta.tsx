import {Link} from 'wouter';
import {cva} from 'class-variance-authority';
import {type ComponentPropsWithoutRef} from 'react';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';

const buttonVariants = cva('button', {
  variants: {variant: {primary: 'button-primary', outline: 'button-outline', light: 'button-light', ink: 'button-ink'}},
  defaultVariants: {variant: 'primary'}
});

export type CTAProps = ComponentPropsWithoutRef<'a'> & {href:string;variant?: 'primary'|'outline'|'light'|'ink'};

export function CTA({variant, className, href, ...props}: CTAProps) {
  // Cross-origin launches require a document navigation, not history.pushState.
  if (/^https:\/\//i.test(href)) return <a href={href} className={twMerge(clsx(buttonVariants({variant}), className))} {...props} />;
  return <Link href={href} className={twMerge(clsx(buttonVariants({variant}), className))} {...props} />;
}
