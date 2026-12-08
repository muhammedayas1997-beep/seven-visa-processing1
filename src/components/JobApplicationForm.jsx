"use client";
import React, { useState } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export default function ApplicationForm() {
  const [formData, setFormData] = useState({
    paymentRef: "",
    applicationId: "",
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    placeOfBirth: "",
    gender: "Male",
    maritalStatus: "",
    passportNumber: "",
    passportExpiry: "",
    highestQualification: [],
    destination: "",
    selectedJob: "",
    declarationSigned: true,
    signatureDate: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const APPLICATION_FEE = 50000; // ₦50,000

  const europeanStandardJobs = [
    "Welder / Fabricator",
    "Agriculture / Farm Worker",
    "Greenhouse & Crop Harvester",
    "Livestock & Poultry Farm Attendant",
    "Construction Laborer (Mason / Helper)",
    "Bricklayer / Mason",
    "Carpenter / Woodworker",
    "Scaffolder",
    "Steel Fixer / Iron Bender",
    "Plumber / Pipefitter",
    "Electrician",
    "Painter / Plasterer",
    "Tiler",
    "Laundry & Ironing Attendant",
    "Dry Cleaning Operator",
    "Excavator Operator",
    "Heavy Equipment / Crane Operator",
    "Forklift Operator",
    "Truck Driver",
    "Light Vehicle / Van Driver",
    "Delivery Rider",
    "Warehouse Packer & Loader",
    "Factory / Production Line Worker",
    "Slaughterhouse / Meat Processing Worker",
    "Food Packaging Worker",
    "Tailor / Garment Factory Worker",
    "Auto Mechanic / Technician",
    "HVAC Technician",
    "Hotel Housekeeper / Room Attendant",
    "Kitchen Assistant / Dishwasher",
    "Cook / Chef",
    "Waiter / Restaurant Attendant",
    "Cleaning Personnel / Janitor",
    "Security Guard",
    "Car Wash Attendant",
    "General Laborer",
  ];

  const gulfSponsorshipJobs = [
    "Welder / Fabricator",
    "Agriculture / Farm Worker",
    "Construction Laborer (Mason / Helper)",
    "Bricklayer / Mason",
    "Carpenter / Woodworker",
    "Plumber / Pipefitter",
    "Electrician",
    "Painter / Plasterer",
    "Laundry & Ironing Attendant",
    "Dry Cleaning Operator",
    "Security Guard",
    "Cleaning Personnel",
    "Janitor",
    "Housekeeper / Domestic Worker",
    "Nanny / Caregiver",
    "Delivery Rider",
    "Bike Rider",
    "Driver (Light Vehicle)",
    "Truck Driver",
    "Forklift Operator",
    "Warehouse Worker / Loader",
    "Factory / Packaging Worker",
    "Tailor / Seamstress",
    "Auto Mechanic / Electrician",
    "AC / HVAC Technician",
    "Kitchen Helper / Steward",
    "Cook / Baker",
    "Waiter / Barista",
    "Bellboy / Hotel Porter",
    "Car Wash / Valet Attendant",
    "Gardener / Landscaper",
    "General Laborer",
  ];

  const destinationData = {
    "Russia 🇷🇺": {
      jobs: europeanStandardJobs,
      salary: "$2,500 per month",
      processingFee: "₦4,000,000 (4 Million Naira)",
      commission: "$1,000 after arrival",
      processingTime: "4 months",
      benefits: ["Free accommodation", "Yearly Insurance", "Flight Ticket"],
      requirements: [
        "Valid passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Albania 🇦🇱": {
      jobs: europeanStandardJobs,
      salary: "$2,500 per month",
      processingFee: "₦4,000,000 (4 Million Naira)",
      commission: "$1,000 after arrival",
      processingTime: "4 months",
      benefits: ["Free accommodation", "Yearly Insurance", "Flight Ticket"],
      requirements: [
        "Valid passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Serbia 🇷🇸": {
      jobs: europeanStandardJobs,
      salary: "$2,500 per month",
      processingFee: "₦4,000,000 (4 Million Naira)",
      commission: "$1,000 after arrival",
      processingTime: "4 months",
      benefits: ["Free accommodation", "Yearly Insurance", "Flight Ticket"],
      requirements: [
        "Valid passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Romania 🇷🇴": {
      jobs: europeanStandardJobs,
      salary: "$2,500 per month",
      processingFee: "₦4,000,000 (4 Million Naira)",
      commission: "$1,000 after arrival",
      processingTime: "4 months",
      benefits: ["Free accommodation", "Yearly Insurance", "Flight Ticket"],
      requirements: [
        "Valid passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Belarus 🇧🇾": {
      jobs: europeanStandardJobs,
      salary: "$2,500 per month",
      processingFee: "₦4,000,000 (4 Million Naira)",
      commission: "$1,000 after arrival",
      processingTime: "4 months",
      benefits: ["Free accommodation", "Yearly Insurance", "Flight Ticket"],
      requirements: [
        "Valid passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Kuwait 🇰🇼 (New Sponsorship Update)": {
      jobs: gulfSponsorshipJobs,
      salary: "150 KD (~₦750,000)",
      processingFee: "Deposit: 100 KD (~₦500,000)",
      commission: "Standard Institutional Placement",
      processingTime: "6 months",
      benefits: ["Free accommodation", "Free transportation", "Tips Included"],
      requirements: [
        "Valid passport",
        "Passport structural verification documents",
      ],
    },
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "destination") {
        updated.selectedJob = "";
      }
      return updated;
    });
  };

  const handleCheckboxChange = (qualification) => {
    setFormData((prev) => {
      const current = prev.highestQualification.includes(qualification)
        ? prev.highestQualification.filter((q) => q !== qualification)
        : [...prev.highestQualification, qualification];
      return { ...prev, highestQualification: current };
    });
  };

  const handlePaystackPayment = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.phone) {
      alert(
        "Please enter your Full Name, Email, and Phone Number before checkout initialization.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();

      popup.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_xxxxxx_your_key_here",
        email: formData.email,
        amount: APPLICATION_FEE * 100,
        currency: "NGN",
        firstName: formData.fullName.split(" ")[0],
        lastName: formData.fullName.split(" ")[1] || "",
        phone: formData.phone,
        metadata: {
          custom_fields: [
            {
              display_name: "Applicant Name",
              variable_name: "applicant_name",
              value: formData.fullName,
            },
          ],
        },
        onSuccess: async (transaction) => {
          const reference = transaction.reference;
          const randomHex = Math.floor(10000 + Math.random() * 90000);
          const autoGeneratedAppId = `STT-2026-${randomHex}`;

          const finalizedData = {
            ...formData,
            paymentRef: reference,
            applicationId: autoGeneratedAppId,
            paymentStatus: "Paid",
            amountPaid: APPLICATION_FEE,
            submittedAt: new Date(),
          };

          setFormData(finalizedData);
          await executeAutomatedSubmission(finalizedData);
        },
        onCancel: () => {
          setSubmitting(false);
          alert("Transaction authorization suspended by the user.");
        },
      });
    } catch (err) {
      console.error("Failed to load Paystack system parameters:", err);
      setSubmitting(false);
      alert(
        "Payment engine connection failure. Verify dependency package installation.",
      );
    }
  };

  const executeAutomatedSubmission = async (payload) => {
    try {
      await addDoc(collection(db, "applications"), payload);

      setReceiptData({
        applicationId: payload.applicationId,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        destination: payload.destination,
        job: payload.selectedJob,
        passport: payload.passportNumber,
        reference: payload.paymentRef,
        date: new Date().toISOString().split("T")[0],
        amount: APPLICATION_FEE,
      });

      setShowReceiptModal(true);
      alert("Application processed and locked in registry successfully!");
    } catch (error) {
      console.error(
        "Database connection fault during transactional log:",
        error,
      );
      alert(
        "Critical write error encountered post-payment. Contact technical support with Ref: " +
          payload.paymentRef,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const activeDestination = destinationData[formData.destination];

  return (
    <div className="bg-white shadow-2xl rounded-[40px] overflow-hidden border border-gray-200 max-w-5xl mx-auto my-8 print:my-0 print:border-none print:shadow-none">
      {/* HEADER SECTION */}
      <div className="bg-[#062148] p-8 text-white text-center relative">
        <div className="absolute top-4 right-8 text-xs font-mono opacity-40 hidden md:block">
          Ref No: JTT/INTL/2026/__________
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase italic text-white">
          Seven Travels and Tours
        </h1>
        <p className="text-[#b48629] font-bold tracking-widest text-sm mb-4 uppercase">
          Your Gateway to Global Opportunities
        </p>
        <div className="bg-white text-[#062148] inline-block px-6 py-2 rounded-full font-black text-lg md:text-xl shadow-lg uppercase">
          International Job Placement Form
        </div>
        <p className="mt-4 text-[10px] text-red-400 font-bold uppercase tracking-widest">
          IMPORTANT: Please complete this form accurately. Ensure all records
          match your legal passport documents.
        </p>
      </div>

      <form
        onSubmit={handlePaystackPayment}
        className="p-6 md:p-10 space-y-8 print:hidden"
      >
        {/* PAYMENT INFORMATION */}
        <section className="bg-amber-50/50 border-2 border-amber-100 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">💰</span>
            <h3 className="font-black text-[#062148] uppercase tracking-tight text-md">
              Payment Parameters
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Application Fee
              </label>
              <input
                type="text"
                value="₦50,000 (Non-Refundable)"
                disabled
                className="w-full bg-transparent border-b-2 border-amber-200 py-2 font-bold text-[#062148] outline-none"
              />
            </div>
            <div className="flex bg-amber-100/50 p-4 border border-amber-200 rounded-xl text-xs font-bold text-amber-950 items-center">
              ⚠️ Paystack automated gateway processes this application.
              Discharging signature launches checkout parameters. Manual
              documentation uploads are terminated.
            </div>
          </div>
        </section>

        {/* SECTION A: PERSONAL DATA */}
        <section className="border-2 border-slate-100 rounded-3xl p-6">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section A: Personal Data
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Full Name (As seen on Passport)
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none uppercase font-bold text-slate-800"
                placeholder="JOHN DOE"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none font-bold text-slate-800"
                placeholder="example@domain.com"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none font-bold text-slate-800"
                placeholder="08000000000"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Date of Birth
              </label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Place of Birth
              </label>
              <input
                type="text"
                name="placeOfBirth"
                value={formData.placeOfBirth}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="State or City"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider w-full">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="block w-full border-b border-slate-200 py-2 font-bold outline-none text-slate-800 bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Marital Status
              </label>
              <input
                type="text"
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="Single / Married"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                International Passport No
              </label>
              <input
                type="text"
                name="passportNumber"
                value={formData.passportNumber}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none uppercase font-bold text-slate-800"
                placeholder="A00000000"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Passport Expiry Date
              </label>
              <input
                type="date"
                name="passportExpiry"
                value={formData.passportExpiry}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                Upload International Passport (Data Page)
              </label>
              <input
                type="file"
                className="w-full text-xs text-slate-500 border border-dashed border-slate-200 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
                required
              />
            </div>
          </div>
        </section>

        {/* SECTION B: ACADEMIC & PROFESSIONAL */}
        <section className="border-2 border-slate-100 rounded-3xl p-6">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section B: Academic Profile{" "}
            <span className="text-amber-400 text-[10px] lowercase italic font-normal ml-1">
              (optional)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 flex flex-wrap gap-4 border-b border-slate-100 pb-5">
              <span className="text-[10px] font-black text-slate-400 uppercase w-full tracking-wider">
                Highest Qualification achieved:
              </span>
              {[
                "SSCE",
                "ND",
                "HND",
                "Bachelor's Degree",
                "Master's",
                "Vocational Training Certificate",
              ].map((q) => (
                <label
                  key={q}
                  className="flex items-center gap-2 text-xs font-bold text-[#062148] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.highestQualification.includes(q)}
                    onChange={() => handleCheckboxChange(q)}
                    className="accent-[#062148] h-4 w-4 rounded"
                  />{" "}
                  {q}
                </label>
              ))}
            </div>
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                Upload Combined Academic Credentials (Merge all into one single
                PDF)
              </label>
              <input
                type="file"
                className="w-full text-xs text-slate-500 border border-dashed border-slate-200 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
              />
            </div>
          </div>
        </section>

        {/* SECTION C: PREFERENCE & ELIGIBILITY */}
        <section className="border-2 border-slate-100 rounded-3xl p-6 bg-slate-50/50">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section C: Target Profile
          </div>
          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 tracking-wider">
                Select Your Intended Destination Pathway:
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.keys(destinationData).map((d) => (
                  <label
                    key={d}
                    className={`flex items-center gap-3 text-xs font-bold p-4 bg-white border rounded-xl hover:border-[#b48629] transition cursor-pointer ${
                      formData.destination === d
                        ? "border-[#b48629] bg-amber-50/10"
                        : "border-slate-100"
                    }`}
                  >
                    <input
                      type="radio"
                      name="destination"
                      value={d}
                      checked={formData.destination === d}
                      onChange={handleInputChange}
                      className="accent-[#b48629] h-4 w-4"
                      required
                    />{" "}
                    <span className="text-slate-800">{d}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* DYNAMIC PIPELINE DISPLAY */}
            {activeDestination && (
              <div className="bg-white border-2 border-amber-100 p-6 rounded-2xl space-y-6 shadow-sm">
                <div>
                  <label className="block text-[10px] font-black text-[#062148] uppercase mb-3 tracking-wider">
                    Select Available Position for {formData.destination} (
                    {activeDestination.jobs.length} Roles Available):
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
                    {activeDestination.jobs.map((job) => (
                      <label
                        key={job}
                        className={`flex items-center gap-3 text-xs font-bold p-3 border rounded-xl hover:border-[#062148] transition cursor-pointer ${
                          formData.selectedJob === job
                            ? "border-[#062148] bg-slate-50"
                            : "border-slate-100"
                        }`}
                      >
                        <input
                          type="radio"
                          name="selectedJob"
                          value={job}
                          checked={formData.selectedJob === job}
                          onChange={handleInputChange}
                          className="accent-[#062148] h-4 w-4"
                          required
                        />{" "}
                        <span className="text-slate-700">{job}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <h5 className="font-black text-[#062148] uppercase tracking-wide mb-2">
                      Financial Framework & Logistics
                    </h5>
                    <ul className="space-y-1.5 font-bold text-slate-600">
                      <li>
                        💰 Salary:{" "}
                        <span className="text-emerald-600 font-black">
                          {activeDestination.salary}
                        </span>
                      </li>
                      <li>
                        📋 Processing Fee:{" "}
                        <span className="text-[#b48629] font-black">
                          {activeDestination.processingFee}
                        </span>
                      </li>
                      <li>
                        🤝 Commission:{" "}
                        <span className="text-blue-600 font-black">
                          {activeDestination.commission}
                        </span>
                      </li>
                      <li>
                        ⏱️ Processing Duration:{" "}
                        <span className="text-slate-800 font-black">
                          {activeDestination.processingTime}
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-black text-[#062148] uppercase tracking-wide mb-2">
                      System Benefits & Requirements
                    </h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                          Benefits
                        </span>
                        <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                          {activeDestination.benefits.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                          Required Items
                        </span>
                        <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                          {activeDestination.requirements.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION D: DECLARATION */}
        <section className="border-4 border-red-50 rounded-3xl p-6 bg-red-50/10">
          <div className="bg-red-700 text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section D: Legal Certification Declaration
          </div>
          <p className="text-[11px] leading-relaxed font-semibold text-slate-600 italic">
            I hereby certify under official structural verification rules that
            all statements recorded on this application system are completely
            authentic. I explicitly acknowledge that any deliberate inaccuracies
            discoverable during systemic audits will initiate automated workflow
            disqualification sequences without resource refund options. I permit
            Seven Travels and Tours to manage, share, and register my profile
            attributes within processing systems handling corporate recruitment
            pipelines.
          </p>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border-b-2 border-slate-200 py-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                Applicant Signature Authentication (Upload File)
              </label>
              <input
                type="file"
                className="text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-slate-200 hover:file:bg-slate-300"
                required
              />
            </div>
            <div className="border-b-2 border-slate-200 py-4 flex flex-col justify-end">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                Authorization Signature Date
              </label>
              <input
                type="date"
                name="signatureDate"
                value={formData.signatureDate}
                onChange={handleInputChange}
                className="w-full bg-transparent outline-none font-medium text-slate-700"
                required
              />
            </div>
          </div>
        </section>

        {/* TRANSACTION TRIGGER AND SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={submitting}
          className={`w-full text-white py-6 rounded-[25px] font-black text-xl md:text-2xl shadow-xl transition-all transform flex items-center justify-center gap-4 ${
            submitting
              ? "bg-slate-400 cursor-not-allowed"
              : "bg-[#062148] hover:bg-[#b48629] hover:scale-[1.01] active:scale-95"
          }`}
        >
          {submitting
            ? "INITIALIZING SECURE GATEWAY..."
            : "PAY ₦50,000 & AUTOSUBMIT APPLICATION"}{" "}
          <span>🚀</span>
        </button>
      </form>

      {/* --- RECEIPT MODAL --- */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999] print:static print:bg-white print:p-0">
          <div className="bg-white max-w-xl w-full p-8 border-4 border-[#062148] rounded-[30px] shadow-2xl relative print:border-none print:shadow-none print:p-0">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-8 border-emerald-600/10 text-emerald-600/15 rounded-full p-6 text-4xl font-black uppercase tracking-widest -rotate-12 pointer-events-none select-none text-center">
              PROCESSING PAID <br />{" "}
              <span className="text-2xl">SEVEN TRAVELS</span>
            </div>

            <div className="text-center border-b-2 border-slate-100 pb-4 mb-6">
              <h2 className="text-2xl font-black text-[#062148] uppercase tracking-tight">
                Official Placement Receipt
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
                <span className="text-blue-700 font-black tracking-wider bg-blue-50 px-2 rounded-md text-sm">
                  {receiptData.applicationId}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Transaction Status:
                </span>
                <span className="text-emerald-600 font-black uppercase bg-emerald-50 px-2 rounded-sm">
                  Paid / Verified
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
                  Route Destination:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.destination}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Assigned Position:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.job || "Not Selected"}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Payment Reference:
                </span>
                <span className="font-medium text-slate-600 text-[11px] break-all max-w-[280px] text-right">
                  {receiptData.reference}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Date Processed:
                </span>
                <span className="font-bold text-slate-900">
                  {receiptData.date}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-slate-900 pt-3 text-sm">
                <span className="font-black text-slate-900 uppercase">
                  Amount Paid:
                </span>
                <span className="font-black text-emerald-600">
                  ₦{receiptData.amount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-8 flex gap-4 print:hidden">
              <button
                onClick={printReceipt}
                className="flex-1 bg-[#062148] hover:bg-[#b48629] text-white font-black py-3 rounded-xl transition text-center uppercase text-xs"
              >
                Print Official Receipt 🖨️
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition text-xs uppercase"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}