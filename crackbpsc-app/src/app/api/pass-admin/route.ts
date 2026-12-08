
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

let currentIndex = 0;
const transporters: Record<string, nodemailer.Transporter> = {};

function getTransporter(user: string, pass: string) {
  if (!transporters[user]) {
    transporters[user] = nodemailer.createTransport({
      service: "gmail",
      pool: true,
      maxConnections: 5,
      auth: {
        user,
        pass: pass.replace(/\s+/g, ""),
      },
    });
  }
  return transporters[user];
}

export async function POST(req: Request) {
  try {
    const { email, otp, name } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ error: "Email और OTP आवश्यक हैं" }, { status: 400 });
    }

    const accounts = [
      { user: process.env.GMAIL_USER_1, pass: process.env.GMAIL_PASS_1 },
      { user: process.env.GMAIL_USER_2, pass: process.env.GMAIL_PASS_2 },
      { user: process.env.GMAIL_USER_3, pass: process.env.GMAIL_PASS_3 },
      { user: process.env.GMAIL_USER_4, pass: process.env.GMAIL_PASS_4 },
      { user: process.env.GMAIL_USER_5, pass: process.env.GMAIL_PASS_5 },
      { user: process.env.GMAIL_USER_6, pass: process.env.GMAIL_PASS_6 },
      { user: process.env.GMAIL_USER_7, pass: process.env.GMAIL_PASS_7 },
      { user: process.env.GMAIL_USER_8, pass: process.env.GMAIL_PASS_8 },
      { user: process.env.GMAIL_USER_9, pass: process.env.GMAIL_PASS_9 },
      { user: process.env.GMAIL_USER_10, pass: process.env.GMAIL_PASS_10 },
    ].filter((acc) => acc.user && acc.pass) as { user: string; pass: string }[];

    if (accounts.length === 0) {
      return NextResponse.json({ error: "कोई Gmail अकाउंट सेट नहीं है" }, { status: 500 });
    }

    let sent = false;
    let lastError = null;

    for (let i = 0; i < accounts.length; i++) {
      const idx = (currentIndex + i) % accounts.length;
      const selected = accounts[idx];

      try {
        const transporter = getTransporter(selected.user, selected.pass);

        await transporter.sendMail({
          from: `"CRACK BPSC" <${selected.user}>`,
          to: email,
          subject: `${otp} - आपका CRACK BPSC सत्यापन कोड (OTP)`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h2 style="color: #0f172a; margin-bottom: 8px;">CRACK BPSC सत्यापन</h2>
              <p style="color: #475569; font-size: 14px;">नमस्ते ${name || "अभ्यर्थी"},</p>
              <p style="color: #475569; font-size: 14px;">आपका 6-अंकों का OTP कोड नीचे दिया गया है:</p>
              <div style="background: #f1f5f9; padding: 14px; text-align: center; border-radius: 8px; margin: 16px 0;">
                <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0284c7;">${otp}</span>
              </div>
              <p style="color: #94a3b8; font-size: 12px;">यह कोड केवल 10 मिनट के लिए मान्य है।</p>
            </div>
          `,
        });

        currentIndex = (idx + 1) % accounts.length;
        sent = true;
        break;
      } catch (err) {
        delete transporters[selected.user];
        lastError = err;
      }
    }

    if (!sent) {
      return NextResponse.json({ error: "OTP भेजने में विफल", details: String(lastError) }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}


