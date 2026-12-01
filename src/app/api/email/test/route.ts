"use node";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { email, testType } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 30px; border-radius: 12px; text-align: center;">
          <h1 style="color: white; margin: 0;">Mide's Meal Place</h1>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 12px 12px;">
          <h2 style="color: #dc2626;">Email Configuration Test</h2>
          <p>This is a test email from Mide's Meal Place to verify your email configuration is working correctly.</p>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin-top: 24px;">
            <p style="margin: 0; font-weight: 600; color: #166534;">✅ Email configuration is working!</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const success = await sendEmail(
      email,
      "Mide's Meal Place - Email Configuration Test",
      html
    );

    if (success) {
      return NextResponse.json({ success: true, message: "Test email sent successfully" });
    } else {
      return NextResponse.json({ error: "Failed to send email. Check SMTP configuration." }, { status: 500 });
    }
  } catch (error) {
    console.error("Test email error:", error);
    return NextResponse.json({ error: "Failed to send test email" }, { status: 500 });
  }
}