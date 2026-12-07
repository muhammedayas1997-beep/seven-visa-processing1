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
      `Status                : PROCESSING FEE PAID & DOSSIER LOGGED`,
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
      `Intake                : ${receipt.intakeTerm}`,
      `Previous School/Qual  : ${receipt.previousSchoolName} (${receipt.graduationYear}) — ${receipt.previousQualification}`,
      `English / Test Status : ${receipt.englishProficiency}`,
      `Scholarship Track     : ${receipt.scholarshipTierName} (${Math.round(receipt.effectiveScholarshipRate * 100)}% Est.)`,
      `Sponsor Details       : ${receipt.sponsorFullName} (${receipt.sponsorRelationship}) • ${receipt.sponsorPhone} • ${receipt.sponsorEmail || "N/A"}`,
      `Funding Plan          : ${receipt.fundingPlan}`,
      "------------------------------------------------------------",
      `Passport Photo        : ${docs.passportPhoto?.name || "Uploaded"}`,
      `Intl. Passport File   : ${docs.internationalPassport?.name || "Uploaded"}`,
      `Academic Transcripts  : ${docs.academicTranscripts?.name || "Uploaded"}`,
      `Supporting Docs       : ${docs.supportingDocuments?.name || "Optional / None"}`,
      "------------------------------------------------------------",
      `Annual Tuition        : $${receipt.annualTuitionUSD.toLocaleString()}`,
      `Scholarship Off       : -$${receipt.scholarshipSavingsUSD.toLocaleString()}`,
      `Net Tuition/Yr        : $${receipt.netTuitionUSD.toLocaleString()}`,
      `Processing Fee        : $${receipt.totalProcessingFeeUSD} (₦${Number(receipt.totalProcessingFeeNGN || 0).toLocaleString()})`,
      "------------------------------------------------------------",
      "Keep your Application ID and Payment Reference for tracking",
      "or submitting a refund request in the Study Refund tab.",
      "============================================================",
    ].join("\n");
  };

  const downloadStudyReceipt = (receipt) => {
    const text = buildStudyReceiptText(receipt);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receipt.applicationId}-Scholarship-Processing-Receipt.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const finalizeStudyApplication = async (paymentRef = "PAID-PROCESSING-FEE") => {
    const applicationId = `STU-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    const sanitizedUploads = {
      passportPhoto: uploads.passportPhoto
        ? {
            name: uploads.passportPhoto.name,
            size: uploads.passportPhoto.size,
            sizeLabel: uploads.passportPhoto.sizeLabel,
            type: uploads.passportPhoto.type,
          }
        : null,
      internationalPassport: uploads.internationalPassport,
      academicTranscripts: uploads.academicTranscripts,
      supportingDocuments: uploads.supportingDocuments,
    };

    const record = {
      ...formData,
      applicationId,
      degreeTrackLabel: currentDegreeObj.shortLabel,
      universityName: currentUniversity.name,
      universityCity: currentUniversity.city,
      scholarshipTierName: currentScholarshipTier.name,
      effectiveScholarshipRate,
      annualTuitionUSD,
      scholarshipSavingsUSD,
      netTuitionUSD,
      totalProcessingFeeUSD,
      totalProcessingFeeNGN,
      uploadedDocuments: sanitizedUploads,
      paymentRef,
      paymentStatus: "PAID",
      submittedAt: new Date(),
    };

    await addDoc(collection(db, "study_visa_applications"), record);
    setStudyReceipt({
      ...record,
      passportPhotoPreview: uploads.passportPhoto?.previewUrl || "",
    });
    setRefundData((prev) => ({
      ...prev,
      applicationId,
      paymentRef,
      email: formData.email,
    }));
  };

  const handleStudyPayment = async (e) => {
    e.preventDefault();
    if (!uploads.passportPhoto) {
      alert("Please upload your Passport Photograph.");
      return;
    }
    if (!uploads.internationalPassport) {
      alert("Please upload your International Passport bio-data page.");
      return;
    }
    if (!uploads.academicTranscripts) {
      alert("Please upload your Academic Transcripts / Certificates.");
      return;
    }
    if (!formData.termsAgreed) {
      alert(
        "Please confirm the selected country, scholarship university, course, degree track, processing fee, and refund terms."
      );
      return;
    }

    setSubmitting(true);
    try {
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();
      const amountInKobo = Math.round(totalProcessingFeeNGN * 100);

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
        onSuccess: async (transaction) => {
          try {
            await finalizeStudyApplication(transaction.reference);
          } finally {
            setSubmitting(false);
          }
        },
        onCancel: () => {
          setSubmitting(false);
          alert("Processing fee payment was cancelled.");
        },
      });
    } catch (err) {
      console.error("Study processing payment error:", err);
      setSubmitting(false);
      alert("Unable to launch payment gateway. Please try again.");
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRefund(true);
    try {
      const refundId = `STR-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const payload = {
        refundId,
        applicationId: refundData.applicationId.trim().toUpperCase(),
        paymentRef: refundData.paymentRef.trim(),
        email: refundData.email.trim(),
        reason: refundData.reason,
        notes: refundData.notes.trim(),
        status: "PENDING_REVIEW",
        requestedAt: new Date(),
      };

      await addDoc(collection(db, "study_visa_refund_requests"), payload);
      setRefundReceipt(payload);
    } catch (err) {
      console.error("Study refund error:", err);
      alert("Could not submit refund request. Please try again.");
    } finally {
      setSubmittingRefund(false);
    }
  };

  return (
    <div className="bg-white rounded-[36px] p-6 sm:p-10 shadow-2xl border border-slate-200 max-w-6xl mx-auto space-y-8">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
            Scholarship Universities Only • First Degree & Master&apos;s
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-[#062148] uppercase italic tracking-tight">
            {activeMode === "apply"
              ? "Scholarship Universities & Processing Fee"
              : "Study Processing Fee Refund Request"}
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
            🎓 Scholarships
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
            ↩ Study Refund
          </button>
        </div>
      </div>

      {activeMode === "refund" ? (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-slate-700 space-y-1.5">
            <p className="font-black text-[#062148] uppercase tracking-wider">
              Study Processing Fee Refund Policy
            </p>
            <p>
              • Enter your Application ID and Payment Reference below to submit a
              refund request for review.
            </p>
          </div>

          {refundReceipt ? (
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                    Study Refund Request Submitted
                  </span>
                  <h4 className="text-xl font-black text-[#062148]">
                    {refundReceipt.refundId}
                  </h4>
                </div>
                <span className="bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-full">
                  {refundReceipt.status}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-700">
                Application ID: <strong>{refundReceipt.applicationId}</strong> |
                Payment Ref: <strong>{refundReceipt.paymentRef}</strong>
              </p>
              <button
                type="button"
                onClick={() => setRefundReceipt(null)}
                className="bg-[#062148] text-white text-xs font-black px-5 py-3 rounded-xl uppercase tracking-wider cursor-pointer"
              >
                New Refund Request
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
                    value={refundData.applicationId}
                    onChange={(e) =>
                      setRefundData({
                        ...refundData,
                        applicationId: e.target.value,
                      })
                    }
                    placeholder="STU-2026-XXXXX"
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
                    value={refundData.paymentRef}
                    onChange={(e) =>
                      setRefundData({
                        ...refundData,
                        paymentRef: e.target.value,
                      })
                    }
                    placeholder="Paystack / Payment Reference"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Student Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={refundData.email}
                    onChange={(e) =>
                      setRefundData({ ...refundData, email: e.target.value })
                    }
                    placeholder="student@domain.com"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Refund Reason *
                  </label>
                  <select
                    value={refundData.reason}
                    onChange={(e) =>
                      setRefundData({ ...refundData, reason: e.target.value })
                    }
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                  >
                    <option value="School / Degree Track Change">
                      School / Degree Track Change
                    </option>
                    <option value="Intake Deferred">Intake Deferred</option>
                    <option value="Duplicate Payment">Duplicate Payment</option>
                    <option value="Program Unavailable">
                      Program Unavailable
                    </option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={refundData.notes}
                    onChange={(e) =>
                      setRefundData({ ...refundData, notes: e.target.value })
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
                  ? "SUBMITTING STUDY REFUND..."
                  : "SUBMIT STUDY REFUND REQUEST →"}
              </button>
            </form>
          )}
        </div>
      ) : studyReceipt ? (
        <div className="bg-slate-50 rounded-[32px] p-6 sm:p-8 border-2 border-emerald-500 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-4">
              {studyReceipt.passportPhotoPreview && (
                <img
                  src={studyReceipt.passportPhotoPreview}
                  alt="Passport Photo"
                  className="w-16 h-20 object-cover rounded-2xl border-2 border-[#062148]"
                />
              )}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                  Confirmed Scholarship & Processing Fee Receipt
                </span>
                <h4 className="text-2xl font-black text-[#062148] uppercase">
                  {studyReceipt.applicationId}
                </h4>
              </div>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-4 py-1.5 rounded-full">
              PROCESSING FEE PAID ✓
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">STUDENT</span>
              <strong className="text-slate-900 uppercase">
                {studyReceipt.fullName}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">DEGREE & COUNTRY</span>
              <strong className="text-slate-900">
                {studyReceipt.degreeTrackLabel} •{" "}
                {studyReceipt.destinationCountry}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">SCHOOL & COURSE</span>
              <strong className="text-slate-900">
                {studyReceipt.universityName} — {studyReceipt.fieldOfStudy}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">SCHOLARSHIP TRACK</span>
              <strong className="text-amber-700">
                {studyReceipt.scholarshipTierName} (
                {Math.round(studyReceipt.effectiveScholarshipRate * 100)}%)
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PROCESSING FEE PAID</span>
              <strong className="text-emerald-700">
                ${studyReceipt.totalProcessingFeeUSD} (₦
                {Number(
                  studyReceipt.totalProcessingFeeNGN || 0
                ).toLocaleString()}
                )
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PAYMENT REF</span>
              <strong className="text-blue-700 break-all">
                {studyReceipt.paymentRef}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => downloadStudyReceipt(studyReceipt)}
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
            <button
              type="button"
              onClick={() => setActiveMode("refund")}
              className="bg-amber-100 hover:bg-amber-200 text-[#062148] font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition cursor-pointer"
            >
              Request Refund
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleStudyPayment} className="space-y-8">
          {/* STEP 1: FIRST DEGREE & MASTER'S + SCHOLARSHIP UNIVERSITIES & AVAILABLE COURSES */}
          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-200 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
                1. First Degree or Master&apos;s • Country, Scholarship School &
                Available Courses
              </h4>
              <span className="text-[11px] font-mono text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {availableCourses.length} Available Courses • Processing: $
                {activeDegreePricing.processingFeeUSD}
              </span>
            </div>

            {/* FIRST DEGREE vs MASTER'S SELECTOR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DEGREE_TRACKS.map((track) => {
                const active = formData.degreeTrack === track.id;
                const trackFee =
                  track.id === "masters"
                    ? currentUniversity.masters.processingFeeUSD
                    : currentUniversity.firstDegree.processingFeeUSD;
                const trackSchRate =
                  track.id === "masters"
                    ? currentUniversity.masters.scholarshipRate
                    : currentUniversity.firstDegree.scholarshipRate;
                const trackCoursesCount =
                  track.id === "masters"
                    ? currentUniversity.masters.courses?.length || 0
                    : currentUniversity.firstDegree.courses?.length || 0;

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleDegreeTrackChange(track.id)}
                    className={`text-left p-5 rounded-2xl border-2 transition cursor-pointer ${
                      active
                        ? "bg-[#062148] text-white border-[#062148] shadow-lg"
                        : "bg-white text-slate-800 border-slate-200 hover:border-[#b48629]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-black uppercase">
                        {track.label}
                      </span>
                      <span
                        className={`text-xs font-mono font-black px-3 py-1 rounded-full ${
                          active
                            ? "bg-[#b48629] text-[#062148]"
                            : "bg-amber-100 text-[#062148]"
                        }`}
                      >
                        Processing: ${trackFee}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-mono mt-2 ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {currentUniversity.name} • {trackCoursesCount} Courses •
                      Base Scholarship: Up to {Math.round(trackSchRate * 100)}%
                      Off
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Country *
                </label>
                <select
                  name="destinationCountry"
                  value={formData.destinationCountry}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {STUDY_COUNTRIES.map((c) => (
                    <option key={c.country} value={c.country}>
                      {c.flag} {c.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Scholarship School ({currentDegreeObj.shortLabel} Fee) *
                </label>
                <select
                  name="universityId"
                  value={currentUniversity.id}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {currentCountry.universities.map((uni) => {
                    const pricing =
                      formData.degreeTrack === "masters"
                        ? uni.masters
                        : uni.firstDegree;
                    return (
                      <option key={uni.id} value={uni.id}>
                        {uni.name} — Processing: ${pricing.processingFeeUSD} (
                        {Math.round(pricing.scholarshipRate * 100)}% Sch.)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Intake *
                </label>
                <input
                  type="text"
                  name="intakeTerm"
                  value={formData.intakeTerm}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Available Course Offered by {currentUniversity.name} (
                  {currentDegreeObj.shortLabel}) *
                </label>
                <select
                  name="fieldOfStudy"
                  value={formData.fieldOfStudy}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {availableCourses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Previous Qualification / Grade *
                </label>
                <input
                  type="text"
                  name="previousQualification"
                  value={formData.previousQualification}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Bachelor / Diploma / High School GPA"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>
            </div>

            {/* AVAILABLE COURSES PILLS FOR SELECTED SCHOOL */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-[#062148] uppercase font-mono">
                  {currentUniversity.name} ({currentUniversity.city},{" "}
                  {currentCountry.country}) — {currentDegreeObj.shortLabel}{" "}
                  Courses
                </strong>
                <span className="bg-emerald-100 text-emerald-800 font-mono font-black px-3 py-1 rounded-full text-[11px]">
                  Scholarship Available ✓
                </span>
              </div>
              <p className="text-slate-600">
                {currentUniversity.scholarshipSummary}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {availableCourses.map((course) => {
                  const isChosen = formData.fieldOfStudy === course;
                  return (
                    <button
                      key={course}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          fieldOfStudy: course,
                        }))
                      }
                      className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-bold transition cursor-pointer ${
                        isChosen
                          ? "bg-[#062148] text-amber-300 shadow"
                          : "bg-slate-100 text-slate-700 hover:bg-amber-100 hover:text-[#062148]"
                      }`}
                    >
                      {isChosen ? `✓ ${course}` : course}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STEP 2: SCHOLARSHIP TIER */}
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              2. Scholarship Package ({currentDegreeObj.shortLabel})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SCHOLARSHIP_TIERS.map((tier) => {
                const selected = tier.id === formData.scholarshipTierId;
                return (
                  <div
                    key={tier.id}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        scholarshipTierId: tier.id,
                      }))
                    }
                    className={`p-6 rounded-3xl border-2 transition cursor-pointer flex flex-col justify-between ${
                      selected
                        ? "border-[#062148] bg-amber-50/60 shadow-lg"
                        : "border-slate-200 bg-white hover:border-[#b48629]"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-black text-[#062148] uppercase">
                          {tier.name}
                        </span>
                        <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-[#062148] text-white shrink-0">
                          {tier.badge}
                        </span>
                      </div>
                      <p className="text-lg font-black text-[#b48629]">
                        {tier.processingAddonUSD > 0
                          ? `+$${tier.processingAddonUSD} Processing`
                          : "Base Processing Fee"}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {tier.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 3: STUDENT PERSONAL, ADDRESS & INTERNATIONAL PASSPORT DETAILS */}
          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-200 space-y-5">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              3. Student Personal, Address & International Passport Details
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Student Full Name (As on Passport) *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="FULL NAME"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Gender *
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Email Address (For Receipt) *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="student@domain.com"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="e.g. +44 7700 900412"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Nationality & Region / City *
                </label>
                <input
                  type="text"
                  name="stateOfOrigin"
                  value={formData.stateOfOrigin}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Kenyan — Nairobi / Accra / Kampala"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  International Passport Number *
                </label>
                <input
                  type="text"
                  name="passportNumber"
                  value={formData.passportNumber}
                  onChange={handleChange}
                  required
                  placeholder="A00000000"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Passport Issue Date *
                </label>
                <input
                  type="date"
                  name="passportIssueDate"
                  value={formData.passportIssueDate}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Passport Expiry Date *
                </label>
                <input
                  type="date"
                  name="passportExpiryDate"
                  value={formData.passportExpiryDate}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Full Residential Address *
                </label>
                <input
                  type="text"
                  name="residentialAddress"
                  value={formData.residentialAddress}
                  onChange={handleChange}
                  required
                  placeholder="House/street address, city, region"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>
            </div>
          </div>

          {/* STEP 4: ACADEMIC HISTORY, SPONSOR & APPLICATION STATEMENT */}
          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-200 space-y-5">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              4. Academic Background, Sponsor & Study Statement
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Previous School / University Name *
                </label>
                <input
                  type="text"
                  name="previousSchoolName"
                  value={formData.previousSchoolName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. University of Nairobi / High School"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Graduation Year *
                </label>
                <input
                  type="text"
                  name="graduationYear"
                  value={formData.graduationYear}
                  onChange={handleChange}
                  required
                  placeholder="e.g. 2024"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  English / Admission Test Status *
                </label>
                <input
                  type="text"
                  name="englishProficiency"
                  value={formData.englishProficiency}
                  onChange={handleChange}
                  required
                  placeholder="e.g. English Medium / IELTS / Transcript Ready"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Sponsor Full Name *
                </label>
                <input
                  type="text"
                  name="sponsorFullName"
                  value={formData.sponsorFullName}
                  onChange={handleChange}
                  required
                  placeholder="Parent / Guardian / Sponsor Name"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Sponsor Relationship & Phone *
                </label>
                <input
                  type="text"
                  name="sponsorPhone"
                  value={formData.sponsorPhone}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Father — +1 555 014 8920"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Sponsor Email / Funding Plan *
                </label>
                <input
                  type="text"
                  name="fundingPlan"
                  value={formData.fundingPlan}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Scholarship + Sponsor Bank Proof"
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Statement of Purpose / Study & Scholarship Note *
                </label>
                <textarea
                  rows={3}
                  name="personalStatement"
                  value={formData.personalStatement}
                  onChange={handleChange}
                  required
                  placeholder="Enter your academic motivation, scholarship goals, and selected course details..."
                  className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-2xl p-3 outline-none font-medium text-slate-800 bg-white"
                />
              </div>
            </div>
          </div>

          {/* STEP 5: UPLOAD PASSPORT PHOTO, INTERNATIONAL PASSPORT & DOCUMENTS */}
          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
                5. Upload Passport Photo, International Passport & Documents
              </h4>
              <span className="text-[11px] font-mono text-slate-600">
                Max 6 MB per file • PDF, JPG, PNG
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Passport Photo */}
              <div className="bg-white p-5 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-[#062148] uppercase">
                    Passport Photograph *
                  </label>
                  {uploads.passportPhoto && (
                    <button
                      type="button"
                      onClick={() => clearUploadedFile("passportPhoto")}
                      className="text-[10px] font-mono font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileUpload("passportPhoto", e)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] hover:file:text-[#062148] cursor-pointer"
                />
                {uploads.passportPhoto ? (
                  <div className="flex items-center gap-3 pt-1">
                    {uploads.passportPhoto.previewUrl && (
                      <img
                        src={uploads.passportPhoto.previewUrl}
                        alt="Uploaded Passport Photo"
                        className="w-12 h-14 object-cover rounded-xl border border-slate-200"
                      />
                    )}
                    <div className="text-xs font-mono text-emerald-800">
                      <strong className="block truncate max-w-[220px]">
                        ✓ {uploads.passportPhoto.name}
                      </strong>
                      <span className="text-[11px] text-slate-500">
                        {uploads.passportPhoto.sizeLabel}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Clear recent passport photograph (JPG/PNG).
                  </p>
                )}
              </div>

              {/* International Passport */}
              <div className="bg-white p-5 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-[#062148] uppercase">
                    International Passport (Bio-Data Page) *
                  </label>
                  {uploads.internationalPassport && (
                    <button
                      type="button"
                      onClick={() =>
                        clearUploadedFile("internationalPassport")
                      }
                      className="text-[10px] font-mono font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileUpload("internationalPassport", e)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] hover:file:text-[#062148] cursor-pointer"
                />
                {uploads.internationalPassport ? (
                  <div className="text-xs font-mono text-emerald-800 pt-1">
                    <strong className="block truncate">
                      ✓ {uploads.internationalPassport.name}
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {uploads.internationalPassport.sizeLabel}
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Scan or clear photo of international passport data page
                    (PDF/JPG/PNG).
                  </p>
                )}
              </div>

              {/* Academic Transcripts & Certificates */}
              <div className="bg-white p-5 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-[#062148] uppercase">
                    Academic Transcripts & Certificates *
                  </label>
                  {uploads.academicTranscripts && (
                    <button
                      type="button"
                      onClick={() => clearUploadedFile("academicTranscripts")}
                      className="text-[10px] font-mono font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileUpload("academicTranscripts", e)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] hover:file:text-[#062148] cursor-pointer"
                />
                {uploads.academicTranscripts ? (
                  <div className="text-xs font-mono text-emerald-800 pt-1">
                    <strong className="block truncate">
                      ✓ {uploads.academicTranscripts.name}
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {uploads.academicTranscripts.sizeLabel}
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Degree/secondary certificates & transcripts (PDF/JPG/PNG).
                  </p>
                )}
              </div>

              {/* Additional Supporting Documents */}
              <div className="bg-white p-5 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-[#062148] uppercase">
                    CV / SOP / Reference / Supporting Doc
                  </label>
                  {uploads.supportingDocuments && (
                    <button
                      type="button"
                      onClick={() => clearUploadedFile("supportingDocuments")}
                      className="text-[10px] font-mono font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileUpload("supportingDocuments", e)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white hover:file:bg-[#b48629] hover:file:text-[#062148] cursor-pointer"
                />
                {uploads.supportingDocuments ? (
                  <div className="text-xs font-mono text-emerald-800 pt-1">
                    <strong className="block truncate">
                      ✓ {uploads.supportingDocuments.name}
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {uploads.supportingDocuments.sizeLabel}
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Optional supporting file (CV, recommendation letter, or
                    financial document).
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SUMMARY & PROCESSING FEE PAYMENT */}
          <div className="bg-[#062148] text-white p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1 text-xs font-mono">
              <p className="text-amber-300 uppercase font-bold">
                {currentDegreeObj.shortLabel} • {currentCountry.country} •{" "}
                {currentUniversity.name} • {formData.fieldOfStudy}
              </p>
              <p>
                Tuition: ${annualTuitionUSD.toLocaleString()}/yr | Est.
                Scholarship ({Math.round(effectiveScholarshipRate * 100)}%): -$
                {scholarshipSavingsUSD.toLocaleString()} | Net Tuition: $
                {netTuitionUSD.toLocaleString()}/yr
              </p>
              <p className="text-emerald-300">
                School Processing (${activeDegreePricing.processingFeeUSD}) +
                Scholarship Track ($
                {currentScholarshipTier.processingAddonUSD}) = $
                {totalProcessingFeeUSD} Processing Fee
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="block text-[10px] font-mono uppercase text-slate-300">
                Processing Fee To Pay
              </span>
              <span className="text-2xl font-black text-amber-400">
                ${totalProcessingFeeUSD}
              </span>
              <span className="block text-xs font-mono text-slate-200">
                ₦{totalProcessingFeeNGN.toLocaleString()}
              </span>
            </div>
          </div>

          <label className="flex items-start gap-3 text-xs font-bold text-slate-700 cursor-pointer bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <input
              type="checkbox"
              name="termsAgreed"
              checked={formData.termsAgreed}
              onChange={handleChange}
              required
              className="accent-[#062148] h-4 w-4 mt-0.5"
            />
            <span>
              I confirm the selected country, scholarship university, course,
              degree track, personal & passport details, uploaded documents,
              processing fee, and refund terms.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-5 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider transition shadow-xl cursor-pointer ${
              submitting
                ? "bg-slate-400 text-white cursor-not-allowed"
                : "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white"
            }`}
          >
            {submitting
              ? "INITIALIZING PROCESSING PAYMENT..."
              : `PAY PROCESSING FEE ($${totalProcessingFeeUSD}) →`}
          </button>
        </form>
      )}
    </div>
  );
}