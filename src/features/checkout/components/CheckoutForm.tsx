import { ArrowRight } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import { useCart } from '../../cart/hooks/useCart';
import PaymentInstructions from '../../payments/components/PaymentInstructions';
import PaymentMethodSelector from '../../payments/components/PaymentMethodSelector';
import CheckoutSummary from './CheckoutSummary';
import FormField from './FormField';
import { useCheckout } from '../hooks/useCheckout';
import DeliveryAreaSelector from '../../delivery/components/DeliveryAreaSelector';
import { useDeliveryQuote } from '../../delivery/hooks/useDeliveryQuote';
import PaymentProofUpload from './PaymentProofUpload';

export default function CheckoutForm() {
  const { items, total: subtotal } = useCart();
  const { values, errors, paymentMethod, setPaymentMethod, paymentProofFile, setPaymentProofFile, isSubmitting, submitError, updateField, submit, enabledTransfers, paymentSettingsError } = useCheckout();
  const { quote, isLoading: isQuoteLoading, error: quoteError } = useDeliveryQuote(values.areaId);
  const total = subtotal + (quote?.deliveryFee ?? 0);

  return (
    <form className="mt-8 grid gap-8 md:grid-cols-[1fr_340px] md:gap-12" noValidate onSubmit={submit}>
      <div className="grid content-start gap-8">
        <section>
          <h2 className="display-title mb-5 text-[30px]">Delivery details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField error={errors.name} id="customer-name" label="Full name" required>
              <Input autoComplete="name" id="customer-name" onChange={(event) => updateField('name', event.target.value)} required value={values.name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'customer-name-error' : undefined} />
            </FormField>
            <FormField error={errors.phone} hint="Use 03xx xxxxxxx or +92 3xx xxxxxxx." id="customer-phone" label="Mobile number" required>
              <Input autoComplete="tel" id="customer-phone" inputMode="tel" onChange={(event) => updateField('phone', event.target.value)} placeholder="0300 1234567" required type="tel" value={values.phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'customer-phone-error customer-phone-hint' : 'customer-phone-hint'} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField error={errors.address} id="customer-address" label="Delivery address" required>
                <Textarea autoComplete="street-address" id="customer-address" onChange={(event) => updateField('address', event.target.value)} required rows={3} value={values.address} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'customer-address-error' : undefined} />
              </FormField>
            </div>
            <div className="sm:col-span-2"><DeliveryAreaSelector areaError={errors.areaId} areaId={values.areaId} city={values.city} onAreaChange={(areaId) => updateField('areaId', areaId)} onCityChange={(city) => { updateField('city', city); updateField('areaId', ''); }} /></div>
            <FormField id="customer-notes" label="Notes (optional)">
              <Input id="customer-notes" onChange={(event) => updateField('notes', event.target.value)} placeholder="Anything we should know?" value={values.notes} />
            </FormField>
          </div>
        </section>

        <section className="grid gap-4">
          <PaymentMethodSelector enabledTransfers={enabledTransfers} onChange={setPaymentMethod} value={paymentMethod} />
          <PaymentInstructions method={paymentMethod} setting={enabledTransfers.find((setting) => setting.method === paymentMethod)} />
          <PaymentProofUpload error={errors.paymentProof} file={paymentProofFile} method={paymentMethod} onChange={setPaymentProofFile} />
          {paymentSettingsError && <p className="text-[11px] text-[#81766b]" role="status">{paymentSettingsError}</p>}
        </section>
        {quoteError && <p className="text-sm text-[#9c4e58]" role="alert">{quoteError}</p>}
        {submitError && <p className="text-sm text-[#9c4e58]" role="alert">{submitError}</p>}
        <Button className="w-full sm:w-auto" disabled={isSubmitting || items.length === 0 || !quote || isQuoteLoading} type="submit">
          {isSubmitting ? 'Placing order…' : 'Place order'} <ArrowRight size={16} />
        </Button>
      </div>

      <aside className="md:pt-1"><CheckoutSummary deliveryFee={quote?.deliveryFee ?? null} items={items} subtotal={subtotal} total={total} /></aside>
    </form>
  );
}