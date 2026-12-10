import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export default function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full bg-[#eee8dd] px-3 py-1 text-[10px] font-semibold uppercase text-[#615249] ${className}`}>
      {children}
    </span>
  );
}