"use client";
import React, { useState } from "react";
import { db } from "../../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import Link from "next/link";

const STATUS_STEPS = ["Pending", "Processing", "Approved"];

export default function WorkVisaDashboardPage() {
  const [loginInput, setLoginInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [account, setAccount] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const cleanLogin = loginInput.trim();
      const accountsRef = collection(db, "applicant_accounts");

      const qById = query(
        accountsRef,
        where("category", "==", "work-visa"),
        where("applicationId", "==", cleanLogin.toUpperCase()),
        where("password", "==", passwordInput.trim())
      );
      let snap = await getDocs(qById);

      if (snap.empty) {
        const qByEmail = query(
          accountsRef,
          where("category", "==", "work-visa"),
          where("email", "==", cleanLogin.toLowerCase()),
          where("password", "==", passwordInput.trim())
        );
        snap = await getDocs(qByEmail);
      }

      if (snap.empty) {
        setErrorMsg(
          "Invalid Work Visa Application ID/Email or Password. Please check your confirmation email."
        );
      } else {
        const docSnap = snap.docs[0];
        setAccount({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (err) {
      console.error("Work visa portal login error:", err);
      setErrorMsg("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStepIndex = (status) => {
    const normalized = (status || "Pending").toLowerCase();
    if (normalized === "approved") return 2;
    if (normalized === "processing") return 1;
    return 0;
  };

  if (!account) {
    return (
      <div className="min-h-screen bg-[#031126] flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-lg rounded-[36px] p-8 sm:p-10 shadow-2xl border-t-[10px] border-[#b48629] space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
              Work Visa & Overseas Employment Portal
            </span>
            <Link
              href="/"
              className="text-xs font-black text-[#062148] hover:text-[#b48629] uppercase"
            >
              ← Home
            </Link>
          </div>

          <div>
            <h1 className="text-3xl font-black text-[#062148] uppercase italic tracking-tight">
              Work Visa Dashboard Login
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Sign in with your Work Visa Application ID (or Email) and
              Password sent to your email.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-4 rounded-2xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Work Visa Application ID or Email *
              </label>
              <input
                type="text"
                required
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="e.g. WRK-2026-48210 or applicant@domain.com"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password from your email"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-xl cursor-pointer"
            >
              {loading
                ? "VERIFYING CREDENTIALS..."
                : "ENTER WORK VISA DASHBOARD →"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentStep = getStepIndex(account.status);
  const docs = account.documents || {};

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-[#062148] text-white rounded-[32px] p-6 sm:p-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block text-[10px] font-mono font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2 bg-[#b48629] text-[#062148]">
              Dedicated Work Visa Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase italic">
              {account.fullName}
            </h1>
            <p className="text-xs font-mono text-slate-300 mt-1">
              Application ID: <strong>{account.applicationId}</strong> • Ref:{" "}
              <strong>{account.paymentRef}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setAccount(null);
              setPasswordInput("");
            }}
            className="bg-white/10 hover:bg-red-600 text-white text-xs font-black px-5 py-3 rounded-2xl uppercase tracking-wider transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>

        {/* Status Pipeline: Pending -> Processing -> Approved */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-lg border border-slate-200 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-[#062148] uppercase italic">
              Work Visa Application Status
            </h2>
            <span
              className={`text-xs font-mono font-black uppercase px-4 py-1.5 rounded-full ${
                account.status === "Approved"
                  ? "bg-emerald-100 text-emerald-800"
                  : account.status === "Processing"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {account.status || "Pending"}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {STATUS_STEPS.map((step, idx) => {
              const completed = idx <= currentStep;
              return (
                <div
                  key={step}
                  className={`p-4 rounded-2xl border-2 transition ${
                    completed
                      ? "border-[#062148] bg-[#062148] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase block">
                    Stage 0{idx + 1}
                  </span>
                  <strong className="text-sm sm:text-base font-black uppercase">
                    {step} {completed ? "✓" : ""}
                  </strong>
                </div>
              );
            })}
          </div>

          {account.adminNote && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-700">
              <strong className="text-[#062148] uppercase font-mono block mb-1">
                Case Officer Note:
              </strong>
              {account.adminNote}
            </div>
          )}
        </div>

        {/* Work Application Details */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-lg border border-slate-200 space-y-5">
          <h2 className="text-lg font-black text-[#062148] uppercase italic">
            Employment & Work Visa Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">DESTINATION COUNTRY</span>
              <strong className="text-slate-900">
                {account.destinationCountry}
              </strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">JOB ROLE / TRADE</span>
              <strong className="text-slate-900">{account.programOrRole}</strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">EMPLOYER / QUOTA</span>
              <strong className="text-slate-900">
                {account.institutionOrEmployer}
              </strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">EMAIL & PHONE</span>
              <strong className="text-slate-900">
                {account.email} • {account.phone}
              </strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">FEE PAID</span>
              <strong className="text-emerald-700">{account.amountPaid}</strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PASSPORT NUMBER</span>
              <strong className="text-slate-900">
                {account.extraDetails?.passportNumber || "Verified on File"}
              </strong>
            </div>
          </div>
        </div>

        {/* Download Offer Letter & Work Visa */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-lg border border-slate-200 space-y-5">
          <h2 className="text-lg font-black text-[#062148] uppercase italic">
            Offer Letter & Work Visa Downloads
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl border-2 border-slate-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#b48629] font-black">
                  Employment Contract Document
                </span>
                <h3 className="text-base font-black text-[#062148] uppercase">
                  Job Offer Letter
                </h3>
              </div>
              {docs.offerLetterUrl ? (
                <a
                  href={docs.offerLetterUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-5 py-3 rounded-xl uppercase tracking-wider"
                >
                  ⬇ Download Offer Letter
                </a>
              ) : (
                <span className="text-xs font-mono text-slate-400 bg-slate-100 px-3 py-2 rounded-xl">
                  Not Yet Issued
                </span>
              )}
            </div>

            <div className="p-5 rounded-2xl border-2 border-slate-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#b48629] font-black">
                  Work Permit / Entry Clearance
                </span>
                <h3 className="text-base font-black text-[#062148] uppercase">
                  Approved Work Visa
                </h3>
              </div>
              {docs.visaDocumentUrl ? (
                <a
                  href={docs.visaDocumentUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white text-xs font-black px-5 py-3 rounded-xl uppercase tracking-wider"
                >
                  ⬇ Download Visa
                </a>
              ) : (
                <span className="text-xs font-mono text-slate-400 bg-slate-100 px-3 py-2 rounded-xl">
                  Not Yet Issued
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}