"use client";
import React, { useState } from "react";

const RAMADAN_VISA_TIERS = [
  {
    id: "ramadan-standard",
    code: "RMZ-T1",
    badge: "RAMADAN TIER 1 • 10% OFF",
    title: "Ramadan Standard Visa",
    subtitle: "Individual Ramadan Umrah visa processing (Visa only).",
    marketPriceNgn: 500000,
    discountPercent: 10,
    processingTime: "3–5 Working Days",
    stayWindow: "Up to 30 Days (Ramadan Window)",
    minApplicants: 1,
    perks: [
      "Official Saudi Ramadan Umrah Visa filing",
      "Mandatory visa medical/travel insurance included",
      "Passport & document eligibility check",
      "Application tracking ID & WhatsApp desk support",
    ],
  },
  {
    id: "ramadan-express",
    code: "RMZ-T2",
    badge: "FAST-TRACK TIER 2 • 12% OFF",
    title: "Ramadan Express Visa",
    subtitle: "Priority submission for tight Ramadan schedules.",
    marketPriceNgn: 580000,
    discountPercent: 12,
    processingTime: "24–72 Hours (Priority)",
    stayWindow: "Up to 30 Days (Ramadan Window)",
    minApplicants: 1,
    perks: [
      "Priority file verification & fast-track submission",
      "Official Saudi Ramadan Umrah Visa filing",
      "Mandatory visa medical/travel insurance included",
      "Direct status updates & priority support",
    ],
  },
  {
    id: "ramadan-family",
    code: "RMZ-T3",
    badge: "FAMILY TIER 3 • 14% OFF",
    title: "Ramadan Family Visa",
    subtitle: "Linked Ramadan visa batch for 2–4 applicants.",
    marketPriceNgn: 490000,
    discountPercent: 14,
    processingTime: "2–4 Working Days",
    stayWindow: "Up to 30 Days (Ramadan Window)",
    minApplicants: 2,
    perks: [
      "Discounted per-applicant rate (2–4 travelers)",
      "Coordinated family application batch handling",
      "Mandatory visa medical/travel insurance included",
      "Unified batch reference & printable receipt",
    ],
  },
  {
    id: "ramadan-group",
    code: "RMZ-T4",
    badge: "GROUP TIER 4 • 15% OFF",
    title: "Ramadan Group Visa",
    subtitle: "Structured group visa batch for 5+ applicants.",
    marketPriceNgn: 480000,
    discountPercent: 15,
    processingTime: "2–4 Working Days",
    stayWindow: "Up to 30 Days (Ramadan Window)",
    minApplicants: 5,
    perks: [
      "Best per-applicant rate for 5+ travelers",
      "Dedicated batch coordinator & file audit",
      "Mandatory visa medical/travel insurance included",
      "Group submission & printable official receipt",
    ],
  },
];

function formatNgn(amount) {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
}

function getDiscountedUnitPrice(marketPrice, discountPercent) {
  const discountAmount = Math.round((marketPrice * discountPercent) / 100 / 1000) * 1000;
  return marketPrice - discountAmount;
}

/**
 * Optional Firestore / Backend persistence hook.
 * If you pass `firestoreDb` (from firebase/firestore) or `apiEndpoint`, it saves directly.
 */
