import { NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

function getFirebaseAdmin() {
  if (!getApps().length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
      : undefined;

    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });
  }

  return {
    authAdmin: getAuth(),
    dbAdmin: getFirestore(),
  };
}

const SERVICE_CONFIG = {
  scholarship: {
    key: "scholarship",
    label: "Scholarship & Study Application",
    dashboardRoute: "/dashboard/scholarship",
    collectionName: "scholarship_applications",
    defaultStatus: "Scholarship Processing Paid & Account Ready",
  },
  "work-visa": {
    key: "work-visa",
    label: "Work Visa & International Job Placement",
    dashboardRoute: "/dashboard/work-visa",
    collectionName: "applications",
    defaultStatus: "Complete Processing Fee Paid & Account Ready",
  },
  "visit-visa": {
    key: "visit-visa",
    label: "Visit & Tourist Visa",
    dashboardRoute: "/dashboard/visit-visa",
    collectionName: "visit_visa_applications",
    defaultStatus: "Complete Processing Fee Paid & Account Ready",
  },
};

function normalizeServiceType(rawType) {
  const cleaned = String(rawType || "")
    .trim()
    .toLowerCase();
  if (
    cleaned === "scholarship" ||
    cleaned === "study" ||
    cleaned === "study-visa"
  ) {
    return "scholarship";
  }
  if (
    cleaned === "work-visa" ||
    cleaned === "work" ||
    cleaned === "job" ||
    cleaned === "job-placement"
  ) {
    return "work-visa";
  }
  return "visit-visa";
}

function generatePassword(length = 10) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#!";
  const bytes = crypto.randomBytes(length);
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars[bytes[i] % chars.length];
  }
  return password;
}

function buildServiceSummaryHtml(serviceKey, extraDetails = {}) {
  const entries = Object.entries(extraDetails || {}).filter(
    ([, val]) => val !== undefined && val !== null && String(val).trim() !== ""
  );

  if (entries.length === 0) {
    return `<p><strong>Category:</strong> ${SERVICE_CONFIG[serviceKey].label}</p>`;
  }

  const rows = entries
    .map(
      ([key, value]) =>
        `<li><strong>${key}:</strong> ${
          typeof value === "object" ? JSON.stringify(value) : value
        }</li>`
    )
    .join("");

  return `
    <p><strong>${SERVICE_CONFIG[serviceKey].label} Details:</strong></p>
    <ul>${rows}</ul>
  `;
}

async function sendCredentialsEmail({
  toEmail,
  fullName,
  password,
  applicationId,
  passportNumber,
  serviceKey,
  paymentReference,
  amountPaid,
  extraDetails,
}) {
  const fromEmail = process.env.FROM_EMAIL || "noreply@sevenvisaprocessing.com";
  const adminCopyEmail = process.env.ADMIN_NOTIFY_EMAIL || "";
  const loginUrl = "https://sevenvisaprocessing.com/login";
  const serviceMeta = SERVICE_CONFIG[serviceKey];

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 640px;">
      <h2 style="color: #062148; margin-bottom: 8px;">Seven Visa Processing — ${serviceMeta.label}</h2>
      <p>Hello ${fullName || "Applicant"},</p>
      <p>Your payment and <strong>${serviceMeta.label}</strong> submission have been confirmed. Your client portal account has been created automatically for this section:</p>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 14px 0;">
        <ul style="margin: 0; padding-left: 18px;">
          <li><strong>Section / Service:</strong> ${serviceMeta.label} (${serviceMeta.key})</li>
          <li><strong>Portal Username (Email):</strong> ${toEmail}</li>
          <li><strong>Generated Password:</strong> ${password}</li>
          <li><strong>Application ID:</strong> ${applicationId}</li>
          ${passportNumber ? `<li><strong>Passport Number:</strong> ${passportNumber}</li>` : ""}
          ${paymentReference ? `<li><strong>Payment Reference:</strong> ${paymentReference}</li>` : ""}
          ${amountPaid ? `<li><strong>Amount Paid:</strong> ${Number(amountPaid).toLocaleString()}</li>` : ""}
        </ul>
      </div>
      ${buildServiceSummaryHtml(serviceKey, extraDetails)}
      <p style="margin-top: 16px;">
        Login to your portal: <a href="${loginUrl}" style="color: #062148; font-weight: bold;">${loginUrl}</a>
      </p>
      <p style="font-size: 13px; color: #475569;">
        For your security, please keep your credentials safe and update your password after signing in.
      </p>
    </div>
  `;

  const subjectLine = `[Seven Visa Processing - ${serviceMeta.label}] Portal Login Credentials (${applicationId})`;

  if (process.env.RESEND_API_KEY) {
    const payload = {
      from: fromEmail,
      to: [toEmail],
      subject: subjectLine,
      html: htmlBody,
    };
    if (adminCopyEmail) {
      payload.bcc = [adminCopyEmail];
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Resend failed: ${errText}`);
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.zoho.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
      user: process.env.SMTP_USER || fromEmail,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Seven Visa Processing" <${fromEmail}>`,
    to: toEmail,
    ...(adminCopyEmail ? { bcc: adminCopyEmail } : {}),
    subject: subjectLine,
    html: htmlBody,
  });
}

