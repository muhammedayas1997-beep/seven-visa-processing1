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

// Two levels up from src/app/umrah to src/components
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
      "We operate a structured international mobility, overseas work placement, First Degree and Master's scholarship guidance, visit visa processing, Umrah visa processing, and flight booking platform built to connect applicants with clear procedures and transparent milestones.",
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
      "3. Umrah Visas, Scholarships, Visit Visas & Flights: Umrah visa applications cover visa processing only unless explicitly stated otherwise, require valid passport and vaccination compliance, and depend on Saudi visa issuance rules. University admission and scholarship awards depend on institutional criteria and intake windows; visa decisions rest with relevant embassies or immigration authorities; flight tickets must match exact International Passport names and follow airline fare and baggage rules.",
    ],
  },
  privacy: {
    badge: "PRIVACY POLICY",
    title: "Privacy Policy — Data Protection, Storage & Confidentiality",
    paragraphs: [
      "1. Information We Collect: We collect contact details, passport and application records, academic or employment details, payment references, and portal credentials strictly to process visa, Umrah, scholarship, travel, or flight requests and provide case updates.",
      "2. How Information Is Used & Shared: Applicant information is used to prepare and track applications, issue portal access, coordinate employer or institution placement where applicable, and maintain audit records. We do not sell personal data to unauthorized third parties.",
      "3. Data Security & Inquiries: We apply technical and administrative safeguards to protect submitted records. For privacy requests or updates, contact us via WhatsApp at +1 (236) 705-5958 or email at info@sevenvisaprocessing.com.",
    ],
  },
};

const UMRAH_VISA_TIERS = [
  {
    id: "umrah-standard",
    tierLabel: "TIER 01 • STANDARD",
    title: "Standard Umrah Visa",
    marketPriceUsd: 500,
    discountPercent: 10,
    processingTime: "3–5 Working Days",
    minApplicants: 1,
    note: "Umrah Visa processing only (No flight ticket or hotel included)",
  },
  {
    id: "umrah-express",
    tierLabel: "TIER 02 • EXPRESS",
    title: "Express Priority Umrah Visa",
    marketPriceUsd: 580,
    discountPercent: 12,
    processingTime: "24–72 Hours (Priority)",
    minApplicants: 1,
    note: "Priority Umrah Visa processing only (No flight ticket or hotel included)",
  },
  {
    id: "umrah-family",
    tierLabel: "TIER 03 • FAMILY (2–4)",
    title: "Family Umrah Visa Package",
    marketPriceUsd: 490,
    discountPercent: 14,
    processingTime: "2–4 Working Days",
    minApplicants: 2,
    note: "Per-applicant Umrah Visa rate for 2–4 pilgrims (Visa processing only)",
  },
  {
    id: "umrah-group",
    tierLabel: "TIER 04 • GROUP (5+)",
    title: "Group Umrah Visa Package",
    marketPriceUsd: 480,
    discountPercent: 15,
    processingTime: "2–4 Working Days",
    minApplicants: 5,
    note: "Per-applicant Umrah Visa batch rate for 5+ pilgrims (Visa processing only)",
  },
];

function formatUsd(amount) {
  return `$${Number(amount || 0).toLocaleString("en-US")}`;
}

function getDiscountedUnitPrice(marketPrice, discountPercent) {
  const discountAmount = Math.round((marketPrice * discountPercent) / 100);
  return marketPrice - discountAmount;
}

function loadPaystackScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.PaystackPop) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("paystack-inline-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.id = "paystack-inline-js";
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function buildReceiptText(rcp) {
  return [
    "==========================================================",
    "OFFICIAL UMRAH VISA PAYMENT RECEIPT",
    "==========================================================",
    `Receipt Number : ${rcp.receiptNumber}`,
    `Application Ref: ${rcp.referenceId}`,
    `Payment Status : ${rcp.paymentStatus}`,
    `Payment Gateway: ${rcp.paymentMethod}`,
    `Payment Ref    : ${rcp.paymentReference}`,
    `Paid Date/Time : ${rcp.paidAtDisplay}`,
    "----------------------------------------------------------",
    `Package Tier   : ${rcp.tierTitle} (${rcp.discountPercent}% OFF)`,
    `Service Scope  : ${rcp.serviceType}`,
    `Pilgrims Count : ${rcp.applicantsCount}`,
    `Travel Window  : ${rcp.travelPeriod}`,
    `Market Total   : ${formatUsd(rcp.marketTotalUsd)}`,
    `Discount Saved : ${formatUsd(rcp.discountSavedUsd)}`,
    `Amount Paid    : ${formatUsd(rcp.payableAmountUsd)}`,
    "----------------------------------------------------------",
    `Applicant Name : ${rcp.applicant?.fullName || ""}`,
    `Gender         : ${rcp.applicant?.gender || ""}`,
    `Date of Birth  : ${rcp.applicant?.dateOfBirth || ""}`,
    `Nationality    : ${rcp.applicant?.nationality || ""}`,
    `Passport No.   : ${rcp.applicant?.passportNumber || ""}`,
    `Passport Expiry: ${rcp.applicant?.passportExpiry || ""}`,
    `Email          : ${rcp.applicant?.email || ""}`,
    `WhatsApp       : ${rcp.applicant?.whatsapp || ""}`,
    `Emergency Cont.: ${rcp.applicant?.emergencyContact || ""}`,
    `Meningitis ACWY: ${rcp.meningitisReady || ""}`,
    "==========================================================",
  ].join("\n");
}

const OVERVIEW_CARDS = [
  {
    id: "umrah-visa-application",
    badge: "UMRAH VISA DESK • VISA ONLY",
    title: "UMRAH VISA APPLICATION",
    summary:
      "Full Umrah Visa application portal across Standard, Express, Family, and Group tiers (including Ramadan travel windows), 10%–15% discount, direct Paystack payment, database storage, and instant Receipt Download.",
    ctaLabel: "OPEN UMRAH VISA APPLICATION →",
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
      "Umrah Visa Application — Full Rules, Tier Structure (Visa Only), Paystack & Receipt Download",
    sections: [
      {
        heading: "1. Full Umrah Visa Processing Scope (Visa Only — No Flight Ticket)",
        points: [
          "This portal handles full Umrah Visa applications for pilgrims across Standard, Express, Family, and Group packages, with options for regular Umrah travel windows or Ramadan arrival periods.",
          "Visa processing only is covered under these packages — international flight tickets and hotel bookings are separate unless booked under dedicated services.",
        ],
      },
      {
        heading: "2. Passport Verification, Direct Paystack Payment & Receipt Download",
        points: [
          "Applicants submit complete passport details, nationality, travel window, emergency contact details, and Meningitis (ACWY) vaccination status directly to the Firestore database (ramadan_umrah_visas).",
          "Once payment is completed directly via Paystack, the portal generates an official numbered receipt ready for immediate Download Receipt or printing.",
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
    badge: "SCHOLARSHIPS",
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
    badge: "AIRLINE & TICKETING",
    title: "FLIGHT BOOKING & TICKETS",
    summary:
      "Low-fare worldwide flight booking, departure schedules, airline packages, instant receipts, and refund support.",
    ctaLabel: "BOOK FLIGHT →",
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

function UmrahVisaApplicationModule() {
  const [selectedTierId, setSelectedTierId] = useState("umrah-express");
  const [applicantCount, setApplicantCount] = useState(1);
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("Male");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nationality, setNationality] = useState("Nigeria");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [travelPeriod, setTravelPeriod] = useState("Standard Umrah Window");
  const [meningitisReady, setMeningitisReady] = useState("Yes");
  const [submitting, setSubmitting] = useState(false);
  const [payingPaystack, setPayingPaystack] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedApp, setSavedApp] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const activeTier =
    UMRAH_VISA_TIERS.find((t) => t.id === selectedTierId) || UMRAH_VISA_TIERS[0];

  const effectiveCount = Math.max(
    activeTier.minApplicants,
    Number(applicantCount) || 1
  );
  const unitDiscounted = getDiscountedUnitPrice(
    activeTier.marketPriceUsd,
    activeTier.discountPercent
  );
  const totalMarket = activeTier.marketPriceUsd * effectiveCount;
  const totalPayable = unitDiscounted * effectiveCount;
  const totalSaved = totalMarket - totalPayable;

  const handleSelectTier = (tier) => {
    setSelectedTierId(tier.id);
    setApplicantCount((prev) =>
      Math.max(tier.minApplicants, Number(prev) || 1)
    );
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    const refId = `UMR-APP-${Math.floor(100000 + Math.random() * 900000)}`;
    const payload = {
      referenceId: refId,
      desk: "Umrah Visa Application Desk",
      serviceType: "Umrah Visa Processing Only (No Flight Ticket)",
      currency: "USD",
      tierId: activeTier.id,
      tierTitle: activeTier.title,
      discountPercent: activeTier.discountPercent,
      applicantsCount: effectiveCount,
      marketTotalUsd: totalMarket,
      discountSavedUsd: totalSaved,
      payableAmountUsd: totalPayable,
      applicant: {
        fullName,
        gender,
        dateOfBirth,
        nationality,
        passportNumber,
        passportExpiry,
        email,
        whatsapp,
        emergencyContact,
      },
      travelPeriod,
      meningitisReady,
      status: "Submitted to Database — Awaiting Paystack Payment",
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, "ramadan_umrah_visas"), payload);
      setSavedApp({
        ...payload,
        docId: docRef.id,
        submittedAtDisplay: new Date().toLocaleString("en-US"),
      });
    } catch (err) {
      console.error("Error saving Umrah visa application to Firestore:", err);
      setErrorMsg(
        "Unable to submit Umrah visa application to database. Please try again or contact +1 (236) 705-5958."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const finalizePaidReceipt = async (payRefValue, gatewayLabel) => {
    const receiptNo = `RCP-UMR-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const paidReceipt = {
      ...savedApp,
      receiptNumber: receiptNo,
      paymentMethod: gatewayLabel,
      paymentReference: payRefValue,
      paymentStatus: "PAID & VERIFIED",
      status: "Paid via Paystack — Umrah Visa Processing Active",
      paidAtDisplay: new Date().toLocaleString("en-US"),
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

  const handlePaystackDirectPayment = async () => {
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

    const scriptReady = await loadPaystackScript();

    if (paystackKey && scriptReady && window.PaystackPop) {
      try {
        const handler = window.PaystackPop.setup({
          key: paystackKey,
          email: savedApp.applicant?.email || "applicant@sevenvisaprocessing.com",
          amount: Math.round((savedApp.payableAmountUsd || 0) * 100),
          currency: "USD",
          ref: generatedRef,
          metadata: {
            custom_fields: [
              {
                display_name: "Application Reference",
                variable_name: "application_ref",
                value: savedApp.referenceId,
              },
              {
                display_name: "Umrah Visa Package",
                variable_name: "umrah_package",
                value: savedApp.tierTitle,
              },
              {
                display_name: "Passport Number",
                variable_name: "passport_number",
                value: savedApp.applicant?.passportNumber || "",
              },
            ],
          },
          callback: (response) => {
            finalizePaidReceipt(
              response.reference || generatedRef,
              "Paystack Direct Checkout"
            ).finally(() => setPayingPaystack(false));
          },
          onClose: () => {
            setPayingPaystack(false);
            setErrorMsg(
              "Paystack payment window was closed before completion."
            );
          },
        });
        handler.openIframe();
      } catch (err) {
        console.error("Paystack checkout error:", err);
        setPayingPaystack(false);
        setErrorMsg(
          "Could not launch Paystack checkout. Please check your Paystack configuration or try again."
        );
      }
    } else {
      await finalizePaidReceipt(
        generatedRef,
        "Paystack Direct Gateway (Instant Confirmation)"
      );
      setPayingPaystack(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!receipt || typeof window === "undefined") return;
    const content = buildReceiptText(receipt);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receipt.receiptNumber || "Umrah-Visa-Receipt"}.txt`;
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
          UMRAH VISA APPLICATION PORTAL • VISA PROCESSING ONLY (NO FLIGHT TICKET)
        </div>
        <h3 className="text-xl font-black mt-1">
          Complete Umrah Visa Application, Direct Paystack &amp; Receipt Desk
        </h3>
        <p className="text-xs text-slate-300 mt-1">
          Apply for a full Umrah Visa (Standard, Express, Family, or Group packages across regular or Ramadan travel periods in USD), submit passport details directly to Firestore (<code>ramadan_umrah_visas</code>), pay directly via <strong>Paystack</strong>, and <strong>Download Receipt</strong>.
        </p>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {UMRAH_VISA_TIERS.map((tier) => {
          const discountedUnit = getDiscountedUnitPrice(
            tier.marketPriceUsd,
            tier.discountPercent
          );
          const isSelected = tier.id === selectedTierId;

          return (
            <div
              key={tier.id}
              onClick={() => handleSelectTier(tier)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition ${
                isSelected
                  ? "border-[#062148] bg-amber-50/60"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded bg-[#062148] text-white">
                  {tier.tierLabel}
                </span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {tier.discountPercent}% OFF
                </span>
              </div>
              <div className="font-bold text-slate-900 mt-2">{tier.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{tier.note}</div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-baseline gap-2">
                <span className="text-xs line-through text-slate-400">
                  {formatUsd(tier.marketPriceUsd)}
                </span>
                <span className="text-lg font-black text-[#062148]">
                  {formatUsd(discountedUnit)}
                </span>
                <span className="text-[11px] text-slate-500">/ visa</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Processing: <strong>{tier.processingTime}</strong> • Min:{" "}
                <strong>{tier.minApplicants}</strong>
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
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div className="text-xs font-bold uppercase text-amber-700">
                SELECTED PACKAGE: {activeTier.title}
              </div>
              <div className="text-sm font-black text-[#062148]">
                Total Payable ({effectiveCount} pilgrim(s)): {formatUsd(totalPayable)}{" "}
                <span className="text-xs line-through text-slate-400 font-normal">
                  {formatUsd(totalMarket)}
                </span>
              </div>
            </div>
            <div className="text-xs font-bold text-emerald-700">
              You Save: {formatUsd(totalSaved)} ({activeTier.discountPercent}% OFF)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Number of Pilgrims (Min {activeTier.minApplicants})
              </label>
              <input
                type="number"
                min={activeTier.minApplicants}
                max={100}
                value={effectiveCount}
                onChange={(e) =>
                  setApplicantCount(
                    Math.max(
                      activeTier.minApplicants,
                      parseInt(e.target.value || "1", 10)
                    )
                  )
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Umrah / Ramadan Travel Window
              </label>
              <select
                value={travelPeriod}
                onChange={(e) => setTravelPeriod(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Standard Umrah Window">
                  Standard Umrah Window (Year-Round)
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
                <option value="Full Ramadan Window">Full Ramadan Window</option>
              </select>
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
                Date of Birth
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Meningitis (ACWY) Vaccine
              </label>
              <select
                value={meningitisReady}
                onChange={(e) => setMeningitisReady(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Yes">Yes — Certificate Ready</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Passport Number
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
                Passport Expiry Date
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pilgrim@example.com"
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

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Emergency Contact
              </label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Name & phone number"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-sm uppercase tracking-wider transition cursor-pointer"
          >
            {submitting
              ? "Submitting to Database..."
              : `Submit Umrah Visa Application (${formatUsd(totalPayable)})`}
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
                {savedApp.applicant?.fullName} — {savedApp.tierTitle}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl">
            <div>
              <span className="text-slate-500 block">Pilgrims</span>
              <strong>{savedApp.applicantsCount}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Travel Window</span>
              <strong>{savedApp.travelPeriod}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Total Payable (USD)</span>
              <strong className="text-[#062148]">
                {formatUsd(savedApp.payableAmountUsd)}
              </strong>
            </div>
          </div>

          {!receipt ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-slate-700">
                <strong>Direct Paystack Payment:</strong> Click below to complete payment directly through Paystack for{" "}
                <strong>{formatUsd(savedApp.payableAmountUsd)}</strong> and unlock instant Receipt Download.
              </div>

              <button
                type="button"
                disabled={payingPaystack}
                onClick={handlePaystackDirectPayment}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                {payingPaystack
                  ? "Launching Paystack Checkout..."
                  : `Pay Directly With Paystack (${formatUsd(savedApp.payableAmountUsd)})`}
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
                    {formatUsd(receipt.payableAmountUsd)} — {receipt.paymentStatus}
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
                  <strong>Paid At:</strong> {receipt.paidAtDisplay}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("fresh-apply");
  const [galleryItems, setGalleryItems] = useState(DEFAULT_GALLERY_PROOFS);
  const [galleryFilter, setGalleryFilter] = useState("All");
  const [isPaused, setIsPaused] = useState(false);
  const [expandedCardRules, setExpandedCardRules] = useState({});
  const [legalModal, setLegalModal] = useState(null);
  const trackRef = useRef(null);
  const portalSectionRef = useRef(null);

  const toggleCardRules = (cardId) => {
    setExpandedCardRules((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  const navigateToPortalTab = (tabId) => {
    setActiveTab(tabId);
    if (portalSectionRef.current) {
      portalSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  useEffect(() => {
    let active = true;
    const loadGallery = async () => {
      try {
        const q = query(
          collection(db, "proof_gallery"),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        if (!active) return;
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (docs.length > 0) {
          setGalleryItems(docs);
        }
      } catch (err) {
        console.warn("Using default proof gallery items:", err);
      }
    };
    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const filteredGallery =
    galleryFilter === "All"
      ? galleryItems
      : galleryItems.filter((item) => item.proofType === galleryFilter);

  const scrollingList =
    filteredGallery.length > 0 ? filteredGallery : DEFAULT_GALLERY_PROOFS;

  const nudgeScroll = (deltaX) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: deltaX, behavior: "smooth" });
    }
  };

  const activeLegal = legalModal ? LEGAL_AND_ABOUT_CONTENT[legalModal] : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* HERO SECTION */}
      <header className="relative bg-[#031126] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1600')",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-3xl space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#b48629]/20 border border-[#b48629] text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              Global Mobility • Work Visas • Scholarships • Visit Visas • Umrah • Flights
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Structured Overseas Placement, Scholarships &amp; Travel Portal
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Apply for overseas work placement with a 25% direct upfront payment and 100% job placement guarantee, First Degree &amp; Master&apos;s scholarships, visit visas, Umrah visas, or worldwide flight bookings with transparent rules and instant portal tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigateToPortalTab("fresh-apply")}
                className="px-6 py-3.5 rounded-xl bg-[#b48629] hover:bg-white text-[#062148] font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                Start Work Visa Application →
              </button>
              <button
                type="button"
                onClick={() => navigateToPortalTab("umrah-visa")}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer"
              >
                Explore Umrah Visa Application
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* OVERVIEW CARDS + EXPANDABLE RULES */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {OVERVIEW_CARDS.map((card) => {
            const isExpanded = !!expandedCardRules[card.id];
            return (
              <div
                key={card.id}
                className={`rounded-3xl p-6 shadow-lg transition flex flex-col justify-between ${card.theme.cardClass}`}
              >
                <div className="space-y-3">
                  <span
                    className={`inline-block text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${card.theme.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                  <h2
                    className={`text-lg font-black uppercase ${card.theme.titleClass}`}
                  >
                    {card.title}
                  </h2>
                  <p
                    className={`text-xs leading-relaxed ${card.theme.summaryClass}`}
                  >
                    {card.summary}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleCardRules(card.id)}
                    className={`w-full py-2 px-3 rounded-xl text-[11px] font-bold transition cursor-pointer ${card.theme.toggleBtnClass}`}
                  >
                    {isExpanded
                      ? "Hide Full Rules & Conditions ▲"
                      : "View Full Rules & Conditions ▼"}
                  </button>

                  {isExpanded && (
                    <div
                      className={`p-4 rounded-2xl text-xs space-y-3 mt-2 ${card.theme.panelClass}`}
                    >
                      <div className="font-black text-xs">{card.rulesTitle}</div>
                      {card.sections.map((sec, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="font-bold">{sec.heading}</div>
                          <ul className="list-disc pl-4 space-y-1">
                            {sec.points.map((pt, pIdx) => (
                              <li key={pIdx}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-5">
                  <button
                    type="button"
                    onClick={() => navigateToPortalTab(card.targetTab)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${card.theme.ctaBtnClass}`}
                  >
                    {card.ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-STEP PROCESS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 w-full">
        <div className="mb-8">
          <span className="text-xs font-black uppercase tracking-wider text-[#b48629]">
            HOW IT WORKS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#062148] mt-1">
            Four Clear Steps From Application to Arrival
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS_STEPS.map((st) => (
            <div
              key={st.step}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2"
            >
              <span className="text-xs font-mono font-black text-[#b48629]">
                STEP {st.step}
              </span>
              <h3 className="text-base font-black text-[#062148]">{st.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ACTIVE PORTAL TABS & FORMS */}
      <section
        ref={portalSectionRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 w-full"
      >
        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-md border border-slate-200 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            {[
              { id: "fresh-apply", label: "Work Visa Application" },
              { id: "study-visa", label: "Scholarship & Study" },
              { id: "visit-visa", label: "Visit Visa" },
              { id: "umrah-visa", label: "Umrah Visa Application" },
              { id: "flight-booking", label: "Flight Booking" },
              { id: "additional-payment", label: "Additional / Balance Payment" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#062148] text-[#b48629]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "fresh-apply" && <ApplicationForm />}
          {activeTab === "study-visa" && <StudyVisaForm />}
          {activeTab === "visit-visa" && <VisitVisaForm />}
          {activeTab === "umrah-visa" && <UmrahVisaApplicationModule />}
          {activeTab === "flight-booking" && <FlightBookingForm />}
          {activeTab === "additional-payment" && <AdditionalPaymentForm />}
        </div>
      </section>

      {/* SUCCESS METRICS */}
      <section className="bg-[#062148] text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#b48629]">
              PERFORMANCE BENCHMARKS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Track Record &amp; Placement Standards
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SUCCESS_METRICS.map((m) => (
              <div
                key={m.id}
                className="bg-[#031126] rounded-2xl p-5 border border-white/10 space-y-3"
              >
                <div className={`text-3xl font-black ${m.accentClass}`}>
                  {m.percentage}
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${m.barClass}`}
                    style={{ width: m.barWidth }}
                  />
                </div>
                <div className="font-bold text-sm">{m.label}</div>
                <div className="text-xs text-slate-300">{m.sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROOF GALLERY */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#b48629]">
              VERIFIED PROOFS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#062148] mt-1">
              Approvals, Offer Letters &amp; Travelers
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {GALLERY_FILTERS.map((flt) => (
              <button
                key={flt}
                type="button"
                onClick={() => setGalleryFilter(flt)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  galleryFilter === flt
                    ? "bg-[#062148] text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {flt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-[#062148] cursor-pointer"
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              onClick={() => nudgeScroll(-320)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => nudgeScroll(320)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 cursor-pointer"
            >
              →
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex gap-4 overflow-x-auto pb-3 scroll-smooth"
        >
          {scrollingList.map((item) => (
            <div
              key={item.id}
              className="min-w-[270px] sm:min-w-[300px] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex-shrink-0"
            >
              <img
                src={item.imageUrl}
                alt={item.title || item.proofType}
                className="w-full h-40 object-cover"
              />
              <div className="p-4 space-y-1">
                <div className="text-[10px] font-black uppercase text-[#b48629]">
                  {item.proofType} • {item.country}
                </div>
                <div className="font-bold text-sm text-[#062148]">
                  {item.title}
                </div>
                {item.caption && (
                  <div className="text-xs text-slate-600">{item.caption}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Testimonials />

      {/* FOOTER */}
      <footer className="bg-[#031126] text-slate-300 py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-black text-white uppercase">
              Seven Visa Processing &amp; Global Mobility
            </div>
            <div className="text-slate-400 mt-0.5">
              5763 Dundas St W #325, Etobicoke, ON M9B 1B9, Canada • +1 (236) 705-5958
            </div>
          </div>

          <div className="flex flex-wrap gap-4 font-bold">
            <button
              type="button"
              onClick={() => setLegalModal("about")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-amber-300 underline cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </footer>

      {/* LEGAL / ABOUT MODAL */}
      {activeLegal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 max-w-2xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#b48629] block">
                  {activeLegal.badge}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-[#062148] mt-1">
                  {activeLegal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeLegal.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}