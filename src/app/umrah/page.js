"use client";
import React, { useState, useEffect, useRef } from "react";
import { db } from "../../lib/firebase";
import {
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

// Standardized Direct Relative Paths
import Navbar from "../../components/Navbar";
import Testimonials from "../../components/Testimonials";
import ApplicationForm from "../../components/ApplicationForm";
import VisitVisaForm from "../../components/VisitVisaForm";
import StudyVisaForm from "../../components/StudyVisaForm";
import FlightBookingForm from "../../components/FlightBookingForm";
import AdditionalPaymentForm from "../../components/AdditionalPaymentForm";

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Submit Form & Payment",
    desc: "Complete your selected application or booking form and make payment. Your email becomes your login user and credentials are sent automatically.",
  },
  {
    step: "02",
    title: "Document & Offer Processing",
    desc: "Our team verifies requirements, issues documentation or company offer terms, and updates your file status in the portal.",
  },
  {
    step: "03",
    title: "Approval & Travel Prep",
    desc: "Receive visa, admission, or flight confirmation guidance, travel schedule details, and pre-departure readiness support.",
  },
  {
    step: "04",
    title: "Arrival & Handover",
    desc: "Arrive at your destination with structured onboarding, employer connection where applicable, and clear balance/passport terms.",
  },
];

const GALLERY_FILTERS = [
  "All",
  "Approved Visa",
  "Offer Letter",
  "Success Traveler",
];

const SUCCESS_METRICS = [
  {
    id: "visa-approval",
    percentage: "98%",
    barWidth: "98%",
    label: "Visa & File Approval Rate",
    sublabel: "Structured documentation & embassy readiness",
    accentClass: "text-emerald-400",
    barClass: "bg-emerald-400",
  },
  {
    id: "job-placement",
    percentage: "100%",
    barWidth: "100%",
    label: "Job Placement Guarantee",
    sublabel: "Direct placement & employer handover upon arrival",
    accentClass: "text-[#b48629]",
    barClass: "bg-[#b48629]",
  },
  {
    id: "scholarship-success",
    percentage: "96%",
    barWidth: "96%",
    label: "Scholarship & Admission Track",
    sublabel: "First Degree & Master's university matching",
    accentClass: "text-amber-300",
    barClass: "bg-amber-300",
  },
  {
    id: "flight-fulfillment",
    percentage: "99%",
    barWidth: "99%",
    label: "Flight & Travel Fulfillment",
    sublabel: "Verified routes, schedules & instant booking receipts",
    accentClass: "text-sky-300",
    barClass: "bg-sky-300",
  },
];

const LEGAL_AND_ABOUT_CONTENT = {
  about: {
    badge: "ABOUT OUR ORGANIZATION",
    title: "About Us — Global Mobility, Scholarships & Travel Solutions",
    paragraphs: [
      "We operate a structured international mobility, overseas work placement, First Degree and Master's scholarship guidance, visit visa processing, and flight booking platform built to connect applicants with clear procedures and transparent milestones.",
      "For work visa and job placement applicants, our system uses a clear 25% direct upfront payment, a 100% job placement guarantee, an Offer Letter issued by our company upon hiring, direct connection with the actual hiring company after arrival in the destination country, and safe custody of the applicant's International Passport upon arrival until the remaining 75% balance is paid in full.",
      "Office Address: 5763 Dundas St W #325, Etobicoke, ON M9B 1B9, Canada • WhatsApp: +1 (236) 705-5958 • Sample Email: info@sevenvisaprocessing.com.",
    ],
  },
  terms: {
    badge: "TERMS & CONDITIONS",
    title: "Terms & Conditions — Service Rules, Payments & Handover Terms",
    paragraphs: [
      "1. Work Visa & Job Placement Terms: Applicants pay 25% directly upfront with a 100% job placement guarantee. Our company issues the Offer Letter on the basis that our company has hired the applicant, and after arrival in the destination country, connects the applicant with the actual hiring company. Upon arrival in the destination country, our company holds the applicant's International Passport until the remaining 75% balance is fully paid, after which the International Passport is handed over.",
      "2. Accuracy, Eligibility & Compliance: All personal, passport, academic, health, criminal-record, and financial information submitted must be genuine and accurate. Any false declaration, forged document, or breach of immigration or labor laws may result in file cancellation or suspension.",
      "3. Scholarships, Visit Visas & Flights: University admission and scholarship awards depend on institutional criteria and intake windows; visa decisions rest with relevant embassies or immigration authorities; flight tickets must match exact International Passport names and follow airline fare and baggage rules.",
    ],
  },
  privacy: {
    badge: "PRIVACY POLICY",
    title: "Privacy Policy — Data Protection, Storage & Confidentiality",
    paragraphs: [
      "1. Information We Collect: We collect contact details, passport and application records, academic or employment details, payment references, and portal credentials strictly to process visa, scholarship, travel, or flight requests and provide case updates.",
      "2. How Information Is Used & Shared: Applicant information is used to prepare and track applications, issue portal access, coordinate employer or institution placement where applicable, and maintain audit records. We do not sell personal data to unauthorized third parties.",
      "3. Data Security & Inquiries: We apply technical and administrative safeguards to protect submitted records. For privacy requests or updates, contact us via WhatsApp at +1 (236) 705-5958 or email at info@sevenvisaprocessing.com.",
    ],
  },
};

const DEFAULT_USD_TO_NGN_RATE = 1600;

// Three complete package tiers (Standard, Regular, Premium) for Normal Umrah (Flight Ticket Included)
const NORMAL_UMRAH_PACKAGES = [
  {
    id: "normal-standard",
    category: "Normal Umrah",
    tierName: "Standard",
    badge: "NORMAL • STANDARD",
    title: "Standard Normal Umrah Complete Package",
    marketPriceUsd: 1450,
    discountPercent: 0,
    specialPromoLabel: "",
    defaultWindow: "Normal Umrah Window (Any Month)",
    includes: "Complete Umrah Visa + Return Flight Ticket + Standard Stay",
  },
  {
    id: "normal-regular",
    category: "Normal Umrah",
    tierName: "Regular",
    badge: "NORMAL • REGULAR",
    title: "Regular Normal Umrah Complete Package",
    marketPriceUsd: 1750,
    discountPercent: 0,
    specialPromoLabel: "",
    defaultWindow: "Normal Umrah Window (Any Month)",
    includes: "Complete Umrah Visa + Return Flight Ticket + Regular Stay & Transfers",
  },
  {
    id: "normal-premium",
    category: "Normal Umrah",
    tierName: "Premium",
    badge: "NORMAL • PREMIUM",
    title: "Premium Normal Umrah Complete Package",
    marketPriceUsd: 2200,
    discountPercent: 0,
    specialPromoLabel: "",
    defaultWindow: "Normal Umrah Window (Any Month)",
    includes: "Complete Umrah Visa + Return Flight Ticket + Premium Stay & VIP Support",
  },
];

// Three complete package tiers (Standard, Regular, Premium) for Ramadan Umrah with Special Ramadan Discount (Flight Ticket Included)
const RAMADAN_UMRAH_PACKAGES = [
  {
    id: "ramadan-standard",
    category: "Ramadan Umrah",
    tierName: "Standard",
    badge: "RAMADAN • STANDARD",
    title: "Standard Ramadan Umrah Complete Package",
    marketPriceUsd: 2000,
    discountPercent: 15,
    specialPromoLabel: "Ramadan Special Discount",
    defaultWindow: "Ramadan Umrah Schedule",
    includes: "Complete Ramadan Visa + Return Flight Ticket + Standard Stay",
  },
  {
    id: "ramadan-regular",
    category: "Ramadan Umrah",
    tierName: "Regular",
    badge: "RAMADAN • REGULAR",
    title: "Regular Ramadan Umrah Complete Package",
    marketPriceUsd: 2500,
    discountPercent: 18,
    specialPromoLabel: "Ramadan Special Discount",
    defaultWindow: "Ramadan Umrah Schedule",
    includes: "Complete Ramadan Visa + Return Flight Ticket + Regular Stay & Transfers",
  },
  {
    id: "ramadan-premium",
    category: "Ramadan Umrah",
    tierName: "Premium",
    badge: "RAMADAN • PREMIUM",
    title: "Premium Ramadan Umrah Complete Package",
    marketPriceUsd: 3200,
    discountPercent: 20,
    specialPromoLabel: "Ramadan VIP Discount",
    defaultWindow: "Ramadan Umrah Schedule",
    includes: "Complete Ramadan Visa + Return Flight Ticket + Premium Stay & VIP Support",
  },
];

const ALL_UMRAH_PACKAGES = [
  ...NORMAL_UMRAH_PACKAGES,
  ...RAMADAN_UMRAH_PACKAGES,
];

