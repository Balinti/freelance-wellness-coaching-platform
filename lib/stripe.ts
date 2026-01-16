import Stripe from 'stripe'

let stripeClient: Stripe | null = null

export function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY

  if (!secretKey) {
    console.warn('Stripe not configured')
    return null
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: '2025-12-15.clover',
      typescript: true,
    })
  }

  return stripeClient
}

export function isStripeAvailable(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

export function getPublishableKey(): string | null {
  return process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || null
}

export function getCorePriceId(): string | null {
  return process.env.NEXT_PUBLIC_STRIPE_CORE_PRICE_ID || null
}

export function getPlusPriceId(): string | null {
  return process.env.NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID || null
}
