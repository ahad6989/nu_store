import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({ children, className = '', ...props }: CardProps) {
  return <div className={`rounded-sm border border-[#e2dcd2] bg-[#fbf9f5] ${className}`} {...props}>{children}</div>;
}