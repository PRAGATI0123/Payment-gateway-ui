# Payment Gateway UI

A payment page made with React and TypeScript. You enter card details and an amount, the payment goes to a fake (mock) payment gateway, and the app shows whether it was successful, failed or timed out. Failed payments can be retried, and every payment is saved in a transaction history.

There is no real backend. The gateway is a function in the frontend that waits a little and then returns a random result, so every situation (success, failure, slow response) can be tested.

**Live demo:** https://pragati-payment-gateway-demo.vercel.app/

**Repository:** https://github.com/PRAGATI0123/Payment-gateway-ui

## Screenshots

### Payment form
![Payment form](docs/screenshots/01-payment-form.png)

### Processing
After 3 seconds a "taking longer than usual" message is shown.

![Processing](docs/screenshots/02-processing.png)

### Success
![Payment successful](docs/screenshots/06-success.png)

### Failed (can retry)
![Payment failed](docs/screenshots/04-failed-with-retry.png)

### Timed out
![Payment timed out](docs/screenshots/03-timeout.png)

### Failed after 3 attempts
The Retry button is disabled and a final message is shown.

![Final failure](docs/screenshots/05-final-failure.png)

### Transaction history and details
![Transaction history](docs/screenshots/07-transaction-history.png)

![Transaction details](docs/screenshots/08-transaction-details.png)

### Mobile (375px)
<p>
  <img src="docs/screenshots/09-mobile-form.png" alt="Mobile payment form" width="300" />
  <img src="docs/screenshots/10-mobile-success.png" alt="Mobile success screen" width="300" />
</p>

## Features

- Card number is formatted while typing (`4242 4242 4242 4242`) and the card type (Visa, Mastercard, Amex) is detected from the first digits
- Live card preview that updates as you type
- Validation for every field. Errors show after you leave a field, and the Pay button stays disabled until the form is valid
- Expiry date must not be in the past. CVV is 3 digits (4 for Amex)
- INR and USD, with the amount shown in the right format (₹1,500.00 / $1,500.00)
- Clear states: processing, success, failed and timed out
- Request is cancelled if the gateway does not answer within 6 seconds
- Retry with the same transaction ID, up to 3 attempts in total
- Transaction history saved in localStorage, with a details view for each payment
- Works on mobile and desktop, and can be used with only the keyboard

## Tech used

- React 19 + TypeScript
- Vite
- Zustand (state management, with `persist` for localStorage)
- Plain CSS

## How to run it

You need Node.js 20.19 or newer.

```bash
git clone https://github.com/PRAGATI0123/Payment-gateway-ui.git
cd Payment-gateway-ui
npm install
npm run dev
```

Then open http://localhost:5173 in the browser.

Other commands:

```bash
npm run build     # type check and make a production build in dist/
npm run preview   # run the production build locally
```

## Testing the different results

The mock gateway picks a result at random:

| Result | Chance | Time |
|---|---|---|
| Success | 60% | about 2 seconds |
| Failed (insufficient funds, card declined, limit exceeded) | 25% | about 2 seconds |
| Slow response | 15% | 8 seconds, so the app times out at 6 seconds |

Just make a few payments to see all of them. To get one result every time, run one of these in the browser console before clicking Pay:

```js
Math.random = () => 0.1   // success
Math.random = () => 0.7   // failed
Math.random = () => 0.9   // timeout
```

To see the network error, turn on "Offline" in the DevTools Network tab and click Pay.

Any card number with the right length works, for example `4242 4242 4242 4242` (Visa), `5105 1051 0510 5100` (Mastercard) or `3782 8224 6310 005` (Amex).

## Project structure

```
src/
  components/   UI pieces (form, card preview, status screens, history)
  hooks/        usePaymentForm, usePayment, useTransactionHistory and small helpers
  services/     mockGateway.ts - the fake payment API
  store/        paymentStore.ts - Zustand store
  types/        TypeScript types
  utils/        card formatting, validation, currency and date helpers
```

The components only show things. Validation, formatting and payment logic are in `utils` and `hooks`, so they can be changed or tested without touching the UI.

## How it works

1. `usePaymentForm` keeps the form values, formats them and checks them.
2. When you click Pay, `usePayment` creates a transaction ID with `crypto.randomUUID()` and saves the transaction as "processing" in the store.
3. It calls `processPayment()` from the mock gateway together with an `AbortController`. If there is no answer in 6 seconds the request is aborted and the payment is marked as timed out.
4. The result is saved in the store, and the status screen shows it.
5. On Retry the same payment data and the same transaction ID are sent again, and the attempt count goes up. After 3 attempts Retry is disabled.

## Assumptions

- There is no real payment API, so the gateway is mocked in the frontend as the assignment allows.
- Card numbers are only checked for type and length. A Luhn check was not asked for, so it is not added.
- Accepted cards are Visa (starts with 4), Mastercard (51-55 or 2221-2720) and Amex (34 or 37). Visa and Mastercard need 16 digits, Amex needs 15.
- A card is valid until the end of its expiry month, so a card expiring this month is still accepted.
- The amount must be more than 0 and at most 1,000,000, with up to 2 decimal places.
- "Max 3 retries" is taken as 3 attempts in total (the first try plus 2 retries).
- A retry is treated as the same transaction: it keeps the same ID and stays as one row in the history.
- For safety, the full card number and CVV are never stored. The history only keeps the last 4 digits and the card type.
- If the page is closed while a payment is processing, that payment is shown as timed out (interrupted) the next time the app is opened, because its real result is unknown.
- Network errors (browser offline) are shown as a failed payment and can be retried.
- Browser card autofill is turned off and the page shows a "demo project" notice, because this is a demo and real card details should never be typed into it.

## What is not done

- No real backend or payment provider.
- No automated tests. Everything was tested by hand in the browser at 375px and 1280px, including keyboard-only use.
