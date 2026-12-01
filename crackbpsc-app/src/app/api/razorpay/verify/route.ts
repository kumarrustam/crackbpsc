import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function sbSelect(table: string, query: string): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return res.json();
}

async function sbInsert(table: string, payload: Record<string, any>): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  return res.json();
}

async function sbUpdate(table: string, query: string, payload: Record<string, any>): Promise<any> {
  await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    method: 'PATCH',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(payload),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body: any = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing payment verification details' },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: 'Server payment configuration missing' },
        { status: 500 }
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    const orders = await sbSelect(
      'payment_orders',
      `razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&select=*`
    );
    const order = Array.isArray(orders) ? orders[0] : orders;

    if (!order) {
      return NextResponse.json(
        { error: 'Payment order not found' },
        { status: 404 }
      );
    }

    if (order.status === 'paid') {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        orderId: razorpay_order_id,
      });
    }

    await sbUpdate(
      'payment_orders',
      `razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}`,
      {
        status: 'paid',
        razorpay_payment_id,
        razorpay_signature,
        paid_at: new Date().toISOString(),
      }
    );

    const now = new Date();

    if (order.order_type === 'single_test' && order.target_id) {
      const tests = await sbSelect(
        'tests',
        `id=eq.${encodeURIComponent(order.target_id)}&select=*`
      );
      const test = Array.isArray(tests) ? tests[0] : tests;
      const hours = Number(order.single_duration_hours || test?.duration_hours || 720);
      const expiresAt = new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();

      await sbInsert('user_passes', {
        user_id: order.user_id,
        user_email: order.user_email,
        pass_name: test?.title || order.test_title || 'Single Test Pass',
        plan_type: 'single_test',
        test_ids: [order.target_id],
        expires_at: expiresAt,
        is_active: true,
        payment_order_id: razorpay_order_id,
      });
    } else if (order.target_id) {
      const plans = await sbSelect(
        'pass_plans',
        `id=eq.${encodeURIComponent(order.target_id)}&select=*`
      );
      const plan = Array.isArray(plans) ? plans[0] : plans;

      if (plan) {
        const hours = Number(plan.duration_hours || 720);
        const expiresAt = new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();

        await sbInsert('user_passes', {
          user_id: order.user_id,
          user_email: order.user_email,
          pass_name: plan.name || 'Premium Pass',
          exam_scope: plan.exam_scope || 'all',
          plan_type: plan.plan_type || 'combo',
          exam_ids: plan.exam_ids || [],
          test_ids: plan.test_ids || [],
          subject_tags: plan.subject_tags || [],
          category_tags: plan.category_tags || [],
          expires_at: expiresAt,
          is_active: true,
          payment_order_id: razorpay_order_id,
        });
      }
    }

    if (order.coupon_code) {
      const coupons = await sbSelect(
        'coupons',
        `code=eq.${encodeURIComponent(order.coupon_code)}&select=*`
      );
      const coupon = Array.isArray(coupons) ? coupons[0] : coupons;
      if (coupon?.id) {
        await sbUpdate(
          'coupons',
          `id=eq.${encodeURIComponent(coupon.id)}`,
          { used_count: Number(coupon.used_count || 0) + 1 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });
  } catch (err: any) {
    console.error('Razorpay verify error:', err);
    return NextResponse.json(
      { error: err?.message || 'Verification failed' },
      { status: 500 }
    );
  }
}


    
