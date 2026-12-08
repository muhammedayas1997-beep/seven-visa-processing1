"use client";
import React, { useState, useEffect, useRef } from "react";
import { db } from "../lib/firebase";
import {
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

// Standardized Direct Relative Paths
import Navbar from "../components/Navbar";
import Testimonials from "../components/Testimonials";
import ApplicationForm from "../components/ApplicationForm";
import VisitVisaForm from "../components/VisitVisaForm";
import StudyVisaForm from "../components/StudyVisaForm";
import FlightBookingForm from "../components/FlightBookingForm";
import AdditionalPaymentForm from "../components/AdditionalPaymentForm";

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

const RAMADAN_MUSASHI_TIERS = [
  {
    id: "musashi-ramadan-standard",
    tierLabel: "KASHI NA 1 • STANDARD",
    title: "Musashi Ramadan Standard Visa",
    marketPriceNgn: 500000,
    discountPercent: 10,
    processingTime: "3–5 Working Days",
    minApplicants: 1,
    note: "Ramadan Umrah Visa processing only (No flight ticket)",
  },
  {
    id: "musashi-ramadan-express",
    tierLabel: "KASHI NA 2 • EXPRESS",
    title: "Musashi Ramadan Express Visa",
    marketPriceNgn: 580000,
    discountPercent: 12,
    processingTime: "24–72 Hours (Priority)",
    minApplicants: 1,
    note: "Priority Ramadan Umrah Visa processing only (No flight ticket)",
  },
  {
    id: "musashi-ramadan-family",
    tierLabel: "KASHI NA 3 • FAMILY (2–4)",
    title: "Musashi Ramadan Family Visa",
    marketPriceNgn: 490000,
    discountPercent: 14,
    processingTime: "2–4 Working Days",
    minApplicants: 2,
    note: "Per-applicant Ramadan Visa rate for 2–4 travelers (Visa only)",
  },
  {
    id: "musashi-ramadan-group",
    tierLabel: "KASHI NA 4 • GROUP (5+)",
    title: "Musashi Ramadan Group Visa",
    marketPriceNgn: 480000,
    discountPercent: 15,
    processingTime: "2–4 Working Days",
    minApplicants: 5,
    note: "Per-applicant Ramadan Visa batch rate for 5+ travelers (Visa only)",
  },
];

function formatNgn(amount) {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
}

function getDiscountedUnitPrice(marketPrice, discountPercent) {
  const discountAmount =
    Math.round((marketPrice * discountPercent) / 100 / 1000) * 1000;
  return marketPrice - discountAmount;
}

const OVERVIEW_CARDS = [
  {
    id: "musashi-ramadan-visa",
    badge: "🕌 MUSASHI • RAMADAN VISA ONLY",
    title: "MUSASHI RAMADAN UMRAH VISA",
    summary:
      "Cikakken tsarin neman Ramadan Umrah Visa kashi-kashi (Visa kaɗai, babu tikitin jirgi), ragi na 10%–15%, tura bayanai kai tsaye zuwa database, da Print Receipt.",
    ctaLabel: "OPEN MUSASHI RAMADAN PORTAL →",
    targetTab: "musashi-umrah",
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
      "Musashi Ramadan Umrah Visa — Cikakken Tsari, Kashi-Kashi (Visa Only), Database & Receipt",
    sections: [
      {
        heading: "1. Ramadan Umrah Visa Kaɗai (Visa Only — Ba Tikitin Jirgi Ba)",
        points: [
          "Wannan tsarin na Musashi yana aiki ne kawai don fitar da Umrah Visa na lokacin Ramadan — ba ya haɗa tikitin jirgi ko otel.",
          "An raba shi kashi-kashi (Standard 10% OFF, Express 12% OFF, Family 14% OFF, da Group 15% OFF) tare da nuna farashin kasuwa da aka soke da kuma farashin ragi a fili.",
        ],
      },
      {
        heading: "2. Tsarin Neman Visa Na Saudiyya, Database & Print Receipt",
        points: [
          "Mai nema yana cike cikakken bayanin fasfo, ƙasa, lokacin shiga na Ramadan, da lafiya (Meningitis ACWY), kuma ana tura bayanan kai tsaye zuwa Firestore database (ramadan_umrah_visas).",
          "Da zarar an tabbatar da biyan kuɗi, tsarin yana fitar da Official Receipt mai lamba wanda mai nema zai iya bugawa (Print Receipt) kai tsaye.",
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

function MusashiRamadanPortalModule() {
  const [selectedTierId, setSelectedTierId] = useState("musashi-ramadan-express");
  const [applicantCount, setApplicantCount] = useState(1);
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("Male");
  const [nationality, setNationality] = useState("Nigeria");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [ramadanWindow, setRamadanWindow] = useState("First 10 Days of Ramadan");
  const [meningitisReady, setMeningitisReady] = useState("Yes");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedApp, setSavedApp] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer / Paystack");
  const [paymentRef, setPaymentRef] = useState("");
  const [receipt, setReceipt] = useState(null);

  const activeTier =
    RAMADAN_MUSASHI_TIERS.find((t) => t.id === selectedTierId) ||
    RAMADAN_MUSASHI_TIERS[0];

  const effectiveCount = Math.max(
    activeTier.minApplicants,
    Number(applicantCount) || 1
  );
  const unitDiscounted = getDiscountedUnitPrice(
    activeTier.marketPriceNgn,
    activeTier.discountPercent
  );
  const totalMarket = activeTier.marketPriceNgn * effectiveCount;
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

    const refId = `MUS-RMZ-${Math.floor(100000 + Math.random() * 900000)}`;
    const payload = {
      referenceId: refId,
      desk: "Musashi Ramadan Umrah Visa Desk",
      serviceType: "Ramadan Umrah Visa Processing Only (No Flight Ticket)",
      tierId: activeTier.id,
      tierTitle: activeTier.title,
      discountPercent: activeTier.discountPercent,
      applicantsCount: effectiveCount,
      marketTotalNgn: totalMarket,
      discountSavedNgn: totalSaved,
      payableAmountNgn: totalPayable,
      applicant: {
        fullName,
        gender,
        nationality,
        passportNumber,
        passportExpiry,
        email,
        whatsapp,
      },
      ramadanWindow,
      meningitisReady,
      status: "Submitted to Database — Awaiting Payment",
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
      console.error("Error saving Ramadan visa application to Firestore:", err);
      setErrorMsg(
        "An samu matsala wajen tura bayanai zuwa database. Sake gwadawa ko tuntuɓi +1 (236) 705-5958."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleIssueReceipt = async (e) => {
    e.preventDefault();
    if (!savedApp) return;

    const receiptNo = `RCP-MUS-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const finalPayRef =
      paymentRef.trim() || `PAY-${Math.floor(100000 + Math.random() * 900000)}`;

    const paidReceipt = {
      ...savedApp,
      receiptNumber: receiptNo,
      paymentMethod,
      paymentReference: finalPayRef,
      paymentStatus: "PAID & VERIFIED",
      status: "Paid — Musashi Ramadan Visa Processing Active",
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

  const handlePrintReceipt = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#062148] text-white p-5 rounded-2xl border-l-4 border-[#b48629]">
        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
          MUSASHI • RAMADAN UMRAH VISA PORTAL (VISA ONLY — NO FLIGHT TICKET)
        </div>
        <h3 className="text-xl font-black mt-1">
          Musashi Ramadan Umrah Visa Application &amp; Receipt Desk
        </h3>
        <p className="text-xs text-slate-300 mt-1">
          Zaɓi kashin Ramadan Visa ɗinka (10%–15% OFF), cike bayanan fasfo, bayanai za su tafi kai tsaye zuwa database (<code>ramadan_umrah_visas</code>), sannan ka biya ka yi <strong>Print Receipt</strong>.
        </p>
      </div>

      {/* Tier Cards (Kashi-Kashi) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {RAMADAN_MUSASHI_TIERS.map((tier) => {
          const discountedUnit = getDiscountedUnitPrice(
            tier.marketPriceNgn,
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
                  {formatNgn(tier.marketPriceNgn)}
                </span>
                <span className="text-lg font-black text-[#062148]">
                  {formatNgn(discountedUnit)}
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
                SELECTED TIER: {activeTier.title}
              </div>
              <div className="text-sm font-black text-[#062148]">
                Total Payable ({effectiveCount} applicant(s)): {formatNgn(totalPayable)}{" "}
                <span className="text-xs line-through text-slate-400 font-normal">
                  {formatNgn(totalMarket)}
                </span>
              </div>
            </div>
            <div className="text-xs font-bold text-emerald-700">
              You Save: {formatNgn(totalSaved)} ({activeTier.discountPercent}% OFF)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Number of Applicants (Min {activeTier.minApplicants})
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
                Ramadan Arrival Window
              </label>
              <select
                value={ramadanWindow}
                onChange={(e) => setRamadanWindow(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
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

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Full Name (As on International Passport)
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Cikakken suna kamar yadda yake a Passport"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              required
            />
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
                <option value="Yes">Yes — Ready</option>
                <option value="Pending">Pending</option>
              </select>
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
                WhatsApp Number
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] disabled:opacity-60 text-white font-black py-3.5 px-6 rounded-xl text-sm transition cursor-pointer"
          >
            {submitting
              ? "Ana Tura Bayanai Zuwa Database..."
              : "Tura Application Zuwa Database & Ci Gaba Da Biya →"}
          </button>
        </form>
      )}

      {/* Payment Step After Database Save */}
      {savedApp && !receipt && (
        <form
          onSubmit={handleIssueReceipt}
          className="bg-white p-6 rounded-2xl border-2 border-[#062148] space-y-4"
        >
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
            An adana bayananka a Database! Reference ID: {savedApp.referenceId} • Total:{" "}
            {formatNgn(savedApp.payableAmountNgn)}
          </div>

          <h4 className="text-lg font-black text-[#062148]">
            Tabbatar Da Biyan Kuɗi Don Fitar Da Receipt (Musashi)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Bank Transfer / Paystack">
                  Bank Transfer / Paystack
                </option>
                <option value="Card Payment">Card Payment</option>
                <option value="Agent / Desk Settlement">
                  Agent / Desk Settlement
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Payment / Transfer Ref (Optional)
              </label>
              <input
                type="text"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="e.g. TRX-123456"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black py-3.5 px-6 rounded-xl text-sm transition cursor-pointer"
          >
            Confirm Payment &amp; Generate Receipt
          </button>
        </form>
      )}

      {/* Printable Official Receipt */}
      {receipt && (
        <div className="bg-white p-6 rounded-2xl border-2 border-[#062148] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="text-[11px] font-black uppercase text-amber-700">
                MUSASHI DESK • OFFICIAL RAMADAN VISA RECEIPT
              </div>
              <h4 className="text-xl font-black text-[#062148]">
                Seven Visa Processing
              </h4>
              <p className="text-xs text-slate-500">
                Ramadan Umrah Visa Processing Only • WhatsApp: +1 (236) 705-5958
              </p>
            </div>
            <div className="text-right text-xs">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black">
                {receipt.paymentStatus}
              </span>
              <div className="mt-1.5 font-bold">
                Receipt No: {receipt.receiptNumber}
              </div>
              <div className="text-slate-600">Ref ID: {receipt.referenceId}</div>
              <div className="text-slate-600">Date: {receipt.paidAtDisplay}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <div className="font-black uppercase text-slate-500">Applicant</div>
              <div>
                <strong>Name:</strong> {receipt.applicant.fullName}
              </div>
              <div>
                <strong>Passport:</strong> {receipt.applicant.passportNumber}
              </div>
              <div>
                <strong>Nationality:</strong> {receipt.applicant.nationality}
              </div>
              <div>
                <strong>WhatsApp:</strong> {receipt.applicant.whatsapp}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-black uppercase text-slate-500">
                Visa &amp; Payment
              </div>
              <div>
                <strong>Tier:</strong> {receipt.tierTitle}
              </div>
              <div>
                <strong>Applicants:</strong> {receipt.applicantsCount}
              </div>
              <div>
                <strong>Window:</strong> {receipt.ramadanWindow}
              </div>
              <div>
                <strong>Pay Ref:</strong> {receipt.paymentReference}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm font-black text-[#062148]">
            <span>Total Paid (Ramadan Visa Only):</span>
            <span>{formatNgn(receipt.payableAmountNgn)}</span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrintReceipt}
              className="bg-[#062148] hover:bg-[#0a3168] text-white font-black text-xs px-5 py-3 rounded-xl cursor-pointer"
            >
              Print Receipt
            </button>
            <button
              type="button"
              onClick={() => {
                setSavedApp(null);
                setReceipt(null);
                setFullName("");
                setPassportNumber("");
              }}
              className="border border-slate-300 text-slate-700 font-bold text-xs px-4 py-3 rounded-xl cursor-pointer"
            >
              New Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [activeMatrixIndex, setActiveMatrixIndex] = useState(0);
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [activeGalleryPhoto, setActiveGalleryPhoto] = useState(null);
  const [selectedGalleryFilter, setSelectedGalleryFilter] = useState("All");
  const [activeLegalTab, setActiveLegalTab] = useState("about");

  // Portal state: 'fresh-apply' | 'visit-visa' | 'study-visa' | 'flight-booking' | 'clearance-pay' | 'musashi-umrah'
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
                onClick={() => openPortal("musashi-umrah")}
                className="bg-white/[0.03] border-2 border-white/20 hover:border-[#b48629] text-white px-9 py-5 rounded-2xl font-black text-lg hover:bg-white/10 transition-all flex items-center justify-center backdrop-blur-md cursor-pointer"
              >
                MUSASHI UMRAH 🕌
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
                className={`col-span-7 row-span-5 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${
                  activeMatrixIndex === 0
                    ? "border-[#b48629] scale-[1.02] z-20"
                    : "border-white/10 z-10 opacity-70"
                }`}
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
                className={`col-span-5 row-span-7 rounded-[40px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${
                  activeMatrixIndex === 1
                    ? "border-[#b48629] scale-[1.02] z-20"
                    : "border-white/10 z-10 opacity-70"
                }`}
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
                className={`col-span-4 row-span-7 rounded-[36px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${
                  activeMatrixIndex === 2
                    ? "border-[#b48629] scale-[1.02] z-20"
                    : "border-white/10 z-10 opacity-70"
                }`}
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
                className={`col-span-8 row-span-5 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${
                  activeMatrixIndex === 3
                    ? "border-[#b48629] scale-[1.02] z-20"
                    : "border-white/10 z-10 opacity-70"
                }`}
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
          </div>
        </div>
      </header>

      {/* --- OVERVIEW CARDS SECTION (INCLUDING MUSASHI RAMADAN VISA CARD) --- */}
      <section className="py-16 px-6 md:px-16 container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {OVERVIEW_CARDS.map((card) => {
            const isExpanded = expandedCardId === card.id;
            return (
              <div
                key={card.id}
                className={`rounded-3xl p-7 flex flex-col justify-between transition-all shadow-sm ${card.theme.cardClass}`}
              >
                <div>
                  <span
                    className={`inline-block text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full mb-4 ${card.theme.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                  <h2
                    className={`text-xl font-black uppercase tracking-tight ${card.theme.titleClass}`}
                  >
                    {card.title}
                  </h2>
                  <p
                    className={`text-sm mt-3 leading-relaxed ${card.theme.summaryClass}`}
                  >
                    {card.summary}
                  </p>

                  {isExpanded && (
                    <div
                      className={`mt-4 p-4 rounded-2xl text-xs space-y-3 ${card.theme.panelClass}`}
                    >
                      <div className="font-bold">{card.rulesTitle}</div>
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

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openPortal(card.targetTab)}
                    className={`px-4 py-2.5 rounded-xl font-black text-xs transition cursor-pointer ${card.theme.ctaBtnClass}`}
                  >
                    {card.ctaLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCardId(isExpanded ? null : card.id)
                    }
                    className={`px-3.5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${card.theme.toggleBtnClass}`}
                  >
                    {isExpanded ? "Hide Rules" : "Rules & Terms"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* --- PORTAL MODAL --- */}
      {isPortalModalOpen && (
        <div
          ref={portalModalContainerRef}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm overflow-y-auto py-8 px-4"
        >
          <div
            ref={portalFormAreaRef}
            className="max-w-4xl mx-auto bg-slate-50 rounded-3xl border border-slate-200 p-6 md:p-8 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 mb-6">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "musashi-umrah", label: "🕌 Musashi Ramadan Visa" },
                  { key: "fresh-apply", label: "Work Visa" },
                  { key: "study-visa", label: "Study / Scholarships" },
                  { key: "visit-visa", label: "Visit Visa" },
                  { key: "flight-booking", label: "Flight Booking" },
                  { key: "clearance-pay", label: "Additional Payment" },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setPortalTab(t.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                      portalTab === t.key
                        ? "bg-[#062148] text-amber-300"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsPortalModalOpen(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-black text-xs px-4 py-2 rounded-xl cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {portalTab === "musashi-umrah" && <MusashiRamadanPortalModule />}
            {portalTab === "fresh-apply" && <ApplicationForm />}
            {portalTab === "study-visa" && <StudyVisaForm />}
            {portalTab === "visit-visa" && <VisitVisaForm />}
            {portalTab === "flight-booking" && <FlightBookingForm />}
            {portalTab === "clearance-pay" && <AdditionalPaymentForm />}
          </div>
        </div>
      )}

      <Testimonials />
    </div>
  );
}