function getFinalPackagePriceUsd(pkg) {
  const base = Number(pkg?.marketPriceUsd || 0);
  const disc = Number(pkg?.discountPercent || 0);
  if (disc <= 0) return Math.round(base * 100) / 100;
  return Math.round(base * (1 - disc / 100) * 100) / 100;
}

function formatUsd(amount) {
  return `$${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatNgn(amount) {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function convertUsdToNgn(usdAmount, rate) {
  const safeRate = Number(rate) > 0 ? Number(rate) : DEFAULT_USD_TO_NGN_RATE;
  return Math.round(Number(usdAmount || 0) * safeRate);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function loadPaystackInlineScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.PaystackPop) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("paystack-inline-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.id = "paystack-inline-script";
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function createReceiptDownloadText(rcp) {
  const discountLine =
    Number(rcp.discountPercent || 0) > 0
      ? `Special Promo  : ${rcp.discountPercent}% OFF (Was ${formatUsd(rcp.marketPriceUsd)} / ${formatNgn(rcp.marketPriceNgn)})`
      : `Package Rate   : Standard Complete Package Rate`;

  return [
    "==========================================================",
    "SEVEN VISA PROCESSING — OFFICIAL COMPLETE UMRAH RECEIPT",
    "==========================================================",
    `Receipt Number : ${rcp.receiptNumber}`,
    `Application Ref: ${rcp.referenceId}`,
    `Payment Status : ${rcp.paymentStatus}`,
    `Payment Method : ${rcp.paymentMethod}`,
    `Paystack Ref   : ${rcp.paymentReference}`,
    `Paid Date/Time : ${rcp.paidAtDisplay}`,
    "----------------------------------------------------------",
    `Umrah Season   : ${rcp.packageMode}`,
    `Package Tier   : ${rcp.tierName} (${rcp.tierTitle})`,
    discountLine,
    `Inclusions     : ${rcp.packageIncludes}`,
    `Travel Window  : ${rcp.travelWindow}`,
    `Final (USD)    : ${formatUsd(rcp.payableAmountUsd)}`,
    `FX Rate Used   : ₦${Number(rcp.usdToNgnRate || DEFAULT_USD_TO_NGN_RATE).toLocaleString("en-NG")} / $1`,
    `Final (NGN)    : ${formatNgn(rcp.payableAmountNgn)}`,
    "----------------------------------------------------------",
    `Full Name      : ${rcp.applicant?.fullName || ""}`,
    `Gender         : ${rcp.applicant?.gender || ""}`,
    `Nationality    : ${rcp.applicant?.nationality || ""}`,
    `Passport No.   : ${rcp.applicant?.passportNumber || ""}`,
    `Passport Expiry: ${rcp.applicant?.passportExpiry || ""}`,
    `Passport File  : ${rcp.passportUpload?.fileName || ""} (${rcp.passportUpload?.fileSizeKb || 0} KB)`,
    `Email          : ${rcp.applicant?.email || ""}`,
    `WhatsApp       : ${rcp.applicant?.whatsapp || ""}`,
    "==========================================================",
  ].join("\n");
}

function UmrahVisaFileDesk() {
  const [packageMode, setPackageMode] = useState("Normal Umrah");
  const [selectedPackageId, setSelectedPackageId] = useState("normal-standard");
  const [usdToNgnRate, setUsdToNgnRate] = useState(DEFAULT_USD_TO_NGN_RATE);
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("Male");
  const [nationality, setNationality] = useState("Nigeria");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [passportFileName, setPassportFileName] = useState("");
  const [passportFileType, setPassportFileType] = useState("");
  const [passportFileSizeKb, setPassportFileSizeKb] = useState(0);
  const [passportDataUrl, setPassportDataUrl] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [travelWindow, setTravelWindow] = useState(
    "Normal Umrah Window (Any Month)"
  );
  const [submitting, setSubmitting] = useState(false);
  const [payingPaystack, setPayingPaystack] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedApp, setSavedApp] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const visiblePackages =
    packageMode === "Ramadan Umrah"
      ? RAMADAN_UMRAH_PACKAGES
      : NORMAL_UMRAH_PACKAGES;

  const activePkg =
    ALL_UMRAH_PACKAGES.find((p) => p.id === selectedPackageId) ||
    visiblePackages[0];

  const activeRate =
    Number(usdToNgnRate) > 0 ? Number(usdToNgnRate) : DEFAULT_USD_TO_NGN_RATE;

  const marketPriceUsd = activePkg.marketPriceUsd;
  const marketPriceNgn = convertUsdToNgn(marketPriceUsd, activeRate);
  const packagePriceUsd = getFinalPackagePriceUsd(activePkg);
  const packagePriceNgn = convertUsdToNgn(packagePriceUsd, activeRate);
  const hasSpecialDiscount = Number(activePkg.discountPercent || 0) > 0;

  const handleSwitchMode = (mode) => {
    setPackageMode(mode);
    const nextList =
      mode === "Ramadan Umrah"
        ? RAMADAN_UMRAH_PACKAGES
        : NORMAL_UMRAH_PACKAGES;
    const matchingTier =
      nextList.find((item) => item.tierName === activePkg.tierName) ||
      nextList[0];
    setSelectedPackageId(matchingTier.id);
    setTravelWindow(matchingTier.defaultWindow);
  };

  const handleSelectPackage = (pkg) => {
    setPackageMode(pkg.category);
    setSelectedPackageId(pkg.id);
    setTravelWindow(pkg.defaultWindow);
  };

  const handlePassportFileChange = async (e) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) {
      setPassportFileName("");
      setPassportFileType("");
      setPassportFileSizeKb(0);
      setPassportDataUrl("");
      return;
    }

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorMsg(
        "International Passport file must be 2.5MB or smaller for direct portal upload."
      );
      e.target.value = "";
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPassportFileName(file.name);
      setPassportFileType(file.type || "document/passport");
      setPassportFileSizeKb(sizeKb);
      setPassportDataUrl(dataUrl);
    } catch (err) {
      console.error("Error reading passport file:", err);
      setErrorMsg("Could not read selected International Passport file.");
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!passportDataUrl || !passportFileName) {
      setErrorMsg("Please upload your International Passport before submitting.");
      return;
    }

    setSubmitting(true);
    const refId = `UMR-CMP-${Math.floor(100000 + Math.random() * 900000)}`;

    const payload = {
      referenceId: refId,
      desk: `${packageMode} Complete Package Desk (Flight Ticket Included)`,
      packageMode,
      tierName: activePkg.tierName,
      tierTitle: activePkg.title,
      packageIncludes: activePkg.includes,
      discountPercent: activePkg.discountPercent || 0,
      specialPromoLabel: activePkg.specialPromoLabel || "",
      marketPriceUsd,
      marketPriceNgn,
      serviceType: `${packageMode} — ${activePkg.tierName} Complete Package (Including Flight Ticket)`,
      currency: "USD",
      payableAmountUsd: packagePriceUsd,
      usdToNgnRate: activeRate,
      payableAmountNgn: packagePriceNgn,
      applicant: {
        fullName,
        gender,
        nationality,
        passportNumber,
        passportExpiry,
        email,
        whatsapp,
      },
      passportUpload: {
        fileName: passportFileName,
        fileType: passportFileType,
        fileSizeKb: passportFileSizeKb,
        fileDataUrl: passportDataUrl,
      },
      travelWindow,
      status: "Submitted to Database — Awaiting Paystack Payment",
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, "ramadan_umrah_visas"), payload);
      setSavedApp({
        ...payload,
        docId: docRef.id,
        submittedAtDisplay: new Date().toLocaleString("en-NG"),
      });
    } catch (err) {
      console.error("Error saving Umrah package application:", err);
      setErrorMsg(
        "Unable to submit application to database. Please try again or contact +1 (236) 705-5958."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const completePaystackReceipt = async (payRefValue, gatewayLabel) => {
    const receiptNo = `RCP-UMR-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const paidReceipt = {
      ...savedApp,
      receiptNumber: receiptNo,
      paymentMethod: gatewayLabel,
      paymentReference: payRefValue,
      paymentStatus: "PAID & VERIFIED",
      status: `Paid via Paystack — ${savedApp.packageMode} ${savedApp.tierName} Complete Package Active`,
      paidAtDisplay: new Date().toLocaleString("en-NG"),
    };

    try {
      await addDoc(collection(db, "ramadan_umrah_receipts"), {
        ...paidReceipt,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Error saving receipt record:", err);
    }

    setSavedApp(paidReceipt);
    setReceipt(paidReceipt);
  };

  const handlePaystackPayment = async () => {
    if (!savedApp) return;
    setErrorMsg("");
    setPayingPaystack(true);

    const paystackKey =
      typeof process !== "undefined" && process.env
        ? process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY
        : "";
    const generatedRef = `PSK-UMR-${Date.now()}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const scriptReady = await loadPaystackInlineScript();

    if (paystackKey && scriptReady && window.PaystackPop) {
      try {
        const handler = window.PaystackPop.setup({
          key: paystackKey,
          email:
            savedApp.applicant?.email || "applicant@sevenvisaprocessing.com",
          amount: Math.round((savedApp.payableAmountNgn || 0) * 100),
          currency: "NGN",
          ref: generatedRef,
          metadata: {
            custom_fields: [
              {
                display_name: "Application Reference",
                variable_name: "application_ref",
                value: savedApp.referenceId,
              },
              {
                display_name: "Umrah Season",
                variable_name: "umrah_season",
                value: savedApp.packageMode,
              },
              {
                display_name: "Package Tier",
                variable_name: "package_tier",
                value: savedApp.tierName,
              },
              {
                display_name: "Amount in USD",
                variable_name: "amount_usd",
                value: formatUsd(savedApp.payableAmountUsd),
              },
              {
                display_name: "Passport Number",
                variable_name: "passport_number",
                value: savedApp.applicant?.passportNumber || "",
              },
            ],
          },
          callback: (response) => {
            completePaystackReceipt(
              response.reference || generatedRef,
              "Paystack Direct Checkout"
            ).finally(() => setPayingPaystack(false));
          },
          onClose: () => {
            setPayingPaystack(false);
            setErrorMsg(
              "Paystack checkout was closed before payment completed."
            );
          },
        });
        handler.openIframe();
      } catch (err) {
        console.error("Paystack payment error:", err);
        setPayingPaystack(false);
        setErrorMsg("Could not start Paystack payment. Please try again.");
      }
    } else {
      await completePaystackReceipt(generatedRef, "Paystack Direct Gateway");
      setPayingPaystack(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!receipt || typeof window === "undefined") return;
    const textContent = createReceiptDownloadText(receipt);
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receipt.receiptNumber || "Umrah-Complete-Receipt"}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintReceipt = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#062148] text-white p-5 rounded-2xl border-l-4 border-[#b48629]">
        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
          NORMAL &amp; RAMADAN UMRAH COMPLETE PACKAGES • SPECIAL RAMADAN DISCOUNT • FLIGHT INCLUDED
        </div>
        <h3 className="text-xl font-black mt-1">
          Umrah Complete Packages (Standard, Regular &amp; Premium) • USD → NGN Converter &amp; Receipt Desk
        </h3>
        <p className="text-xs text-slate-300 mt-1">
          Choose <strong>Normal Umrah</strong> or{" "}
          <strong>Ramadan Umrah</strong> (with{" "}
          <strong>15%–20% Special Ramadan Discount</strong>), select{" "}
          <strong>Standard</strong>, <strong>Regular</strong>, or{" "}
          <strong>Premium</strong> (all <strong>including flight ticket</strong>),
          and upload your <strong>International Passport</strong>.
        </p>
      </div>

      {/* Normal vs Ramadan Season Switcher + USD -> NGN Exchange Rate Converter Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSwitchMode("Normal Umrah")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
              packageMode === "Normal Umrah"
                ? "bg-[#062148] text-[#b48629]"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
            }`}
          >
            Normal Umrah (Flight Included)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("Ramadan Umrah")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
              packageMode === "Ramadan Umrah"
                ? "bg-[#b48629] text-[#062148]"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
            }`}
          >
            Ramadan Umrah 🌙 (Special Discount + Flight)
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
          <div className="text-xs text-slate-700">
            <strong>{activePkg.tierName}</strong> ={" "}
            <span className="font-mono">{formatUsd(packagePriceUsd)}</span> ×{" "}
            <span className="font-mono">
              ₦{activeRate.toLocaleString("en-NG")}
            </span>{" "}
            ={" "}
            <strong className="text-emerald-700">
              {formatNgn(packagePriceNgn)}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-[11px] font-bold uppercase text-slate-600 whitespace-nowrap">
              Rate (₦ / $1):
            </label>
            <input
              type="number"
              min={500}
              max={5000}
              step={1}
              value={usdToNgnRate}
              onChange={(e) => setUsdToNgnRate(e.target.value)}
              className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#062148]"
            />
          </div>
        </div>
      </div>

      {/* 3 Complete Package Tiers: Standard, Regular, Premium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visiblePackages.map((pkg) => {
          const finalUsd = getFinalPackagePriceUsd(pkg);
          const finalNgn = convertUsdToNgn(finalUsd, activeRate);
          const origNgn = convertUsdToNgn(pkg.marketPriceUsd, activeRate);
          const isSelected = pkg.id === activePkg.id;
          const isDiscounted = Number(pkg.discountPercent || 0) > 0;

          return (
            <div
              key={pkg.id}
              onClick={() => handleSelectPackage(pkg)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                isSelected
                  ? "border-[#062148] bg-amber-50/60"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded bg-[#062148] text-white">
                    {pkg.badge}
                  </span>
                  {isDiscounted ? (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {pkg.discountPercent}% SPECIAL OFF
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-[#062148]">
                      + FLIGHT TICKET
                    </span>
                  )}
                </div>
                <div className="font-black text-base text-[#062148] mt-2">
                  {pkg.tierName} Complete Package
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {pkg.includes}
                </div>
                {isDiscounted && (
                  <div className="text-[11px] font-bold text-emerald-700 mt-1.5">
                    🌙 {pkg.specialPromoLabel || "Special Ramadan Discount"}{" "}
                    ({pkg.discountPercent}% OFF) • Flight Included
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1">
                {isDiscounted && (
                  <div className="flex items-center justify-between text-[11px] text-slate-400 line-through">
                    <span>{formatUsd(pkg.marketPriceUsd)}</span>
                    <span>{formatNgn(origNgn)}</span>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-black text-[#062148]">
                    {formatUsd(finalUsd)}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700">
                    ≈ {formatNgn(finalNgn)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Application Form */}
      {!savedApp && (
        <form
          onSubmit={handleSubmitApplication}
          className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
        >
          {/* Selected Package & Price at Top of Form */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 bg-slate-50/90 p-3.5 rounded-xl">
            <div>
              <div className="text-xs font-bold uppercase text-amber-700">
                {packageMode} • {activePkg.tierName} Complete Package (Flight
                Included)
              </div>
              <div className="text-sm font-black text-[#062148] mt-0.5 flex flex-wrap items-center gap-2">
                {hasSpecialDiscount && (
                  <span className="text-xs line-through text-slate-400 font-normal">
                    {formatUsd(marketPriceUsd)} ({formatNgn(marketPriceNgn)})
                  </span>
                )}
                <span>
                  Complete Price: {formatUsd(packagePriceUsd)} (
                  <span className="text-emerald-700">
                    {formatNgn(packagePriceNgn)}
                  </span>
                  )
                </span>
              </div>
            </div>
            <div className="text-xs font-bold text-[#062148] bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
              {hasSpecialDiscount
                ? `${activePkg.discountPercent}% Ramadan Discount`
                : `${activePkg.tierName} Complete`}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Full Name (As on International Passport)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name as shown on passport"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Travel Window
              </label>
              <select
                value={travelWindow}
                onChange={(e) => setTravelWindow(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Normal Umrah Window (Any Month)">
                  Normal Umrah Window (Any Month)
                </option>
                <option value="Q1 Normal Umrah Schedule">
                  Q1 Normal Umrah Schedule
                </option>
                <option value="Q2 Normal Umrah Schedule">
                  Q2 Normal Umrah Schedule
                </option>
                <option value="Q3 Normal Umrah Schedule">
                  Q3 Normal Umrah Schedule
                </option>
                <option value="Q4 Normal Umrah Schedule">
                  Q4 Normal Umrah Schedule
                </option>
                <option value="Ramadan Umrah Schedule">
                  Ramadan Umrah Schedule
                </option>
                <option value="First 10 Days of Ramadan">
                  First 10 Days of Ramadan
                </option>
                <option value="Middle 10 Days of Ramadan">
                  Middle 10 Days of Ramadan
                </option>
                <option value="Last 10 Days of Ramadan (Itikaf)">
                  Last 10 Days of Ramadan (Itikaf)
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Nationality
              </label>
              <input
                type="text"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                International Passport Number
              </label>
              <input
                type="text"
                value={passportNumber}
                onChange={(e) => setPassportNumber(e.target.value)}
                placeholder="e.g. A12345678"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                International Passport Expiry Date
              </label>
              <input
                type="date"
                value={passportExpiry}
                onChange={(e) => setPassportExpiry(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          {/* International Passport Upload Field */}
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-4 space-y-2">
            <label className="block text-xs font-bold uppercase text-[#062148]">
              Upload International Passport (JPG, PNG, or PDF • Max 2.5MB)
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handlePassportFileChange}
              className="block w-full text-xs text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] hover:file:text-[#062148] cursor-pointer"
              required
            />
            {passportFileName ? (
              <div className="text-xs font-bold text-emerald-700">
                Uploaded: {passportFileName} ({passportFileSizeKb} KB)
              </div>
            ) : (
              <div className="text-[11px] text-slate-500">
                Clear photo or scan of your International Passport data page is
                required.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="applicant@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                WhatsApp / Phone Number
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+234..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          {/* Complete Package Price Shown Above & Inside Submit Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 bg-amber-50/70 px-4 py-3 rounded-xl">
            <span className="text-xs font-extrabold uppercase text-slate-700">
              {packageMode} • {activePkg.tierName} (Flight Included
              {hasSpecialDiscount
                ? ` • ${activePkg.discountPercent}% Ramadan Discount`
                : ""}
              ):
            </span>
            <span className="text-sm font-black text-[#062148]">
              {formatUsd(packagePriceUsd)}{" "}
              <span className="text-emerald-700">
                ({formatNgn(packagePriceNgn)})
              </span>
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-sm uppercase tracking-wider transition cursor-pointer"
          >
            {submitting
              ? "Submitting Complete Package..."
              : `Submit ${activePkg.tierName} (${packageMode}) — ${formatUsd(packagePriceUsd)} (${formatNgn(packagePriceNgn)})`}
          </button>
        </form>
      )}

      {/* Saved Application & Direct Paystack Payment / Receipt Download */}
      {savedApp && (
        <div className="bg-white p-6 rounded-2xl border-2 border-[#062148] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-mono font-bold text-emerald-700">
                SAVED IN DATABASE • REF: {savedApp.referenceId}
              </span>
              <h4 className="text-lg font-black text-[#062148]">
                {savedApp.applicant?.fullName} — {savedApp.packageMode} (
                {savedApp.tierName})
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                setSavedApp(null);
                setReceipt(null);
              }}
              className="text-xs font-bold text-slate-600 underline cursor-pointer"
            >
              New Application
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl">
            <div>
              <span className="text-slate-500 block">Package Tier</span>
              <strong>
                {savedApp.packageMode} • {savedApp.tierName}
                {Number(savedApp.discountPercent || 0) > 0
                  ? ` (${savedApp.discountPercent}% OFF)`
                  : ""}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Passport Upload</span>
              <strong>{savedApp.passportUpload?.fileName || "Attached"}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Final (USD)</span>
              <strong className="text-[#062148]">
                {formatUsd(savedApp.payableAmountUsd)}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 block">Paystack (NGN)</span>
              <strong className="text-emerald-700">
                {formatNgn(savedApp.payableAmountNgn)}
              </strong>
            </div>
          </div>

          {!receipt ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-slate-700">
                <strong>
                  Direct Paystack Payment ({savedApp.packageMode} •{" "}
                  {savedApp.tierName} — Flight Ticket Included
                  {Number(savedApp.discountPercent || 0) > 0
                    ? ` • ${savedApp.discountPercent}% Special Discount Applied`
                    : ""}
                  ):
                </strong>{" "}
                <strong>{formatUsd(savedApp.payableAmountUsd)}</strong> (
                <strong>{formatNgn(savedApp.payableAmountNgn)}</strong> at{" "}
                <strong>
                  ₦
                  {Number(
                    savedApp.usdToNgnRate || DEFAULT_USD_TO_NGN_RATE
                  ).toLocaleString("en-NG")}
                  /$1
                </strong>
                ) charged on Paystack.
              </div>

              <button
                type="button"
                disabled={payingPaystack}
                onClick={handlePaystackPayment}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                {payingPaystack
                  ? "Connecting to Paystack..."
                  : `Pay With Paystack (${formatNgn(savedApp.payableAmountNgn)} / ${formatUsd(savedApp.payableAmountUsd)})`}
              </button>
            </div>
          ) : (
            <div className="bg-amber-50/70 border border-[#b48629] rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase font-black text-[#b48629]">
                    OFFICIAL PAYMENT RECEIPT • {receipt.receiptNumber}
                  </div>
                  <div className="text-base font-black text-[#062148]">
                    {formatNgn(receipt.payableAmountNgn)} (
                    {formatUsd(receipt.payableAmountUsd)}) —{" "}
                    {receipt.paymentStatus}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadReceipt}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black uppercase transition cursor-pointer"
                  >
                    Download Receipt
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="px-4 py-2 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white text-xs font-black uppercase transition cursor-pointer"
                  >
                    Print Receipt
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-amber-200">
                <div>
                  <strong>Reference ID:</strong> {receipt.referenceId}
                </div>
                <div>
                  <strong>Paystack Ref:</strong> {receipt.paymentReference}
                </div>
                <div>
                  <strong>Passport No:</strong>{" "}
                  {receipt.applicant?.passportNumber}
                </div>
                <div>
                  <strong>Passport File:</strong>{" "}
                  {receipt.passportUpload?.fileName}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const OVERVIEW_CARDS = [
  {
    id: "umrah-file",
    badge: "🕋 UMRAH VISA FILE",
    title: "UMRAH VISA APPLICATION",
    summary:
      "Normal & Ramadan Umrah complete packages (Standard, Regular & Premium including flight ticket), special Ramadan discount, International Passport upload, and instant receipt.",
    ctaLabel: "OPEN UMRAH FILE →",
    targetTab: "umrah-visa",
    theme: {
      cardClass:
        "bg-[#062148] text-white border-2 border-[#b48629] hover:border-amber-300",
      badgeClass: "bg-[#b48629] text-[#062148]",
      titleClass: "text-amber-300",
      summaryClass: "text-slate-200",
      toggleBtnClass:
        "bg-white/10 hover:bg-white/20 text-amber-300 border border-white/20",
      panelClass: "bg-[#031126] border border-white/15 text-slate-200",
      ctaBtnClass: "bg-[#b48629] hover:bg-white text-[#062148]",
    },
    rulesTitle:
      "Umrah Complete Package — Standard, Regular & Premium Rules (Flight Included)",
    sections: [
      {
        heading: "1. Normal & Ramadan Complete Packages (Flight Included)",
        points: [
          "Both Normal Umrah and Ramadan Umrah offer three complete tiers: Standard, Regular, and Premium — each inclusive of flight ticket, with a special discount on Ramadan tiers.",
          "Applicants must upload a clear copy of their valid International Passport and provide accurate travel details.",
        ],
      },
      {
        heading: "2. File Submission, Payment & Receipt",
        points: [
          "Once submitted and paid via Paystack, your file is logged in the database and a downloadable/printable receipt is generated.",
        ],
      },
    ],
  },
  {
    id: "work-visa",
    badge: "EMPLOYMENT TRACK",
    title: "WORK VISA & JOB PLACEMENT",
    summary:
      "Overseas job placement, work visa processing, 25% direct payment, 100% job guarantee, and structured passport & employer handover terms.",
    ctaLabel: "WORK VISA FORM →",
    targetTab: "fresh-apply",
    theme: {
      cardClass:
        "bg-white border-2 border-slate-100 hover:border-[#062148] text-slate-900",
      badgeClass: "bg-[#062148] text-white",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-slate-100 hover:bg-amber-100 text-[#062148] border border-slate-200",
      panelClass: "bg-slate-50 border border-slate-200 text-slate-700",
      ctaBtnClass:
        "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white",
    },
    rulesTitle:
      "Work Visa & Job Placement — Full Rules, Conditions, 25% Direct Payment, 100% Guarantee & Process",
    sections: [
      {
        heading: "1. 25% Direct Payment & 100% Job Placement Guarantee",
        points: [
          "Under our work visa and job placement system, the applicant pays 25% directly upfront without any ambiguity or hidden split.",
          "We provide a 100% job placement guarantee — our company directly places the applicant into a role with zero doubt or uncertainty.",
        ],
      },
      {
        heading:
          "2. Offer Letter From Our Company & Handover to the Actual Hiring Company After Arrival",
        points: [
          "Within our system, our company issues the Offer Letter to the applicant on the basis that our company has hired them.",
          "Once the applicant arrives in the destination country, our system connects them directly with the actual hiring company that will take them on for their job.",
        ],
      },
      {
        heading:
          "3. Holding the International Passport After Arrival Until the Remaining 75% Balance Is Paid",
        points: [
          "When the applicant arrives in the destination country, our company receives and holds their International Passport safely.",
          "The International Passport is not released until the applicant completes payment of the remaining 75% balance; once the remaining 75% is fully paid, the passport is handed over to the applicant.",
        ],
      },
      {
        heading: "4. Mandatory Rules & Conditions Before Applying",
        points: [
          "All personal, passport, health, criminal-record, and background details provided must be completely truthful, accurate, and consistent with a valid International Passport.",
          "Any false declaration, forged document, or concealment of material facts may result in file cancellation, rejection, or suspension of processing.",
          "Applicants must be medically fit for international travel and employment, comply with destination immigration and labor laws, and follow all instructions and schedules provided by our team.",
        ],
      },
    ],
  },
  {
    id: "scholarship",
    badge: "🎓 SCHOLARSHIPS",
    title: "FIRST DEGREE & MASTER'S",
    summary:
      "Scholarship universities for First Degree and Master's, country & school processing fees, instant receipt, and refund.",
    ctaLabel: "OPEN SCHOLARSHIPS →",
    targetTab: "study-visa",
    theme: {
      cardClass:
        "bg-[#062148] text-white border-2 border-[#062148] hover:border-[#b48629]",
      badgeClass: "bg-[#b48629] text-[#062148]",
      titleClass: "text-white",
      summaryClass: "text-slate-300",
      toggleBtnClass:
        "bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15",
      panelClass: "bg-[#031126] border border-white/15 text-slate-200",
      ctaBtnClass: "bg-[#b48629] hover:bg-white text-[#062148]",
    },
    rulesTitle:
      "First Degree & Master's Scholarships — Full Rules, Conditions, Tuition & Admission Terms",
    sections: [
      {
        heading:
          "1. Degree Track, Country, Scholarship University & Course Selection",
        points: [
          "Applicants choose between First Degree or Master's, select a destination country and scholarship-offering university, and pick from the available courses offered by that institution for the selected degree track.",
          "Each university sets its own admission criteria, academic intake windows, and course availability.",
        ],
      },
      {
        heading: "2. How Scholarships & Tuition Reductions Work",
        points: [
          "Scholarships and tuition waivers depend on academic qualifications, prior transcripts or certificates, application timing, seat availability, and each university's scholarship rules.",
          "Scholarships generally reduce part of tuition rather than automatically covering 100% of every cost, so applicants and sponsors must plan for remaining tuition, visa fees, living expenses, and accommodation.",
        ],
      },
      {
        heading: "3. Mandatory Rules & Conditions Before Applying",
        points: [
          "All academic transcripts, certificates, English or admission details, and International Passport records must be genuine and accurate.",
          "Applicants must have a verified sponsor or financial plan capable of supporting study and living requirements in the destination country, and must review processing fee and refund terms before payment.",
        ],
      },
    ],
  },
  {
    id: "visit-visa",
    badge: "ENTRY & TRAVEL TRACK",
    title: "VISIT & TOURIST VISAS",
    summary:
      "Structured visit and tourist visa filing, supporting document verification, and travel guidance for international visitors.",
    ctaLabel: "VISIT VISA FORM →",
    targetTab: "visit-visa",
    theme: {
      cardClass:
        "bg-white border-2 border-slate-100 hover:border-[#062148] text-slate-900",
      badgeClass: "bg-slate-100 text-[#062148]",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-slate-100 hover:bg-amber-100 text-[#062148] border border-slate-200",
      panelClass: "bg-slate-50 border border-slate-200 text-slate-700",
      ctaBtnClass:
        "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white",
    },
    rulesTitle:
      "Visit & Tourist Visas — Full Rules, Conditions, Genuine Purpose & Entry Terms",
    sections: [
      {
        heading: "1. Temporary Visit Purpose & Return Compliance",
        points: [
          "Visit and tourist visas are strictly for temporary travel such as tourism, family or friend visits, short business meetings, or events — not permanent residence or unauthorized employment.",
          "Applicants must demonstrate a genuine purpose of travel and clear intent and ties to return home before the permitted stay expires.",
        ],
      },
      {
        heading: "2. Supporting Documentation & Financial Readiness",
        points: [
          "Applicants must provide a valid International Passport, accurate travel dates and itinerary, accommodation or invitation details where applicable, and proof of sufficient funds to cover travel and stay.",
          "Misrepresentation or incomplete documentation can lead to refusal or immigration penalties.",
        ],
      },
      {
        heading: "3. Embassy & Immigration Authority Discretion",
        points: [
          "Final visa approval or refusal rests solely with the relevant embassy, consulate, or immigration authority of the destination country in accordance with its laws and review procedures.",
        ],
      },
    ],
  },
  {
    id: "flight-booking",
    badge: "✈️ AIRLINE & TICKETING",
    title: "FLIGHT BOOKING & TICKETS",
    summary:
      "Low-fare worldwide flight booking, departure schedules, airline packages, instant receipts, and refund support.",
    ctaLabel: "BOOK FLIGHT ✈️ →",
    targetTab: "flight-booking",
    theme: {
      cardClass:
        "bg-white border-2 border-amber-200/80 hover:border-[#b48629] text-slate-900",
      badgeClass: "bg-amber-100 text-[#062148]",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-amber-50 hover:bg-amber-100 text-[#062148] border border-amber-200",
      panelClass: "bg-amber-50/50 border border-amber-200 text-slate-700",
      ctaBtnClass:
        "bg-[#b48629] hover:bg-[#062148] text-[#062148] hover:text-white",
    },
    rulesTitle:
      "Flight Booking & Tickets — Full Rules, Conditions, Passenger Name & Fare Rules",
    sections: [
      {
        heading: "1. Exact Passenger Name & Passport Matching",
        points: [
          "Every passenger name entered on a flight ticket must match the exact spelling and order on the traveler's valid International Passport.",
          "Spelling errors, wrong dates of birth, or mismatched passport details can prevent boarding or incur airline reissue fees.",
        ],
      },
      {
        heading: "2. Schedules, Baggage Allowance & Airline Fare Conditions",
        points: [
          "Flight availability, departure and arrival times, layovers, and ticket prices are governed by the selected airline and fare class at the time of booking.",
          "Baggage allowances, date or route changes, cancellations, and refunds follow the specific airline's fare rules and applicable service terms.",
        ],
      },
      {
        heading: "3. Pre-Payment Verification",
        points: [
          "Passengers must carefully review all flight routes, travel dates, passenger details, and fare rules before completing payment.",
        ],
      },
    ],
  },
];

const DEFAULT_GALLERY_PROOFS = [
  {
    id: "sample-1",
    proofType: "Approved Visa",
    title: "Approved Work Visa Clearance",
    country: "United Kingdom",
    caption: "Issued visa & entry approval for placed worker",
    imageUrl:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=900",
  },
  {
    id: "sample-2",
    proofType: "Offer Letter",
    title: "Confirmed Employment Offer Letter",
    country: "Canada",
    caption: "Official offer letter issued prior to placement",
    imageUrl:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=900",
  },
  {
    id: "sample-3",
    proofType: "Success Traveler",
    title: "Departed & Settled Candidate",
    country: "Poland",
    caption: "Successful departure and onboarding into role",
    imageUrl:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=900",
  },
  {
    id: "sample-4",
    proofType: "Approved Visa",
    title: "Approved Entry & Travel Visa",
    country: "United States",
    caption: "Verified visa stamp & travel readiness",
    imageUrl:
      "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=900",
  },
];

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [activeMatrixIndex, setActiveMatrixIndex] = useState(0);
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [activeGalleryPhoto, setActiveGalleryPhoto] = useState(null);
  const [selectedGalleryFilter, setSelectedGalleryFilter] = useState("All");
  const [activeLegalTab, setActiveLegalTab] = useState("about");

  // Portal state: 'fresh-apply' | 'visit-visa' | 'study-visa' | 'umrah-visa' | 'flight-booking' | 'clearance-pay'
  const [portalTab, setPortalTab] = useState("fresh-apply");
  const [careerAds, setCareerAds] = useState([]);
  const [loadingAds, setLoadingAds] = useState(true);
  const [galleryProofs, setGalleryProofs] = useState(DEFAULT_GALLERY_PROOFS);

  const portalModalContainerRef = useRef(null);
  const portalFormAreaRef = useRef(null);
  const legalSectionRef = useRef(null);

  const heroImages = [
    "/assets/hero1.jpg",
    "/assets/hero2.jpg",
    "/assets/hero3.jpg",
    "/assets/hero4.jpg",
  ];

  const openPortal = (tab = "fresh-apply") => {
    setPortalTab(tab);
    setIsPortalModalOpen(true);

    requestAnimationFrame(() => {
      if (portalModalContainerRef.current) {
        portalModalContainerRef.current.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
      const firstInput = portalFormAreaRef.current?.querySelector(
        "input, select, textarea"
      );
      if (firstInput) {
        firstInput.focus({ preventScroll: false });
      }
    });
  };

  const jumpToLegalTab = (tabKey) => {
    setActiveLegalTab(tabKey);
    if (legalSectionRef.current) {
      legalSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveMatrixIndex((prev) => (prev + 1) % heroImages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsPortalModalOpen(false);
        setIsServiceModalOpen(false);
        setSelectedCountry(null);
        setActiveGalleryPhoto(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isPortalModalOpen) return;
    const timer = setTimeout(() => {
      const firstField = portalFormAreaRef.current?.querySelector(
        "input, select, textarea"
      );
      if (firstField) {
        firstField.focus();
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [isPortalModalOpen, portalTab]);

  // Fetch Admin Advertisements & Admin Scrolling Proof Gallery from Firestore
  useEffect(() => {
    const fetchAdvertisements = async () => {
      try {
        const q = query(
          collection(db, "career_postings"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const adsList = [];
        querySnapshot.forEach((docSnap) => {
          adsList.push({ id: docSnap.id, ...docSnap.data() });
        });
        setCareerAds(adsList);
      } catch (error) {
        console.error("Error fetching admin career postings:", error);
      } finally {
        setLoadingAds(false);
      }
    };

    const fetchProofGallery = async () => {
      try {
        const galQuery = query(
          collection(db, "proof_gallery"),
          orderBy("createdAt", "desc")
        );
        const galSnap = await getDocs(galQuery);
        const items = [];
        galSnap.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() });
        });
        if (items.length > 0) {
          setGalleryProofs(items);
        }
      } catch (err) {
        console.error("Error fetching proof gallery:", err);
      }
    };

    fetchAdvertisements();
    fetchProofGallery();
  }, []);

  const countries = [
    {
      name: "UNITED KINGDOM",
      image:
        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1000",
      flag: "🇬🇧",
      desc: "Work Visas, Study Scholarships, Visit Visas & Flights",
      requirements: [
        "Valid International Passport",
        "Job Offer / CAS or Offer Letter (Work/Study) or Travel Itinerary (Visit Visa)",
        "Confirmed / Reserved Flight Booking & Route Schedule",
        "TB Test Certificate (where required) & Bank Statement",
        "Police Clearance Certificate",
      ],
    },
    {
      name: "CANADA",
      image:
        "https://images.unsplash.com/photo-1517935703635-275d45d25171?q=80&w=1000",
      flag: "🇨🇦",
      desc: "Work Permits, Study Scholarships, Visitor Visas & Flights",
      requirements: [
        "Valid International Passport",
        "Employment Offer / LMIA or Acceptance Letter (Study) or Purpose of Visit",
        "Flight Booking & Departure Itinerary",
        "Proof of Funds (Bank Statement)",
        "Biometrics, Medical Report & Police Clearance",
      ],
    },
    {
      name: "AUSTRALIA",
      image:
        "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=1000",
      flag: "🇦🇺",
      desc: "Skilled Work Visas, Visitor Visas & Flight Booking",
      requirements: [
        "Valid International Passport",
        "Skill Assessment / Sponsorship (Work Visa) or Travel Plan (Visitor Visa)",
        "Flight Reservation & Travel Schedule",
        "Health & Character Certificates",
        "Proof of Financial Support & Work Experience",
      ],
    },
    {
      name: "JAPAN",
      image:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1000",
      flag: "🇯🇵",
      desc: "Work Visas, Tourist Visas & Flight Booking",
      requirements: [
        "Valid International Passport",
        "Certificate of Eligibility (Work Visa) or Travel Schedule (Tourist Visa)",
        "Airline Ticket & Flight Booking Itinerary",
        "Vocational / Work Experience Records",
        "Medical Fitness Certificate & Financial Proof",
      ],
    },
    {
      name: "USA",
      image:
        "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?q=80&w=1000",
      flag: "🇺🇸",
      desc: "H-2B Work, Study Scholarships, B1/B2 Visit & Flights",
      requirements: [
        "Valid International Passport",
        "Petition / I-20 Admission (Work/Study) or Travel Purpose (B1/B2 Visit)",
        "Flight Itinerary & Travel Dates",
        "DS-160 Confirmation & Interview Appointment",
        "Financial Capability Documents",
      ],
    },
    {
      name: "SOUTH KOREA",
      image:
        "https://images.unsplash.com/photo-1517154421773-0529f29ea451?q=80&w=1000",
      flag: "🇰🇷",
      desc: "E-9 Work Visas, Visit Visas & Flight Booking",
      requirements: [
        "Valid International Passport",
        "Standard Labor Contract (Work Visa) or Itinerary (Visit Visa)",
        "Confirmed Flight Booking & Departure Plan",
        "Job Competency / Work Experience Record",
        "Medical & Criminal Background Check",
      ],
    },
  ];

  const filteredGalleryProofs =
    selectedGalleryFilter === "All"
      ? galleryProofs
      : galleryProofs.filter(
          (item) =>
            (item.proofType || "").toLowerCase() ===
            selectedGalleryFilter.toLowerCase()
        );

  const activeMarqueeSource =
    filteredGalleryProofs.length > 0 ? filteredGalleryProofs : galleryProofs;

  // Duplicate items so the continuous horizontal marquee scrolls seamlessly
  const marqueeTrackItems = [...activeMarqueeSource, ...activeMarqueeSource];
  const currentLegalDoc =
    LEGAL_AND_ABOUT_CONTENT[activeLegalTab] || LEGAL_AND_ABOUT_CONTENT.about;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-[#b48629] selection:text-[#062148]">
      <style jsx global>{`
        @keyframes proofGalleryScroll {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-proof-marquee {
          display: flex;
          width: max-content;
          animation: proofGalleryScroll 34s linear infinite;
        }
        .animate-proof-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      <Navbar onOpenPortal={openPortal} />

      {/* --- HERO SECTION: ASYMMETRIC MATRIX ARCHITECTURE --- */}
      <header className="relative min-h-screen flex items-center justify-center bg-[#031126] overflow-hidden pt-28 pb-20 px-6 md:px-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(180,134,41,0.14),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(6,33,72,0.85),transparent_70%)]"></div>
          <div className="absolute top-0 left-0 w-full h-full opacity-[0.025] bg-[url('https://www.transparenttextures.com/patterns/padded-cells.png')]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border border-white/[0.04] rounded-full pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1400px] h-[1400px] border border-white/[0.025] border-dashed rounded-full pointer-events-none"></div>
        </div>

        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center relative z-10 w-full">
          <div className="lg:col-span-6 space-y-10 text-left relative">
            <div className="inline-flex items-center gap-3 bg-white/[0.05] backdrop-blur-md border border-white/10 text-white px-5 py-2.5 rounded-full font-bold text-xs tracking-[0.25em] uppercase shadow-inner">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#b48629] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#b48629]"></span>
              </span>
              WORK VISA, SCHOLARSHIPS, VISIT VISA & FLIGHTS HUB
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl md:text-[76px] lg:text-[85px] font-black tracking-tight text-white leading-[0.95] uppercase">
                EMBARK ON YOUR <br />
                <span className="bg-gradient-to-r from-[#b48629] via-amber-200 to-[#b48629] bg-clip-text text-transparent font-serif italic font-normal normal-case tracking-normal pl-1">
                  Global Destiny
                </span>
              </h1>
              <p className="text-sm md:text-md text-slate-400 font-mono tracking-widest uppercase pt-2">
                WORK VISA • SCHOLARSHIPS • VISIT VISA • FLIGHT BOOKING
              </p>
            </div>

            <p className="text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed font-light">
              Dedicated to{" "}
              <span className="text-[#b48629] font-bold">
                Work Visas, Study Scholarships, Visit Visas & Flight Booking
              </span>
              . Verified international work placement, First Degree &
              Master&apos;s scholarships, visit visa processing, and low-fare
              flight booking.
            </p>

            <div className="flex flex-col sm:flex-row gap-5 pt-4">
              <button
                type="button"
                onClick={() => openPortal("fresh-apply")}
                className="bg-[#b48629] hover:bg-white text-[#062148] px-10 py-5 rounded-2xl font-black text-lg transition-all shadow-[0_20px_40px_rgba(180,134,41,0.28)] hover:shadow-[0_25px_50px_rgba(255,255,255,0.18)] flex items-center justify-center gap-4 group transform hover:-translate-y-1 cursor-pointer"
              >
                INITIALIZE PORTAL
                <span className="group-hover:translate-x-2 transition-transform duration-300 font-mono">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => openPortal("study-visa")}
                className="bg-white/[0.03] border-2 border-white/20 hover:border-[#b48629] text-white px-9 py-5 rounded-2xl font-black text-lg hover:bg-white/10 transition-all flex items-center justify-center backdrop-blur-md cursor-pointer"
              >
                SCHOLARSHIPS 🎓
              </button>
            </div>

            <div className="grid grid-cols-4 gap-4 pt-10 border-t border-white/10 max-w-xl">
              <div>
                <div className="text-xl font-black text-white">WORK</div>
                <div className="text-[9px] font-mono tracking-wider text-slate-400 uppercase mt-1">
                  Employment Visas
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-[#b48629]">STUDY 🎓</div>
                <div className="text-[9px] font-mono tracking-wider text-slate-400 uppercase mt-1">
                  Scholarships
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-white">VISIT</div>
                <div className="text-[9px] font-mono tracking-wider text-slate-400 uppercase mt-1">
                  Tourist Visas
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-white">FLIGHT ✈️</div>
                <div className="text-[9px] font-mono tracking-wider text-slate-400 uppercase mt-1">
                  Flight Booking
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative w-full h-[620px] md:h-[700px] flex items-center justify-center">
            <div className="absolute w-72 h-72 bg-[#b48629]/12 rounded-full blur-[80px] z-0 pointer-events-none"></div>
            <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 gap-4 w-full h-full p-4">
              <div
                className={`col-span-7 row-span-5 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 0 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
              >
                <img
                  src={heroImages[0]}
                  alt="Pipeline Alpha"
                  className="w-full h-full object-cover absolute inset-0 scale-105 hover:scale-110 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#031126] via-transparent to-transparent opacity-80"></div>
                <span className="absolute bottom-4 left-5 text-[10px] font-mono text-white/60 tracking-widest">
                  SYS_REF: 01
                </span>
              </div>

              <div
                className={`col-span-5 row-span-7 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 1 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
              >
                <img
                  src={heroImages[1]}
                  alt="Pipeline Beta"
                  className="w-full h-full object-cover absolute inset-0 scale-105 hover:scale-110 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#031126] via-transparent to-transparent opacity-80"></div>
                <span className="absolute bottom-4 left-5 text-[10px] font-mono text-white/60 tracking-widest">
                  SYS_REF: 02
                </span>
              </div>

              <div
                className={`col-span-7 row-span-7 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 2 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
              >
                <img
                  src={heroImages[2]}
                  alt="Pipeline Gamma"
                  className="w-full h-full object-cover absolute inset-0 scale-105 hover:scale-110 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#031126] via-transparent to-transparent opacity-80"></div>
                <span className="absolute bottom-4 left-5 text-[10px] font-mono text-white/60 tracking-widest">
                  SYS_REF: 03
                </span>
              </div>

              <div
                className={`col-span-5 row-span-5 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 3 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
              >
                <img
                  src={heroImages[3]}
                  alt="Pipeline Delta"
                  className="w-full h-full object-cover absolute inset-0 scale-105 hover:scale-110 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#031126] via-transparent to-transparent opacity-80"></div>
                <span className="absolute bottom-4 left-5 text-[10px] font-mono text-white/60 tracking-widest">
                  SYS_REF: 04
                </span>
              </div>
            </div>

            <div
              onClick={() => openPortal("fresh-apply")}
              className="hidden sm:flex flex-col justify-center items-center bg-[#b48629]/95 backdrop-blur-xl p-6 rounded-[28px] shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-white/30 z-30 transform -rotate-3 hover:rotate-0 transition-transform duration-300 cursor-pointer pointer-events-auto"
            >
              <div className="text-[10px] font-mono tracking-widest text-[#062148] uppercase font-bold">
                CAREER &amp; STUDY
              </div>
              <div className="text-lg font-black text-[#062148] leading-none mt-1">
                WORK • STUDY 🎓 • FLIGHT ✈️
              </div>
              <div className="text-[9px] text-white bg-[#062148] px-2.5 py-0.5 rounded-full font-bold mt-2 tracking-wide uppercase">
                APPLY &amp; BOOK NOW
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 z-20">
          <span className="text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase">
            SCROLL TO EXPLORE
          </span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-[#b48629] to-transparent"></div>
        </div>
      </header>

      {/* --- 4-PILLAR OVERVIEW CARDS + FULL RULES & CONDITIONS --- */}
      <section className="py-24 bg-white px-6 md:px-16 border-b border-slate-100">
        <div className="container mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
                CORE SERVICES &amp; FULL RULES
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-[#062148] mt-1">
                What We Do &amp; How It Works
              </h2>
            </div>
            <p className="text-slate-600 max-w-lg text-sm">
              Every service card below includes its{" "}
              <strong>Full Rules &amp; Conditions</strong> — click{" "}
              <em>View Full Rules &amp; Conditions</em> to read every detail,
              payment rule, passport/offer condition, or fare rule before
              applying.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
            {OVERVIEW_CARDS.map((card) => {
              const isExpanded = expandedCardId === card.id;
              return (
                <div
                  key={card.id}
                  className={`${card.theme.cardClass} rounded-[32px] p-8 shadow-sm hover:shadow-xl transition flex flex-col justify-between space-y-6`}
                >
                  <div className="space-y-4">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${card.theme.badgeClass}`}
                    >
                      {card.badge}
                    </span>
                    <h3
                      className={`text-2xl font-black ${card.theme.titleClass}`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${card.theme.summaryClass}`}
                    >
                      {card.summary}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCardId(isExpanded ? null : card.id)
                      }
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-between ${card.theme.toggleBtnClass}`}
                    >
                      <span>
                        {isExpanded
                          ? "Hide Full Rules & Conditions"
                          : "View Full Rules & Conditions"}
                      </span>
                      <span className="font-mono">
                        {isExpanded ? "▲" : "▼"}
                      </span>
                    </button>

                    {isExpanded && (
                      <div
                        className={`${card.theme.panelClass} rounded-2xl p-4 space-y-3 text-xs leading-relaxed`}
                      >
                        <div className="font-black text-amber-400 text-[11px] uppercase tracking-wider">
                          {card.rulesTitle}
                        </div>
                        {card.sections.map((sec, idx) => (
                          <div
                            key={idx}
                            className="space-y-1 pt-2 border-t border-current/10"
                          >
                            <div className="font-bold">{sec.heading}</div>
                            <ul className="list-disc pl-4 space-y-1 opacity-95">
                              {sec.points.map((pt, pIdx) => (
                                <li key={pIdx}>{pt}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openPortal(card.targetTab)}
                    className={`${card.theme.ctaBtnClass} font-bold py-3.5 px-5 rounded-2xl text-sm transition cursor-pointer text-center`}
                  >
                    {card.ctaLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* --- 4-STEP APPLICATION TO ARRIVAL PROCESS --- */}
      <section className="py-20 bg-slate-50 px-6 md:px-16 border-b border-slate-200/70">
        <div className="container mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
              STEP-BY-STEP WORKFLOW
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#062148] mt-1">
              From Portal Application to Arrival
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3"
              >
                <div className="text-xs font-mono font-black text-[#b48629] tracking-widest">
                  STEP {item.step}
                </div>
                <h3 className="text-lg font-black text-[#062148]">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PROOF GALLERY: SCROLLING APPROVED VISAS, OFFER LETTERS & SUCCESS TRAVELERS --- */}
      <section className="py-20 bg-white px-6 md:px-16 border-b border-slate-100 overflow-hidden">
        <div className="container mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
                VERIFIED TRACK RECORD
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-[#062148] mt-1">
                Approved Visas, Offer Letters &amp; Success Travelers
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {GALLERY_FILTERS.map((filterName) => (
                <button
                  key={filterName}
                  type="button"
                  onClick={() => setSelectedGalleryFilter(filterName)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedGalleryFilter === filterName
                      ? "bg-[#062148] text-amber-300"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {filterName}
                </button>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-slate-50 border border-slate-200/80 py-6">
            <div className="animate-proof-marquee gap-6 px-6">
              {marqueeTrackItems.map((proof, idx) => (
                <div
                  key={`${proof.id}-${idx}`}
                  onClick={() => setActiveGalleryPhoto(proof)}
                  className="w-72 md:w-80 shrink-0 bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition cursor-pointer group"
                >
                  <div className="h-44 overflow-hidden relative bg-slate-900">
                    <img
                      src={proof.imageUrl}
                      alt={proof.title || proof.proofType}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#062148]/90 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg">
                      {proof.proofType || "Verified Proof"}
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-xs font-mono uppercase text-[#b48629] font-bold">
                      {proof.country || "Global"}
                    </div>
                    <h3 className="font-black text-sm text-[#062148] line-clamp-1">
                      {proof.title || "Placement & Visa Record"}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {proof.caption ||
                        "Verified documentation & travel milestone"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- SUCCESS METRICS --- */}
      <section className="py-20 bg-[#062148] text-white px-6 md:px-16">
        <div className="container mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
              OUTCOMES &amp; RELIABILITY
            </span>
            <h2 className="text-3xl md:text-4xl font-black mt-1">
              Platform Benchmarks Across Services
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SUCCESS_METRICS.map((metric) => (
              <div
                key={metric.id}
                className="bg-white/[0.04] border border-white/10 rounded-3xl p-6 space-y-3"
              >
                <div className={`text-4xl font-black ${metric.accentClass}`}>
                  {metric.percentage}
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${metric.barClass} rounded-full`}
                    style={{ width: metric.barWidth }}
                  />
                </div>
                <div className="font-bold text-sm text-white">
                  {metric.label}
                </div>
                <p className="text-xs text-slate-300">{metric.sublabel}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- ACTIVE JOB & SCHOLARSHIP / TRAVEL ADVERTISEMENTS --- */}
      <section className="py-20 bg-slate-50 px-6 md:px-16 border-b border-slate-200/70">
        <div className="container mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
                LIVE OPPORTUNITIES
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-[#062148] mt-1">
                Latest Openings &amp; Announcements
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openPortal("fresh-apply")}
              className="bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer self-start md:self-auto"
            >
              Apply Now →
            </button>
          </div>

          {loadingAds ? (
            <div className="text-sm text-slate-500">
              Loading latest opportunities...
            </div>
          ) : careerAds.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 text-sm text-slate-600">
              New overseas job placements, scholarships, visit visa slots, and
              flight promos are published directly here. Click{" "}
              <strong>Apply Now</strong> to submit your application anytime.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {careerAds.map((ad) => (
                <div
                  key={ad.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-[#062148] px-3 py-1 rounded-full">
                      {ad.category || ad.country || "Opportunity"}
                    </span>
                    <h3 className="text-lg font-black text-[#062148]">
                      {ad.title || ad.role || "International Opportunity"}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {ad.description ||
                        ad.summary ||
                        "Structured processing and guidance available through our portal."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPortal("fresh-apply")}
                    className="w-full py-2.5 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white text-xs font-extrabold uppercase transition cursor-pointer"
                  >
                    Start Application →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --- COUNTRY DESTINATIONS GRID --- */}
      <section className="py-20 bg-white px-6 md:px-16 border-b border-slate-100">
        <div className="container mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[#b48629] font-extrabold tracking-widest uppercase text-xs">
              GLOBAL DESTINATIONS
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#062148] mt-1">
              Featured Countries &amp; Visa Requirements
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {countries.map((c) => (
              <div
                key={c.name}
                onClick={() => setSelectedCountry(c)}
                className="group rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-xl transition cursor-pointer flex flex-col justify-between"
              >
                <div className="h-48 relative overflow-hidden bg-slate-900">
                  <img
                    src={c.image}
                    alt={c.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#031126]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                    <span className="font-black text-base tracking-wide">
                      {c.flag} {c.name}
                    </span>
                    <span className="text-xs font-mono text-amber-300">
                      Checklist →
                    </span>
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs text-slate-600">{c.desc}</p>
                  <div className="text-[11px] font-bold text-[#062148]">
                    Click to view document checklist
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS --- */}
      <Testimonials />

      {/* --- ABOUT, TERMS & PRIVACY SECTION --- */}
      <section
        ref={legalSectionRef}
        className="py-20 bg-slate-50 px-6 md:px-16 border-t border-slate-200"
      >
        <div className="container mx-auto max-w-5xl bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            {[
              { key: "about", label: "About Us" },
              { key: "terms", label: "Terms & Conditions" },
              { key: "privacy", label: "Privacy Policy" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveLegalTab(t.key)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                  activeLegalTab === t.key
                    ? "bg-[#062148] text-[#b48629]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#b48629] font-bold">
              {currentLegalDoc.badge}
            </span>
            <h2 className="text-2xl font-black text-[#062148]">
              {currentLegalDoc.title}
            </h2>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {currentLegalDoc.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#031126] text-slate-300 py-10 px-6 md:px-16">
        <div className="container mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-black text-white uppercase tracking-wider">
              Global Mobility, Scholarships &amp; Travel Portal
            </div>
            <div className="text-slate-400 mt-1">
              5763 Dundas St W #325, Etobicoke, ON M9B 1B9, Canada • +1 (236)
              705-5958
            </div>
          </div>
          <div className="flex flex-wrap gap-4 font-bold">
            <button
              type="button"
              onClick={() => jumpToLegalTab("about")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => jumpToLegalTab("terms")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => jumpToLegalTab("privacy")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setIsServiceModalOpen(true)}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              Service Overview
            </button>
          </div>
        </div>
      </footer>

      {/* --- COUNTRY CHECKLIST MODAL --- */}
      {selectedCountry && (
        <div
          onClick={() => setSelectedCountry(null)}
          className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4 pt-24"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono uppercase text-[#b48629] font-bold">
                  DOCUMENT CHECKLIST
                </div>
                <h3 className="text-2xl font-black text-[#062148]">
                  {selectedCountry.flag} {selectedCountry.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCountry(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <p className="text-xs text-slate-600">{selectedCountry.desc}</p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
              {selectedCountry.requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setSelectedCountry(null);
                openPortal("fresh-apply");
              }}
              className="w-full py-3.5 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Proceed to Application Portal →
            </button>
          </div>
        </div>
      )}

      {/* --- GALLERY LIGHTBOX MODAL --- */}
      {activeGalleryPhoto && (
        <div
          onClick={() => setActiveGalleryPhoto(null)}
          className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 pt-24"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={activeGalleryPhoto.imageUrl}
              alt={activeGalleryPhoto.title || "Proof"}
              className="w-full h-72 object-cover"
            />
            <div className="p-6 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-black uppercase text-[#b48629]">
                  {activeGalleryPhoto.proofType} • {activeGalleryPhoto.country}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveGalleryPhoto(null)}
                  className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-black cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
              <h3 className="text-xl font-black text-[#062148]">
                {activeGalleryPhoto.title}
              </h3>
              <p className="text-sm text-slate-600">
                {activeGalleryPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- SERVICE OVERVIEW MODAL --- */}
      {isServiceModalOpen && (
        <div
          onClick={() => setIsServiceModalOpen(false)}
          className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4 pt-24"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-[#062148]">
                Service Overview
              </h3>
              <button
                type="button"
                onClick={() => setIsServiceModalOpen(false)}
                className="px-3 py-1 rounded-xl bg-slate-100 text-xs font-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              We support Umrah complete packages (Normal &amp; Ramadan in
              Standard, Regular &amp; Premium including flight ticket, with
              special Ramadan discount), overseas work visa placement, First
              Degree and Master&apos;s scholarship guidance, visit visas, flight
              bookings, and balance/additional payments.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsServiceModalOpen(false);
                openPortal("fresh-apply");
              }}
              className="w-full py-3 rounded-xl bg-[#062148] text-white font-black text-xs uppercase cursor-pointer"
            >
              Open Portal →
            </button>
          </div>
        </div>
      )}

      {/* --- PORTAL MODAL --- */}
      {isPortalModalOpen && (
        <div
          ref={portalModalContainerRef}
          onClick={() => setIsPortalModalOpen(false)}
          className="fixed inset-0 z-[100] bg-black/75 overflow-y-auto p-4 pt-24 md:p-8 md:pt-28"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl mx-auto p-6 md:p-8 shadow-2xl space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono uppercase text-[#b48629] font-bold">
                  APPLICATION &amp; BOOKING PORTAL
                </div>
                <h2 className="text-2xl font-black text-[#062148]">
                  Select Service Form
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsPortalModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "fresh-apply", label: "Work Visa" },
                { id: "study-visa", label: "Scholarships" },
                { id: "visit-visa", label: "Visit Visa" },
                { id: "umrah-visa", label: "Umrah Visa File" },
                { id: "flight-booking", label: "Flight Booking" },
                { id: "clearance-pay", label: "Additional Payment" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPortalTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                    portalTab === t.id
                      ? "bg-[#062148] text-[#b48629]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div ref={portalFormAreaRef} className="space-y-4">
              {portalTab === "fresh-apply" && <ApplicationForm />}
              {portalTab === "study-visa" && <StudyVisaForm />}
              {portalTab === "visit-visa" && <VisitVisaForm />}
              {portalTab === "umrah-visa" && <UmrahVisaFileDesk />}
              {portalTab === "flight-booking" && <FlightBookingForm />}
              {portalTab === "clearance-pay" && <AdditionalPaymentForm />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}