"use client";
import React, { useState, useMemo } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export default function VisitVisaForm() {
  const [activeMode, setActiveMode] = useState("apply"); // 'apply' or 'refund'
  const [regionFilter, setRegionFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const visitDestinations = [
    {
      label: "United Kingdom 🇬🇧 (Standard Visitor Visa)",
      country: "United Kingdom",
      region: "Europe",
      feeUSD: 183,
      displayFee: "$183 (£135)",
      processingDays: "15 - 21 Working Days",
      note: "Standard 6-month visitor fee reference; TLScontact/priority fees may apply separately.",
    },
    {
      label: "Canada 🇨🇦 (Temporary Resident Visitor Visa)",
      country: "Canada",
      region: "North America",
      feeUSD: 75,
      displayFee: "$75 (CAD 100)",
      processingDays: "20 - 35 Working Days",
      note: "Visitor visa fee reference (CAD 100); biometrics (CAD 85) may apply if required.",
    },
    {
      label: "United States 🇺🇸 (B1/B2 Visit & Tourist Visa)",
      country: "United States",
      region: "North America",
      feeUSD: 185,
      displayFee: "$185",
      processingDays: "10 - 25 Working Days (Post-Interview)",
      note: "Standard B1/B2 nonimmigrant MRV application fee reference.",
    },
    {
      label: "Australia 🇦🇺 (Visitor Visa Subclass 600)",
      country: "Australia",
      region: "Asia-Pacific",
      feeUSD: 130,
      displayFee: "$130 (AUD 195)",
      processingDays: "15 - 30 Working Days",
      note: "Tourist/business visitor stream reference; health or character checks may apply.",
    },
    {
      label: "Germany 🇩🇪 (Schengen Short-Stay Visit Visa)",
      country: "Germany",
      region: "Schengen / Europe",
      feeUSD: 98,
      displayFee: "$98 (€90)",
      processingDays: "15 Working Days",
      note: "Schengen short-stay visa fee reference; travel medical insurance (€30,000+) required.",
    },
    {
      label: "France 🇫🇷 (Schengen Short-Stay Tourist Visa)",
      country: "France",
      region: "Schengen / Europe",
      feeUSD: 98,
      displayFee: "$98 (€90)",
      processingDays: "15 Working Days",
      note: "Schengen short-stay fee reference; valid hotel/itinerary & travel insurance required.",
    },
    {
      label: "Italy 🇮🇹 (Schengen Tourist & Visit Visa)",
      country: "Italy",
      region: "Schengen / Europe",
      feeUSD: 98,
      displayFee: "$98 (€90)",
      processingDays: "15 Working Days",
      note: "Schengen short-stay visa fee reference; VFS/service center charges may apply.",
    },
    {
      label: "Spain 🇪🇸 (Schengen Visit & Tourist Visa)",
      country: "Spain",
      region: "Schengen / Europe",
      feeUSD: 98,
      displayFee: "$98 (€90)",
      processingDays: "15 Working Days",
      note: "Schengen short-stay visa fee reference; confirmed accommodation & bank proof required.",
    },
    {
      label: "Netherlands 🇳🇱 (Schengen Short-Stay Visa)",
      country: "Netherlands",
      region: "Schengen / Europe",
      feeUSD: 98,
      displayFee: "$98 (€90)",
      processingDays: "15 Working Days",
      note: "Schengen short-stay visa fee reference; travel insurance & return plan required.",
    },
    {
      label: "United Arab Emirates 🇦🇪 (30-Day Tourist Visa)",
      country: "United Arab Emirates",
      region: "Middle East",
      feeUSD: 90,
      displayFee: "$90",
      processingDays: "3 - 7 Working Days",
      note: "30-day single-entry tourist visa fee reference (inclusive of VAT).",
    },
    {
      label: "Saudi Arabia 🇸🇦 (Tourist eVisa)",
      country: "Saudi Arabia",
      region: "Middle East",
      feeUSD: 145,
      displayFee: "$145 (SAR 535)",
      processingDays: "2 - 5 Working Days",
      note: "Tourist eVisa fee reference (SAR 535 incl. mandatory travel insurance).",
    },
    {
      label: "Qatar 🇶🇦 (Tourist Visa)",
      country: "Qatar",
      region: "Middle East",
      feeUSD: 30,
      displayFee: "$30 (QAR 100)",
      processingDays: "3 - 6 Working Days",
      note: "Tourist visit visa fee reference (QAR 100).",
    },
    {
      label: "Turkey 🇹🇷 (Tourist & Visit Visa)",
      country: "Turkey",
      region: "Europe / Asia",
      feeUSD: 120,
      displayFee: "$120",
      processingDays: "7 - 14 Working Days",
      note: "Tourist and visit visa application fee reference.",
    },
    {
      label: "Japan 🇯🇵 (Temporary Visitor / Tourist Visa)",
      country: "Japan",
      region: "Asia-Pacific",
      feeUSD: 35,
      displayFee: "$35",
      processingDays: "7 - 15 Working Days",
      note: "Single-entry temporary visitor fee reference; detailed itinerary required.",
    },
    {
      label: "South Korea 🇰🇷 (C-3 Short-Term Visit Visa)",
      country: "South Korea",
      region: "Asia-Pacific",
      feeUSD: 50,
      displayFee: "$50",
      processingDays: "10 - 20 Working Days",
      note: "Short-term visit/tourist visa fee reference; financial & travel docs required.",
    },
    {
      label: "India 🇮🇳 (e-Tourist / Visit Visa)",
      country: "India",
      region: "Asia-Pacific",
      feeUSD: 80,
      displayFee: "$80",
      processingDays: "3 - 6 Working Days",
      note: "Tourist/visit visa fee reference based on nationality and stay duration.",
    },
    {
      label: "Malaysia 🇲🇾 (Social / Tourist Visit Pass)",
      country: "Malaysia",
      region: "Asia-Pacific",
      feeUSD: 45,
      displayFee: "$45",
      processingDays: "5 - 10 Working Days",
      note: "Short-term social/tourist visit pass reference with confirmed return ticket.",
    },
    {
      label: "Singapore 🇸🇬 (Short-Term Visit Pass)",
      country: "Singapore",
      region: "Asia-Pacific",
      feeUSD: 40,
      displayFee: "$40 (SGD 30+)",
      processingDays: "5 - 10 Working Days",
      note: "Short-term visit visa fee reference; hotel/host details required.",
    },
    {
      label: "South Africa 🇿🇦 (Visitor / Holiday Visa)",
      country: "South Africa",
      region: "Africa",
      feeUSD: 55,
      displayFee: "$55",
      processingDays: "10 - 20 Working Days",
      note: "Holiday/visit visa fee reference; bank statements & return itinerary required.",
    },
    {
      label: "Egypt 🇪🇬 (Tourist & Visit Visa)",
      country: "Egypt",
      region: "Africa / Middle East",
      feeUSD: 45,
      displayFee: "$45",
      processingDays: "4 - 8 Working Days",
      note: "Tourist/visit visa fee reference for leisure, family, or business visits.",
    },
    {
      label: "Kenya 🇰🇪 (Electronic Travel Authorisation / Visit)",
      country: "Kenya",
      region: "Africa",
      feeUSD: 40,
      displayFee: "$40",
      processingDays: "2 - 5 Working Days",
      note: "Visitor entry authorization fee reference with passport & accommodation details.",
    },
    {
      label: "Rwanda 🇷🇼 (30-Day Tourist / Visit Visa)",
      country: "Rwanda",
      region: "Africa",
      feeUSD: 50,
      displayFee: "$50",
      processingDays: "3 - 6 Working Days",
      note: "30-day tourist/visit visa fee reference.",
    },
    {
      label: "Brazil 🇧🇷 (VIVIS Tourist & Business Visit Visa)",
      country: "Brazil",
      region: "Americas",
      feeUSD: 95,
      displayFee: "$95",
      processingDays: "10 - 20 Working Days",
      note: "VIVIS short-stay visit visa fee reference for tourism or business.",
    },
  ];

  const [visitData, setVisitData] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
    nationality: "Nigerian",
    passportNumber: "",
    passportExpiry: "",
    destinationLabel: visitDestinations[0].label,
    visitType: "Tourist / Sightseeing",
    arrivalDate: "",
    departureDate: "",
    accommodationType: "Hotel Booking",
    hostOrHotelName: "",
    tripPurpose: "",
    termsAgreed: false,
  });

  const [visitFiles, setVisitFiles] = useState({
    passportCopy: null,
    passportPhoto: null,
    bankOrItineraryDoc: null,
  });

  const [submittingVisit, setSubmittingVisit] = useState(false);
  const [visitReceipt, setVisitReceipt] = useState(null);

  // Refund states
  const [refundForm, setRefundForm] = useState({
    applicationId: "",
    paymentRef: "",
    email: "",
    reason: "Trip Postponed / Cancelled Before Filing",
    details: "",
  });
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundConfirmation, setRefundConfirmation] = useState(null);

  const USD_TO_NGN_RATE = 1450;

  const filteredDestinations = useMemo(() => {
    return visitDestinations.filter((d) => {
      const matchesRegion =
        regionFilter === "All" ||
        d.region.toLowerCase().includes(regionFilter.toLowerCase());
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        d.country.toLowerCase().includes(q) ||
        d.label.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
  }, [regionFilter, searchQuery]);

  const selectedDestination =
    visitDestinations.find((d) => d.label === visitData.destinationLabel) ||
    visitDestinations[0];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setVisitData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileUpload = (e, field) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("File exceeds the 10MB limit. Please select a file under 10MB.");
      e.target.value = "";
      return;
    }
    setVisitFiles((prev) => ({
      ...prev,
      [field]: {
        name: file.name,
        sizeKB: (file.size / 1024).toFixed(1),
      },
    }));
  };

  const downloadReceiptFile = (receipt) => {
    const content = [
      "============================================================",
      "OFFICIAL VISIT & TOURIST VISA PAYMENT RECEIPT",
      "============================================================",
      `Application ID   : ${receipt.applicationId}`,
      `Payment Reference: ${receipt.paymentRef}`,
      `Status           : PAID & PORTAL ACCOUNT CREATED`,
      `Portal Email     : ${receipt.email}`,
      `Date Issued      : ${new Date().toISOString()}`,
      "------------------------------------------------------------",
      `Applicant Name   : ${receipt.fullName}`,
      `Email Address    : ${receipt.email}`,
      `Phone / WhatsApp : ${receipt.phone} / ${receipt.whatsapp}`,
      `Passport Number  : ${receipt.passportNumber}`,
      `Destination      : ${receipt.destinationLabel}`,
      `Region           : ${receipt.region || ""}`,
      `Est. Visa Time   : ${receipt.processingDays}`,
      `Visit Category   : ${receipt.visitType}`,
      `Travel Window    : ${receipt.arrivalDate} to ${receipt.departureDate}`,
      `Accommodation    : ${receipt.accommodationType} (${receipt.hostOrHotelName})`,
      "------------------------------------------------------------",
      `Visa Fee (USD)   : $${receipt.feeUSD} (${receipt.displayFee})`,
      `Amount Paid (NGN): ₦${Number(receipt.amountNGN || 0).toLocaleString()}`,
      "------------------------------------------------------------",
      "REFUND POLICY SUMMARY:",
      "Eligible unsubmitted/pre-consular applications may request a",
      "refund via the Refund tab using your Application ID and",
      "Payment Reference. Embassy/consular-submitted fees are subject",
      "to embassy non-refundable rules.",
      "============================================================",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receipt.applicationId}-Receipt.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const finalizeVisitSubmission = async (paymentRef = "PAID-VISIT-VISA") => {
    const appId = `VST-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const cleanEmail = visitData.email.trim().toLowerCase();
    const amountNGN = Math.round(selectedDestination.feeUSD * USD_TO_NGN_RATE);

    // 1. Automatically create Firebase user & password using the applicant's email and email credentials
    const accountResponse = await fetch("/api/complete-application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId: appId,
        paymentReference: paymentRef,
        email: cleanEmail,
        fullName: visitData.fullName,
        phone: visitData.phone,
        passportNumber: visitData.passportNumber,
        serviceType: "visit-visa",
        amountPaid: amountNGN,
        extraDetails: {
          destinationLabel: selectedDestination.label,
          destinationCountry: selectedDestination.country,
          region: selectedDestination.region,
          visitType: visitData.visitType,
          arrivalDate: visitData.arrivalDate,
          departureDate: visitData.departureDate,
          accommodationType: visitData.accommodationType,
          hostOrHotelName: visitData.hostOrHotelName,
          tripPurpose: visitData.tripPurpose,
          processingDays: selectedDestination.processingDays,
        },
      }),
    });

    const accountData = await accountResponse.json();
    if (!accountResponse.ok) {
      throw new Error(
        accountData.error ||
          "Payment succeeded, but automatic account creation or credential email failed."
      );
    }

    const record = {
      ...visitData,
      email: cleanEmail,
      uid: accountData.uid || "",
      applicationId: appId,
      visaCategory: "Visit & Tourist Visa",
      serviceType: "visit-visa",
      destinationCountry: selectedDestination.country,
      region: selectedDestination.region,
      processingDays: selectedDestination.processingDays,
      feeUSD: selectedDestination.feeUSD,
      displayFee: selectedDestination.displayFee,
      amountNGN,
      uploadedDocuments: visitFiles,
      paymentRef,
      paymentStatus: "PAID",
      refundStatus: "NONE",
      credentialsSent: true,
      submittedAt: new Date(),
    };

    await addDoc(collection(db, "visit_visa_applications"), record);
    setVisitReceipt(record);
    setRefundForm((prev) => ({
      ...prev,
      applicationId: appId,
      paymentRef,
      email: cleanEmail,
    }));
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (!visitData.termsAgreed) {
      alert("Please accept the visit and tourist visa terms before proceeding.");
      return;
    }
    if (!visitFiles.passportCopy || !visitFiles.passportPhoto) {
      alert("Please upload both your passport data page and passport photo.");
      return;
    }

    setSubmittingVisit(true);
    try {
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();
      const amountInKobo = Math.round(
        selectedDestination.feeUSD * USD_TO_NGN_RATE * 100
      );

      popup.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_xxxxxx_your_key_here",
        email: visitData.email,
        amount: amountInKobo,
        currency: "NGN",
        firstName: visitData.fullName.split(" ")[0],
        lastName: visitData.fullName.split(" ")[1] || "",
        phone: visitData.phone,
        onSuccess: async (transaction) => {
          try {
            await finalizeVisitSubmission(transaction.reference);
          } catch (err) {
            console.error("Post-payment account/application error:", err);
            alert(
              err.message ||
                "Payment succeeded, but there was an error creating your portal account or sending credentials."
            );
          } finally {
            setSubmittingVisit(false);
          }
        },
        onCancel: () => {
          setSubmittingVisit(false);
          alert("Payment transaction was cancelled.");
        },
      });
    } catch (err) {
      console.error("Visit visa checkout error:", err);
      setSubmittingVisit(false);
      alert("Unable to initialize payment checkout. Please try again.");
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRefund(true);
    try {
      const refundId = `RFD-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const payload = {
        refundId,
        applicationId: refundForm.applicationId.trim().toUpperCase(),
        paymentRef: refundForm.paymentRef.trim(),
        email: refundForm.email.trim(),
        reason: refundForm.reason,
        details: refundForm.details.trim(),
        status: "PENDING_REVIEW",
        requestedAt: new Date(),
      };

      await addDoc(collection(db, "visa_refund_requests"), payload);
      setRefundConfirmation(payload);
    } catch (err) {
      console.error("Refund request error:", err);
      alert("Failed to submit refund request. Please try again.");
    } finally {
      setSubmittingRefund(false);
    }
  };

  return (
    <div className="bg-white rounded-[36px] p-6 sm:p-10 shadow-2xl border border-slate-200 max-w-5xl mx-auto space-y-8">
      {/* Mode Switcher: Apply & Pay vs Refund */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
            Global Visit &amp; Tourist Visa Desk • {visitDestinations.length}{" "}
            Destinations
          </span>
          <h3 className="text-2xl font-black text-[#062148] uppercase italic tracking-tight">
            {activeMode === "apply"
              ? "Visit & Tourist Visa Application & Direct Payment"
              : "Visit Visa Refund Request"}
          </h3>
        </div>

        <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-2 border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveMode("apply")}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
              activeMode === "apply"
                ? "bg-[#062148] text-white shadow"
                : "text-slate-600 hover:text-[#062148]"
            }`}
          >
            Apply &amp; Pay
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("refund")}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
              activeMode === "refund"
                ? "bg-[#b48629] text-[#062148] shadow"
                : "text-slate-600 hover:text-[#062148]"
            }`}
          >
            Request Refund
          </button>
        </div>
      </div>

      {activeMode === "refund" ? (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-slate-700 space-y-1.5">
            <p className="font-black text-[#062148] uppercase tracking-wider">
              Refund Policy &amp; Eligibility
            </p>
            <p>
              • Eligible payments cancelled prior to consular submission or
              unprocessed internal bookings qualify for review.
            </p>
            <p>
              • Once an application is submitted to an embassy, visa portal, or
              consulate, statutory embassy fees are non-refundable.
            </p>
          </div>

          {refundConfirmation ? (
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                    Refund Request Logged
                  </span>
                  <h4 className="text-xl font-black text-[#062148]">
                    {refundConfirmation.refundId}
                  </h4>
                </div>
                <span className="bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-full">
                  {refundConfirmation.status}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-700">
                Application ID: <strong>{refundConfirmation.applicationId}</strong>{" "}
                | Payment Ref: <strong>{refundConfirmation.paymentRef}</strong>
              </p>
              <button
                type="button"
                onClick={() => setRefundConfirmation(null)}
                className="bg-[#062148] text-white text-xs font-black px-5 py-3 rounded-xl uppercase tracking-wider cursor-pointer"
              >
                Submit Another Refund Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleRefundSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Application ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={refundForm.applicationId}
                    onChange={(e) =>
                      setRefundForm({
                        ...refundForm,
                        applicationId: e.target.value,
                      })
                    }
                    placeholder="VST-2026-XXXXX"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Payment Reference *
                  </label>
                  <input
                    type="text"
                    required
                    value={refundForm.paymentRef}
                    onChange={(e) =>
                      setRefundForm({
                        ...refundForm,
                        paymentRef: e.target.value,
                      })
                    }
                    placeholder="Paystack / Transaction Reference"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Applicant Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={refundForm.email}
                    onChange={(e) =>
                      setRefundForm({ ...refundForm, email: e.target.value })
                    }
                    placeholder="visitor@domain.com"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Refund Reason *
                  </label>
                  <select
                    value={refundForm.reason}
                    onChange={(e) =>
                      setRefundForm({ ...refundForm, reason: e.target.value })
                    }
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                  >
                    <option value="Trip Postponed / Cancelled Before Filing">
                      Trip Postponed / Cancelled Before Filing
                    </option>
                    <option value="Duplicate Payment Made">
                      Duplicate Payment Made
                    </option>
                    <option value="Application Not Yet Processed">
                      Application Not Yet Processed
                    </option>
                    <option value="Other Eligible Reason">
                      Other Eligible Reason
                    </option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Additional Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={refundForm.details}
                    onChange={(e) =>
                      setRefundForm({ ...refundForm, details: e.target.value })
                    }
                    placeholder="Provide details for your refund request..."
                    className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-2xl p-3 outline-none font-medium text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingRefund}
                className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-lg cursor-pointer"
              >
                {submittingRefund
                  ? "SUBMITTING REFUND REQUEST..."
                  : "SUBMIT REFUND REQUEST →"}
              </button>
            </form>
          )}
        </div>
      ) : visitReceipt ? (
        <div className="bg-slate-50 rounded-[32px] p-6 sm:p-8 border-2 border-emerald-500 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                Official Payment &amp; Application Receipt
              </span>
              <h4 className="text-2xl font-black text-[#062148] uppercase">
                {visitReceipt.applicationId}
              </h4>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-4 py-1.5 rounded-full">
              PAID &amp; ACCOUNT CREATED ✓
            </span>
          </div>

          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-xs text-emerald-950">
            Your client portal username (<strong>{visitReceipt.email}</strong>)
            and automatically generated password have been sent to your email
            address.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">APPLICANT</span>
              <strong className="text-slate-900 uppercase">
                {visitReceipt.fullName}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">
                PORTAL USERNAME (EMAIL)
              </span>
              <strong className="text-slate-900">{visitReceipt.email}</strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">DESTINATION &amp; FEE</span>
              <strong className="text-slate-900">
                {visitReceipt.destinationLabel} — {visitReceipt.displayFee}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">
                EST. VISA ISSUANCE TIME
              </span>
              <strong className="text-amber-700">
                {visitReceipt.processingDays}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">TRAVEL DATES</span>
              <strong className="text-slate-900">
                {visitReceipt.arrivalDate} → {visitReceipt.departureDate}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PAYMENT REFERENCE</span>
              <strong className="text-blue-700 break-all">
                {visitReceipt.paymentRef}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => downloadReceiptFile(visitReceipt)}
              className="flex-1 min-w-[200px] bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg cursor-pointer"
            >
              ⬇ Download Receipt
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg cursor-pointer"
            >
              🖨 Print Receipt
            </button>
            <a
              href="/login"
              className="bg-blue-900 hover:bg-blue-800 text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg inline-flex items-center"
            >
              Client Portal Login →
            </a>
            <button
              type="button"
              onClick={() => setActiveMode("refund")}
              className="bg-amber-100 hover:bg-amber-200 text-[#062148] font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition cursor-pointer"
            >
              Refund Policy / Request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleVisitSubmit} className="space-y-8">
          {/* Dynamic Destination Fee & Processing Days Banner */}
          <div className="bg-[#062148] text-white p-6 rounded-[28px] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-block bg-[#b48629] text-[#062148] text-[10px] font-mono font-black uppercase tracking-widest px-3.5 py-1 rounded-full">
                  {selectedDestination.country} • {selectedDestination.region}
                </span>
                <span className="inline-block bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black uppercase tracking-wider px-3.5 py-1 rounded-full">
                  Est. Visa Issuance: {selectedDestination.processingDays}
                </span>
              </div>
              <p className="text-sm font-bold text-white">
                {selectedDestination.label}
              </p>
              <p className="text-slate-300 text-xs mt-1">
                {selectedDestination.note}
              </p>
            </div>
            <div className="bg-white/10 border border-white/15 px-5 py-3 rounded-2xl text-left md:text-right shrink-0">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-amber-300">
                Country Visit Fee
              </span>
              <span className="text-2xl font-black text-white">
                {selectedDestination.displayFee}
              </span>
              <span className="block text-[11px] font-mono text-slate-300">
                Est. ₦
                {Math.round(
                  selectedDestination.feeUSD * USD_TO_NGN_RATE
                ).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Region Filter & Quick Country Search */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  "All",
                  "Schengen",
                  "Europe",
                  "North America",
                  "Middle East",
                  "Asia-Pacific",
                  "Africa",
                ].map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${
                      regionFilter === reg
                        ? "bg-[#062148] text-[#b48629]"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country..."
                className="w-full sm:w-52 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-[#062148]"
              />
            </div>
          </div>

          {/* Section 1: Destination & Applicant Details */}
          <div className="space-y-4">
            <div className="text-xs font-mono font-black uppercase tracking-widest text-[#062148] border-b border-slate-100 pb-2">
              01 • Destination &amp; Traveler Details
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Visit / Tourist Destination Country *
                </label>
                <select
                  name="destinationLabel"
                  value={visitData.destinationLabel}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {filteredDestinations.map((dest) => (
                    <option key={dest.label} value={dest.label}>
                      {dest.label} — {dest.displayFee} ({dest.processingDays})
                    </option>
                  ))}
                  {!filteredDestinations.some(
                    (d) => d.label === visitData.destinationLabel
                  ) && (
                    <option value={selectedDestination.label}>
                      {selectedDestination.label} —{" "}
                      {selectedDestination.displayFee}
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Visit Category *
                </label>
                <select
                  name="visitType"
                  value={visitData.visitType}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  <option value="Tourist / Sightseeing">
                    Tourist / Sightseeing
                  </option>
                  <option value="Family / Friends Visit">
                    Family / Friends Visit
                  </option>
                  <option value="Business / Conference Visit">
                    Business / Conference Visit
                  </option>
                  <option value="Medical / Short-Stay Visit">
                    Medical / Short-Stay Visit
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Full Name (As on Passport) *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={visitData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="FULL NAME"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Email Address (Used for Automatic Account &amp; Credentials) *
                </label>
                <input
                  type="email"
                  name="email"
                  value={visitData.email}
                  onChange={handleChange}
                  required
                  placeholder="visitor@domain.com"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Phone Number *
                </label>
                <input
                  type="text"
                  name="phone"
                  value={visitData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+234 800 000 0000"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  WhatsApp Number *
                </label>
                <input
                  type="text"
                  name="whatsapp"
                  value={visitData.whatsapp}
                  onChange={handleChange}
                  required
                  placeholder="+234 800 000 0000"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Nationality *
                </label>
                <input
                  type="text"
                  name="nationality"
                  value={visitData.nationality}
                  onChange={handleChange}
                  required
                  placeholder="Nigerian"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  International Passport Number *
                </label>
                <input
                  type="text"
                  name="passportNumber"
                  value={visitData.passportNumber}
                  onChange={handleChange}
                  required
                  placeholder="A00000000"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Passport Expiry Date *
                </label>
                <input
                  type="date"
                  name="passportExpiry"
                  value={visitData.passportExpiry}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Travel Schedule & Accommodation */}
          <div className="space-y-4">
            <div className="text-xs font-mono font-black uppercase tracking-widest text-[#062148] border-b border-slate-100 pb-2">
              02 • Travel Dates &amp; Accommodation Plan
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Planned Arrival Date *
                </label>
                <input
                  type="date"
                  name="arrivalDate"
                  value={visitData.arrivalDate}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Planned Departure Date *
                </label>
                <input
                  type="date"
                  name="departureDate"
                  value={visitData.departureDate}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Accommodation Type *
                </label>
                <select
                  name="accommodationType"
                  value={visitData.accommodationType}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  <option value="Hotel Booking">Hotel Booking</option>
                  <option value="Family / Friend Host">
                    Family / Friend Host
                  </option>
                  <option value="Serviced Apartment / Airbnb">
                    Serviced Apartment / Airbnb
                  </option>
                  <option value="Corporate / Event Sponsor">
                    Corporate / Event Sponsor
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Hotel Name / Host Full Name &amp; Address *
                </label>
                <input
                  type="text"
                  name="hostOrHotelName"
                  value={visitData.hostOrHotelName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Hilton / Host Name & City"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Purpose of Visit &amp; Return Plan *
                </label>
                <textarea
                  name="tripPurpose"
                  rows={2}
                  required
                  value={visitData.tripPurpose}
                  onChange={handleChange}
                  placeholder="Briefly describe your visit itinerary, reason for travel, and return commitment..."
                  className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-2xl p-3 outline-none font-medium text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Supporting Documents Upload */}
          <div className="space-y-4">
            <div className="text-xs font-mono font-black uppercase tracking-widest text-[#062148] border-b border-slate-100 pb-2">
              03 • Required Documents (Max 10MB Each)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <label className="block text-[10px] font-black text-[#062148] uppercase tracking-wider">
                  Passport Data Page *
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, "passportCopy")}
                  className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-black file:bg-[#062148] file:text-white cursor-pointer"
                />
                {visitFiles.passportCopy && (
                  <div className="text-[11px] font-bold text-emerald-700 truncate">
                    ✓ {visitFiles.passportCopy.name} (
                    {visitFiles.passportCopy.sizeKB} KB)
                  </div>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <label className="block text-[10px] font-black text-[#062148] uppercase tracking-wider">
                  Passport Photograph *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "passportPhoto")}
                  className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-black file:bg-[#062148] file:text-white cursor-pointer"
                />
                {visitFiles.passportPhoto && (
                  <div className="text-[11px] font-bold text-emerald-700 truncate">
                    ✓ {visitFiles.passportPhoto.name} (
                    {visitFiles.passportPhoto.sizeKB} KB)
                  </div>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <label className="block text-[10px] font-black text-[#062148] uppercase tracking-wider">
                  Bank / Flight / Hotel Doc
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, "bankOrItineraryDoc")}
                  className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-black file:bg-[#b48629] file:text-[#062148] cursor-pointer"
                />
                {visitFiles.bankOrItineraryDoc && (
                  <div className="text-[11px] font-bold text-emerald-700 truncate">
                    ✓ {visitFiles.bankOrItineraryDoc.name} (
                    {visitFiles.bankOrItineraryDoc.sizeKB} KB)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Terms & Submit */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="termsAgreed"
                checked={visitData.termsAgreed}
                onChange={handleChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#062148] focus:ring-[#062148]"
              />
              <span>
                I confirm that all passport, travel, and accommodation details
                provided are accurate, that this visit is for temporary travel
                with timely return, and I accept the{" "}
                <strong>Visit &amp; Tourist Visa Terms &amp; Refund Policy</strong>.
              </span>
            </label>

            <button
              type="submit"
              disabled={submittingVisit}
              className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-xl cursor-pointer"
            >
              {submittingVisit
                ? "INITIALIZING PAYSTACK CHECKOUT..."
                : `SUBMIT & PAY ${selectedDestination.displayFee} (≈ ₦${Math.round(selectedDestination.feeUSD * USD_TO_NGN_RATE).toLocaleString()}) →`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}