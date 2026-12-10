import type { TextareaHTMLAttributes } from 'react';

export default function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`focus-ring min-h-24 w-full rounded-sm border border-[#d6cec3] bg-[#fbf9f5] px-3 py-3 text-sm text-ink placeholder:text-[#9a8f84] ${className}`}
      {...props}
    />
  );
}