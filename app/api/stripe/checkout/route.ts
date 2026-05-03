import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Initialize Stripe with placeholder if not set
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-04-22.dahlia',
})

export async function POST(request: NextRequest) {
  try {
    const { priceId, isAnnual } = await request.json()

    // Get current user session
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )
    
    const { data: { session } } = await supabase.auth.getSession()
    
    // If not logged in, we could redirect to login, but for now we'll allow anonymous checkouts 
    // or return a 401. Let's return 401 so the UI can prompt for login.
    if (!session) {
      return NextResponse.json({ error: 'Please log in to subscribe' }, { status: 401 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Create Checkout Sessions from body params.
    const checkoutSession = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: priceId === 'pro' ? 'ChessMind PRO' : 'ChessMind TEAM',
              description: isAnnual ? 'Annual subscription' : 'Monthly subscription',
            },
            unit_amount: priceId === 'pro' ? (isAnnual ? 790 : 990) : (isAnnual ? 1990 : 2490),
            recurring: {
              interval: isAnnual ? 'year' : 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${appUrl}/profile/me?success=true`,
      cancel_url: `${appUrl}/pricing?canceled=true`,
      client_reference_id: session.user.id,
      customer_email: session.user.email,
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (err: any) {
    console.error('Stripe checkout error:', err)
    return NextResponse.json({ error: err.message }, { status: err.statusCode || 500 })
  }
}
