import { NextResponse } from "next/server";

const SB_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SB_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ""
).trim();

const headers = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

export async function GET() {
  if (!SB_URL || !SB_KEY) {
    return NextResponse.json(
      { passes: [], plans: [], coupons: [], error: "Missing Supabase env vars" },
      { status: 500 }
    );
  }
  
  try {
    const [pRes, plRes, cRes, sRes] = await Promise.all([
      fetch(`${SB_URL}/rest/v1/user_passes?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
      fetch(`${SB_URL}/rest/v1/pass_plans?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
      fetch(`${SB_URL}/rest/v1/coupons?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
      fetch(`${SB_URL}/rest/v1/pass_fee_settings?id=eq.1&select=*`, { headers, cache: "no-store" }),
    ]);

    const passes = pRes.ok ? await pRes.json() : [];
    const plans = plRes.ok ? await plRes.json() : [];
    const coupons = cRes.ok ? await cRes.json() : [];
    const sRows = sRes.ok ? await sRes.json() : [];
    const settings = Array.isArray(sRows) && sRows.length > 0 ? sRows[0] : null;

    return NextResponse.json({
      passes,
      plans,
      coupons,
      settings,
      feeSettings: settings
        ? {
            form_fee_enabled: Boolean(settings.platform_fee_enabled),
            form_fee_amount: Number(settings.platform_fee || 0),
            gst_enabled: Boolean(settings.gst_enabled),
            gst_percent: Number(settings.gst_percent || 18),
          }
        : undefined,
      debug: !plRes.ok ? await plRes.text() : undefined,
    });

  } catch (e: any) {
    return NextResponse.json(
      { passes: [], plans: [], coupons: [], error: e?.message || "Fetch failed" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { table, payload } = await req.json();
  if (!SB_URL || !SB_KEY) {
    return NextResponse.json({ error: "Supabase URL/Key missing on Vercel" }, { status: 500 });
  }
  try {
    const res = await fetch(`${SB_URL}/rest/v1/${table}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { error: `Supabase error (${res.status}): ${text}` },
        { status: res.status }
      );
    }
    return NextResponse.json({ data: text ? JSON.parse(text) : [] });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Save failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { table, id, payload } = await req.json();
  if (!SB_URL || !SB_KEY) {
    return NextResponse.json({ error: "Supabase URL/Key missing" }, { status: 500 });
  }
  try {
    const res = await fetch(`${SB_URL}/rest/v1/${table}?id=eq.${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json({ error: `Supabase error (${res.status}): ${text}` }, { status: res.status });
    }
    return NextResponse.json({ data: text ? JSON.parse(text) : [] });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { table, id } = await req.json();
  if (!SB_URL || !SB_KEY) {
    return NextResponse.json({ error: "Supabase URL/Key missing" }, { status: 500 });
  }
  try {
    const res = await fetch(`${SB_URL}/rest/v1/${table}?id=eq.${id}`, {
      method: "DELETE",
      headers,
    });
    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json({ error: `Supabase error (${res.status}): ${text}` }, { status: res.status });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Delete failed" }, { status: 500 });
  }
}
