import Card from '../../../components/ui/Card';
import { formatCurrency } from '../../../lib/formatCurrency';

interface CartSummaryProps {
  total: number;
}

export default function CartSummary({ total }: CartSummaryProps) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="display-title text-[28px]">Your total</h2>
      <div className="mt-5 flex items-center justify-between border-t border-[#e2dcd2] pt-4 text-sm">
        <span>Subtotal <span className="text-[#8b7f74]">(sample prices)</span></span>
        <span className="font-semibold">{formatCurrency(total)}</span>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#766a60]">Delivery charges are not included in this preview.</p>
    </Card>
  );
}