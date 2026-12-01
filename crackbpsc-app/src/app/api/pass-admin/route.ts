
import { NextResponse } from "next/server";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const headers = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

export async function GET() {
  try {
    const [pRes, plRes, cRes] = await Promise.all([
      fetch(`${SB_URL}/rest/v1/user_passes?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
      fetch(`${SB_URL}/rest/v1/pass_plans?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
      fetch(`${SB_URL}/rest/v1/coupons?select=*&order=created_at.desc`, { headers, cache: "no-store" }),
    ]);
    return NextResponse.json({
      passes: pRes.ok ? await pRes.json() : [],
      plans: plRes.ok ? await plRes.json() : [],
      coupons: cRes.ok ? await cRes.json() : [],
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { table, payload } = await req.json();
    const res = await fetch(`${SB_URL}/rest/v1/${table}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) return NextResponse.json({ error: text }, { status: res.status });
    return NextResponse.json({ data: text ? JSON.parse(text) : [] });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

