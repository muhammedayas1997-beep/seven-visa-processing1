"use client";
import React, { useState } from "react";
import { db } from "../lib/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";

export default function AdditionalPaymentForm() {
  const [searchId, setSearchId] = useState("");
  const [searching, setSearching] = useState(false);
  const [applicantRecord, setApplicantRecord] = useState(null);
  const [applicantDocId, setApplicantDocId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const ADDITIONAL_FEE = 200000; // ₦200,000 for Medical Insurance & Police Clearance

  // Step 1: Verify Application ID from Firestore
  const handleVerifyApplication = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    setSearching(true);
    setApplicantRecord(null);

    try {
      const q = query(
        collection(db, "applications"),
        where("applicationId", "==", searchId.trim()),
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        alert(
          "Application ID not found in the registry. Please verify the ID and try again.",
        );
        setSearching(false);
        return;
      }

      // Get the document details
      const docData = querySnapshot.docs[0].data();
      const docId = querySnapshot.docs[0].id;

      setApplicantRecord(docData);
      setApplicantDocId(docId);
    } catch (error) {
      console.error("Verification error:", error);
      alert("Error connecting to the registry database.");
    } finally {
      setSearching(false);
    }
  };

  // Step 2: Trigger Paystack Payment for ₦200,000
  const handleInsurancePayment = async (e) => {
    e.preventDefault();

    if (!applicantRecord) return;

    setSubmitting(true);

    try {
      // Dynamic import to eliminate build tracing issues in Next.js
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();

      popup.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_xxxxxx_your_key_here",
        email: applicantRecord.email,
        amount: ADDITIONAL_FEE * 100,
        currency: "NGN",
        firstName: applicantRecord.fullName.split(" ")[0],
        lastName: applicantRecord.fullName.split(" ")[1] || "",
        phone: applicantRecord.phone,
        metadata: {
          custom_fields: [
            {
              display_name: "Application ID",
              variable_name: "application_id",
              value: applicantRecord.applicationId,
            },
            {
              display_name: "Payment Type",
              variable_name: "payment_type",
              value: "Medical Insurance & Police Clearance",
            },
          ],
        },
        onSuccess: async (transaction) => {
          const reference = transaction.reference;

          // Update the existing document in Firestore with the new payment data
          const appDocRef = doc(db, "applications", applicantDocId);
          const updatePayload = {
            insurancePaymentRef: reference,
            insurancePaymentStatus: "Paid",
            insuranceAmountPaid: ADDITIONAL_FEE,
            insurancePaidAt: new Date(),
          };

          await updateDoc(appDocRef, updatePayload);

          // Prepare receipt parameters
          setReceiptData({
            applicationId: applicantRecord.applicationId,
            fullName: applicantRecord.fullName,
            email: applicantRecord.email,
            phone: applicantRecord.phone,
            destination: applicantRecord.destination,
            job: applicantRecord.selectedJob,
            passport: applicantRecord.passportNumber,
            reference: reference,
            date: new Date().toISOString().split("T")[0],
            amount: ADDITIONAL_FEE,
          });

          setShowReceiptModal(true);
          alert("Insurance and Clearance payment cleared successfully!");
        },
        onCancel: () => {
          setSubmitting(false);
          alert("Transaction cancelled by the user.");
        },
      });
    } catch (err) {
      console.error("Paystack load failure:", err);
      setSubmitting(false);
      alert("Payment engine connection failure. Please try again.");
    }
  };

  const printReceipt = () => {
    window.print();
  };

  return (
    <div className="bg-white shadow-2xl rounded-[40px] overflow-hidden border border-gray-200 max-w-3xl mx-auto my-8 print:my-0 print:border-none print:shadow-none">
      {/* HEADER */}
      <div className="bg-[#062148] p-8 text-white text-center relative">
        <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase italic text-white">
          Seven Travels and Tours
        </h1>
        <p className="text-[#b48629] font-bold tracking-widest text-xs mb-3 uppercase">
          Secondary Processing Pipeline
        </p>
        <div className="bg-white text-[#062148] inline-block px-5 py-1.5 rounded-full font-black text-sm md:text-base shadow-lg uppercase">
          Medical Insurance & Police Clearance Portal
        </div>
      </div>

      {/* VERIFICATION FORM */}
      <div className="p-6 md:p-10 space-y-8 print:hidden">
        {!applicantRecord ? (
          <form onSubmit={handleVerifyApplication} className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2">
                Enter Your Valid Application ID
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="e.g., STT-2026-12345"
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-3 font-mono font-bold uppercase tracking-wider text-slate-800 outline-none focus:border-[#062148]"
                  required
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="bg-[#062148] hover:bg-[#b48629] text-white font-black px-6 py-3 rounded-xl uppercase tracking-wider text-xs transition-colors"
                >
                  {searching ? "Verifying..." : "Verify Record"}
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* PAYMENT SECTION - ONLY APPEARS AFTER SUCCESSFUL VERIFICATION */
          <form
            onSubmit={handleInsurancePayment}
            className="space-y-6 animate-fadeIn"
          >
            <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-emerald-100 pb-3">
                <span className="text-xs font-black text-emerald-900 uppercase">
                  Profile Verified
                </span>
                <span className="font-mono text-xs font-black bg-emerald-600 text-white px-2.5 py-0.5 rounded-md">
                  {applicantRecord.applicationId}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold text-slate-700">
                <p>
                  Applicant Name:{" "}
                  <span className="text-slate-900 uppercase font-black">
                    {applicantRecord.fullName}
                  </span>
                </p>
                <p>
                  Passport Number:{" "}
                  <span className="text-slate-900 uppercase font-black">
                    {applicantRecord.passportNumber}
                  </span>
                </p>
                <p>
                  Destination:{" "}
                  <span className="text-slate-900">
                    {applicantRecord.destination}
                  </span>
                </p>
                <p>
                  Assigned Route:{" "}
                  <span className="text-slate-900">
                    {applicantRecord.selectedJob || "General Operations"}
                  </span>
                </p>
              </div>
            </div>

            {/* BILLING ATTRIBUTES */}
            <section className="bg-amber-50/50 border-2 border-amber-100 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🛡️</span>
                <h3 className="font-black text-[#062148] uppercase tracking-tight text-sm">
                  Required Statutory Fees
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Charge Breakdown
                  </label>
                  <input
                    type="text"
                    value="Medical Insurance + Police Clearance"
                    disabled
                    className="w-full bg-transparent border-b border-amber-200 py-1.5 font-bold text-slate-800 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Total Amount Due
                  </label>
                  <input
                    type="text"
                    value="₦200,000.00"
                    disabled
                    className="w-full bg-transparent border-b-2 border-amber-200 py-1.5 font-black text-[#062148] text-sm outline-none"
                  />
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full text-white py-5 rounded-2xl font-black text-lg shadow-xl transition-all transform flex items-center justify-center gap-3 ${
                submitting
                  ? "bg-slate-400 cursor-not-allowed"
                  : "bg-[#062148] hover:bg-[#b48629] active:scale-95"
              }`}
            >
              {submitting
                ? "INITIALIZING SECURE GATEWAY..."
                : "PROCEED TO PAY ₦200,000"}{" "}
              <span>🔒</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setApplicantRecord(null);
                setSearchId("");
              }}
              className="w-full bg-slate-100 text-slate-500 py-2.5 rounded-xl text-xs font-bold uppercase hover:bg-slate-200 transition-colors"
            >
              Cancel & Search Another ID
            </button>
          </form>
        )}
      </div>

      {/* --- RECEIPT MODAL --- */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999] print:static print:bg-white print:p-0">
          <div className="bg-white max-w-xl w-full p-8 border-4 border-[#062148] rounded-[30px] shadow-2xl relative print:border-none print:shadow-none print:p-0">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-8 border-emerald-600/10 text-emerald-600/15 rounded-full p-6 text-2xl font-black uppercase tracking-widest -rotate-12 pointer-events-none select-none text-center">
              INSURANCE CLEARANCE <br /> PAID VALID
            </div>

            <div className="text-center border-b-2 border-slate-100 pb-4 mb-6">
              <h2 className="text-xl font-black text-[#062148] uppercase tracking-tight">
                Statutory Payment Receipt
              </h2>
              <p className="text-xs text-[#b48629] font-bold tracking-widest uppercase mt-1">
                Seven Travels and Tours Ltd
              </p>
            </div>

            <div className="space-y-3.5 font-mono text-xs text-slate-800 relative z-10">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Application ID:
                </span>
                <span className="text-blue-700 font-black tracking-wider bg-blue-50 px-2 rounded-md">
                  {receiptData.applicationId}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Service Category:
                </span>
                <span className="font-black text-slate-900 uppercase">
                  Medical Insurance & Clearance
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Applicant Name:
                </span>
                <span className="font-black uppercase text-slate-900">
                  {receiptData.fullName}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Passport Number:
                </span>
                <span className="font-bold text-slate-900 uppercase">
                  {receiptData.passport}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Payment Reference:
                </span>
                <span className="font-medium text-slate-600 text-[11px] break-all max-w-[240px] text-right">
                  {receiptData.reference}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Processing Date:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.date}
                </span>
              </div>
              <div className="flex justify-between pt-4 text-base border-t-2 border-[#062148]">
                <span className="font-black text-[#062148] uppercase">
                  Amount Certified:
                </span>
                <span className="font-black text-[#b48629]">
                  ₦{receiptData.amount.toLocaleString()}.00
                </span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 print:hidden">
              <button
                onClick={printReceipt}
                className="flex-1 bg-[#062148] hover:bg-[#b48629] text-white font-black py-3.5 rounded-xl uppercase tracking-wider text-xs transition-colors shadow-lg"
              >
                🖨️ Download / Print PDF Receipt
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  window.location.reload();
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-black px-6 py-3.5 rounded-xl uppercase tracking-wider text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER INFO */}
      <div className="bg-slate-50 p-6 flex flex-wrap justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-widest border-t border-slate-100 gap-4 print:hidden">
        <p>
          Office Address: Block C 14/15 Yan Musa Plaza, Ring Road, Kano State.
        </p>
        <p>Helplines: 09022064702 / 07047497491</p>
      </div>
    </div>
  );
}
