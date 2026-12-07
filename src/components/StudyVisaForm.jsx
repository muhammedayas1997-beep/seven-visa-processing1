"use client";
import React, { useState, useMemo, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc } from "firebase/firestore";

const USD_TO_NGN_RATE = 1450;

const DEGREE_TRACKS = [
  {
    id: "first-degree",
    label: "First Degree",
    shortLabel: "First Degree",
  },
  {
    id: "masters",
    label: "Master's",
    shortLabel: "Master's",
  },
];

// Scholarship-offering universities with available courses per degree track
const STUDY_COUNTRIES = [
  {
    country: "United Kingdom",
    flag: "🇬🇧",
    city: "London / Coventry / Hatfield / Sheffield",
    universities: [
      {
        id: "uk-coventry",
        name: "Coventry University",
        city: "Coventry",
        scholarshipSummary:
          "Offers merit & international scholarships (up to £2,000–£4,000 tuition discount for eligible applicants).",
        firstDegree: {
          tuitionUSD: 16800,
          processingFeeUSD: 280,
          intake: "September 2027",
          scholarshipRate: 0.2,
          courses: [
            "BSc (Hons) Computer Science",
            "BSc (Hons) Cyber Security",
            "BA (Hons) International Business",
            "BEng (Hons) Mechanical Engineering",
            "BSc (Hons) Accounting and Finance",
          ],
        },
        masters: {
          tuitionUSD: 18600,
          processingFeeUSD: 320,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.2,
          courses: [
            "MSc Data Science and Computational Intelligence",
            "MSc Artificial Intelligence",
            "MBA Global Business",
            "MSc Project Management",
            "MSc Cyber Security",
          ],
        },
      },
      {
        id: "uk-hertfordshire",
        name: "University of Hertfordshire",
        city: "Hatfield",
        scholarshipSummary:
          "Provides international merit & early-payment tuition awards for undergraduate and postgraduate students.",
        firstDegree: {
          tuitionUSD: 15500,
          processingFeeUSD: 260,
          intake: "September 2027",
          scholarshipRate: 0.2,
          courses: [
            "BSc (Hons) Software Engineering",
            "BSc (Hons) Information Technology",
            "BA (Hons) Business Administration",
            "BSc (Hons) Pharmaceutical Science",
            "BEng (Hons) Aerospace Engineering",
          ],
        },
        masters: {
          tuitionUSD: 17200,
          processingFeeUSD: 300,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.2,
          courses: [
            "MSc Computer Science",
            "MSc International Business",
            "MSc Finance and Investment Banking",
            "MSc Public Health",
            "MSc Engineering Management",
          ],
        },
      },
      {
        id: "uk-westminster",
        name: "University of Westminster",
        city: "London",
        scholarshipSummary:
          "Offers international scholarships including partial tuition waivers and competitive merit awards.",
        firstDegree: {
          tuitionUSD: 17600,
          processingFeeUSD: 330,
          intake: "September 2027",
          scholarshipRate: 0.25,
          courses: [
            "BSc (Hons) Business Management",
            "BA (Hons) Digital Media and Communications",
            "BSc (Hons) Computer Science",
            "LLB (Hons) Law",
            "BSc (Hons) Finance with Accounting",
          ],
        },
        masters: {
          tuitionUSD: 19800,
          processingFeeUSD: 360,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "MA International Relations",
            "MSc International Business and Finance",
            "MSc Data Science",
            "MA Media, Campaigning and Social Change",
            "MBA International",
          ],
        },
      },
      {
        id: "uk-sheffield-hallam",
        name: "Sheffield Hallam University",
        city: "Sheffield",
        scholarshipSummary:
          "Provides Transform Together & international scholarships for eligible First Degree and Master's students.",
        firstDegree: {
          tuitionUSD: 16200,
          processingFeeUSD: 270,
          intake: "September 2027",
          scholarshipRate: 0.25,
          courses: [
            "BSc (Hons) Nursing (Adult)",
            "BSc (Hons) Computing",
            "BSc (Hons) Civil Engineering",
            "BA (Hons) Business and Marketing",
            "BSc (Hons) Biomedical Sciences",
          ],
        },
        masters: {
          tuitionUSD: 17900,
          processingFeeUSD: 310,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "MSc Big Data Analytics",
            "MSc Nursing / Health Leadership",
            "MSc Construction Project Management",
            "MSc International Marketing",
            "MSc Supply Chain Management",
          ],
        },
      },
    ],
  },
  {
    country: "Canada",
    flag: "🇨🇦",
    city: "Toronto / Halifax / Thunder Bay / Winnipeg",
    universities: [
      {
        id: "ca-dalhousie",
        name: "Dalhousie University",
        city: "Halifax",
        scholarshipSummary:
          "Offers entrance, merit, and international student scholarships across First Degree and Master's programs.",
        firstDegree: {
          tuitionUSD: 19200,
          processingFeeUSD: 340,
          intake: "September 2027 (Fall)",
          scholarshipRate: 0.25,
          courses: [
            "BSc Computer Science",
            "BEng Industrial Engineering",
            "Bachelor of Commerce",
            "BSc Microbiology & Immunology",
            "BA Economics",
          ],
        },
        masters: {
          tuitionUSD: 21000,
          processingFeeUSD: 380,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "Master of Applied Computer Science",
            "Master of Information Management",
            "Master of Business Administration (MBA)",
            "MSc Internetworking",
            "Master of Development Economics",
          ],
        },
      },
      {
        id: "ca-lakehead",
        name: "Lakehead University",
        city: "Thunder Bay",
        scholarshipSummary:
          "Provides international entrance scholarships and merit bursaries for qualifying applicants.",
        firstDegree: {
          tuitionUSD: 17500,
          processingFeeUSD: 295,
          intake: "September 2027 (Fall)",
          scholarshipRate: 0.2,
          courses: [
            "HBSc Computer Science",
            "BEng Electrical Engineering",
            "HBComm Business Administration",
            "HBSc Environmental Science",
            "HBK Kinesiology",
          ],
        },
        masters: {
          tuitionUSD: 19400,
          processingFeeUSD: 335,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.2,
          courses: [
            "MSc Computer Science",
            "Master of Environmental Studies",
            "Master of Business Administration",
            "MEng Electrical and Computer Engineering",
            "Master of Education",
          ],
        },
      },
      {
        id: "ca-manitoba",
        name: "University of Manitoba",
        city: "Winnipeg",
        scholarshipSummary:
          "Offers international undergraduate & graduate awards, bursaries, and funding opportunities.",
        firstDegree: {
          tuitionUSD: 16900,
          processingFeeUSD: 300,
          intake: "September 2027 (Fall)",
          scholarshipRate: 0.2,
          courses: [
            "BSc Computer Science",
            "Bachelor of Engineering",
            "Bachelor of Commerce (Honours)",
            "BSc Agribusiness",
            "BA Psychology",
          ],
        },
        masters: {
          tuitionUSD: 18500,
          processingFeeUSD: 340,
          intake: "September 2027 / January 2028",
          scholarshipRate: 0.2,
          courses: [
            "MSc Computer Science",
            "Master of Supply Chain Management",
            "Master of Finance",
            "MSc Biosystems Engineering",
            "Master of Public Health",
          ],
        },
      },
      {
        id: "ca-seneca",
        name: "Seneca Polytechnic",
        city: "Toronto",
        scholarshipSummary:
          "Provides tuition awards and international scholarship opportunities for eligible students.",
        firstDegree: {
          tuitionUSD: 16400,
          processingFeeUSD: 310,
          intake: "September 2027 (Fall)",
          scholarshipRate: 0.15,
          courses: [
            "Honours Bachelor of Computer Information Systems",
            "Honours Bachelor of Commerce - Financial Planning",
            "Honours Bachelor of Crime and Intelligence Analysis",
            "Honours Bachelor of Technology - Software Development",
          ],
        },
        masters: {
          tuitionUSD: 18900,
          processingFeeUSD: 350,
          intake: "September 2027 (Fall)",
          scholarshipRate: 0.15,
          courses: [
            "Graduate Certificate in Business Analytics",
            "Graduate Certificate in Cloud Architecture Administration",
            "Graduate Certificate in Global Hospitality Business",
            "Graduate Certificate in Project Management",
          ],
        },
      },
    ],
  },
  {
    country: "United States",
    flag: "🇺🇸",
    city: "Arlington, TX / Houston, TX / Chicago, IL",
    universities: [
      {
        id: "us-uta",
        name: "University of Texas at Arlington",
        city: "Arlington, TX",
        scholarshipSummary:
          "Offers competitive out-of-state tuition waivers, merit scholarships, and graduate assistantship tracks.",
        firstDegree: {
          tuitionUSD: 21500,
          processingFeeUSD: 340,
          intake: "August 2027 (Fall)",
          scholarshipRate: 0.3,
          courses: [
            "BS in Computer Science",
            "BS in Software Engineering",
            "BS in Nursing",
            "BBA in Finance",
            "BS in Mechanical Engineering",
          ],
        },
        masters: {
          tuitionUSD: 23800,
          processingFeeUSD: 380,
          intake: "August 2027 / January 2028",
          scholarshipRate: 0.3,
          courses: [
            "MS in Computer Science",
            "MS in Data Science",
            "MS in Information Systems",
            "Master of Business Administration (MBA)",
            "MS in Civil Engineering",
          ],
        },
      },
      {
        id: "us-uhd",
        name: "University of Houston-Downtown",
        city: "Houston, TX",
        scholarshipSummary:
          "Provides merit & transfer scholarships plus tuition reduction eligibility for qualified students.",
        firstDegree: {
          tuitionUSD: 19400,
          processingFeeUSD: 310,
          intake: "August 2027 (Fall)",
          scholarshipRate: 0.25,
          courses: [
            "BS in Computer Science",
            "BBA in Supply Chain Management",
            "BS in Applied Statistics",
            "BBA in Accounting",
            "BA in Criminal Justice",
          ],
        },
        masters: {
          tuitionUSD: 21200,
          processingFeeUSD: 350,
          intake: "August 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "MS in Data Analytics",
            "MS in Security Management",
            "Master of Business Administration",
            "MS in Nonprofit Management",
          ],
        },
      },
      {
        id: "us-uic",
        name: "University of Illinois Chicago",
        city: "Chicago, IL",
        scholarshipSummary:
          "Offers international merit scholarships and department funding opportunities for eligible applicants.",
        firstDegree: {
          tuitionUSD: 24500,
          processingFeeUSD: 360,
          intake: "August 2027 (Fall)",
          scholarshipRate: 0.25,
          courses: [
            "BS in Computer Science",
            "BS in Electrical and Computer Engineering",
            "BS in Finance",
            "BS in Biomedical Visualization",
            "BS in Public Health",
          ],
        },
        masters: {
          tuitionUSD: 26400,
          processingFeeUSD: 400,
          intake: "August 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "MS in Computer Science",
            "MS in Management Information Systems",
            "MS in Business Analytics",
            "MS in Biomedical Engineering",
            "Master of Public Health (MPH)",
          ],
        },
      },
    ],
  },
  {
    country: "Turkey",
    flag: "🇹🇷",
    city: "Istanbul / Ankara",
    universities: [
      {
        id: "tr-medipol",
        name: "Istanbul Medipol University",
        city: "Istanbul",
        scholarshipSummary:
          "Offers partial & merit tuition scholarships (25%–50%) for qualified international students.",
        firstDegree: {
          tuitionUSD: 4800,
          processingFeeUSD: 190,
          intake: "October 2027 (Fall)",
          scholarshipRate: 0.35,
          courses: [
            "Medicine (English)",
            "Dentistry (English)",
            "Pharmacy (English)",
            "Computer Engineering (English)",
            "International Trade and Finance (English)",
          ],
        },
        masters: {
          tuitionUSD: 5600,
          processingFeeUSD: 220,
          intake: "October 2027 / February 2028",
          scholarshipRate: 0.35,
          courses: [
            "MSc in Data Science (English)",
            "MBA in International Business (English)",
            "MSc in Health Management (English)",
            "MSc in Electrical and Electronics Engineering",
          ],
        },
      },
      {
        id: "tr-altinbas",
        name: "Altinbas University",
        city: "Istanbul",
        scholarshipSummary:
          "Provides international preference & merit scholarships reducing tuition for eligible applicants.",
        firstDegree: {
          tuitionUSD: 4200,
          processingFeeUSD: 175,
          intake: "October 2027 (Fall)",
          scholarshipRate: 0.3,
          courses: [
            "Software Engineering (English)",
            "Business Administration (English)",
            "International Relations (English)",
            "Civil Engineering (English)",
          ],
        },
        masters: {
          tuitionUSD: 5100,
          processingFeeUSD: 205,
          intake: "October 2027 / February 2028",
          scholarshipRate: 0.3,
          courses: [
            "MBA (English)",
            "MSc in Information Technologies (English)",
            "MA in International Relations (English)",
            "MSc in Mechanical Engineering",
          ],
        },
      },
      {
        id: "tr-atilim",
        name: "Atilim University",
        city: "Ankara",
        scholarshipSummary:
          "Offers merit-based scholarship awards for international First Degree and Master's students.",
        firstDegree: {
          tuitionUSD: 4600,
          processingFeeUSD: 185,
          intake: "October 2027 (Fall)",
          scholarshipRate: 0.3,
          courses: [
            "Computer Engineering (English)",
            "Aerospace Engineering (English)",
            "International Business Administration (English)",
            "Industrial Engineering (English)",
          ],
        },
        masters: {
          tuitionUSD: 5400,
          processingFeeUSD: 215,
          intake: "October 2027 / February 2028",
          scholarshipRate: 0.3,
          courses: [
            "MSc in Software Engineering",
            "MBA (English)",
            "MSc in Industrial Engineering",
            "MSc in Information Security",
          ],
        },
      },
    ],
  },
  {
    country: "India",
    flag: "🇮🇳",
    city: "Chandigarh / Greater Noida / Pune",
    universities: [
      {
        id: "in-chandigarh",
        name: "Chandigarh University",
        city: "Mohali / Chandigarh",
        scholarshipSummary:
          "Provides merit & international entrance scholarship slabs for First Degree and Master's programs.",
        firstDegree: {
          tuitionUSD: 3200,
          processingFeeUSD: 150,
          intake: "July 2027",
          scholarshipRate: 0.35,
          courses: [
            "BE Computer Science and Engineering",
            "BCA (Bachelor of Computer Applications)",
            "BBA (Bachelor of Business Administration)",
            "B.Pharm (Bachelor of Pharmacy)",
            "B.Sc Biotechnology",
          ],
        },
        masters: {
          tuitionUSD: 3800,
          processingFeeUSD: 175,
          intake: "July 2027 / January 2028",
          scholarshipRate: 0.35,
          courses: [
            "MCA (Master of Computer Applications)",
            "MBA (Master of Business Administration)",
            "M.Sc Data Science",
            "M.Tech Computer Science and Engineering",
          ],
        },
      },
      {
        id: "in-sharda",
        name: "Sharda University",
        city: "Greater Noida / Delhi NCR",
        scholarshipSummary:
          "Offers academic merit & international scholarships based on prior academic grades.",
        firstDegree: {
          tuitionUSD: 2950,
          processingFeeUSD: 140,
          intake: "July 2027",
          scholarshipRate: 0.3,
          courses: [
            "B.Tech Computer Science and Engineering",
            "BBA in International Business",
            "B.Sc Nursing",
            "B.Com (Hons)",
          ],
        },
        masters: {
          tuitionUSD: 3500,
          processingFeeUSD: 165,
          intake: "July 2027 / January 2028",
          scholarshipRate: 0.3,
          courses: [
            "MBA Global",
            "MCA Artificial Intelligence & Machine Learning",
            "M.Sc Information Technology",
            "M.Tech Data Science",
          ],
        },
      },
      {
        id: "in-symbiosis",
        name: "Symbiosis International University",
        city: "Pune",
        scholarshipSummary:
          "Offers international scholarship & merit support schemes for eligible undergraduate and postgraduate students.",
        firstDegree: {
          tuitionUSD: 4100,
          processingFeeUSD: 170,
          intake: "July 2027",
          scholarshipRate: 0.25,
          courses: [
            "B.Sc Computer Studies",
            "BBA Dual Degree",
            "B.Tech Artificial Intelligence and Machine Learning",
            "BA Liberal Arts",
          ],
        },
        masters: {
          tuitionUSD: 4700,
          processingFeeUSD: 195,
          intake: "July 2027 / January 2028",
          scholarshipRate: 0.25,
          courses: [
            "MBA International Business",
            "M.Sc Data Science and Spatial Analytics",
            "M.Tech Geoinformatics and ST",
            "MA Mass Communication",
          ],
        },
      },
    ],
  },
  {
    country: "China",
    flag: "🇨🇳",
    city: "Harbin / Hangzhou / Nanjing",
    universities: [
      {
        id: "cn-hit",
        name: "Harbin Institute of Technology",
        city: "Harbin",
        scholarshipSummary:
          "Offers university, provincial, and government scholarship tracks for First Degree and Master's candidates.",
        firstDegree: {
          tuitionUSD: 3900,
          processingFeeUSD: 185,
          intake: "September 2027",
          scholarshipRate: 0.5,
          courses: [
            "BEng Computer Science and Technology",
            "BEng Mechanical Engineering",
            "BEng Civil Engineering",
            "BA International Economics and Trade",
          ],
        },
        masters: {
          tuitionUSD: 4600,
          processingFeeUSD: 215,
          intake: "September 2027",
          scholarshipRate: 0.5,
          courses: [
            "MEng Computer Science and Technology",
            "MEng Control Science and Engineering",
            "MBA International",
            "MEng Information and Communication Engineering",
          ],
        },
      },
      {
        id: "cn-zust",
        name: "Zhejiang University of Science & Technology",
        city: "Hangzhou",
        scholarshipSummary:
          "Provides Zhejiang Provincial & university scholarship awards for qualifying international applicants.",
        firstDegree: {
          tuitionUSD: 3600,
          processingFeeUSD: 175,
          intake: "September 2027",
          scholarshipRate: 0.45,
          courses: [
            "BEng Computer Science and Technology",
            "BBA International Business",
            "BEng Civil Engineering",
            "BEng Robotics Engineering",
          ],
        },
        masters: {
          tuitionUSD: 4300,
          processingFeeUSD: 205,
          intake: "September 2027",
          scholarshipRate: 0.45,
          courses: [
            "MEng Computer Application Technology",
            "MBA Global Supply Chain",
            "MEng Mechanical Engineering",
            "MSc Applied Mathematics",
          ],
        },
      },
      {
        id: "cn-nuist",
        name: "Nanjing University of Information Science & Technology",
        city: "Nanjing",
        scholarshipSummary:
          "Offers Jasmine / provincial & university scholarship tracks for eligible First Degree and Master's students.",
        firstDegree: {
          tuitionUSD: 3500,
          processingFeeUSD: 170,
          intake: "September 2027",
          scholarshipRate: 0.45,
          courses: [
            "BEng Computer Science and Technology",
            "BSc Atmospheric Sciences",
            "BEng Electronic Information Engineering",
            "BBA Financial Management",
          ],
        },
        masters: {
          tuitionUSD: 4200,
          processingFeeUSD: 200,
          intake: "September 2027",
          scholarshipRate: 0.45,
          courses: [
            "MEng Software Engineering",
            "MSc Meteorology / Climate Change",
            "MEng Big Data and Artificial Intelligence",
            "MA International Business",
          ],
        },
      },
    ],
  },
];

