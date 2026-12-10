import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { useCart } from '../../cart/hooks/useCart';
import CheckoutForm from '../components/CheckoutForm';

export default function CheckoutPage() {
  const { items } = useCart();
  return (
    <section className="page-shell pb-16 pt-10 md:pt-14">
      <p className="mb-2 text-[10px] font-semibold uppercase text-sage">Almost yours</p>
      <h1 className="display-title text-[46px] leading-none">Checkout</h1>
      {items.length === 0 ? (
        <div className="mt-8 border-y border-[#ded7cd] py-10 text-center">
          <p className="text-sm text-[#766a60]">Your bag is empty.</p>
          <Link className="mt-5 inline-block" to="/"><Button>Browse chocolates</Button></Link>
        </div>
      ) : <CheckoutForm />}
    </section>
  );
}