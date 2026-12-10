import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { useCart } from '../hooks/useCart';
import CartItemRow from '../components/CartItemRow';
import CartSummary from '../components/CartSummary';
import WhatsAppOrderButton from '../../whatsapp/components/WhatsAppOrderButton';
import { ArrowRight } from 'lucide-react';

export default function CartPage() {
  const { items, total } = useCart();
  return (
    <section className="page-shell pb-16 pt-10 md:pt-14">
      <p className="mb-2 text-[10px] font-semibold uppercase text-sage">Your selection</p>
      <h1 className="display-title text-[46px] leading-none">Shopping bag</h1>
      {items.length === 0 ? (
        <div className="mt-10 border-y border-[#ded7cd] py-12 text-center">
          <p className="display-title text-[30px]">Your bag is waiting.</p>
          <p className="mt-2 text-sm text-[#766a60]">Explore the collection and find a favourite.</p>
          <Link className="mt-6 inline-block" to="/"><Button>Browse chocolates</Button></Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-8 md:grid-cols-[1fr_320px] md:gap-12">
          <div>{items.map((item) => <CartItemRow key={`${item.product.id}-${item.packSize}`} item={item} />)}</div>
          <div className="flex flex-col gap-3 md:pt-5">
            <CartSummary total={total} />
            <Link className="focus-ring button-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 text-sm font-semibold" to="/checkout">Continue to checkout <ArrowRight size={16} /></Link>
            <WhatsAppOrderButton />
          </div>
        </div>
      )}
    </section>
  );
}