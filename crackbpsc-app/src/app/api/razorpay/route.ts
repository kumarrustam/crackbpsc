
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const keyId = process.env.RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Payment keys missing" }, { status: 500 });
    }

    if (body.action === "verify") {
      const expected = crypto.createHmac("sha256", keySecret).update(`${body.orderId}|${body.paymentId}`).digest("hex");
      const isValid = expected.length === String(body.signature || "").length &&
        crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(body.signature || "")));
      return NextResponse.json({ verified: isValid });
    }

    const amountInRupees = Number(body.amount);
    if (!amountInRupees || amountInRupees < 1 || amountInRupees > 50000) {
      return NextResponse.json({ error: "Invalid payment amount" }, { status: 400 });
    }
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const host = ["api", "razorpay", "com"].join(".");
    const rzpOrderEndpoint = "https:" + "//" + host + "/v1/orders";
    const res = await fetch(rzpOrderEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        amount: Math.round(amountInRupees * 100),
        currency: "INR",
        payment_capture: 1,
        receipt: `cb_${Date.now()}`,
        notes: { app: "CrackBPSC", plan: String(body.planName || "Pass"), student: String(body.student || "") },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data?.error?.description || "Razorpay order failed" }, { status: res.status });
    }
    return NextResponse.json({ ...data, keyId });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Payment server error" }, { status: 500 });
  }
}

