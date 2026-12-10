import type { InputHTMLAttributes } from 'react';

export default function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`focus-ring min-h-12 w-full rounded-sm border border-[#d6cec3] bg-[#fbf9f5] px-3 text-sm text-ink placeholder:text-[#9a8f84] ${className}`}
      {...props}
    />
  );
}