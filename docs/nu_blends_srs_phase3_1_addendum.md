# nü Store SRS Addendum: Delivery Areas and Payment Settings

Date: 10 December 2026  
Applies to: nü Online Store SRS v1.0  
Change type: Additive requirements; does not replace the original DOCX.

## Delivery by distance

- The customer selects Islamabad or Rawalpindi, then selects an enabled delivery area for that city.
- Islamabad is selected by default. Area names and distances are maintained by the admin; no real area distance or price is assumed by this addendum.
- The admin can add, edit, enable, disable, and delete delivery areas. Each area contains its city, name, distance in kilometres, and enabled state.
- The admin configures a non-negative base fee and a non-negative rate per kilometre. Until both values are configured, orders cannot be submitted.
- The admin configures a fixed fee, the included distance in kilometres, and the additional fee per kilometre. The server charges the fixed fee through the configured distance cutoff, then adds the per-kilometre fee only for distance beyond the cutoff. It rounds the fee to currency precision and calculates the final total as `subtotal + delivery fee`. Current defaults are Rs 250 through 6 km, then Rs 50 per additional kilometre.
- Checkout displays the subtotal, delivery fee, and final total. The WhatsApp message and admin order detail display the selected area and delivery fee.
- Each order stores a snapshot of its subtotal, delivery fee, area name, and distance. Existing orders are preserved and receive a zero delivery fee during migration.

## Payment method settings

- The admin can enable or disable bank transfer, JazzCash, and Easypaisa independently.
- For each method, the admin can set the account title, account number and/or IBAN, and payment instructions.
- Checkout displays only enabled methods and their configured details. Customers can copy a displayed value.
- For bank transfer, JazzCash, and Easypaisa, checkout requires a payment screenshot before order submission. Cash on delivery does not require a screenshot. Supported images are stored in a private bucket and linked to the order's payment record.
- Only the admin can read uploaded payment screenshots; the public can upload a proof image but cannot list or download payment proofs.
- Only the admin can change payment settings. The public can read enabled payment methods only.
- No placeholder account values are seeded. Payment methods remain disabled until configured by the admin.

## Cart confirmation

- Adding a product displays a small, non-blocking notice with the product name and a link to the cart. It dismisses automatically and can be closed manually.

## WhatsApp contact settings

- The admin can set and enable one WhatsApp ordering number in the private admin panel.
- The public can read the number only while it is enabled. The cart opens a `wa.me` link to that number with the order message prefilled.
- The customer sends the message to confirm the order. This does not send an automatic WhatsApp alert or connect the WhatsApp Business Platform.
- If no number is enabled, the cart explains that WhatsApp ordering is unavailable and does not create a WhatsApp order.

## Order IDs and text summaries

- Every order receives a sequential numeric display ID beginning at 1 for a new store. Existing orders are assigned IDs in creation order, and future IDs continue after the latest assigned value.
- The database UUID remains the internal relational key; the sequential display ID is shown to customers and admins.
- After a website order succeeds, the server refreshes one private `order history.xlsx` workbook from all saved orders. The workbook contains exactly these columns: ID, Name, Address, Product, and Amount.
- The admin can refresh and download that shared workbook from the Orders panel. It is not downloaded separately for each customer.

## Data and security notes

- Delivery areas, delivery settings, and payment method settings are protected by Row Level Security.
- Public order creation validates the selected area and recalculates product prices, subtotal, delivery fee, and total on the server.
- This change does not add card payments, automatic WhatsApp alerts, or delivery rates/areas not provided by the owner.