async function persistUmrahApplication(payload, firestoreDb, apiEndpoint) {
  if (firestoreDb) {
    const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
    await addDoc(collection(firestoreDb, "ramadan_umrah_visas"), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }

  if (apiEndpoint) {
    await fetch(apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }
}

export default function RamadanUmrahVisaPortal({ firestoreDb = null, apiEndpoint = "" }) {
  const [step, setStep] = useState(1);
  const [selectedTierId, setSelectedTierId] = useState("ramadan-express");
  const [applicantCount, setApplicantCount] = useState(1);

  // Applicant & Saudi Visa Intake Fields
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("Male");
  const [nationality, setNationality] = useState("Nigeria");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [ramadanArrivalWindow, setRamadanArrivalWindow] = useState("First 10 Days of Ramadan");
  const [meningitisVaccinated, setMeningitisVaccinated] = useState("Yes");
  const [acceptedDeclaration, setAcceptedDeclaration] = useState(false);

  // Submission & Payment Receipt State
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [applicationRecord, setApplicationRecord] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer / Paystack");
  const [paymentReference, setPaymentReference] = useState("");
  const [receiptData, setReceiptData] = useState(null);

  const activeTier =
    RAMADAN_VISA_TIERS.find((t) => t.id === selectedTierId) || RAMADAN_VISA_TIERS[0];

  const effectiveCount = Math.max(activeTier.minApplicants, Number(applicantCount) || 1);
  const unitDiscounted = getDiscountedUnitPrice(
    activeTier.marketPriceNgn,
    activeTier.discountPercent
  );
  const totalMarket = activeTier.marketPriceNgn * effectiveCount;
  const totalPayable = unitDiscounted * effectiveCount;
  const totalSaved = totalMarket - totalPayable;

  const handleSelectTier = (tier) => {
    setSelectedTierId(tier.id);
    setApplicantCount((prev) => Math.max(tier.minApplicants, Number(prev) || 1));
  };

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    setSaveError("");

    if (!acceptedDeclaration) {
      setSaveError("Please confirm the Ramadan Visa-Only declaration before submitting.");
      return;
    }

    setSaving(true);
    const refCode = `SVP-RMZ-${Math.floor(100000 + Math.random() * 900000)}`;
    const record = {
      referenceId: refCode,
      portal: "Seven Visa Processing — Ramadan Umrah Visa Portal",
      serviceScope: "Ramadan Umrah Visa Processing Only (No Flight Ticket)",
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
      visaDetails: {
        ramadanArrivalWindow,
        meningitisVaccinated,
        processingTime: activeTier.processingTime,
        stayWindow: activeTier.stayWindow,
      },
      status: "Submitted — Awaiting Payment Confirmation",
      submittedAtIso: new Date().toISOString(),
    };

    try {
      await persistUmrahApplication(record, firestoreDb, apiEndpoint);
      setApplicationRecord(record);
      setStep(4);
    } catch (err) {
      setSaveError("Could not save to database automatically. Please try again or contact support.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPaymentAndGenerateReceipt = async (e) => {
    e.preventDefault();
    if (!applicationRecord) return;

    const receiptNo = `RCP-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const finalRef = paymentReference.trim() || `PAY-${Math.floor(100000 + Math.random() * 900000)}`;

    const paidRecord = {
      ...applicationRecord,
      receiptNumber: receiptNo,
      paymentMethod,
      paymentReference: finalRef,
      paymentStatus: "PAID / CONFIRMED",
      status: "Paid — Queued for Saudi Visa Processing",
      paidAtFormatted: new Date().toLocaleString("en-NG"),
    };

    try {
      await persistUmrahApplication(
        {
          ...paidRecord,
          eventType: "PAYMENT_RECEIPT_ISSUED",
        },
        firestoreDb,
        apiEndpoint
      );
    } catch (_) {
      // Still allow receipt rendering locally if offline
    }

    setApplicationRecord(paidRecord);
    setReceiptData(paidRecord);
  };

  const handlePrintReceipt = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const whatsappText = encodeURIComponent(
    `Assalamu Alaikum Seven Visa Processing,\n` +
      `Ramadan Umrah Visa (Visa Only) Application:\n` +
      `• Ref ID: ${applicationRecord?.referenceId || "Pending"}\n` +
      `• Tier: ${activeTier.title} (${activeTier.discountPercent}% OFF)\n` +
      `• Applicants: ${effectiveCount}\n` +
      `• Visa Fee: ${formatNgn(totalPayable)}\n` +
      `• Name: ${fullName || "N/A"}\n` +
      `• Passport: ${passportNumber || "N/A"}`
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Print Styles for Clean Receipt Output */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; }
          .print-receipt-box {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      {/* Top Official Banner */}
      <div className="no-print bg-[#041630] text-slate-200 text-xs py-2.5 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            SEVEN VISA PROCESSING • OFFICIAL RAMADAN UMRAH VISA PORTAL (VISA PROCESSING ONLY)
          </span>
          <span className="text-amber-400 font-semibold">WhatsApp: +1 (236) 705-5958</span>
        </div>
      </div>

      {/* Hero Header */}
      <header className="no-print bg-gradient-to-br from-[#062148] via-[#072c5e] to-[#041630] text-white py-12 px-4 border-b-4 border-amber-500">
        <div className="max-w-6xl mx-auto">
          <div className="inline-block bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold px-3 py-1 rounded-full mb-3">
            RAMADAN UMRAH VISA ONLY • NO AIRLINE TICKETS BUNDLED
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            Ramadan Umrah Visa Processing Portal
          </h1>
          <p className="mt-3 text-slate-200 text-sm md:text-base max-w-3xl leading-relaxed">
            Structured Saudi Umrah visa processing for the <strong>Ramadan season</strong> across
            tiered packages with <strong>10% to 15% discounted visa rates</strong>, real-time
            database submission, and instant printable payment receipts.
          </p>

          {/* 4-Step Progress Bar */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { n: 1, label: "1. Ramadan Visa Tier" },
              { n: 2, label: "2. Passport & Applicant" },
              { n: 3, label: "3. Health & Declaration" },
              { n: 4, label: "4. Payment & Print Receipt" },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => {
                  if (s.n < 4 || applicationRecord) setStep(s.n);
                }}
                className={`text-left px-4 py-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  step === s.n
                    ? "bg-amber-500 text-[#062148] border-amber-400"
                    : "bg-white/10 text-white border-white/15 hover:bg-white/15"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Step 1: Tiered Ramadan Visa Packages (Kashi-Kashi) */}
      {step === 1 && (
        <section className="no-print max-w-6xl mx-auto py-10 px-4">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              KASHI-KASHI • RAMADAN VISA TIERS (VISA ONLY)
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-[#062148] mt-1">
              Choose Your Ramadan Umrah Visa Tier
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              All rates below are for <strong>Ramadan Umrah visa processing only</strong>. Flight
              tickets and hotels are not included.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {RAMADAN_VISA_TIERS.map((tier) => {
              const discounted = getDiscountedUnitPrice(
                tier.marketPriceNgn,
                tier.discountPercent
              );
              const isSelected = tier.id === selectedTierId;

              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl bg-white p-6 flex flex-col justify-between border transition ${
                    isSelected
                      ? "border-2 border-[#062148] ring-2 ring-amber-400/50 shadow-lg"
                      : "border-slate-200 shadow-sm"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-slate-100 text-[#062148]">
                        {tier.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#062148]">{tier.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{tier.subtitle}</p>

                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="text-xs text-slate-400 line-through">
                        Market Rate: {formatNgn(tier.marketPriceNgn)}
                      </div>
                      <div className="text-2xl font-extrabold text-[#062148] mt-0.5">
                        {formatNgn(discounted)}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                        Save {formatNgn(tier.marketPriceNgn - discounted)} per visa ({tier.discountPercent}% OFF)
                      </div>
                    </div>

                    <div className="mt-4 bg-slate-50 rounded-lg p-3 text-xs space-y-1 text-slate-700">
                      <div>
                        <strong>Processing:</strong> {tier.processingTime}
                      </div>
                      <div>
                        <strong>Min Applicants:</strong> {tier.minApplicants}
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-slate-700">
                      {tier.perks.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleSelectTier(tier);
                      setStep(2);
                    }}
                    className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-bold bg-[#062148] hover:bg-[#0a3168] text-white transition cursor-pointer"
                  >
                    Continue With {tier.title}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Steps 2 & 3: Saudi Visa Application Form + Live Summary */}
      {(step === 2 || step === 3) && (
        <section className="no-print max-w-6xl mx-auto py-10 px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-amber-700">
                    STEP {step} OF 3 • RAMADAN VISA APPLICATION
                  </span>
                  <h2 className="text-2xl font-bold text-[#062148]">
                    {step === 2
                      ? "Applicant & International Passport Details"
                      : "Ramadan Travel Window, Health & Declaration"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#062148] underline cursor-pointer"
                >
                  Change Tier
                </button>
              </div>

              {saveError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs font-semibold">
                  {saveError}
                </div>
              )}

              <form onSubmit={handleApplicationSubmit} className="space-y-5">
                {step === 2 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Visa Tier
                        </label>
                        <select
                          value={selectedTierId}
                          onChange={(e) => {
                            const found = RAMADAN_VISA_TIERS.find((t) => t.id === e.target.value);
                            if (found) handleSelectTier(found);
                          }}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                        >
                          {RAMADAN_VISA_TIERS.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title} ({t.discountPercent}% OFF)
                            </option>
                          ))}
                        </select>
                      </div>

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
                              Math.max(activeTier.minApplicants, parseInt(e.target.value || "1", 10))
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                        Full Name (Exact Match With Passport)
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Abdulrahman Mohammed Ayas"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        required
                      />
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
                          Nationality / Passport Country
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
                          Passport Expiry Date (6+ Months Validity)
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

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="bg-[#062148] hover:bg-[#0a3168] text-white font-bold text-sm px-6 py-3 rounded-xl cursor-pointer"
                      >
                        Next: Ramadan Window &amp; Declaration →
                      </button>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Planned Ramadan Entry Window
                        </label>
                        <select
                          value={ramadanArrivalWindow}
                          onChange={(e) => setRamadanArrivalWindow(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                        >
                          <option value="First 10 Days of Ramadan">First 10 Days of Ramadan</option>
                          <option value="Middle 10 Days of Ramadan">Middle 10 Days of Ramadan</option>
                          <option value="Last 10 Days of Ramadan (Qiyam/Itikaf)">
                            Last 10 Days of Ramadan (Qiyam/Itikaf)
                          </option>
                          <option value="Full Ramadan Window">Full Ramadan Window</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                          Meningitis (ACWY) Vaccination Ready?
                        </label>
                        <select
                          value={meningitisVaccinated}
                          onChange={(e) => setMeningitisVaccinated(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                        >
                          <option value="Yes">Yes — Certificate Available / Scheduled</option>
                          <option value="Pending">Pending — Will Complete Before Travel</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-slate-800 space-y-2">
                      <div className="font-bold text-[#062148]">
                        Official Ramadan Visa-Only Declaration
                      </div>
                      <p>
                        I understand this application is strictly for <strong>Ramadan Umrah Visa processing only</strong>.
                        Airline flight tickets, hotel reservations, and ground transport are separate
                        and not bundled into this visa fee.
                      </p>
                      <label className="flex items-start gap-2 pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={acceptedDeclaration}
                          onChange={(e) => setAcceptedDeclaration(e.target.checked)}
                          className="mt-0.5"
                          required
                        />
                        <span>
                          I confirm that my passport details are accurate and I accept the Ramadan
                          Visa-Only processing terms.
                        </span>
                      </label>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="border border-slate-300 text-slate-700 font-bold text-sm px-5 py-3 rounded-xl cursor-pointer"
                      >
                        ← Back
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-xl cursor-pointer"
                      >
                        {saving
                          ? "Saving to Database..."
                          : "Submit to Database & Proceed to Payment"}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>

            {/* Summary Sidebar */}
            <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                VISA FEE SUMMARY (VISA ONLY)
              </div>
              <h3 className="text-lg font-bold text-[#062148] mt-1">{activeTier.title}</h3>

              <div className="mt-4 space-y-2.5 text-sm border-t border-b border-slate-100 py-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Applicants:</span>
                  <span className="font-bold">{effectiveCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Market Total:</span>
                  <span className="line-through text-slate-400">{formatNgn(totalMarket)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({activeTier.discountPercent}% OFF):</span>
                  <span>-{formatNgn(totalSaved)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#062148] pt-2 border-t border-slate-100">
                  <span>Total Visa Fee:</span>
                  <span>{formatNgn(totalPayable)}</span>
                </div>
              </div>

              <a
                href={`https://wa.me/12367055958?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block text-center bg-slate-100 hover:bg-slate-200 text-[#062148] font-bold text-xs py-2.5 px-4 rounded-xl"
              >
                Need Help? Chat on WhatsApp
              </a>
            </aside>
          </div>
        </section>
      )}

      {/* Step 4: Payment Confirmation & Printable Receipt */}
      {step === 4 && applicationRecord && (
        <section className="max-w-4xl mx-auto py-10 px-4">
          {!receiptData ? (
            <div className="no-print bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
              <div className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
                SAVED TO DATABASE • REF: {applicationRecord.referenceId}
              </div>
              <h2 className="text-2xl font-bold text-[#062148]">
                Complete Visa Payment &amp; Generate Receipt
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Amount payable for <strong>{applicationRecord.tierTitle}</strong> (
                {applicationRecord.applicantsCount} applicant(s)):{" "}
                <strong className="text-[#062148]">
                  {formatNgn(applicationRecord.payableAmountNgn)}
                </strong>
              </p>

              <form onSubmit={handleConfirmPaymentAndGenerateReceipt} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Payment Channel
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="Bank Transfer / Paystack">Bank Transfer / Paystack</option>
                    <option value="Card Payment">Card Payment</option>
                    <option value="Office / Agent Settlement">Office / Agent Settlement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Payment / Transfer Reference (Optional — Auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g. TRX-987654321"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="bg-[#062148] hover:bg-[#0a3168] text-white font-bold text-sm px-6 py-3 rounded-xl cursor-pointer"
                  >
                    Confirm Payment &amp; Issue Receipt
                  </button>
                  <a
                    href={`https://wa.me/12367055958?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm px-5 py-3 rounded-xl"
                  >
                    Send Proof / Details on WhatsApp
                  </a>
                </div>
              </form>
            </div>
          ) : (
            /* Printable Official Payment Receipt */
            <div className="print-receipt-box bg-white rounded-2xl border-2 border-[#062148] p-6 md:p-8 shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    OFFICIAL VISA PAYMENT RECEIPT
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#062148] mt-1">
                    Seven Visa Processing
                  </h2>
                  <p className="text-xs text-slate-600">
                    Ramadan Umrah Visa Processing Portal (Visa Only) • WhatsApp: +1 (236) 705-5958
                  </p>
                </div>
                <div className="text-right text-xs">
                  <div className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full inline-block">
                    {receiptData.paymentStatus}
                  </div>
                  <div className="mt-2 font-bold text-slate-800">
                    Receipt No: {receiptData.receiptNumber}
                  </div>
                  <div className="text-slate-600">App Ref: {receiptData.referenceId}</div>
                  <div className="text-slate-600">Date: {receiptData.paidAtFormatted}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b border-slate-200 text-xs">
                <div>
                  <div className="font-bold uppercase text-slate-500 mb-1.5">
                    Applicant Information
                  </div>
                  <div className="space-y-1 text-slate-800">
                    <div>
                      <strong>Full Name:</strong> {receiptData.applicant.fullName}
                    </div>
                    <div>
                      <strong>Passport No:</strong> {receiptData.applicant.passportNumber}
                    </div>
                    <div>
                      <strong>Nationality:</strong> {receiptData.applicant.nationality}
                    </div>
                    <div>
                      <strong>Email:</strong> {receiptData.applicant.email}
                    </div>
                    <div>
                      <strong>WhatsApp:</strong> {receiptData.applicant.whatsapp}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="font-bold uppercase text-slate-500 mb-1.5">
                    Ramadan Visa &amp; Payment Summary
                  </div>
                  <div className="space-y-1 text-slate-800">
                    <div>
                      <strong>Visa Tier:</strong> {receiptData.tierTitle}
                    </div>
                    <div>
                      <strong>Applicants:</strong> {receiptData.applicantsCount}
                    </div>
                    <div>
                      <strong>Ramadan Window:</strong> {receiptData.visaDetails.ramadanArrivalWindow}
                    </div>
                    <div>
                      <strong>Payment Method:</strong> {receiptData.paymentMethod}
                    </div>
                    <div>
                      <strong>Payment Ref:</strong> {receiptData.paymentReference}
                    </div>
                  </div>
                </div>
              </div>

              <div className="py-5 border-b border-slate-200 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Standard Market Rate Total:</span>
                  <span className="line-through text-slate-400">
                    {formatNgn(receiptData.marketTotalNgn)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Seasonal Discount ({receiptData.discountPercent}% OFF):</span>
                  <span>-{formatNgn(receiptData.discountSavedNgn)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-[#062148] pt-2 border-t border-slate-100">
                  <span>Total Amount Paid (Visa Only):</span>
                  <span>{formatNgn(receiptData.payableAmountNgn)}</span>
                </div>
              </div>

              <div className="mt-4 text-[11px] text-slate-500">
                Note: This receipt confirms Ramadan Umrah visa processing fee settlement only.
                Airline tickets and hotel bookings are separate.
              </div>

              <div className="no-print mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="bg-[#062148] hover:bg-[#0a3168] text-white font-bold text-sm px-6 py-3 rounded-xl cursor-pointer"
                >
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setReceiptData(null);
                    setApplicationRecord(null);
                  }}
                  className="border border-slate-300 text-slate-700 font-bold text-sm px-5 py-3 rounded-xl cursor-pointer"
                >
                  New Visa Application
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}