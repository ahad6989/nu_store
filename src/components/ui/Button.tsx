import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'quiet';
}

export default function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const variantClass = variant === 'primary' ? 'button-primary' : variant === 'secondary' ? 'button-secondary' : 'text-ink hover:text-berry';
  return (
    <button
      className={`focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 text-sm font-semibold ${variantClass} ${className}`}
      {...props}
    />
  );
}