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
    whatsapp: "",
    dob: "",
    placeOfBirth: "",
    gender: "Male",
    maritalStatus: "",
    nationality: "Nigerian",
    currentAddress: "",
    cityState: "",
    passportNumber: "",
    passportIssueDate: "",
    passportExpiry: "",
    nokName: "",
    nokRelationship: "",
    nokPhone: "",
    yearsOfExperience: "",
    currentOccupation: "",
    highestQualification: [],
    destination: "",
    selectedJob: "",
    accommodationAgreed: true,
    flightAgreed: true,
    visaAgreed: true,
    paymentPlanAgreed: false,
    declarationSigned: true,
    signatureDate: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState({
    passportDoc: null,
    passportPhoto: null,
    cvResume: null,
    credentialsPdf: null,
    policeClearanceDoc: null,
    medicalDoc: null,
    signatureDoc: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Rate na Naira zuwa Dala don tura kuɗin Paystack (NGN * 100 Kobo)
  const USD_TO_NGN_RATE = 1450;

  const STANDARD_TIMELINE = "3 weeks to 30 days (Visa issued & travel ready)";

  // Jimillar kudin kowace kasa a Dalar Amurka ($ USD)
  // Mai nema zai biya 25% yanzu ($), sai 75% bayan ya isa ya fara aiki ($)
  // Lokacin fitowar visa da tafiya: Sati 3 zuwa kwana 30 (3 weeks to 30 days)
  const destinationData = {
    // --- EUROPE (WESTERN, CENTRAL, NORTHERN & SOUTHERN) ---
    "United Kingdom 🇬🇧": {
      totalPackageUSD: 6500,
      jobs: [
        "Healthcare / Care Worker",
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "General Laborer",
      ],
      salary: "$2,800 - $3,600 per month",
      processingFeeDisplay:
        "$6,500 Total — 25% Now: $1,625 | 75% After Starting Work: $4,875",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV / Work experience / Certificates",
      ],
    },
    "Germany 🇩🇪": {
      totalPackageUSD: 5200,
      jobs: [
        "Truck Driver",
        "Driver",
        "General Laborer",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "Construction & Labor",
      ],
      salary: "$2,600 - $3,300 per month",
      processingFeeDisplay:
        "$5,200 Total — 25% Now: $1,300 | 75% After Starting Work: $3,900",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV / Trade or academic credentials",
      ],
    },
    "Poland 🇵🇱": {
      totalPackageUSD: 3600,
      jobs: [
        "Truck Driver",
        "Delivery Rider",
        "General Laborer",
        "Cleaning Personnel",
        "Driver",
        "Housekeeper",
      ],
      salary: "$1,600 - $2,200 per month",
      processingFeeDisplay:
        "$3,600 Total — 25% Now: $900 | 75% After Starting Work: $2,700",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & police clearance / medical",
      ],
    },
    "France 🇫🇷": {
      totalPackageUSD: 5400,
      jobs: [
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "Driver",
        "Truck Driver",
        "Hospitality & Catering",
        "General Laborer",
      ],
      salary: "$2,400 - $3,100 per month",
      processingFeeDisplay:
        "$5,400 Total — 25% Now: $1,350 | 75% After Starting Work: $4,050",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV / Work experience documentation",
      ],
    },
    "Italy 🇮🇹": {
      totalPackageUSD: 4800,
      jobs: [
        "Agriculture / Seasonal Worker",
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "General Laborer",
      ],
      salary: "$2,000 - $2,700 per month",
      processingFeeDisplay:
        "$4,800 Total — 25% Now: $1,200 | 75% After Starting Work: $3,600",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & identity verification",
      ],
    },
    "Spain 🇪🇸": {
      totalPackageUSD: 4600,
      jobs: [
        "Agriculture / Seasonal Worker",
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "General Laborer",
      ],
      salary: "$1,900 - $2,500 per month",
      processingFeeDisplay:
        "$4,600 Total — 25% Now: $1,150 | 75% After Starting Work: $3,450",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & supporting documents",
      ],
    },
    "Netherlands 🇳🇱": {
      totalPackageUSD: 5300,
      jobs: [
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "Agriculture / Greenhouse",
        "General Laborer",
      ],
      salary: "$2,500 - $3,200 per month",
      processingFeeDisplay:
        "$5,300 Total — 25% Now: $1,325 | 75% After Starting Work: $3,975",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & work history",
      ],
    },
    "Belgium 🇧🇪": {
      totalPackageUSD: 5000,
      jobs: [
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "General Laborer",
      ],
      salary: "$2,400 - $3,000 per month",
      processingFeeDisplay:
        "$5,000 Total — 25% Now: $1,250 | 75% After Starting Work: $3,750",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & credentials",
      ],
    },
    "Sweden 🇸🇪": {
      totalPackageUSD: 5500,
      jobs: [
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "General Laborer",
      ],
      salary: "$2,700 - $3,400 per month",
      processingFeeDisplay:
        "$5,500 Total — 25% Now: $1,375 | 75% After Starting Work: $4,125",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & credentials",
      ],
    },
    "Norway 🇳🇴": {
      totalPackageUSD: 5800,
      jobs: [
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "General Laborer",
      ],
      salary: "$3,000 - $3,800 per month",
      processingFeeDisplay:
        "$5,800 Total — 25% Now: $1,450 | 75% After Starting Work: $4,350",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & credentials",
      ],
    },
    "Denmark 🇩🇰": {
      totalPackageUSD: 5600,
      jobs: [
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "General Laborer",
      ],
      salary: "$2,800 - $3,500 per month",
      processingFeeDisplay:
        "$5,600 Total — 25% Now: $1,400 | 75% After Starting Work: $4,200",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & credentials",
      ],
    },
    "Romania 🇷🇴": {
      totalPackageUSD: 3200,
      jobs: [
        "Escavator Operator",
        "Delivery Rider",
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
      ],
      salary: "$1,500 - $2,100 per month",
      processingFeeDisplay:
        "$3,200 Total — 25% Now: $800 | 75% After Starting Work: $2,400",
      commission: "$1,000 after arrival",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Russia 🇷🇺": {
      totalPackageUSD: 3000,
      jobs: [
        "Escavator Operator",
        "Delivery Rider",
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
      ],
      salary: "$2,500 per month",
      processingFeeDisplay:
        "$3,000 Total — 25% Now: $750 | 75% After Starting Work: $2,250",
      commission: "$1,000 after arrival",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Albania 🇦🇱": {
      totalPackageUSD: 3100,
      jobs: [
        "Escavator Operator",
        "Delivery Rider",
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
      ],
      salary: "$2,500 per month",
      processingFeeDisplay:
        "$3,100 Total — 25% Now: $775 | 75% After Starting Work: $2,325",
      commission: "$1,000 after arrival",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Serbia 🇷🇸": {
      totalPackageUSD: 3100,
      jobs: [
        "Escavator Operator",
        "Delivery Rider",
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
      ],
      salary: "$2,500 per month",
      processingFeeDisplay:
        "$3,100 Total — 25% Now: $775 | 75% After Starting Work: $2,325",
      commission: "$1,000 after arrival",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },
    "Belarus 🇧🇾": {
      totalPackageUSD: 3000,
      jobs: [
        "Escavator Operator",
        "Delivery Rider",
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
      ],
      salary: "$2,500 per month",
      processingFeeDisplay:
        "$3,000 Total — 25% Now: $750 | 75% After Starting Work: $2,250",
      commission: "$1,000 after arrival",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo",
        "Two passport photos (white background)",
      ],
    },

    // --- GULF STATES (GCC / MIDDLE EAST) ---
    "Saudi Arabia 🇸🇦": {
      totalPackageUSD: 2200,
      jobs: [
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "Bike Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Janitor",
        "Security Guard",
        "General Laborer",
      ],
      salary: "$800 - $1,300 per month",
      processingFeeDisplay:
        "$2,200 Total — 25% Now: $550 | 75% After Starting Work: $1,650",
      commission: "Standard Gulf Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "Medical fitness & police clearance",
      ],
    },
    "UAE (Dubai / Abu Dhabi) 🇦🇪": {
      totalPackageUSD: 2400,
      jobs: [
        "Delivery Rider",
        "Bike Rider",
        "Driver",
        "Truck Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "Janitor",
        "Security Guard",
        "Hospitality & Catering",
      ],
      salary: "$900 - $1,500 per month",
      processingFeeDisplay:
        "$2,400 Total — 25% Now: $600 | 75% After Starting Work: $1,800",
      commission: "Standard Gulf Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & valid ID documents",
      ],
    },
    "Qatar 🇶🇦": {
      totalPackageUSD: 2300,
      jobs: [
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "Bike Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Janitor",
        "Security Guard",
        "General Laborer",
      ],
      salary: "$850 - $1,400 per month",
      processingFeeDisplay:
        "$2,300 Total — 25% Now: $575 | 75% After Starting Work: $1,725",
      commission: "Standard Gulf Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & supporting certificates",
      ],
    },
    "Kuwait 🇰🇼 (New Sponsorship Update)": {
      totalPackageUSD: 1400,
      jobs: [
        "Security Guard",
        "Cleaning Personnel",
        "Delivery Rider",
        "Bike Rider",
        "Housekeeper",
        "Janitor",
        "Driver",
        "Truck Driver",
        "General Laborer",
      ],
      salary: "150 KD (~$490/mo + tips)",
      processingFeeDisplay:
        "$1,400 Total — 25% Now: $350 | 75% After Starting Work: $1,050",
      commission: "Standard Institutional Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport structural verification documents",
      ],
    },
    "Bahrain 🇧🇭": {
      totalPackageUSD: 2000,
      jobs: [
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Janitor",
        "Security Guard",
        "General Laborer",
      ],
      salary: "$750 - $1,200 per month",
      processingFeeDisplay:
        "$2,000 Total — 25% Now: $500 | 75% After Starting Work: $1,500",
      commission: "Standard Gulf Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & passport copy",
      ],
    },
    "Oman 🇴🇲": {
      totalPackageUSD: 2000,
      jobs: [
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "Cleaning Personnel",
        "Housekeeper",
        "Janitor",
        "Security Guard",
        "General Laborer",
      ],
      salary: "$750 - $1,250 per month",
      processingFeeDisplay:
        "$2,000 Total — 25% Now: $500 | 75% After Starting Work: $1,500",
      commission: "Standard Gulf Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & passport copy",
      ],
    },

    // --- NORTH AMERICA, OCEANIA & ASIA ---
    "Canada 🇨🇦": {
      totalPackageUSD: 6800,
      jobs: [
        "Truck Driver",
        "Healthcare / Care Worker",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "Driver",
        "General Laborer",
      ],
      salary: "$3,000 - $4,200 per month",
      processingFeeDisplay:
        "$6,800 Total — 25% Now: $1,700 | 75% After Starting Work: $5,100",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV, credentials & proof of work",
      ],
    },
    "Australia 🇦🇺": {
      totalPackageUSD: 6600,
      jobs: [
        "Truck Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "Driver",
        "General Laborer",
      ],
      salary: "$3,100 - $4,300 per month",
      processingFeeDisplay:
        "$6,600 Total — 25% Now: $1,650 | 75% After Starting Work: $4,950",
      commission: "Standard Corporate Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV, qualifications & police check",
      ],
    },
    "Turkey 🇹🇷": {
      totalPackageUSD: 2900,
      jobs: [
        "Delivery Rider",
        "Driver",
        "Truck Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "General Laborer",
        "Hospitality & Catering",
      ],
      salary: "$1,100 - $1,700 per month",
      processingFeeDisplay:
        "$2,900 Total — 25% Now: $725 | 75% After Starting Work: $2,175",
      commission: "Standard Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & passport scan",
      ],
    },
    "Japan 🇯🇵": {
      totalPackageUSD: 4900,
      jobs: [
        "Cleaning Personnel",
        "Housekeeper",
        "Driver",
        "Truck Driver",
        "Delivery Rider",
        "General Laborer",
        "Agriculture / Factory",
      ],
      salary: "$2,100 - $2,900 per month",
      processingFeeDisplay:
        "$4,900 Total — 25% Now: $1,225 | 75% After Starting Work: $3,675",
      commission: "Standard Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & academic/trade certificates",
      ],
    },
    "South Korea 🇰🇷": {
      totalPackageUSD: 4500,
      jobs: [
        "General Laborer",
        "Truck Driver",
        "Driver",
        "Cleaning Personnel",
        "Housekeeper",
        "Delivery Rider",
        "Agriculture / Factory",
      ],
      salary: "$2,000 - $2,700 per month",
      processingFeeDisplay:
        "$4,500 Total — 25% Now: $1,125 | 75% After Starting Work: $3,375",
      commission: "Standard Placement",
      processingTime: STANDARD_TIMELINE,
      benefits: [
        "Job placement guaranteed",
        "Visa processing included",
        "Flight ticket included",
        "Free accommodation provided",
        "Visa issued & travel within 3 weeks to 30 days",
      ],
      requirements: [
        "Valid international passport",
        "Passport photo (white background)",
        "CV & supporting records",
      ],
    },
  };

  const activeDestination = destinationData[formData.destination];
  const totalFeeUSD = activeDestination ? activeDestination.totalPackageUSD : 0;
  const upfront25PercentUSD = Math.round(totalFeeUSD * 0.25);
  const remaining75PercentUSD = totalFeeUSD - upfront25PercentUSD;

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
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

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    // Iyakar girman fayil: 10MB
    if (file.size > 10 * 1024 * 1024) {
      alert("Fayil ya wuce 10MB. Da fatan za a zaɓi fayil ɗin da bai wuce 10MB ba.");
      e.target.value = "";
      return;
    }

    setUploadedFiles((prev) => ({
      ...prev,
      [fieldName]: {
        name: file.name,
        sizeKB: (file.size / 1024).toFixed(1),
        type: file.type || "application/octet-stream",
        lastModified: file.lastModified,
      },
    }));
  };

  const handlePaystackPayment = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.phone) {
      alert(
        "Please enter your Full Name, Email, and Phone Number before checkout initialization.",
      );
      return;
    }

    if (!formData.destination || !formData.selectedJob) {
      alert("Please select your target destination country and job position.");
      return;
    }

    if (!formData.paymentPlanAgreed) {
      alert(
        "Please accept the 25% upfront / 75% post-arrival work start payment agreement.",
      );
      return;
    }

    if (
      !uploadedFiles.passportDoc ||
      !uploadedFiles.passportPhoto ||
      !uploadedFiles.policeClearanceDoc ||
      !uploadedFiles.medicalDoc ||
      !uploadedFiles.signatureDoc
    ) {
      alert(
        "Please upload your International Passport Data Page, Passport Photograph, Police Clearance, Medical Certificate, and Signature document.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();

      const amountInKobo = Math.round(upfront25PercentUSD * USD_TO_NGN_RATE * 100);

      popup.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_xxxxxx_your_key_here",
        email: formData.email,
        amount: amountInKobo,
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
            {
              display_name: "Destination & Job",
              variable_name: "destination_job",
              value: `${formData.destination} - ${formData.selectedJob}`,
            },
            {
              display_name: "Visa & Travel Timeline",
              variable_name: "visa_timeline",
              value: STANDARD_TIMELINE,
            },
            {
              display_name: "Payment Plan (USD)",
              variable_name: "payment_plan_usd",
              value: `25% Paid Now: $${upfront25PercentUSD.toLocaleString()} | 75% Balance After Starting Work: $${remaining75PercentUSD.toLocaleString()}`,
            },
          ],
        },
        onSuccess: async (transaction) => {
          const reference = transaction.reference;
          const randomHex = Math.floor(10000 + Math.random() * 90000);
          const autoGeneratedAppId = `STT-2026-${randomHex}`;

          const finalizedData = {
            ...formData,
            uploadedDocuments: uploadedFiles,
            paymentRef: reference,
            applicationId: autoGeneratedAppId,
            paymentStatus: "25% Upfront Paid",
            currency: "USD",
            visaAndTravelTimeline: STANDARD_TIMELINE,
            totalPackageAmountUSD: totalFeeUSD,
            amountPaidNowUSD: upfront25PercentUSD,
            remainingBalanceAfterWorkStartsUSD: remaining75PercentUSD,
            paymentPercentagePaid: 25,
            remainingPercentageDue: 75,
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
      const cleanEmail = payload.email.trim().toLowerCase();
      const amountPaidNGN = Math.round(
        payload.amountPaidNowUSD * USD_TO_NGN_RATE
      );

      // 1. Automatically create Firebase user & password using the applicant's email,
      //    save records in Firestore, and email credentials to the applicant.
      const accountRes = await fetch("/api/complete-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: payload.applicationId,
          paymentReference: payload.paymentRef,
          email: cleanEmail,
          fullName: payload.fullName,
          phone: payload.phone,
          passportNumber: payload.passportNumber,
          serviceType: "work-visa",
          amountPaid: amountPaidNGN,
          extraDetails: {
            destination: payload.destination,
            selectedJob: payload.selectedJob,
            visaAndTravelTimeline: payload.visaAndTravelTimeline,
            totalPackageAmountUSD: payload.totalPackageAmountUSD,
            amountPaidNowUSD: payload.amountPaidNowUSD,
            remainingBalanceAfterWorkStartsUSD:
              payload.remainingBalanceAfterWorkStartsUSD,
          },
        }),
      });

      const accountData = await accountRes.json();
      if (!accountRes.ok) {
        throw new Error(
          accountData.error ||
            "Payment succeeded, but automatic account creation or email dispatch failed."
        );
      }

      // 2. Also save full application + uploaded document metadata in Firestore
      await addDoc(collection(db, "applications"), {
        ...payload,
        email: cleanEmail,
        uid: accountData.uid || "",
        serviceType: "work-visa",
        credentialsSent: true,
      });

      setReceiptData({
        applicationId: payload.applicationId,
        fullName: payload.fullName,
        email: cleanEmail,
        phone: payload.phone,
        destination: payload.destination,
        job: payload.selectedJob,
        passport: payload.passportNumber,
        reference: payload.paymentRef,
        date: new Date().toISOString().split("T")[0],
        timeline: payload.visaAndTravelTimeline,
        totalAmountUSD: payload.totalPackageAmountUSD,
        amountPaidNowUSD: payload.amountPaidNowUSD,
        remainingBalanceUSD: payload.remainingBalanceAfterWorkStartsUSD,
        uploadedDocuments: payload.uploadedDocuments,
        credentialsSent: true,
      });

      setShowReceiptModal(true);
    } catch (error) {
      console.error(
        "Error during automated submission / account provisioning:",
        error
      );
      alert(
        error.message ||
          "Payment succeeded, but there was an issue completing account creation. Please contact support with your payment reference."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const renderFileMeta = (fileObj) => {
    if (!fileObj) return null;
    return (
      <p className="mt-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg inline-block">
        ✓ Attached: {fileObj.name} ({fileObj.sizeKB} KB)
      </p>
    );
  };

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
          Job Placement • Visa • Flight Ticket • Accommodation • Visa & Travel in 3 Weeks to 30 Days
        </p>
        <div className="bg-white text-[#062148] inline-block px-6 py-2 rounded-full font-black text-lg md:text-xl shadow-lg uppercase">
          International Work & Mobility Application Form
        </div>
        <p className="mt-4 text-[10px] text-amber-300 font-bold uppercase tracking-widest">
          25% PAID NOW ($) • JOB, VISA, FLIGHT & ACCOMMODATION INCLUDED • VISA ISSUED & TRAVEL WITHIN 3 WEEKS TO 30 DAYS • 75% AFTER STARTING WORK ($)
        </p>
      </div>

      <form
        onSubmit={handlePaystackPayment}
        className="p-6 md:p-10 space-y-8 print:hidden"
      >
        {/* PAYMENT INFORMATION (25% NOW / 75% AFTER STARTING WORK IN $) */}
        <section className="bg-amber-50/50 border-2 border-amber-200 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">💰</span>
            <h3 className="font-black text-[#062148] uppercase tracking-tight text-md">
              25% / 75% Milestone Payment Structure (USD) & 3 Weeks - 30 Days Timeline
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Total Country Package
              </span>
              <span className="text-xl font-black text-[#062148]">
                {activeDestination ? `$${totalFeeUSD.toLocaleString()}` : "Select Country"}
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border-2 border-[#b48629]">
              <span className="block text-[10px] font-black text-[#b48629] uppercase tracking-wider">
                Pay Now (25% Upfront)
              </span>
              <span className="text-xl font-black text-emerald-700">
                {activeDestination ? `$${upfront25PercentUSD.toLocaleString()}` : "25% ($ USD)"}
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Balance After Work Starts (75%)
              </span>
              <span className="text-xl font-black text-blue-700">
                {activeDestination ? `$${remaining75PercentUSD.toLocaleString()}` : "75% ($ USD)"}
              </span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-emerald-200">
              <span className="block text-[10px] font-black text-emerald-700 uppercase tracking-wider">
                Visa & Departure
              </span>
              <span className="text-sm font-black text-[#062148] block mt-1">
                3 Weeks to 30 Days
              </span>
            </div>
          </div>

          <div className="flex bg-amber-100/70 p-4 border border-amber-200 rounded-xl text-xs font-bold text-amber-950 items-center">
            ⚠️ We secure your job, process your visa, book your flight ticket, and provide accommodation. Visa is issued and travel takes place within 3 weeks to 30 days. You pay 25% ($) now, and pay the remaining 75% ($) after arriving and starting work.
          </div>
        </section>

        {/* SECTION A: PERSONAL DATA & EMERGENCY / NEXT OF KIN */}
        <section className="border-2 border-slate-100 rounded-3xl p-6">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section A: Personal Data, Residence & Emergency Contact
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
                Phone Number (Call / SMS)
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
                WhatsApp Number
              </label>
              <input
                type="text"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none font-bold text-slate-800"
                placeholder="+2348000000000"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Nationality
              </label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none font-bold text-slate-800"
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
                Current Residential Address
              </label>
              <input
                type="text"
                name="currentAddress"
                value={formData.currentAddress}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="Street, Area, Landmark"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                City & State of Residence
              </label>
              <input
                type="text"
                name="cityState"
                value={formData.cityState}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="Kano / Lagos"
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
                Passport Issue Date
              </label>
              <input
                type="date"
                name="passportIssueDate"
                value={formData.passportIssueDate}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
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

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Next of Kin / Emergency Contact Name
              </label>
              <input
                type="text"
                name="nokName"
                value={formData.nokName}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="Full Name"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Next of Kin Relationship
              </label>
              <input
                type="text"
                name="nokRelationship"
                value={formData.nokRelationship}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-medium"
                placeholder="Brother / Parent / Spouse"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Next of Kin Phone Number
              </label>
              <input
                type="text"
                name="nokPhone"
                value={formData.nokPhone}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-bold"
                placeholder="08000000000"
                required
              />
            </div>
          </div>
        </section>

        {/* SECTION B: ACADEMIC & WORK EXPERIENCE */}
        <section className="border-2 border-slate-100 rounded-3xl p-6">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section B: Academic & Work Experience Profile
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Current Occupation / Trade
              </label>
              <input
                type="text"
                name="currentOccupation"
                value={formData.currentOccupation}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-bold"
                placeholder="e.g. Driver, Technician, Trader"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">
                Years of Work Experience
              </label>
              <input
                type="text"
                name="yearsOfExperience"
                value={formData.yearsOfExperience}
                onChange={handleInputChange}
                className="w-full border-b border-slate-200 py-2 focus:border-[#062148] outline-none text-slate-800 font-bold"
                placeholder="e.g. 3 Years"
                required
              />
            </div>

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
          </div>
        </section>

        {/* SECTION C: PREFERENCE, 25%/75% PRICING IN $ & ELIGIBILITY */}
        <section className="border-2 border-slate-100 rounded-3xl p-6 bg-slate-50/50">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section C: Destination, Job Selection & 25% / 75% Breakdown ($ USD)
          </div>
          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-3 tracking-wider">
                Select Your Intended Destination Country (Visa & Travel: 3 Weeks to 30 Days):
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.keys(destinationData).map((d) => {
                  const item = destinationData[d];
                  const payNow25USD = Math.round(item.totalPackageUSD * 0.25);
                  return (
                    <label
                      key={d}
                      className={`flex items-center justify-between gap-3 text-xs font-bold p-4 bg-white border rounded-xl hover:border-[#b48629] transition cursor-pointer ${
                        formData.destination === d
                          ? "border-[#b48629] bg-amber-50/10"
                          : "border-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-3">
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
                      </div>
                      <span className="text-[11px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        25% Now: ${payNow25USD.toLocaleString()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* DYNAMIC PIPELINE DISPLAY */}
            {activeDestination && (
              <div className="bg-white border-2 border-amber-100 p-6 rounded-2xl space-y-6 shadow-sm">
                <div>
                  <label className="block text-[10px] font-black text-[#062148] uppercase mb-3 tracking-wider">
                    Select Available Position for {formData.destination}:
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                      Financial Framework, 25%/75% Plan ($ USD) & Logistics
                    </h5>
                    <ul className="space-y-1.5 font-bold text-slate-600">
                      <li>
                        💰 Salary:{" "}
                        <span className="text-emerald-600 font-black">
                          {activeDestination.salary}
                        </span>
                      </li>
                      <li>
                        📊 Package Plan:{" "}
                        <span className="text-[#b48629] font-black">
                          {activeDestination.processingFeeDisplay}
                        </span>
                      </li>
                      <li>
                        💳 Due Today (25%):{" "}
                        <span className="text-emerald-700 font-black">
                          ${upfront25PercentUSD.toLocaleString()}
                        </span>
                      </li>
                      <li>
                        ⏳ Due After Starting Work (75%):{" "}
                        <span className="text-blue-700 font-black">
                          ${remaining75PercentUSD.toLocaleString()}
                        </span>
                      </li>
                      <li>
                        🤝 Commission:{" "}
                        <span className="text-blue-600 font-black">
                          {activeDestination.commission}
                        </span>
                      </li>
                      <li>
                        ⏱️ Visa & Travel Timeline:{" "}
                        <span className="text-slate-800 font-black">
                          {activeDestination.processingTime}
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-black text-[#062148] uppercase tracking-wide mb-2">
                      Included Services (Job, Visa, Flight & Accommodation)
                    </h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                          Benefits & Included Services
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

        {/* SECTION D: COMPLETE DOCUMENT UPLOAD CENTER */}
        <section className="border-2 border-slate-100 rounded-3xl p-6">
          <div className="bg-[#062148] text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section D: Document Upload Center (Max 10MB Per File)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                1. International Passport (Data Page) *
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "passportDoc")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
                required
              />
              {renderFileMeta(uploadedFiles.passportDoc)}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                2. Passport Photograph (White Background) *
              </label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => handleFileChange(e, "passportPhoto")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
                required
              />
              {renderFileMeta(uploadedFiles.passportPhoto)}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                3. CV / Resume / Work Experience Record
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "cvResume")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
              />
              {renderFileMeta(uploadedFiles.cvResume)}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                4. Combined Academic / Trade Credentials (PDF / Image) (Optional)
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "credentialsPdf")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
              />
              {renderFileMeta(uploadedFiles.credentialsPdf)}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                5. Police Clearance Certificate *
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "policeClearanceDoc")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
                required
              />
              {renderFileMeta(uploadedFiles.policeClearanceDoc)}
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                6. Medical Certificate / Fitness Report *
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "medicalDoc")}
                className="w-full text-xs text-slate-500 border border-dashed border-slate-300 p-4 rounded-xl bg-slate-50/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#062148] file:text-white hover:file:bg-[#b48629]"
                required
              />
              {renderFileMeta(uploadedFiles.medicalDoc)}
            </div>
          </div>
        </section>

        {/* SECTION E: DECLARATION & 25% / 75% PAYMENT AGREEMENT */}
        <section className="border-4 border-red-50 rounded-3xl p-6 bg-red-50/10">
          <div className="bg-red-700 text-white px-4 py-1 inline-block rounded-lg text-sm font-black mb-6 uppercase tracking-wider">
            Section E: Legal Certification, 3 Weeks - 30 Days Timeline & 25% / 75% Declaration
          </div>
          <p className="text-[11px] leading-relaxed font-semibold text-slate-600 italic">
            I hereby certify under official structural verification rules that
            all statements and uploaded documents recorded on this application
            system are authentic. I understand that Seven Travels and Tours will
            secure my job placement, process my visa, arrange my flight ticket,
            and provide accommodation, with visa issuance and travel within 3
            weeks to 30 days. I agree to pay 25% of my chosen destination
            package upfront upon application submission, and pay the remaining
            75% balance after arriving at my destination and starting work. I
            permit Seven Travels and Tours to manage, share, and register my
            profile attributes within processing systems handling corporate
            recruitment pipelines.
          </p>

          <div className="mt-4">
            <label className="flex items-start gap-3 text-xs font-bold text-[#062148] cursor-pointer bg-white p-4 rounded-2xl border border-slate-200">
              <input
                type="checkbox"
                name="paymentPlanAgreed"
                checked={formData.paymentPlanAgreed}
                onChange={handleInputChange}
                className="accent-[#062148] h-4 w-4 mt-0.5 rounded"
                required
              />
              <span>
                I confirm and accept the 3 weeks to 30 days visa & travel
                timeline, the 25% upfront payment today, and the 75% remaining
                balance after arrival and starting work.
              </span>
            </label>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border-b-2 border-slate-200 py-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                Applicant Signature Authentication (Upload File) *
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e, "signatureDoc")}
                className="text-xs text-slate-500 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-slate-200 hover:file:bg-slate-300"
                required
              />
              {renderFileMeta(uploadedFiles.signatureDoc)}
            </div>
            <div className="border-b-2 border-slate-200 py-4 flex flex-col justify-end">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                Authorization Signature Date *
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
          className={`w-full text-white py-6 rounded-[25px] font-black text-lg md:text-2xl shadow-xl transition-all transform flex items-center justify-center gap-4 ${
            submitting
              ? "bg-slate-400 cursor-not-allowed"
              : "bg-[#062148] hover:bg-[#b48629] hover:scale-[1.01] active:scale-95"
          }`}
        >
          {submitting
            ? "INITIALIZING SECURE GATEWAY..."
            : activeDestination
            ? `PAY 25% ($${upfront25PercentUSD.toLocaleString()}) & AUTOSUBMIT APPLICATION`
            : "SELECT COUNTRY TO PAY 25% ($) & AUTOSUBMIT APPLICATION"}{" "}
          <span>🚀</span>
        </button>
      </form>

      {/* --- RECEIPT MODAL --- */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999] print:static print:bg-white print:p-0">
          <div className="bg-white max-w-xl w-full p-8 border-4 border-[#062148] rounded-[30px] shadow-2xl relative print:border-none print:shadow-none print:p-0">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-8 border-emerald-600/10 text-emerald-600/15 rounded-full p-6 text-4xl font-black uppercase tracking-widest -rotate-12 pointer-events-none select-none text-center">
              25% DEPOSIT PAID <br />{" "}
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
                  25% Upfront Paid / Verified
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
                  Visa & Travel Timeline:
                </span>
                <span className="font-bold text-slate-900 text-right">
                  {receiptData.timeline}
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
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Total Country Package:
                </span>
                <span className="font-bold text-slate-900">
                  ${receiptData.totalAmountUSD.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="font-bold text-slate-400 uppercase">
                  Remaining Balance (75% After Work Starts):
                </span>
                <span className="font-black text-blue-700">
                  ${receiptData.remainingBalanceUSD.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-slate-900 pt-3 text-sm">
                <span className="font-black text-slate-900 uppercase">
                  Amount Paid Today (25%):
                </span>
                <span className="font-black text-emerald-600">
                  ${receiptData.amountPaidNowUSD.toLocaleString()}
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