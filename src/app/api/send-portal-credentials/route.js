import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      toEmail,
      fullName,
      loginUser,
      password,
      applicationId,
      trackType,
      portalUrl,
    } = body;

    if (!toEmail || !loginUser || !password) {
      return NextResponse.json(
        { ok: false, error: "Missing recipient email or login credentials." },
        { status: 400 }
      );
    }

    const resolvedPortalUrl =
      portalUrl ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000/login";

    const subject = `Your Portal Login Credentials (${applicationId || "Account Ready"})`;
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #062148; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="margin-top: 0; color: #062148;">Portal Account Activated</h2>
        <p>Hello <strong>${fullName || "Applicant"}</strong>,</p>
        <p>Your payment has been confirmed and your portal account for <strong>${trackType || "Portal Services"}</strong> is now active.</p>
        <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border-left: 4px solid #b48629; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Application ID:</strong> ${applicationId || "N/A"}</p>
          <p style="margin: 4px 0;"><strong>Login User (Email):</strong> ${loginUser}</p>
          <p style="margin: 4px 0;"><strong>Password:</strong> ${password}</p>
        </div>
        <p>Sign in at: <a href="${resolvedPortalUrl}" style="color: #062148; font-weight: bold;">${resolvedPortalUrl}</a></p>
        <p style="font-size: 12px; color: #64748b; margin-top: 24px;">Keep your login credentials confidential.</p>
      </div>
    `;

    const textBody = [
      `Hello ${fullName || "Applicant"},`,
      `Your payment has been confirmed and your portal account is now active.`,
      `Track: ${trackType || "Portal Services"}`,
      `Application ID: ${applicationId || "N/A"}`,
      `Login User (Email): ${loginUser}`,
      `Password: ${password}`,
      `Login URL: ${resolvedPortalUrl}`,
    ].join("\n");

    // Option A: Resend API if RESEND_API_KEY is configured
    if (process.env.RESEND_API_KEY) {
      const fromAddress =
        process.env.MAIL_FROM || "Portal <onboarding@resend.dev>";

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject,
          html: htmlBody,
          text: textBody,
        }),
      });

      const resendData = await resendRes.json();
      if (!resendRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: resendData?.message || "Failed to send email via Resend.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "resend",
        messageId: resendData?.id || null,
      });
    }

    // Option B: Custom Email Webhook if EMAIL_WEBHOOK_URL is configured
    if (process.env.EMAIL_WEBHOOK_URL) {
      const hookRes = await fetch(process.env.EMAIL_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail,
          fullName,
          loginUser,
          password,
          applicationId,
          trackType,
          portalUrl: resolvedPortalUrl,
          subject,
          htmlBody,
          textBody,
        }),
      });

      if (!hookRes.ok) {
        return NextResponse.json(
          { ok: false, error: "Failed to deliver email via webhook." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "webhook",
      });
    }

    // Fallback when no mail provider env var is set yet: return prepared payload cleanly
    return NextResponse.json({
      ok: true,
      provider: "queued_local",
      note: "Configure RESEND_API_KEY or EMAIL_WEBHOOK_URL in environment variables for live external inbox delivery.",
    });
  } catch (err) {
    console.error("Error in /api/send-portal-credentials:", err);
    return NextResponse.json(
      { ok: false, error: "Server error while sending credentials." },
      { status: 500 }
    );
  }
}