"use client";
import React, { useState } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Line 7 - Note the double dots to exit /apply AND /app
import Navbar from "../../components/Navbar";

export default function ApplyPortal() {
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const [files, setFiles] = useState({
    passport: null, // International Passport
    passportPhoto: null, // Passport Photo (Face)
    cv: null,
    certificate: null,
    referenceLetter: null,
    policeClearance: null,
    others: null, // Other documents
  });

  const [formData, setFormData] = useState({
    paymentRef: "",
    paymentDate: "",
    fullName: "",
    dob: "",
    placeOfBirth: "",
    gender: "",
    maritalStatus: "",
    nationality: "",
    stateOfOrigin: "",
    passportNo: "",
    expiryDate: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    qualification: "",
    fieldOfStudy: "",
    certifications: "",
    experienceYears: "",
    currentRole: "",
    targetDestination: "",
    preferredIndustry: "",
    englishProficiency: "",
    ieltsTaken: "",
    ieltsScore: "",
    otherLanguages: "",
  });

  const APPLICATION_FEE = 50000; // ₦50,000

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked ? value : "" }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const uploadFile = async (file, type, nameContext) => {
    if (!file) return null;
    const storageRef = ref(
      storage,
      `applications/${nameContext || "unnamed"}/${type}_${Date.now()}`,
    );
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  };

  // Paystack Payment Handler
  const handlePayment = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.fullName || !formData.phone) {
      alert(
        "Please fill in your Full Name, Email, and Phone Number before proceeding to payment.",
      );
      return;
    }

    setLoading(true);

    const PaystackPop = require("@paystack/inline-js").default;
    const popup = new PaystackPop();

    popup.newTransaction({
      key:
        process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
        "pk_live_xxxxxx_your_key_here",
      email: formData.email,
      amount: APPLICATION_FEE * 100, // In Kobo
      currency: "NGN",
      firstName: formData.fullName.split(" ")[0],
      lastName: formData.fullName.split(" ")[1] || "",
      phone: formData.phone,
      metadata: {
        custom_fields: [
          {
            display_name: "Full Name",
            variable_name: "full_name",
            value: formData.fullName,
          },
        ],
      },
      onSuccess: async (transaction) => {
        const reference = transaction.reference;
        const todayStr = new Date().toISOString().split("T")[0];

        const updatedFormData = {
          ...formData,
          paymentRef: reference,
          paymentDate: todayStr,
        };

        setFormData(updatedFormData);
        await processApplicationSubmission(
          updatedFormData,
          reference,
          todayStr,
        );
      },
      onCancel: () => {
        setLoading(false);
        alert("Transaction cancelled by the user.");
      },
    });
  };

  // Processing Submission After Payment Verification
  const processApplicationSubmission = async (currentFormData, pRef, pDate) => {
    try {
      // Upload documents to Storage
      const passportUrl = await uploadFile(
        files.passport,
        "intl_passport",
        currentFormData.fullName,
      );
      const passportPhotoUrl = await uploadFile(
        files.passportPhoto,
        "passport_photo",
        currentFormData.fullName,
      );
      const cvUrl = await uploadFile(files.cv, "cv", currentFormData.fullName);
      const certUrl = await uploadFile(
        files.certificate,
        "certificate",
        currentFormData.fullName,
      );
      const refUrl = await uploadFile(
        files.referenceLetter,
        "reference",
        currentFormData.fullName,
      );
      const policeUrl = await uploadFile(
        files.policeClearance,
        "police_clearance",
        currentFormData.fullName,
      );
      const othersUrl = await uploadFile(
        files.others,
        "other_documents",
        currentFormData.fullName,
      );

      const submissionPayload = {
        ...currentFormData,
        paymentRef: pRef,
        paymentDate: pDate,
        paymentStatus: "Paid",
        amountPaid: APPLICATION_FEE,
        documents: {
          internationalPassport: passportUrl,
          passportPhoto: passportPhotoUrl,
          professionalCV: cvUrl,
          academicCertificate: certUrl,
          referenceLetter: refUrl,
          policeClearance: policeUrl,
          otherDocuments: othersUrl,
        },
        submittedAt: new Date(),
        status: "Pending", // Visible in Admin Dashboard
      };

      // Save application details to Firestore
      await addDoc(collection(db, "applications"), submissionPayload);

      setReceiptData({
        fullName: currentFormData.fullName,
        email: currentFormData.email,
        phone: currentFormData.phone,
        reference: pRef,
        date: pDate,
        amount: APPLICATION_FEE,
      });

      setPaymentSuccess(true);
      setShowReceiptModal(true);
      alert("Application and payment processed successfully!");
    } catch (error) {
      console.error("Error submitting application: ", error);
      alert(
        "Submission error encountered after successful payment. Please contact system support with Ref: " +
          pRef,
      );
    }
    setLoading(false);
  };

  const printReceipt = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-2xl border border-gray-200 my-10 font-sans print:p-0 print:my-0 print:border-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center border-b-4 border-[#062148] pb-4 mb-6 gap-4 print:flex-row">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-[#062148] rounded-full flex items-center justify-center text-white font-black text-2xl border-4 border-[#b48629]">
            SVPT
          </div>
          <div>
            <h1 className="text-4xl font-black text-[#062148] tracking-tighter">
              SEVEN
            </h1>
            <p className="text-md font-bold text-slate-800 uppercase italic">
              Visa Processing & Tours
            </p>
            <p className="text-xs font-bold text-[#b48629] tracking-widest uppercase">
              Your Gateway to Global Opportunities
            </p>
          </div>
        </div>
        <div className="text-center md:text-right">
          <h2 className="bg-[#062148] text-white px-6 py-3 font-black text-xl uppercase rounded-sm">
            International Job Placement Form
          </h2>
          <p className="text-sm font-bold mt-2 text-gray-600 tracking-widest">
            Ref No: SVPT/INTL/2026/__________
          </p>
        </div>
      </div>

      <p className="text-[10px] font-bold text-center border-2 border-black p-1 mb-6 uppercase print:hidden">
        IMPORTANT: Please complete this form in BLOCK LETTERS. Ensure all
        information is accurate as it will be used for official background
        checks.
      </p>

      <form
        onSubmit={handlePayment}
        className="space-y-8 text-sm text-slate-900 print:hidden"
      >
        {/* PAYMENT SECTION */}
        <section>
          <div className="bg-slate-200 p-2 border-l-8 border-[#062148] font-black uppercase mb-4 flex items-center gap-2">
            <span>💳</span> Payment Information
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
            <div className="flex flex-col">
              <label className="font-bold text-[#062148]">
                Application Fee:
              </label>
              <span className="text-lg font-black text-[#b48629]">
                ₦{APPLICATION_FEE.toLocaleString()} (Non-Refundable)
              </span>
            </div>
            <div className="flex flex-col col-span-2 bg-amber-50 p-3 border border-amber-200 rounded-sm text-xs font-bold text-amber-900">
              ⚠️ Notice: Payment processing will be initialized automatically
              via Paystack upon submission. Manual reference entry is not
              required.
            </div>
          </div>
        </section>

        {/* SECTION A: PERSONAL DATA */}
        <section>
          <div className="bg-[#062148] text-white p-2 font-black uppercase flex items-center gap-2 mb-4">
            <span>👤</span> Section A: Personal Data
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 px-2">
            <div className="md:col-span-2">
              <label className="font-bold uppercase text-xs">
                Full Name (As seen on Passport)
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full border-b-2 border-slate-300 focus:border-[#062148] outline-none p-1 font-bold"
                required
              />
            </div>
            <div>
              <label className="font-bold uppercase text-xs">
                Date of Birth
              </label>
              <input
                type="date"
                name="dob"
                onChange={handleChange}
                className="w-full border-b-2 border-slate-300 focus:border-[#062148] outline-none p-1"
              />
            </div>
            <div>
              <label className="font-bold uppercase text-xs">
                Place of Birth
              </label>
              <input
                type="text"
                name="placeOfBirth"
                onChange={handleChange}
                className="w-full border-b-2 border-slate-300 focus:border-[#062148] outline-none p-1"
              />
            </div>
            <div className="flex items-center gap-6">
              <span className="font-bold uppercase text-xs text-[#062148]">
                Gender:
              </span>
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  onChange={handleChange}
                  className="accent-[#062148]"
                />{" "}
                Male
              </label>
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  onChange={handleChange}
                  className="accent-[#062148]"
                />{" "}
                Female
              </label>
            </div>
            <div>
              <label className="font-bold uppercase text-xs">
                Marital Status
              </label>
              <input
                type="text"
                name="maritalStatus"
                onChange={handleChange}
                className="w-full border-b-2 border-slate-300 focus:border-[#062148] outline-none p-1"
              />
            </div>
            <input
              type="text"
              name="nationality"
              placeholder="NATIONALITY"
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1 uppercase font-bold"
            />
            <input
              type="text"
              name="stateOfOrigin"
              placeholder="STATE OF ORIGIN"
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1 uppercase font-bold"
            />
            <input
              type="text"
              name="passportNo"
              placeholder="PASSPORT NUMBER"
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1 font-bold"
            />
            <input
              type="date"
              name="expiryDate"
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1"
            />
            <input
              type="text"
              name="phone"
              placeholder="PHONE NUMBER"
              value={formData.phone}
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1 font-bold"
              required
            />
            <input
              type="text"
              name="whatsapp"
              placeholder="WHATSAPP NUMBER"
              onChange={handleChange}
              className="border-b-2 border-slate-300 outline-none p-1 font-bold"
            />
            <input
              type="email"
              name="email"
              placeholder="EMAIL ADDRESS"
              value={formData.email}
              onChange={handleChange}
              className="md:col-span-2 border-b-2 border-slate-300 outline-none p-1 font-bold"
              required
            />
            <textarea
              name="address"
              placeholder="RESIDENTIAL ADDRESS"
              onChange={handleChange}
              className="md:col-span-2 border-b-2 border-slate-300 outline-none p-1 h-12"
            ></textarea>
          </div>
        </section>

        {/* SECTION B: ACADEMIC & PROFESSIONAL */}
        <section>
          <div className="bg-[#062148] text-white p-2 font-black uppercase flex items-center gap-2 mb-4">
            <span>🎓</span> Section B: Academic & Professional Profile
          </div>
          <div className="px-2 space-y-6">
            <div className="flex flex-wrap gap-4 items-center">
              <span className="font-black text-[#062148] uppercase text-xs">
                Highest Qualification:
              </span>
              {[
                "SSCE",
                "ND",
                "HND",
                "Bachelor's Degree",
                "Master's/Post-Grad",
                "Vocational/Trade Test",
              ].map((q) => (
                <label
                  key={q}
                  className="flex items-center gap-2 font-bold text-[11px]"
                >
                  <input
                    type="checkbox"
                    name="qualification"
                    value={q}
                    onChange={handleChange}
                    className="w-4 h-4 accent-[#062148]"
                  />{" "}
                  {q}
                </label>
              ))}
            </div>
            <input
              type="text"
              name="fieldOfStudy"
              placeholder="FIELD OF STUDY"
              onChange={handleChange}
              className="w-full border-b-2 border-slate-300 outline-none p-1 uppercase font-bold"
            />
            <input
              type="text"
              name="certifications"
              placeholder="PROFESSIONAL CERTIFICATIONS (IF ANY)"
              onChange={handleChange}
              className="w-full border-b-2 border-slate-300 outline-none p-1 uppercase font-bold"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                type="text"
                name="experienceYears"
                placeholder="YEARS OF EXPERIENCE"
                onChange={handleChange}
                className="border-b-2 border-slate-300 outline-none p-1 font-bold"
              />
              <input
                type="text"
                name="currentRole"
                placeholder="CURRENT/PREVIOUS ROLE"
                onChange={handleChange}
                className="border-b-2 border-slate-300 outline-none p-1 font-bold"
              />
            </div>
          </div>
        </section>

        {/* SECTION C: PREFERENCE & ELIGIBILITY */}
        <section>
          <div className="bg-[#062148] text-white p-2 font-black uppercase flex items-center gap-2 mb-4">
            <span>🌍</span> Section C: Preference & Eligibility
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-2">
            <div className="space-y-3">
              <label className="font-black text-[#062148] border-b border-[#062148] block mb-2 uppercase text-xs">
                Target Destination:
              </label>
              {[
                "Tier 1: UK / Canada / USA / Australia / New Zealand",
                "Asia: Japan / South Korea",
                "Middle East: UAE (Dubai) / Qatar / Saudi Arabia",
                "Europe: Schengen Zone (Poland, Germany, etc.)",
              ].map((dest) => (
                <label
                  key={dest}
                  className="flex items-center gap-2 font-bold text-[11px]"
                >
                  <input
                    type="radio"
                    name="targetDestination"
                    value={dest}
                    onChange={handleChange}
                    className="accent-[#062148]"
                  />{" "}
                  {dest}
                </label>
              ))}
            </div>
            <div className="space-y-2">
              <label className="font-black text-[#062148] border-b border-[#062148] block mb-2 uppercase text-xs">
                Preferred Industry:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "Healthcare",
                  "Logistics",
                  "Construction",
                  "Agriculture",
                  "Hospitality",
                  "IT & Administration",
                  "General Labor",
                  "Others",
                ].map((ind) => (
                  <label
                    key={ind}
                    className="flex items-center gap-2 font-bold text-[11px]"
                  >
                    <input
                      type="checkbox"
                      name="preferredIndustry"
                      value={ind}
                      onChange={handleChange}
                      className="accent-[#062148]"
                    />{" "}
                    {ind}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION E: DOCUMENT UPLOAD */}
        <section>
          <div className="bg-[#062148] text-white p-2 font-black uppercase flex items-center gap-2 mb-4">
            <span>📂</span> Section E: Document Upload (Official Copies)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 border-2 border-dashed border-slate-300">
            {[
              {
                label: "Full International Passport (Data Page)",
                name: "passport",
              },
              {
                label: "Passport Photograph (White Background)",
                name: "passportPhoto",
              },
              { label: "Updated CV (International Format)", name: "cv" },
              { label: "Academic Certificates/Diplomas", name: "certificate" },
              {
                label: "Reference Letters / Work Experience",
                name: "referenceLetter",
              },
              {
                label: "Police Clearance Certificate",
                name: "policeClearance",
              },
              { label: "Other Supporting Documents", name: "others" },
            ].map((doc) => (
              <div key={doc.name}>
                <label className="block text-[11px] font-black text-slate-700 uppercase mb-2">
                  {doc.label}
                </label>
                <input
                  type="file"
                  name={doc.name}
                  onChange={handleFileChange}
                  className="w-full text-[10px] file:mr-4 file:py-1 file:px-4 file:rounded-sm file:border-0 file:text-[10px] file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </section>

        {/* DECLARATION */}
        <section className="bg-amber-50/50 p-4 border border-amber-200">
          <div className="bg-[#b48629] text-white p-1 px-3 font-black text-xs uppercase mb-2">
            Declaration & Terms
          </div>
          <p className="text-[10px] italic leading-tight text-slate-800">
            I,{" "}
            <input
              type="text"
              value={formData.fullName}
              readOnly
              className="bg-transparent border-b border-black w-48 outline-none text-[10px] font-bold text-center px-1"
              placeholder="YOUR FULL NAME"
            />
            , hereby certify that all information provided is true. I understand
            that any false declaration may lead to automatic disqualification
            without a refund.
          </p>
        </section>

        {/* SUBMIT */}
        <div className="flex flex-col items-center pt-6 border-t-4 border-[#062148]">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-5 rounded-sm font-black text-xl uppercase tracking-widest transition-all shadow-xl ${
              loading
                ? "bg-slate-400 cursor-not-allowed text-slate-200"
                : "bg-[#b48629] text-white hover:bg-[#062148]"
            }`}
          >
            {loading
              ? "Processing Payment & Submission..."
              : "Pay ₦50,000 & Submit Application"}
          </button>
        </div>
      </form>

      {/* --- RECEIPT MODAL FOR PRINT & DOWNLOAD --- */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] print:static print:bg-white print:p-0">
          <div className="bg-white max-w-xl w-full p-8 border-4 border-[#062148] rounded-sm shadow-2xl relative print:border-none print:shadow-none print:p-0">
            {/* Stamp Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-8 border-emerald-600/20 text-emerald-600/20 rounded-full p-6 text-4xl font-black uppercase tracking-widest -rotate-12 pointer-events-none select-none text-center">
              OFFICIALLY PAID <br />{" "}
              <span className="text-2xl">SVPT PORTAL</span>
            </div>

            <div className="text-center border-b-2 border-slate-200 pb-4 mb-6">
              <h2 className="text-2xl font-black text-[#062148] uppercase tracking-tight">
                Official Payment Receipt
              </h2>
              <p className="text-xs text-[#b48629] font-bold tracking-widest uppercase mt-1">
                Seven Visa Processing & Tours Ltd
              </p>
            </div>

            <div className="space-y-4 font-mono text-xs text-slate-800 relative z-10">
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Transaction Status:
                </span>
                <span className="text-emerald-600 font-black uppercase bg-emerald-50 px-2 rounded-sm">
                  Successful / Paid
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Applicant Name:
                </span>
                <span className="font-black uppercase text-slate-900">
                  {receiptData.fullName}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Email Address:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.email}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Phone Number:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.phone}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Payment Reference:
                </span>
                <span className="font-black text-blue-700">
                  {receiptData.reference}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed pb-2">
                <span className="font-bold text-slate-500 uppercase">
                  Date & Time:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.date}
                </span>
              </div>
              <div className="flex justify-between pt-4 text-base border-t-2 border-[#062148]">
                <span className="font-black text-[#062148] uppercase">
                  Amount Paid:
                </span>
                <span className="font-black text-[#b48629]">
                  ₦{receiptData.amount.toLocaleString()}.00
                </span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-4 print:hidden">
              <button
                onClick={printReceipt}
                className="flex-1 bg-[#062148] hover:bg-[#b48629] text-white font-black py-3 rounded-sm uppercase tracking-wider text-xs transition-colors"
              >
                🖨️ Print / Save PDF Receipt
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  window.location.reload();
                }}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-black px-6 py-3 rounded-sm uppercase tracking-wider text-xs transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
