import { NextRequest, NextResponse } from 'next/server';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function sbSelect(table: string, query: string) {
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

async function sbInsert(table: string, payload: Record<string, any>) {
  await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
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
    const body = await req.json();
    const {
      orderType = 'plan',
      planId,
      testId,
      testTitle,
      couponCode,
      userId,
      userEmail,
    } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'कृपया पहले लॉगिन करें (Login required)' },
        { status: 401 }
      );
    }

    let finalAmount = 0;
    let itemTitle = '';
    let targetId = '';

    // 1. डेटाबेस से असली कीमत निकालें
    if (orderType === 'single_test') {
      targetId = String(testId || '');
      const rules = await sbSelect(
        'test_pricing_rules',
        `test_id=eq.${encodeURIComponent(targetId)}&is_active=eq.true&limit=1`
      );
      const rule = rules?.[0];

      if (rule) {
        finalAmount = Number(rule.single_price ?? 1);
        itemTitle = rule.test_title || testTitle || 'Single Test (24 Hrs)';
      } else {
        const settings = await sbSelect(
          'pass_settings',
          `key=eq.default_single_test_price&limit=1`
        );
        finalAmount = Number(settings?.[0]?.value ?? 1);
        itemTitle = testTitle || 'Single Test (24 Hrs)';
      }
    } else {
      targetId = String(planId || '');
      const plans = await sbSelect(
        'pass_plans',
        `id=eq.${encodeURIComponent(targetId)}&is_active=eq.true&limit=1`
      );
      const plan = plans?.[0];

      if (!plan) {
        return NextResponse.json(
          { error: 'यह प्लान अभी उपलब्ध नहीं है' },
          { status: 404 }
        );
      }
      finalAmount = Number(plan.price);
      itemTitle = plan.name;
    }

    // 2. कूपन कोड चेक करें
    let appliedCoupon: string | null = null;
    if (couponCode && couponCode.trim()) {
      const cleanCode = couponCode.trim().toUpperCase();
      const coupons = await sbSelect(
        'pass_coupons',
        `code=eq.${encodeURIComponent(cleanCode)}&is_active=eq.true&limit=1`
      );
      const coupon = coupons?.[0];

      if (coupon) {
        const now = new Date();
        const notExpired = !coupon.expires_at || new Date(coupon.expires_at) > now;
        const underLimit = (coupon.used_count || 0) < (coupon.max_uses || 1000);
        const meetsMin = finalAmount >= (coupon.min_amount || 0);

        if (notExpired && underLimit && meetsMin) {
          if (coupon.discount_type === 'percent') {
            finalAmount = Math.max(
              1,
              Math.round(finalAmount - (finalAmount * coupon.discount_value) / 100)
            );
          } else {
            finalAmount = Math.max(1, finalAmount - coupon.discount_value);
          }
          appliedCoupon = cleanCode;
        }
      }
    }

    // 3. Razorpay Order बनाएं
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Razorpay Keys Vercel में सेट नहीं हैं' },
        { status: 500 }
      );
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://razorpay.com', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(finalAmount * 100),
        currency: 'INR',
        receipt: `bpsc_${Date.now()}`,
        notes: {
          orderType,
          targetId,
          userId,
          itemTitle,
        },
      }),
    });

    const rzpOrder = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: rzpOrder?.error?.description || 'Razorpay order failed' },
        { status: 500 }
      );
    }

    // 4. Supabase में ऑर्डर रिकॉर्ड सेव करें
    await sbInsert('payment_orders', {
      user_id: userId,
      user_email: userEmail || null,
      order_type: orderType,
      target_id: targetId,
      coupon_code: appliedCoupon,
      razorpay_order_id: rzpOrder.id,
      amount: finalAmount,
      status: 'created',
    });

    return NextResponse.json({
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
      itemTitle,
      finalAmount,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

