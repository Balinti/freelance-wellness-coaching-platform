import { NextRequest, NextResponse } from 'next/server'
import { getStripeClient } from '@/lib/stripe'
import { getAdminSupabaseClient } from '@/lib/supabase/admin'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const stripe = getStripeClient()

  if (!stripe) {
    console.warn('Stripe not configured, webhook ignored')
    return NextResponse.json({ received: true })
  }

  const body = await request.text()
  const signature = request.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: Stripe.Event

  try {
    // Verify signature if webhook secret is configured
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } else {
      // Parse without verification (development mode)
      event = JSON.parse(body) as Stripe.Event
      console.warn('Webhook signature verification skipped - STRIPE_WEBHOOK_SECRET not set')
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  const supabase = getAdminSupabaseClient()

  if (!supabase) {
    console.error('Supabase not configured')
    return NextResponse.json({ received: true })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session

        const userId = session.metadata?.user_id
        const tier = session.metadata?.tier || 'core'

        if (!userId) {
          console.error('No user_id in checkout session metadata')
          break
        }

        // Create or update purchase record
        await supabase.from('purchases').upsert(
          {
            user_id: userId,
            stripe_checkout_session_id: session.id,
            price_id: session.metadata?.price_id || null,
            amount_total: session.amount_total,
            currency: session.currency || 'usd',
            status: 'completed',
          },
          { onConflict: 'stripe_checkout_session_id' }
        )

        // Create or update subscription record (for entitlement tracking)
        await supabase.from('subscriptions').upsert(
          {
            user_id: userId,
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.id, // Using session ID for one-time payments
            status: 'active',
            price_id: session.metadata?.price_id || null,
            current_period_end: null, // One-time payment, no period
          },
          { onConflict: 'user_id' }
        )

        // Create or update enrollment
        const checkinCredits = tier === 'plus' ? 6 : tier === 'core' ? 2 : 0

        // Get the desk-pain-reset program ID
        const { data: program } = await supabase
          .from('programs')
          .select('id')
          .eq('slug', 'desk-pain-reset')
          .single()

        if (program) {
          await supabase.from('enrollments').upsert(
            {
              user_id: userId,
              program_id: program.id,
              tier,
              starts_on: new Date().toISOString().split('T')[0],
              checkin_credits: checkinCredits,
            },
            { onConflict: 'user_id,program_id' }
          )
        }

        console.log(`Checkout completed for user ${userId}, tier: ${tier}`)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription

        // Find user by stripe customer ID
        const { data: existingSub } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', subscription.customer as string)
          .single()

        if (existingSub) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const subData = subscription as any
          const periodEnd = subData.current_period_end
          await supabase
            .from('subscriptions')
            .update({
              status: subscription.status,
              current_period_end: periodEnd
                ? new Date(periodEnd * 1000).toISOString()
                : null,
            })
            .eq('user_id', existingSub.user_id)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        const { data: existingSub } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', subscription.customer as string)
          .single()

        if (existingSub) {
          await supabase
            .from('subscriptions')
            .update({ status: 'canceled' })
            .eq('user_id', existingSub.user_id)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
  } catch (error) {
    console.error('Error processing webhook:', error)
    // Still return 200 to acknowledge receipt
  }

  return NextResponse.json({ received: true })
}
