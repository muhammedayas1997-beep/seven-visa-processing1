"use client";
import React, { useState, useEffect, useRef } from "react";
import { db } from "../lib/firebase";
import { collection, query, orderBy, getDocs } from "firebase/firestore";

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
      "Office Address: 5763 Dundas St W #325, Etobicoke, ON M9B 1B9, Canada • WhatsApp: +1 (236) 705-5958 • Sample Email (Update Anytime): contact@sevenvisaprocessing.com.",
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
      "3. Data Security & Inquiries: We apply technical and administrative safeguards to protect submitted records. For privacy requests or updates, contact us via WhatsApp at +1 (236) 705-5958 or email at contact@sevenvisaprocessing.com.",
    ],
  },
};

const OVERVIEW_CARDS = [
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

  // Portal state: 'fresh-apply' | 'visit-visa' | 'study-visa' | 'flight-booking' | 'clearance-pay'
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
                className={`col-span-5 row-span-7 rounded-[40px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 1 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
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
                className={`col-span-5 row-span-7 rounded-[40px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 2 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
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
                className={`col-span-7 row-span-5 rounded-[32px] overflow-hidden border-2 transition-all duration-1000 shadow-2xl relative ${activeMatrixIndex === 3 ? "border-[#b48629] scale-[1.02] z-20" : "border-white/10 z-10 opacity-70"}`}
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

            <div className="absolute bottom-12 right-6 bg-slate-900/90 backdrop-blur-xl p-5 rounded-2xl border border-white/10 shadow-2xl z-30 flex items-center gap-4 animate-bounce max-w-[210px]">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
              <div>
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Visas, Study & Flights
                </p>
                <p className="text-sm font-black text-white tracking-tight uppercase">
                  98% Approvals
                </p>
              </div>
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30 bg-white/5 px-4 py-2 rounded-full border border-white/5 backdrop-blur-md">
              {heroImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveMatrixIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${idx === activeMatrixIndex ? "w-8 bg-[#b48629]" : "w-2 bg-white/30"}`}
                ></button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* --- WORK VISA, SCHOLARSHIPS, VISIT VISA & FLIGHT BOOKING OVERVIEW --- */}
      <section className="py-20 px-6 md:px-12 container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 items-start">
          {OVERVIEW_CARDS.map((card) => {
            const isExpanded = expandedCardId === card.id;
            return (
              <div
                key={card.id}
                className={`p-8 rounded-[36px] shadow-xl transition-all flex flex-col justify-between ${card.theme.cardClass}`}
              >
                <div className="space-y-4">
                  <span
                    className={`inline-block text-[10px] font-mono font-black uppercase tracking-widest px-4 py-1.5 rounded-full ${card.theme.badgeClass}`}
                  >
                    {card.badge}
                  </span>

                  <h3
                    className={`text-xl font-black uppercase italic tracking-tight ${card.theme.titleClass}`}
                  >
                    {card.title}
                  </h3>

                  <p
                    className={`text-sm leading-relaxed font-medium ${card.theme.summaryClass}`}
                  >
                    {card.summary}
                  </p>

                  {/* Clickable expandable rules, conditions & process on the card before opening form */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCardId((prev) =>
                        prev === card.id ? null : card.id
                      )
                    }
                    aria-expanded={isExpanded}
                    className={`w-full py-2.5 px-4 rounded-xl text-[11px] font-mono font-black uppercase tracking-wider transition flex items-center justify-between cursor-pointer ${card.theme.toggleBtnClass}`}
                  >
                    <span>
                      {isExpanded
                        ? "Hide Full Rules & Process"
                        : "Read Full Rules & Process"}
                    </span>
                    <span>{isExpanded ? "▲" : "▼"}</span>
                  </button>

                  {isExpanded && (
                    <div
                      className={`rounded-2xl p-4 space-y-3 text-xs leading-relaxed max-h-[460px] overflow-y-auto ${card.theme.panelClass}`}
                    >
                      <p className="font-black uppercase tracking-wide text-[11px] border-b border-current/15 pb-2">
                        {card.rulesTitle}
                      </p>

                      {card.sections.map((sec) => (
                        <div key={sec.heading} className="space-y-1">
                          <h4 className="font-black text-[11px] uppercase tracking-wide">
                            {sec.heading}
                          </h4>
                          <ul className="list-disc pl-4 space-y-1">
                            {sec.points.map((pt, i) => (
                              <li key={i}>{pt}</li>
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
                  className={`mt-6 w-full font-black text-xs px-5 py-4 rounded-2xl uppercase tracking-widest transition cursor-pointer ${card.theme.ctaBtnClass}`}
                >
                  {card.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* --- STEP-BY-STEP PROCESS TIMELINE --- */}
      <section className="py-16 px-6 md:px-12 bg-white border-y border-slate-200">
        <div className="container mx-auto space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
                How Our System Works
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-[#062148] uppercase italic mt-1">
                4-Step Application To Arrival Process
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openPortal("fresh-apply")}
              className="px-6 py-3 rounded-2xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Start Application →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-slate-50 border border-slate-200 hover:border-[#b48629] rounded-[28px] p-6 space-y-3 transition shadow-sm hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black font-mono text-[#b48629]">
                    STEP {item.step}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#062148]"></span>
                </div>
                <h3 className="text-base font-black text-[#062148] uppercase">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SUCCESS METRICS (%) SECTION --- */}
      <section className="py-16 px-6 md:px-12 bg-[#062148] text-white">
        <div className="container mx-auto">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
                Verified Performance Benchmarks
              </span>
              <h2 className="text-3xl md:text-4xl font-black uppercase italic mt-1">
                Our Success Rate & Track Record (%)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-300">
              Work Visas • Scholarships • Visit Visas • Flights
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SUCCESS_METRICS.map((metric) => (
              <div
                key={metric.id}
                className="bg-[#031126] border border-white/10 rounded-[28px] p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-baseline justify-between">
                  <span
                    className={`text-4xl font-black italic ${metric.accentClass}`}
                  >
                    {metric.percentage}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                    SUCCESS
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wide text-white">
                    {metric.label}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {metric.sublabel}
                  </p>
                </div>
                <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${metric.barClass}`}
                    style={{ width: metric.barWidth }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- LIVE CAREER POSTINGS FROM FIRESTORE --- */}
      {!loadingAds && careerAds.length > 0 && (
        <section className="py-16 px-6 md:px-12 container mx-auto">
          <div className="mb-10">
            <span className="text-xs font-mono uppercase tracking-widest text-[#b48629] font-black">
              Active Placements & Openings
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#062148] uppercase italic mt-1">
              Latest Global Opportunities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {careerAds.map((ad) => (
              <div
                key={ad.id}
                className="bg-white rounded-[32px] p-7 border border-slate-200 shadow-lg flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2">
                  <span className="inline-block bg-amber-100 text-[#062148] text-[10px] font-mono font-black uppercase px-3 py-1 rounded-full">
                    {ad.country || "International"}
                  </span>
                  <h3 className="text-xl font-black text-[#062148] uppercase">
                    {ad.title || ad.role || "Open Opportunity"}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {ad.description || ad.summary || ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPortal("fresh-apply")}
                  className="w-full py-3.5 px-5 rounded-2xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase tracking-widest transition cursor-pointer"
                >
                  APPLY NOW →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* --- SERVICES MODAL --- */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
            onClick={() => setIsServiceModalOpen(false)}
          ></div>
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[40px] shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b p-8 flex justify-between items-center z-10">
              <div>
                <h2 className="text-3xl font-black text-[#062148] italic uppercase">
                  Work Visa, Scholarships, Visit Visa & Flights
                </h2>
                <p className="text-[#b48629] font-bold text-sm tracking-widest uppercase">
                  Complete Visa, Scholarship & Flight Booking Solutions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsServiceModalOpen(false)}
                className="bg-red-100 text-red-600 p-3 rounded-full hover:bg-red-600 hover:text-white transition-all cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  title: "Work Visas & Job Placement",
                  icon: "💼",
                  desc: "End-to-end work visa documentation, employer placement, and accommodation support for skilled and general workers.",
                  targetTab: "fresh-apply",
                },
                {
                  title: "Scholarships (First Degree & Master's)",
                  icon: "🎓",
                  desc: "Scholarship-offering universities by country with distinct First Degree and Master's processing fees, instant receipt, and refund.",
                  targetTab: "study-visa",
                },
                {
                  title: "Visit & Tourist Visas",
                  icon: "🌍",
                  desc: "Structured visit and tourist visa filing, country fees, issuance timelines, instant receipt, and refund support.",
                  targetTab: "visit-visa",
                },
                {
                  title: "Flight Booking & Ticketing",
                  icon: "✈️",
                  desc: "Low-fare flight booking across global destinations, departure schedules, packages, instant receipt, and refund support.",
                  targetTab: "flight-booking",
                },
              ].map((service, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setIsServiceModalOpen(false);
                    openPortal(service.targetTab);
                  }}
                  className="group p-8 rounded-[35px] bg-slate-50 border-2 border-transparent hover:border-[#062148] hover:bg-white transition-all duration-300 shadow-sm hover:shadow-xl cursor-pointer"
                >
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-black text-[#062148] uppercase mb-3">
                    {service.title}
                  </h3>
                  <p className="text-slate-600 font-medium leading-relaxed">
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-8 bg-slate-50 text-center flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setIsServiceModalOpen(false);
                  openPortal("study-visa");
                }}
                className="bg-[#b48629] text-[#062148] px-8 py-4 rounded-2xl font-black hover:bg-[#062148] hover:text-white transition-all shadow-xl cursor-pointer text-xs uppercase tracking-wider"
              >
                OPEN SCHOLARSHIPS 🎓 →
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsServiceModalOpen(false);
                  openPortal("flight-booking");
                }}
                className="bg-[#062148] text-white px-8 py-4 rounded-2xl font-black hover:bg-[#b48629] hover:text-[#062148] transition-all shadow-xl cursor-pointer text-xs uppercase tracking-wider"
              >
                BOOK FLIGHT VIA PORTAL ✈️ →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DESTINATIONS SECTION --- */}
      <section className="py-24 bg-[#062148] px-8 relative">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div>
              <h2 className="text-6xl font-black text-white italic tracking-tighter">
                TOP DESTINATIONS
              </h2>
              <p className="text-[#b48629] font-bold tracking-[0.4em] mt-2 uppercase">
                Work Visa, Scholarships, Visit Visa & Flight Booking Routes
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
            {countries.map((c, idx) => (
              <div
                key={idx}
                className="group relative h-[500px] rounded-[50px] overflow-hidden shadow-2xl transition-all duration-500 hover:scale-[1.03]"
              >
                <img
                  src={c.image}
                  alt={c.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/30 to-transparent opacity-95"></div>
                <div className="absolute bottom-12 left-10 right-10 text-white">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-5xl">{c.flag}</span>
                    <div className="h-[3px] w-14 bg-[#b48629]"></div>
                  </div>
                  <h3 className="text-4xl font-black italic tracking-tighter mb-2 group-hover:text-[#b48629] transition">
                    {c.name}
                  </h3>
                  <p className="text-sm font-bold opacity-80 uppercase tracking-[0.2em] mb-8">
                    {c.desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedCountry(c)}
                    className="bg-white text-[#062148] font-black text-xs px-8 py-4 rounded-full uppercase tracking-widest hover:bg-[#b48629] hover:text-[#062148] transition shadow-2xl cursor-pointer"
                  >
                    View Requirements
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* REQUIREMENTS MODAL */}
        {selectedCountry && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md">
            <div className="bg-white w-full max-w-xl rounded-[50px] p-10 sm:p-12 relative shadow-2xl border-t-[15px] border-[#b48629]">
              <button
                type="button"
                onClick={() => setSelectedCountry(null)}
                className="absolute top-8 right-10 text-[#062148] font-black text-3xl hover:text-[#b48629] transition-colors cursor-pointer"
              >
                ✕
              </button>
              <h3 className="text-4xl font-black text-[#062148] uppercase italic mb-3">
                {selectedCountry.flag} {selectedCountry.name}
              </h3>
              <p className="text-[#b48629] font-bold uppercase text-xs tracking-[0.3em] mb-8 border-b border-slate-100 pb-5">
                Visa, Scholarship & Flight Booking Requirements
              </p>
              <ul className="space-y-4">
                {selectedCountry.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-4 group">
                    <span className="text-[#b48629] font-black text-lg group-hover:translate-x-1 transition-transform">
                      ▶
                    </span>
                    <span className="text-[#062148] font-black uppercase text-xs sm:text-sm tracking-tight leading-tight">
                      {req}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry(null);
                    openPortal("fresh-apply");
                  }}
                  className="bg-[#062148] text-white py-3.5 rounded-[20px] font-black text-[10px] uppercase tracking-wider hover:bg-[#b48629] hover:text-[#062148] transition cursor-pointer"
                >
                  WORK VISA →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry(null);
                    openPortal("study-visa");
                  }}
                  className="bg-[#b48629] text-[#062148] py-3.5 rounded-[20px] font-black text-[10px] uppercase tracking-wider hover:bg-[#062148] hover:text-white transition cursor-pointer"
                >
                  SCHOLARSHIPS 🎓
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry(null);
                    openPortal("visit-visa");
                  }}
                  className="bg-slate-900 text-amber-300 py-3.5 rounded-[20px] font-black text-[10px] uppercase tracking-wider hover:bg-[#b48629] hover:text-[#062148] transition cursor-pointer"
                >
                  VISIT VISA →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry(null);
                    openPortal("flight-booking");
                  }}
                  className="bg-amber-100 text-[#062148] py-3.5 rounded-[20px] font-black text-[10px] uppercase tracking-wider hover:bg-[#b48629] transition cursor-pointer"
                >
                  FLIGHT ✈️ →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* --- TESTIMONIALS SECTION --- */}
      <Testimonials />

      {/* --- BOTTOM CONTINUOUS SCROLLING PROOF GALLERY (VISAS, OFFER LETTERS & TRAVELERS) --- */}
      <section className="py-16 bg-slate-100 border-t border-slate-200 overflow-hidden">
        <div className="container mx-auto px-6 md:px-12 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
              Live Issued Proof Stream • Managed By Admin
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#062148] uppercase italic mt-1">
              Issued Visas, Offer Letters & Travelers Gallery
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {GALLERY_FILTERS.map((filterLabel) => {
              const isSelected = selectedGalleryFilter === filterLabel;
              return (
                <button
                  key={filterLabel}
                  type="button"
                  onClick={() => setSelectedGalleryFilter(filterLabel)}
                  className={`px-3.5 py-2 rounded-xl text-[11px] font-mono font-black uppercase tracking-wider transition cursor-pointer ${
                    isSelected
                      ? "bg-[#062148] text-amber-300 shadow"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-[#b48629]"
                  }`}
                >
                  {filterLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <div className="animate-proof-marquee gap-6 px-3">
            {marqueeTrackItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                onClick={() => setActiveGalleryPhoto(item)}
                className="w-[290px] sm:w-[330px] shrink-0 bg-white rounded-[28px] overflow-hidden border border-slate-200 shadow-lg hover:border-[#b48629] transition cursor-pointer group"
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-[#062148]/90 text-amber-300 text-[10px] font-mono font-black uppercase px-3 py-1 rounded-full">
                    {item.proofType || "Proof"}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-white/95 text-[#062148] text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full">
                    {item.country || "Global"}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="text-sm font-black text-[#062148] uppercase truncate">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox Modal when a Gallery Photo is Clicked */}
        {activeGalleryPhoto && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
            onClick={() => setActiveGalleryPhoto(null)}
          >
            <div
              className="bg-white max-w-2xl w-full rounded-[32px] overflow-hidden shadow-2xl border-4 border-[#b48629]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
                <img
                  src={activeGalleryPhoto.imageUrl}
                  alt={activeGalleryPhoto.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setActiveGalleryPhoto(null)}
                  className="absolute top-4 right-4 bg-red-600 text-white w-9 h-9 rounded-full font-black text-sm flex items-center justify-center shadow cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-1.5">
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
                  {activeGalleryPhoto.proofType} • {activeGalleryPhoto.country}
                </span>
                <h3 className="text-xl font-black text-[#062148] uppercase">
                  {activeGalleryPhoto.title}
                </h3>
                {activeGalleryPhoto.caption && (
                  <p className="text-sm text-slate-600">
                    {activeGalleryPhoto.caption}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* --- ABOUT US, TERMS & CONDITIONS AND PRIVACY POLICY SECTION --- */}
      <section
        ref={legalSectionRef}
        id="about-terms-privacy"
        className="py-16 px-6 md:px-12 bg-white border-t border-slate-200"
      >
        <div className="container mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
                {currentLegalDoc.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#062148] uppercase italic mt-1">
                {currentLegalDoc.title}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { key: "about", label: "About Us" },
                { key: "terms", label: "Terms & Conditions" },
                { key: "privacy", label: "Privacy Policy" },
              ].map((item) => {
                const isActive = activeLegalTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveLegalTab(item.key)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                      isActive
                        ? "bg-[#062148] text-white shadow"
                        : "bg-slate-100 text-slate-700 hover:bg-amber-100 hover:text-[#062148]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-[28px] p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
            {currentLegalDoc.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* --- APPLICATION & BOOKING PORTAL MODAL --- */}
      {isPortalModalOpen && (
        <div
          ref={portalModalContainerRef}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/85 backdrop-blur-md"
        >
          <div className="relative bg-slate-50 w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-[40px] shadow-2xl border-4 border-[#062148] my-auto">
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 z-20">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "fresh-apply", label: "💼 Work Visa" },
                  { id: "study-visa", label: "🎓 Scholarships" },
                  { id: "visit-visa", label: "🌍 Visit Visa" },
                  { id: "flight-booking", label: "✈️ Flight Booking" },
                  { id: "clearance-pay", label: "💳 Additional Payment" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPortalTab(tab.id)}
                    className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
                      portalTab === tab.id
                        ? "bg-[#062148] text-white shadow"
                        : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsPortalModalOpen(false)}
                className="bg-red-100 text-red-600 px-4 py-2 rounded-full font-black text-xs uppercase hover:bg-red-600 hover:text-white transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div ref={portalFormAreaRef} className="p-4 sm:p-8">
              {portalTab === "fresh-apply" && <ApplicationForm />}
              {portalTab === "study-visa" && <StudyVisaForm />}
              {portalTab === "visit-visa" && <VisitVisaForm />}
              {portalTab === "flight-booking" && <FlightBookingForm />}
              {portalTab === "clearance-pay" && <AdditionalPaymentForm />}
            </div>
          </div>
        </div>
      )}

      {/* --- FOOTER --- */}
      <footer className="bg-[#031126] text-white py-14 px-6 border-t border-white/10">
        <div className="container mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 text-xs font-mono">
          <div className="space-y-1.5">
            <strong className="text-sm font-black uppercase tracking-wider text-white block">
              GLOBAL MOBILITY, SCHOLARSHIPS & FLIGHT PORTAL
            </strong>
            <span className="text-slate-400 block">
              Work Visas • First Degree & Master&apos;s Scholarships • Visit
              Visas • Flight Booking
            </span>
            <p className="text-slate-300 pt-1">
              Address:{" "}
              <strong className="text-amber-300">
                5763 Dundas St W #325, Etobicoke, ON M9B 1B9, Canada
              </strong>
            </p>
            <p className="text-slate-300">
              WhatsApp:{" "}
              <a
                href="https://wa.me/12367055958"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 font-bold hover:underline"
              >
                +1 (236) 705-5958
              </a>
            </p>
            <p className="text-slate-300">
              Email (Sample — Update Anytime):{" "}
              <a
                href="mailto:contact@sevenvisaprocessing.com"
                className="text-amber-300 font-bold hover:underline"
              >
                contact@sevenvisaprocessing.com
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://wa.me/12367055958?text=Hello%20Seven%20Visa%20Processing%2C%20I%20would%20like%20assistance."
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase transition"
            >
              Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => jumpToLegalTab("about")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => jumpToLegalTab("terms")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => jumpToLegalTab("privacy")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => openPortal("fresh-apply")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Work Visa
            </button>
            <button
              type="button"
              onClick={() => openPortal("study-visa")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Scholarships
            </button>
            <button
              type="button"
              onClick={() => openPortal("visit-visa")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Visit Visa
            </button>
            <button
              type="button"
              onClick={() => openPortal("flight-booking")}
              className="text-amber-300 hover:underline uppercase cursor-pointer"
            >
              Flight Booking
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}