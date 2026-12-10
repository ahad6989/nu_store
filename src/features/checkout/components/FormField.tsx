import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export default function FormField({ id, label, required = false, error, hint, children }: FormFieldProps) {
  return (
    <div className="grid gap-2">
      <label className="text-xs font-semibold" htmlFor={id}>{required && <span aria-hidden="true" className="mr-1 text-red-600">*</span>}{label}</label>
      {children}
      {hint && <p className="text-[11px] leading-5 text-[#81766b]" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="text-xs text-[#9c4e58]" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}