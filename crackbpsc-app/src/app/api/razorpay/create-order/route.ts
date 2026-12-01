
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let finalAmount = 0;
    let itemTitle = '';
    let targetId = '';

    
    if (orderType === 'single_test') {
      targetId = String(testId || '');
      const { data: rule } = await supabase
        .from('test_pricing_rules')
        .select('*')
        .eq('test_id', targetId)
        .eq('is_active', true)
        .maybeSingle();

      if (rule) {
        finalAmount = Number(rule.single_price ?? 1);
        itemTitle = rule.test_title || testTitle || 'Single Test (24 Hrs)';
      } else {
        const { data: setting } = await supabase
          .from('pass_settings')
          .select('value')
          .eq('key', 'default_single_test_price')
          .maybeSingle();
        finalAmount = Number(setting?.value ?? 1);
        itemTitle = testTitle || 'Single Test (24 Hrs)';
      }
    } else {
      targetId = String(planId || '');
      const { data: plan, error: planErr } = await supabase
        .from('pass_plans')
        .select('*')
        .eq('id', targetId)
        .eq('is_active', true)
        .single();

      if (planErr || !plan) {
        return NextResponse.json(
          { error: 'यह प्लान अभी उपलब्ध नहीं है' },
          { status: 404 }
        );
      }
      finalAmount = Number(plan.price);
      itemTitle = plan.name;
    }
    let appliedCoupon: string | null = null;
    if (couponCode && couponCode.trim()) {
      const cleanCode = couponCode.trim().toUpperCase();
      const { data: coupon } = await supabase
        .from('pass_coupons')
        .select('*')
        .eq('code', cleanCode)
        .eq('is_active', true)
        .maybeSingle();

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

  
    await supabase.from('payment_orders').insert({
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

