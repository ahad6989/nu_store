import { ImageUp, X } from 'lucide-react';
import Button from '../../../components/ui/Button';
import type { PaymentMethod } from '../../../types/order';

interface PaymentProofUploadProps {
  method: PaymentMethod;
  file: File | null;
  error?: string;
  onChange: (file: File | null) => void;
}

export default function PaymentProofUpload({ method, file, error, onChange }: PaymentProofUploadProps) {
  if (method === 'cash_on_delivery') return null;

  return (
    <section className="grid gap-2 rounded-sm border border-[#e2dcd2] p-4">
      <label className="flex items-center gap-2 text-xs font-semibold" htmlFor="payment-proof"><ImageUp size={16} /><span aria-hidden="true" className="text-red-600">*</span>Payment screenshot <span className="font-normal text-[#766a60]">(required)</span></label>
      <p className="text-[11px] leading-5 text-[#766a60]">Upload an image of your transfer confirmation. It is stored privately and only visible to the store admin. JPG, PNG, or WebP up to 5 MB.</p>
      {file ? (
        <div className="flex items-center justify-between gap-3 rounded-sm bg-[#f1ece3] p-3">
          <span className="min-w-0 truncate text-xs">{file.name}</span>
          <Button aria-label="Remove payment screenshot" className="min-h-9 px-3" onClick={() => onChange(null)} type="button" variant="quiet"><X size={15} />Remove</Button>
        </div>
      ) : (
        <input accept="image/jpeg,image/png,image/webp" aria-describedby={error ? 'payment-proof-error' : undefined} aria-invalid={Boolean(error)} className="focus-ring block w-full text-xs file:mr-3 file:min-h-10 file:rounded-sm file:border-0 file:bg-ink file:px-4 file:text-xs file:font-semibold file:text-paper" id="payment-proof" onChange={(event) => onChange(event.target.files?.[0] ?? null)} required type="file" />
      )}
      {error && <p className="text-xs text-berry" id="payment-proof-error" role="alert">{error}</p>}
    </section>
  );
}