const SCHOLARSHIP_TIERS = [
  {
    id: "school-merit-scholarship",
    name: "University Merit Scholarship",
    badge: "Scholarship Included",
    extraDiscountRate: 0,
    processingAddonUSD: 0,
    description:
      "Applies the selected university's scholarship rate for your chosen First Degree or Master's track.",
  },
  {
    id: "enhanced-scholarship-package",
    name: "Enhanced Scholarship & Waiver Boost (+10%)",
    badge: "Higher Award",
    extraDiscountRate: 0.1,
    processingAddonUSD: 35,
    description:
      "Includes enhanced scholarship & fee-waiver screening to maximize tuition discount on eligible programs.",
  },
  {
    id: "full-scholarship-priority",
    name: "Full / Maximum Scholarship Award Track",
    badge: "Priority Scholarship",
    extraDiscountRate: 0.25,
    processingAddonUSD: 65,
    description:
      "Prioritizes maximum scholarship & funding matching for strong academic profiles in First Degree or Master's.",
  },
];

const formatFileSize = (bytes = 0) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function StudyVisaForm() {
  const [activeMode, setActiveMode] = useState("apply"); // 'apply' | 'refund'

  const firstCountry = STUDY_COUNTRIES[0];
  const firstUni = firstCountry.universities[0];
  const firstCourse = firstUni.firstDegree.courses[0] || "";

  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "Male",
    nationality: "International Applicant",
    stateOfOrigin: "",
    residentialAddress: "",
    email: "",
    phone: "",
    passportNumber: "",
    passportIssueDate: "",
    passportExpiryDate: "",
    degreeTrack: "first-degree", // 'first-degree' | 'masters'
    destinationCountry: firstCountry.country,
    universityId: firstUni.id,
    fieldOfStudy: firstCourse,
    intakeTerm: firstUni.firstDegree.intake,
    scholarshipTierId: SCHOLARSHIP_TIERS[0].id,
    previousSchoolName: "",
    graduationYear: "",
    previousQualification: "",
    englishProficiency: "English Medium / Transcript / Language Ready",
    sponsorFullName: "",
    sponsorRelationship: "Parent / Guardian",
    sponsorPhone: "",
    sponsorEmail: "",
    fundingPlan: "Scholarship + Sponsor Bank Proof",
    personalStatement: "",
    termsAgreed: false,
  });

  const [uploads, setUploads] = useState({
    passportPhoto: null,
    internationalPassport: null,
    academicTranscripts: null,
    supportingDocuments: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [studyReceipt, setStudyReceipt] = useState(null);

  const [refundData, setRefundData] = useState({
    applicationId: "",
    paymentRef: "",
    email: "",
    reason: "School / Degree Track Change",
    notes: "",
  });
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundReceipt, setRefundReceipt] = useState(null);

  const currentDegreeObj =
    DEGREE_TRACKS.find((d) => d.id === formData.degreeTrack) ||
    DEGREE_TRACKS[0];

  const currentCountry =
    STUDY_COUNTRIES.find((c) => c.country === formData.destinationCountry) ||
    STUDY_COUNTRIES[0];

  const currentUniversity = useMemo(() => {
    return (
      currentCountry.universities.find((u) => u.id === formData.universityId) ||
      currentCountry.universities[0]
    );
  }, [currentCountry, formData.universityId]);

  const activeDegreePricing =
    formData.degreeTrack === "masters"
      ? currentUniversity.masters
      : currentUniversity.firstDegree;

  const availableCourses = useMemo(() => {
    return Array.isArray(activeDegreePricing.courses)
      ? activeDegreePricing.courses
      : [];
  }, [activeDegreePricing]);

  useEffect(() => {
    if (
      availableCourses.length > 0 &&
      !availableCourses.includes(formData.fieldOfStudy)
    ) {
      setFormData((prev) => ({
        ...prev,
        fieldOfStudy: availableCourses[0],
      }));
    }
  }, [availableCourses, formData.fieldOfStudy]);

  const currentScholarshipTier =
    SCHOLARSHIP_TIERS.find((t) => t.id === formData.scholarshipTierId) ||
    SCHOLARSHIP_TIERS[0];

  const effectiveScholarshipRate = Math.min(
    0.85,
    activeDegreePricing.scholarshipRate + currentScholarshipTier.extraDiscountRate
  );

  const annualTuitionUSD = activeDegreePricing.tuitionUSD;
  const scholarshipSavingsUSD = Math.round(
    annualTuitionUSD * effectiveScholarshipRate
  );
  const netTuitionUSD = Math.max(0, annualTuitionUSD - scholarshipSavingsUSD);

  const totalProcessingFeeUSD =
    activeDegreePricing.processingFeeUSD +
    currentScholarshipTier.processingAddonUSD;
  const totalProcessingFeeNGN = Math.round(
    totalProcessingFeeUSD * USD_TO_NGN_RATE
  );

  const handleDegreeTrackChange = (trackId) => {
    const targetPricing =
      trackId === "masters"
        ? currentUniversity.masters
        : currentUniversity.firstDegree;
    const nextCourses = targetPricing.courses || [];
    setFormData((prev) => ({
      ...prev,
      degreeTrack: trackId,
      intakeTerm: targetPricing.intake,
      fieldOfStudy: nextCourses.includes(prev.fieldOfStudy)
        ? prev.fieldOfStudy
        : nextCourses[0] || "",
    }));
  };

  const handleCountryChange = (countryName) => {
    const foundCountry =
      STUDY_COUNTRIES.find((c) => c.country === countryName) ||
      STUDY_COUNTRIES[0];
    const nextUni = foundCountry.universities[0];
    const nextPricing =
      formData.degreeTrack === "masters"
        ? nextUni.masters
        : nextUni.firstDegree;
    const nextCourses = nextPricing.courses || [];

    setFormData((prev) => ({
      ...prev,
      destinationCountry: foundCountry.country,
      universityId: nextUni.id,
      intakeTerm: nextPricing.intake,
      fieldOfStudy: nextCourses[0] || "",
    }));
  };

  const handleUniversityChange = (uniId) => {
    const foundUni =
      currentCountry.universities.find((u) => u.id === uniId) ||
      currentCountry.universities[0];
    const nextPricing =
      formData.degreeTrack === "masters"
        ? foundUni.masters
        : foundUni.firstDegree;
    const nextCourses = nextPricing.courses || [];

    setFormData((prev) => ({
      ...prev,
      universityId: foundUni.id,
      intakeTerm: nextPricing.intake,
      fieldOfStudy: nextCourses[0] || "",
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "degreeTrack") {
      handleDegreeTrackChange(value);
      return;
    }
    if (name === "destinationCountry") {
      handleCountryChange(value);
      return;
    }
    if (name === "universityId") {
      handleUniversityChange(value);
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileUpload = (docKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = 6 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert("Please select a file smaller than 6 MB.");
      e.target.value = "";
      return;
    }

    if (docKey === "passportPhoto" && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploads((prev) => ({
          ...prev,
          passportPhoto: {
            name: file.name,
            size: file.size,
            sizeLabel: formatFileSize(file.size),
            type: file.type,
            previewUrl: typeof reader.result === "string" ? reader.result : "",
          },
        }));
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploads((prev) => ({
      ...prev,
      [docKey]: {
        name: file.name,
        size: file.size,
        sizeLabel: formatFileSize(file.size),
        type: file.type || "Document",
      },
    }));
  };

  const clearUploadedFile = (docKey) => {
    setUploads((prev) => ({
      ...prev,
      [docKey]: null,
    }));
  };

  const buildStudyReceiptText = (receipt) => {
    const docs = receipt.uploadedDocuments || {};
    return [
      "============================================================",
      "OFFICIAL SCHOLARSHIP & STUDY PROCESSING FEE RECEIPT",
      "============================================================",
      `Application ID        : ${receipt.applicationId}`,
      `Payment Reference     : ${receipt.paymentRef}`,
      `Status                : PROCESSING FEE PAID & PORTAL ACCOUNT CREATED`,
      `Portal Email (User)   : ${receipt.email}`,
      `Issued Date           : ${new Date().toISOString()}`,
      "------------------------------------------------------------",
      `Applicant Name        : ${receipt.fullName}`,
      `DOB / Gender          : ${receipt.dateOfBirth} | ${receipt.gender}`,
      `Nationality / Origin  : ${receipt.nationality} | ${receipt.stateOfOrigin}`,
      `Residential Address   : ${receipt.residentialAddress}`,
      `Email / Phone         : ${receipt.email} / ${receipt.phone}`,
      `Intl. Passport No.    : ${receipt.passportNumber} (Issue: ${receipt.passportIssueDate} | Exp: ${receipt.passportExpiryDate})`,
      "------------------------------------------------------------",
      `Degree Track          : ${receipt.degreeTrackLabel}`,
      `Country               : ${receipt.destinationCountry}`,
      `University / City     : ${receipt.universityName} (${receipt.universityCity})`,
      `Selected Course       : ${receipt.fieldOfStudy}`,
      `Intake Term           : ${receipt.intakeTerm}`,
      `Scholarship Tier      : ${receipt.scholarshipTierName} (${Math.round(receipt.effectiveScholarshipRate * 100)}% Est. Award)`,
      "------------------------------------------------------------",
      `Annual Tuition (USD)  : $${receipt.annualTuitionUSD.toLocaleString()}`,
      `Est. Scholarship (USD): -$${receipt.scholarshipSavingsUSD.toLocaleString()}`,
      `Est. Net Tuition (USD): $${receipt.netTuitionUSD.toLocaleString()}`,
      `Processing Fee Paid   : $${receipt.totalProcessingFeeUSD} (NGN ${receipt.totalProcessingFeeNGN.toLocaleString()})`,
      "------------------------------------------------------------",
      `Passport Photo        : ${docs.passportPhoto?.name || "Not attached"}`,
      `International Passport: ${docs.internationalPassport?.name || "Not attached"}`,
      `Academic Transcripts  : ${docs.academicTranscripts?.name || "Not attached"}`,
      `Supporting Documents  : ${docs.supportingDocuments?.name || "Not attached"}`,
      "============================================================",
    ].join("\n");
  };

  const handleDownloadReceipt = (receipt) => {
    const text = buildStudyReceiptText(receipt);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receipt.applicationId}-Receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Automatically provisions user & password using the applicant's email and sends credentials via API
  const provisionUserAndSendCredentials = async ({
    applicationId,
    paymentRef,
    applicantEmail,
    applicantName,
    applicantPhone,
    passportNo,
    serviceType,
    amountNGN,
  }) => {
    const res = await fetch("/api/complete-application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId,
        paymentReference: paymentRef,
        email: applicantEmail,
        fullName: applicantName,
        phone: applicantPhone,
        passportNumber: passportNo,
        serviceType,
        amountPaid: amountNGN,
        extraDetails: {
          degreeTrack: currentDegreeObj.label,
          destinationCountry: currentCountry.country,
          universityName: currentUniversity.name,
          fieldOfStudy: formData.fieldOfStudy,
          intakeTerm: formData.intakeTerm,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        data.error ||
          "Payment succeeded, but automatic account creation / email dispatch failed."
      );
    }
    return data;
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.email || !formData.email.trim()) {
      setErrorMsg("Please enter your valid email address.");
      return;
    }
    if (!formData.termsAgreed) {
      setErrorMsg("Please agree to the terms and declaration before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = formData.email.trim().toLowerCase();
      const applicationId = `SVP-SCH-${Date.now().toString().slice(-6)}`;
      const paymentRef = `PAY-SVP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      // 1. Automatically create Firebase user & password using the applicant's email and email credentials
      const accountResult = await provisionUserAndSendCredentials({
        applicationId,
        paymentRef,
        applicantEmail: cleanEmail,
        applicantName: formData.fullName,
        applicantPhone: formData.phone,
        passportNo: formData.passportNumber,
        serviceType: "scholarship",
        amountNGN: totalProcessingFeeNGN,
      });

      const uploadedSummary = {
        passportPhoto: uploads.passportPhoto
          ? {
              name: uploads.passportPhoto.name,
              sizeLabel: uploads.passportPhoto.sizeLabel,
            }
          : null,
        internationalPassport: uploads.internationalPassport
          ? {
              name: uploads.internationalPassport.name,
              sizeLabel: uploads.internationalPassport.sizeLabel,
            }
          : null,
        academicTranscripts: uploads.academicTranscripts
          ? {
              name: uploads.academicTranscripts.name,
              sizeLabel: uploads.academicTranscripts.sizeLabel,
            }
          : null,
        supportingDocuments: uploads.supportingDocuments
          ? {
              name: uploads.supportingDocuments.name,
              sizeLabel: uploads.supportingDocuments.sizeLabel,
            }
          : null,
      };

      const receiptObj = {
        applicationId,
        paymentRef,
        uid: accountResult.uid || "",
        ...formData,
        email: cleanEmail,
        degreeTrackLabel: currentDegreeObj.label,
        universityName: currentUniversity.name,
        universityCity: currentUniversity.city,
        scholarshipTierName: currentScholarshipTier.name,
        effectiveScholarshipRate,
        annualTuitionUSD,
        scholarshipSavingsUSD,
        netTuitionUSD,
        totalProcessingFeeUSD,
        totalProcessingFeeNGN,
        uploadedDocuments: uploadedSummary,
        credentialsSent: true,
      };

      // Also save a client-side application record if Firestore rules permit
      try {
        await addDoc(collection(db, "applications"), {
          ...receiptObj,
          serviceType: "scholarship",
          status: "Submitted & Paid",
          createdAt: new Date().toISOString(),
        });
      } catch (firestoreErr) {
        console.warn("Client Firestore addDoc skipped/handled:", firestoreErr);
      }

      setStudyReceipt(receiptObj);
    } catch (err) {
      setErrorMsg(err.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRefund(true);
    try {
      const refundId = `REF-${Date.now().toString().slice(-6)}`;
      const record = {
        refundId,
        ...refundData,
        status: "Refund Request Logged",
        createdAt: new Date().toISOString(),
      };
      try {
        await addDoc(collection(db, "refunds"), record);
      } catch (err) {
        console.warn("Refund Firestore log warning:", err);
      }
      setRefundReceipt(record);
    } finally {
      setSubmittingRefund(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md border border-gray-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Scholarship & Study Application
          </h1>
          <p className="text-sm text-gray-600">
            After payment, your portal username (your email) and password are
            created automatically and sent to your email address.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveMode("apply")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              activeMode === "apply"
                ? "bg-blue-900 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            Apply Now
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("refund")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              activeMode === "refund"
                ? "bg-blue-900 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            Refund Request
          </button>
        </div>
      </div>

      {activeMode === "apply" ? (
        studyReceipt ? (
          <div className="p-6 bg-green-50 border border-green-300 rounded-xl space-y-4">
            <h2 className="text-xl font-bold text-green-900">
              Application & Payment Confirmed — Account Created Automatically
            </h2>
            <p className="text-sm text-green-800">
              A portal account has been created using{" "}
              <strong>{studyReceipt.email}</strong> with an automatically
              generated password, and your login credentials have been sent to{" "}
              <strong>{studyReceipt.email}</strong>.
            </p>
            <div className="text-sm text-gray-800 space-y-1 bg-white p-4 rounded-lg border">
              <p>
                <strong>Application ID:</strong> {studyReceipt.applicationId}
              </p>
              <p>
                <strong>Payment Reference:</strong> {studyReceipt.paymentRef}
              </p>
              <p>
                <strong>Portal Username (Email):</strong> {studyReceipt.email}
              </p>
              <p>
                <strong>University & Course:</strong>{" "}
                {studyReceipt.universityName} ({studyReceipt.destinationCountry})
                — {studyReceipt.fieldOfStudy}
              </p>
              <p>
                <strong>Processing Fee Paid:</strong> $
                {studyReceipt.totalProcessingFeeUSD} (NGN{" "}
                {studyReceipt.totalProcessingFeeNGN.toLocaleString()})
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleDownloadReceipt(studyReceipt)}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg text-sm font-semibold"
              >
                Download Receipt (.txt)
              </button>
              <a
                href="/login"
                className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-semibold"
              >
                Go to Client Portal Login
              </a>
              <button
                type="button"
                onClick={() => setStudyReceipt(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg text-sm font-semibold"
              >
                New Application
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-6">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-300 text-red-700 rounded-lg text-sm">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address (Used for Automatic Account & Credentials) *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="applicant@example.com"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="text"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Passport Number *
                </label>
                <input
                  type="text"
                  name="passportNumber"
                  required
                  value={formData.passportNumber}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Degree Track
                </label>
                <select
                  name="degreeTrack"
                  value={formData.degreeTrack}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {DEGREE_TRACKS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination Country
                </label>
                <select
                  name="destinationCountry"
                  value={formData.destinationCountry}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {STUDY_COUNTRIES.map((c) => (
                    <option key={c.country} value={c.country}>
                      {c.flag} {c.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  University
                </label>
                <select
                  name="universityId"
                  value={formData.universityId}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {currentCountry.universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course / Program
                </label>
                <select
                  name="fieldOfStudy"
                  value={formData.fieldOfStudy}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {availableCourses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scholarship Tier
                </label>
                <select
                  name="scholarshipTierId"
                  value={formData.scholarshipTierId}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  {SCHOLARSHIP_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Intake Term
                </label>
                <input
                  type="text"
                  name="intakeTerm"
                  value={formData.intakeTerm}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 text-sm space-y-1">
              <p>
                <strong>Estimated Scholarship:</strong>{" "}
                {Math.round(effectiveScholarshipRate * 100)}% (Saves ~$
                {scholarshipSavingsUSD.toLocaleString()}/yr)
              </p>
              <p>
                <strong>Processing Fee:</strong> ${totalProcessingFeeUSD} USD (
                <strong>NGN {totalProcessingFeeNGN.toLocaleString()}</strong>)
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name="termsAgreed"
                checked={formData.termsAgreed}
                onChange={handleChange}
              />
              I confirm my details are accurate and agree to receive my portal
              username and password at <strong>{formData.email || "my email"}</strong>.
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-lg disabled:opacity-50"
            >
              {submitting
                ? "Processing Payment, Creating Account & Sending Email..."
                : `Pay & Create Portal Account (NGN ${totalProcessingFeeNGN.toLocaleString()})`}
            </button>
          </form>
        )
      ) : refundReceipt ? (
        <div className="p-5 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-sm">
          <h2 className="font-bold text-amber-900 text-lg">
            Refund Request Submitted
          </h2>
          <p>
            <strong>Refund ID:</strong> {refundReceipt.refundId}
          </p>
          <p>
            <strong>Application ID:</strong> {refundReceipt.applicationId}
          </p>
          <button
            type="button"
            onClick={() => setRefundReceipt(null)}
            className="mt-2 px-4 py-2 bg-gray-800 text-white rounded-lg text-xs"
          >
            Submit Another Refund Request
          </button>
        </div>
      ) : (
        <form onSubmit={handleRefundSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Application ID *
            </label>
            <input
              type="text"
              required
              value={refundData.applicationId}
              onChange={(e) =>
                setRefundData({ ...refundData, applicationId: e.target.value })
              }
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Used For Application *
            </label>
            <input
              type="email"
              required
              value={refundData.email}
              onChange={(e) =>
                setRefundData({ ...refundData, email: e.target.value })
              }
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submittingRefund}
            className="px-5 py-2.5 bg-blue-900 text-white rounded-lg text-sm font-semibold"
          >
            {submittingRefund ? "Submitting..." : "Submit Refund Request"}
          </button>
        </form>
      )}
    </div>
  );
}