export async function POST(req) {
  try {
    const { authAdmin, dbAdmin } = getFirebaseAdmin();
    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      passportNumber,
      serviceType,
      paymentReference,
      amountPaid,
      extraDetails,
    } = body;

    if (!email || !email.trim()) {
      return NextResponse.json(
        { error: "Email address is required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassport = (passportNumber || "").trim().toUpperCase();
    const serviceKey = normalizeServiceType(serviceType);
    const serviceMeta = SERVICE_CONFIG[serviceKey];
    const generatedPassword = generatePassword(10);

    const prefixMap = {
      scholarship: "SVP-SCH",
      "work-visa": "SVP-WRK",
      "visit-visa": "SVP-VST",
    };

    const applicationId =
      body.applicationId?.trim() ||
      `${prefixMap[serviceKey]}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    let userRecord;
    try {
      userRecord = await authAdmin.getUserByEmail(cleanEmail);
      await authAdmin.updateUser(userRecord.uid, {
        password: generatedPassword,
        displayName: fullName || userRecord.displayName || cleanEmail,
      });
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        userRecord = await authAdmin.createUser({
          email: cleanEmail,
          password: generatedPassword,
          displayName: fullName || cleanEmail,
        });
      } else {
        throw err;
      }
    }

    // 1. Update main user profile & store section-specific record in users/{uid}/sections/{serviceKey}
    await dbAdmin
      .collection("users")
      .doc(userRecord.uid)
      .set(
        {
          uid: userRecord.uid,
          email: cleanEmail,
          fullName: fullName || "",
          phone: phone || "",
          role: "user",
          serviceType: serviceKey,
          serviceLabel: serviceMeta.label,
          dashboardRoute: serviceMeta.dashboardRoute,
          applicationId,
          passportNumber: cleanPassport,
          updatedAt: FieldValue.serverTimestamp(),
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

    await dbAdmin
      .collection("users")
      .doc(userRecord.uid)
      .collection("sections")
      .doc(serviceKey)
      .set(
        {
          serviceType: serviceKey,
          serviceLabel: serviceMeta.label,
          dashboardRoute: serviceMeta.dashboardRoute,
          applicationId,
          passportNumber: cleanPassport,
          paymentReference: paymentReference || "",
          amountPaid: amountPaid || null,
          extraDetails: extraDetails || {},
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

    // 2. Write to the dedicated section collection AND central applications collection
    const sectionDocPayload = {
      applicationId,
      uid: userRecord.uid,
      email: cleanEmail,
      fullName: fullName || "",
      phone: phone || "",
      passportNumber: cleanPassport,
      serviceType: serviceKey,
      serviceLabel: serviceMeta.label,
      dashboardRoute: serviceMeta.dashboardRoute,
      status: serviceMeta.defaultStatus,
      paymentStatus: "Paid",
      paymentReference: paymentReference || "",
      amountPaid: amountPaid || null,
      extraDetails: extraDetails || {},
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    };

    await dbAdmin
      .collection(serviceMeta.collectionName)
      .doc(applicationId)
      .set(sectionDocPayload, { merge: true });

    await dbAdmin
      .collection("applications")
      .doc(applicationId)
      .set(sectionDocPayload, { merge: true });

    // 3. Send credentials tailored to the exact section chosen
    await sendCredentialsEmail({
      toEmail: cleanEmail,
      fullName,
      password: generatedPassword,
      applicationId,
      passportNumber: cleanPassport,
      serviceKey,
      paymentReference: paymentReference || "",
      amountPaid,
      extraDetails,
    });

    return NextResponse.json({
      success: true,
      uid: userRecord.uid,
      email: cleanEmail,
      applicationId,
      serviceType: serviceKey,
      serviceLabel: serviceMeta.label,
      dashboardRoute: serviceMeta.dashboardRoute,
      message: `Account created for ${serviceMeta.label} and login credentials have been sent to your email.`,
    });
  } catch (error) {
    console.error("Error in /api/complete-application:", error);
    return NextResponse.json(
      { error: error.message || "Failed to complete registration." },
      { status: 500 }
    );
  }
}