import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
async function sbSelect(table: string, query: string): Promise<any[]> {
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

async function sbUpdate(table: string, query: string, payload: Record<string, any>) {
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
        { error: 'Razorpay secret key missing' },
        { status: 500 }
      );
    }

    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    const orders = await sbSelect(
      'payment_orders',
      `razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&limit=1`
    );
    const order = Array.isArray(orders) && orders.length > 0 ? orders : null;

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.status === 'paid') {
      return NextResponse.json({ success: true, alreadyActivated: true });
    }

    const now = new Date();
    let expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    let accessScope = 'all_tests';
    let examScope = 'all_exams';
    let unlockedExamIds: string[] = [];
    let unlockedTestIds: string[] = [];
    let unlockedSubjects: string[] = [];
    let unlockedCategories: string[] = [];
    let planId: string | null = null;
    let planName = 'Single Test Pass (24 Hrs)';

    if (order.order_type === 'single_test') {
      accessScope = 'single_test';
      unlockedTestIds = [String(order.target_id)];
      const rules = await sbSelect(
        'test_pricing_rules',
        `test_id=eq.${encodeURIComponent(order.target_id)}&limit=1`
      );
      const rule = Array.isArray(rules) && rules.length > 0 ? rules : null;
      const hours = Number(rule?.single_duration_hours ?? 24);
      expiresAt = new Date(now.getTime() + hours * 60 * 60 * 1000);
      planName = rule?.test_title
        ? `${rule.test_title} (${hours}h)`
        : `Single Test (${hours}h)`;
    } else {
      const plans = await sbSelect(
        'pass_plans',
        `id=eq.${encodeURIComponent(order.target_id)}&limit=1`
      );
      const plan = Array.isArray(plans) && plans.length > 0 ? plans : null;
      if (plan) {
        planId = plan.id;
        planName = plan.name;
        examScope = plan.exam_scope || 'all_exams';
        accessScope = plan.plan_type || 'all_tests';
        unlockedExamIds = Array.isArray(plan.exam_ids) ? plan.exam_ids : [];
        unlockedTestIds = Array.isArray(plan.test_ids) ? plan.test_ids : [];
        unlockedSubjects = Array.isArray(plan.subject_tags) ? plan.subject_tags : [];
        unlockedCategories = Array.isArray(plan.category_tags) ? plan.category_tags : [];
        const hours = Number(plan.duration_hours || 720);
        expiresAt = new Date(now.getTime() + hours * 60 * 60 * 1000);
      }
    }

    await sbInsert('user_subscriptions', {
      user_id: order.user_id,
      user_email: order.user_email,
      exam_scope: examScope,
      access_scope: accessScope,
      unlocked_exam_ids: unlockedExamIds,
      unlocked_test_ids: unlockedTestIds,
      unlocked_subjects: unlockedSubjects,
      unlocked_categories: unlockedCategories,
      plan_id: planId,
      plan_name: planName,
      amount_paid: order.amount,
      coupon_used: order.coupon_code,
      razorpay_order_id,
      razorpay_payment_id,
      status: 'active',
      starts_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    });

    await sbUpdate(
      'payment_orders',
      `razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}`,
      {
        status: 'paid',
        razorpay_payment_id,
      }
    );

    if (order.coupon_code) {
      const coupons = await sbSelect(
        'pass_coupons',
        `code=eq.${encodeURIComponent(order.coupon_code)}&limit=1`
      );
      const coupon = Array.isArray(coupons) && coupons.length > 0 ? coupons : null;
      if (coupon) {
        await sbUpdate(
          'pass_coupons',
          `id=eq.${encodeURIComponent(coupon.id)}`,
          { used_count: Number(coupon.used_count || 0) + 1 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      planName,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Verification failed' },
      { status: 500 }
    );
  }
}

