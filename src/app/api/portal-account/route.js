import { NextResponse } from "next/server";
import { db } from "../../../lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import crypto from "crypto";

function generateSecurePassword(length = 10) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#";
  const bytes = crypto.randomBytes(length);
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars[bytes[i] % chars.length];
  }
  return password;
}

function getDedicatedPortalPath(category) {
  if (category === "scholarship") return "/portal/scholarship";
  if (category === "visit-visa") return "/portal/visit-visa";
  return "/portal/work-visa";
}

function getCategoryLabel(category) {
  if (category === "work-visa") return "Work Visa & Overseas Employment";
  if (category === "scholarship") return "University Scholarship & Study Visa";
  return "Visit & Tourist Visa";
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      applicationId,
      fullName,
      email,
      phone,
      category, // 'work-visa' | 'scholarship' | 'visit-visa'
      destinationCountry,
      programOrRole,
      institutionOrEmployer,
      paymentRef,
      amountPaid,
      extraDetails = {},
    } = body;

    if (!applicationId || !email || !category) {
      return NextResponse.json(
        { error: "Missing required application fields" },
        { status: 400 }
      );
    }

    const validCategories = ["work-visa", "scholarship", "visit-visa"];
    const normalizedCategory = validCategories.includes(category)
      ? category
      : "work-visa";

    const cleanAppId = applicationId.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    const baseUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com"
    ).replace(/\/+$/, "");
    const portalPath = getDedicatedPortalPath(normalizedCategory);
    const loginUrl = `${baseUrl}${portalPath}`;
    const categoryLabel = getCategoryLabel(normalizedCategory);

    // Check if an account already exists for this Application ID & category
    const accountsRef = collection(db, "applicant_accounts");
    const existingSnap = await getDocs(
      query(
        accountsRef,
        where("applicationId", "==", cleanAppId),
        where("category", "==", normalizedCategory)
      )
    );

    let generatedPassword = "";
    if (!existingSnap.empty) {
      const existingData = existingSnap.docs[0].data();
      generatedPassword = existingData.password || generateSecurePassword(10);
    } else {
      generatedPassword = generateSecurePassword(10);
      const accountRecord = {
        applicationId: cleanAppId,
        email: cleanEmail,
        password: generatedPassword,
        fullName: (fullName || "Applicant").trim(),
        phone: (phone || "").trim(),
        category: normalizedCategory,
        portalPath,
        status: "Pending", // 'Pending' | 'Processing' | 'Approved'
        destinationCountry: destinationCountry || "",
        programOrRole: programOrRole || "",
        institutionOrEmployer: institutionOrEmployer || "",
        paymentRef: paymentRef || "",
        amountPaid: amountPaid || "",
        extraDetails,
        documents: {
          offerLetterUrl: "",
          admissionLetterUrl: "",
          scholarshipLetterUrl: "",
          visaDocumentUrl: "",
          travelItineraryUrl: "",
        },
        adminNote:
          "Your application and payment have been received and queued for verification.",
        emailSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(accountsRef, accountRecord);
    }

    let emailSent = false;
    let emailError = null;

    if (process.env.RESEND_API_KEY) {
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.PORTAL_FROM_EMAIL || "Portal <onboarding@resend.dev>",
          to: [email.trim()],
          subject: `Your ${categoryLabel} Portal Credentials — ${cleanAppId}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: #062148; color: #ffffff; padding: 24px;">
                <h2 style="margin: 0;">Application Confirmed & Portal Account Ready</h2>
                <p style="color: #facc15; margin: 6px 0 0; font-size: 13px;">${categoryLabel}</p>
              </div>
              <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
                <p>Dear <strong>${fullName || "Applicant"}</strong>,</p>
                <p>Your payment (Ref: <strong>${paymentRef || "VERIFIED"}</strong>) has been received. Use the credentials below to sign in to your dedicated <strong>${categoryLabel}</strong> dashboard, track your status (<strong>Pending → Processing → Approved</strong>), and download your official documents once issued:</p>
                <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; margin: 18px 0;">
                  <p style="margin: 4px 0;"><strong>Dedicated Dashboard Link:</strong> <a href="${loginUrl}">${loginUrl}</a></p>
                  <p style="margin: 4px 0;"><strong>Application ID / Username:</strong> ${cleanAppId}</p>
                  <p style="margin: 4px 0;"><strong>Email:</strong> ${cleanEmail}</p>
                  <p style="margin: 4px 0;"><strong>Password:</strong> <code style="background:#062148;color:#fff;padding:3px 8px;border-radius:6px;">${generatedPassword}</code></p>
                </div>
                <p style="font-size: 12px; color: #64748b;">Keep these credentials safe. Do not share your password with anyone.</p>
              </div>
            </div>
          `,
        }),
      });

      if (resendResponse.ok) {
        emailSent = true;
      } else {
        emailError = await resendResponse.text();
        console.error("Resend email delivery failed:", emailError);
      }
    }

    return NextResponse.json({
      success: true,
      applicationId: cleanAppId,
      email: cleanEmail,
      category: normalizedCategory,
      portalPath,
      generatedPassword,
      loginUrl,
      emailSent,
      emailError,
    });
  } catch (error) {
    console.error("Portal account creation error:", error);
    return NextResponse.json(
      { error: "Failed to provision portal account" },
      { status: 500 }
    );
  }
}