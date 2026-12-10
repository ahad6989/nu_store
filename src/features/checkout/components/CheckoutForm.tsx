import { ArrowRight } from 'lucide-react';
import { deliveryCities } from '../../../config/delivery';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import { useCart } from '../../cart/hooks/useCart';
import PaymentInstructions from '../../payments/components/PaymentInstructions';
import PaymentMethodSelector from '../../payments/components/PaymentMethodSelector';
import CheckoutSummary from './CheckoutSummary';
import FormField from './FormField';
import { useCheckout } from '../hooks/useCheckout';

export default function CheckoutForm() {
  const { items, total } = useCart();
  const { values, errors, paymentMethod, setPaymentMethod, isSubmitting, submitError, updateField, submit } = useCheckout();

  return (
    <form className="mt-8 grid gap-8 md:grid-cols-[1fr_340px] md:gap-12" noValidate onSubmit={submit}>
      <div className="grid content-start gap-8">
        <section>
          <h2 className="display-title mb-5 text-[30px]">Delivery details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField error={errors.name} id="customer-name" label="Full name">
              <Input autoComplete="name" id="customer-name" onChange={(event) => updateField('name', event.target.value)} value={values.name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'customer-name-error' : undefined} />
            </FormField>
            <FormField error={errors.phone} hint="Use 03xx xxxxxxx or +92 3xx xxxxxxx." id="customer-phone" label="Mobile number">
              <Input autoComplete="tel" id="customer-phone" inputMode="tel" onChange={(event) => updateField('phone', event.target.value)} placeholder="0300 1234567" type="tel" value={values.phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'customer-phone-error customer-phone-hint' : 'customer-phone-hint'} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField error={errors.address} id="customer-address" label="Delivery address">
                <Textarea autoComplete="street-address" id="customer-address" onChange={(event) => updateField('address', event.target.value)} rows={3} value={values.address} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'customer-address-error' : undefined} />
              </FormField>
            </div>
            <FormField error={errors.city} id="customer-city" label="City">
              <select className="focus-ring min-h-12 w-full rounded-sm border border-[#d6cec3] bg-[#fbf9f5] px-3 text-sm" id="customer-city" onChange={(event) => updateField('city', event.target.value)} value={values.city} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'customer-city-error' : undefined}>
                <option value="">Choose a city</option>
                {deliveryCities.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </FormField>
            <FormField id="customer-notes" label="Notes (optional)">
              <Input id="customer-notes" onChange={(event) => updateField('notes', event.target.value)} placeholder="Anything we should know?" value={values.notes} />
            </FormField>
          </div>
        </section>

        <section className="grid gap-4">
          <PaymentMethodSelector onChange={setPaymentMethod} value={paymentMethod} />
          <PaymentInstructions method={paymentMethod} />
        </section>
        {submitError && <p className="text-sm text-[#9c4e58]" role="alert">{submitError}</p>}
        <Button className="w-full sm:w-auto" disabled={isSubmitting || items.length === 0} type="submit">
          {isSubmitting ? 'Placing order…' : 'Place order'} <ArrowRight size={16} />
        </Button>
      </div>

      <aside className="md:pt-1"><CheckoutSummary items={items} total={total} /></aside>
    </form>
  );
}