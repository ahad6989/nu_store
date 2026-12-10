# nü Store SRS Addendum: Delivery Areas and Payment Settings

Date: 10 December 2026  
Applies to: nü Online Store SRS v1.0  
Change type: Additive requirements; does not replace the original DOCX.

## Delivery by distance

- The customer selects Islamabad or Rawalpindi, then selects an enabled delivery area for that city.
- Islamabad is selected by default. Area names and distances are maintained by the admin; no real area distance or price is assumed by this addendum.
- The admin can add, edit, enable, disable, and delete delivery areas. Each area contains its city, name, distance in kilometres, and enabled state.
- The admin configures a non-negative base fee and a non-negative rate per kilometre. Until both values are configured, orders cannot be submitted.
- The server calculates the delivery fee as `base fee + (distance in kilometres × rate per kilometre)`, rounds it to the currency precision, and calculates the final total as `subtotal + delivery fee`.
- Checkout displays the subtotal, delivery fee, and final total. The WhatsApp message and admin order detail display the selected area and delivery fee.
- Each order stores a snapshot of its subtotal, delivery fee, area name, and distance. Existing orders are preserved and receive a zero delivery fee during migration.

## Payment method settings

- The admin can enable or disable bank transfer, JazzCash, and Easypaisa independently.
- For each method, the admin can set the account title, account number and/or IBAN, and payment instructions.
- Checkout displays only enabled methods and their configured details. Customers can copy a displayed value.
- Only the admin can change payment settings. The public can read enabled payment methods only.
- No placeholder account values are seeded. Payment methods remain disabled until configured by the admin.

## Cart confirmation

- Adding a product displays a small, non-blocking notice with the product name and a link to the cart. It dismisses automatically and can be closed manually.

## Data and security notes

- Delivery areas, delivery settings, and payment method settings are protected by Row Level Security.
- Public order creation validates the selected area and recalculates product prices, subtotal, delivery fee, and total on the server.
- This change does not add card payments, automatic WhatsApp alerts, or delivery rates/areas not provided by the owner.