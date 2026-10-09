import { loadStripe } from "@stripe/stripe-js";

const stripePromises = new Map();

export const getStripe = (stripeAccount = null, publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) => {
  const contexto = `${publishableKey}:${stripeAccount || 'fixly'}`;
  if (!stripePromises.has(contexto)) {
    stripePromises.set(contexto, stripeAccount
      ? loadStripe(publishableKey, { stripeAccount })
      : loadStripe(publishableKey));
  }
  return stripePromises.get(contexto);
};
