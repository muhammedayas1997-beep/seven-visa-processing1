"use client";
import React, { useState, useEffect, useMemo } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc, doc, setDoc } from "firebase/firestore";

const STORAGE_KEY = "ayax_live_flight_routes_v1";
const USD_TO_NGN_RATE = 1450;

const WEEKDAYS = [
  { index: 1, short: "Mon", full: "Monday" },
  { index: 2, short: "Tue", full: "Tuesday" },
  { index: 3, short: "Wed", full: "Wednesday" },
  { index: 4, short: "Thu", full: "Thursday" },
  { index: 5, short: "Fri", full: "Friday" },
  { index: 6, short: "Sat", full: "Saturday" },
  { index: 0, short: "Sun", full: "Sunday" },
];

const formatDaysText = (daysArr = []) => {
  const unique = Array.from(new Set(daysArr));
  if (unique.length === 7) return "Daily (Mon–Sun)";
  if (unique.length === 0) return "Custom Schedule";
  return WEEKDAYS.filter((d) => unique.includes(d.index))
    .map((d) => d.short)
    .join(", ");
};

const ORIGIN_COUNTRIES = [
  {
    country: "Nigeria",
    flag: "🇳🇬",
    defaultAirport: "Lagos (LOS)",
    airports: [
      "Lagos (LOS)",
      "Abuja (ABV)",
      "Kano (KAN)",
      "Port Harcourt (PHC)",
    ],
  },
  {
    country: "United Kingdom",
    flag: "🇬🇧",
    defaultAirport: "London Heathrow (LHR)",
    airports: ["London Heathrow (LHR)", "London Gatwick (LGW)"],
  },
  {
    country: "United States",
    flag: "🇺🇸",
    defaultAirport: "New York JFK (JFK)",
    airports: ["New York JFK (JFK)", "Houston IAH (IAH)", "Atlanta ATL (ATL)"],
  },
  {
    country: "Canada",
    flag: "🇨🇦",
    defaultAirport: "Toronto Pearson (YYZ)",
    airports: ["Toronto Pearson (YYZ)", "Vancouver YVR (YVR)"],
  },
  {
    country: "United Arab Emirates",
    flag: "🇦🇪",
    defaultAirport: "Dubai International (DXB)",
    airports: ["Dubai International (DXB)", "Abu Dhabi AUH (AUH)"],
  },
  {
    country: "Saudi Arabia",
    flag: "🇸🇦",
    defaultAirport: "Jeddah King Abdulaziz (JED)",
    airports: ["Jeddah King Abdulaziz (JED)", "Riyadh RUH (RUH)"],
  },
  {
    country: "Qatar",
    flag: "🇶🇦",
    defaultAirport: "Doha Hamad (DOH)",
    airports: ["Doha Hamad (DOH)"],
  },
  {
    country: "Turkey",
    flag: "🇹🇷",
    defaultAirport: "Istanbul Airport (IST)",
    airports: ["Istanbul Airport (IST)"],
  },
  {
    country: "Germany",
    flag: "🇩🇪",
    defaultAirport: "Frankfurt (FRA)",
    airports: ["Frankfurt (FRA)", "Munich (MUC)"],
  },
  {
    country: "France",
    flag: "🇫🇷",
    defaultAirport: "Paris Charles de Gaulle (CDG)",
    airports: ["Paris Charles de Gaulle (CDG)"],
  },
  {
    country: "South Africa",
    flag: "🇿🇦",
    defaultAirport: "Johannesburg O.R. Tambo (JNB)",
    airports: ["Johannesburg O.R. Tambo (JNB)", "Cape Town CPT (CPT)"],
  },
  {
    country: "Kenya",
    flag: "🇰🇪",
    defaultAirport: "Nairobi Jomo Kenyatta (NBO)",
    airports: ["Nairobi Jomo Kenyatta (NBO)"],
  },
  {
    country: "Egypt",
    flag: "🇪🇬",
    defaultAirport: "Cairo International (CAI)",
    airports: ["Cairo International (CAI)"],
  },
  {
    country: "China",
    flag: "🇨🇳",
    defaultAirport: "Guangzhou Baiyun (CAN)",
    airports: ["Guangzhou Baiyun (CAN)", "Beijing Capital (PEK)"],
  },
  {
    country: "India",
    flag: "🇮🇳",
    defaultAirport: "Delhi Indira Gandhi (DEL)",
    airports: ["Delhi Indira Gandhi (DEL)", "Mumbai BOM (BOM)"],
  },
  {
    country: "Australia",
    flag: "🇦🇺",
    defaultAirport: "Sydney Kingsford Smith (SYD)",
    airports: ["Sydney Kingsford Smith (SYD)", "Melbourne MEL (MEL)"],
  },
];

// Verified airline timetables & airports
const INITIAL_FLIGHT_ROUTES = [
  {
    id: "route-uk-lhr",
    country: "United Kingdom",
    region: "Europe",
    city: "London",
    airportCode: "LHR",
    arrivalAirport: "London Heathrow (LHR)",
    flag: "🇬🇧",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-LHR-BA74",
          airline: "British Airways",
          flightNo: "BA 74",
          departureTime: "11:05 PM",
          arrivalTime: "04:50 AM (+1)",
          duration: "6h 45m",
          stops: "Non-stop",
          operatingDays: [0, 1, 2, 3, 4, 5, 6],
          seatsLeft: 7,
          marketFareUSD: 840,
          ourFareUSD: 715,
        },
        {
          id: "LOS-LHR-VS412",
          airline: "Virgin Atlantic",
          flightNo: "VS 412",
          departureTime: "09:20 AM",
          arrivalTime: "03:20 PM",
          duration: "7h 00m",
          stops: "Non-stop",
          operatingDays: [0, 1, 2, 3, 4, 5, 6],
          seatsLeft: 5,
          marketFareUSD: 820,
          ourFareUSD: 697,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-LHR-BA82",
          airline: "British Airways",
          flightNo: "BA 82",
          departureTime: "08:45 AM",
          arrivalTime: "02:20 PM",
          duration: "6h 35m",
          stops: "Non-stop",
          operatingDays: [0, 1, 2, 3, 4, 5, 6],
          seatsLeft: 6,
          marketFareUSD: 860,
          ourFareUSD: 731,
        },
        {
          id: "ABV-LHR-P47576",
          airline: "Air Peace",
          flightNo: "P4 7576",
          departureTime: "11:05 AM",
          arrivalTime: "04:30 PM",
          duration: "6h 25m",
          stops: "Non-stop",
          operatingDays: [5, 6, 0],
          seatsLeft: 8,
          marketFareUSD: 790,
          ourFareUSD: 672,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-LHR-BA",
        airline: "British Airways",
        flightNo: "BA 74",
        departureTime: "11:05 PM",
        arrivalTime: "04:50 AM (+1)",
        duration: "6h 45m",
        stops: "Non-stop",
        operatingDays: [0, 1, 2, 3, 4, 5, 6],
        seatsLeft: 6,
        marketFareUSD: 830,
        ourFareUSD: 705,
      },
    ],
  },
  {
    id: "route-ae-dxb",
    country: "United Arab Emirates",
    region: "Middle East",
    city: "Dubai",
    airportCode: "DXB",
    arrivalAirport: "Dubai International (DXB)",
    flag: "🇦🇪",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-DXB-EK784",
          airline: "Emirates",
          flightNo: "EK 784",
          departureTime: "06:05 PM",
          arrivalTime: "04:35 AM (+1)",
          duration: "7h 30m",
          stops: "Non-stop",
          operatingDays: [0, 1, 2, 3, 4, 5, 6],
          seatsLeft: 9,
          marketFareUSD: 640,
          ourFareUSD: 544,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-DXB-EK786",
          airline: "Emirates",
          flightNo: "EK 786",
          departureTime: "08:15 PM",
          arrivalTime: "06:40 AM (+1)",
          duration: "7h 25m",
          stops: "Non-stop",
          operatingDays: [1, 3, 5, 0],
          seatsLeft: 7,
          marketFareUSD: 650,
          ourFareUSD: 552,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-DXB-EK",
        airline: "Emirates",
        flightNo: "EK 784",
        departureTime: "06:05 PM",
        arrivalTime: "04:35 AM (+1)",
        duration: "7h 30m",
        stops: "Non-stop",
        operatingDays: [0, 1, 2, 3, 4, 5, 6],
        seatsLeft: 8,
        marketFareUSD: 635,
        ourFareUSD: 540,
      },
    ],
  },
  {
    id: "route-tr-ist",
    country: "Turkey",
    region: "Europe / Asia",
    city: "Istanbul",
    airportCode: "IST",
    arrivalAirport: "Istanbul Airport (IST)",
    flag: "🇹🇷",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-IST-TK626",
          airline: "Turkish Airlines",
          flightNo: "TK 626",
          departureTime: "10:10 PM",
          arrivalTime: "06:35 AM (+1)",
          duration: "6h 25m",
          stops: "Non-stop",
          operatingDays: [0, 1, 2, 3, 4, 5, 6],
          seatsLeft: 8,
          marketFareUSD: 660,
          ourFareUSD: 561,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-IST-TK624",
          airline: "Turkish Airlines",
          flightNo: "TK 624",
          departureTime: "11:20 PM",
          arrivalTime: "07:45 AM (+1)",
          duration: "6h 25m",
          stops: "Non-stop",
          operatingDays: [1, 3, 5, 6],
          seatsLeft: 6,
          marketFareUSD: 675,
          ourFareUSD: 574,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-IST-TK",
        airline: "Turkish Airlines",
        flightNo: "TK 626",
        departureTime: "10:10 PM",
        arrivalTime: "06:35 AM (+1)",
        duration: "6h 25m",
        stops: "Non-stop",
        operatingDays: [0, 1, 2, 3, 4, 5, 6],
        seatsLeft: 7,
        marketFareUSD: 660,
        ourFareUSD: 561,
      },
    ],
  },
  {
    id: "route-us-jfk",
    country: "United States",
    region: "North America",
    city: "New York",
    airportCode: "JFK",
    arrivalAirport: "New York JFK (JFK)",
    flag: "🇺🇸",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-JFK-DL215",
          airline: "Delta Air Lines",
          flightNo: "DL 215",
          departureTime: "11:55 PM",
          arrivalTime: "05:30 AM (+1)",
          duration: "11h 35m",
          stops: "Non-stop",
          operatingDays: [1, 3, 5, 6],
          seatsLeft: 5,
          marketFareUSD: 980,
          ourFareUSD: 833,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-JFK-DL219",
          airline: "Delta / KLM Partner",
          flightNo: "DL 219",
          departureTime: "10:30 PM",
          arrivalTime: "06:15 AM (+1)",
          duration: "13h 45m",
          stops: "1 Stop",
          operatingDays: [2, 4, 6, 0],
          seatsLeft: 6,
          marketFareUSD: 995,
          ourFareUSD: 846,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-JFK-DL",
        airline: "Delta Air Lines",
        flightNo: "DL 215",
        departureTime: "11:55 PM",
        arrivalTime: "05:30 AM (+1)",
        duration: "11h 35m",
        stops: "Non-stop",
        operatingDays: [1, 3, 5, 6],
        seatsLeft: 6,
        marketFareUSD: 980,
        ourFareUSD: 833,
      },
    ],
  },
  {
    id: "route-ca-yyz",
    country: "Canada",
    region: "North America",
    city: "Toronto",
    airportCode: "YYZ",
    arrivalAirport: "Toronto Pearson (YYZ)",
    flag: "🇨🇦",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-YYZ-KL588",
          airline: "KLM / Air Canada",
          flightNo: "KL 588",
          departureTime: "09:30 PM",
          arrivalTime: "07:05 AM (+1)",
          duration: "13h 35m",
          stops: "1 Stop",
          operatingDays: [1, 3, 5, 0],
          seatsLeft: 6,
          marketFareUSD: 960,
          ourFareUSD: 816,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-YYZ-AF146",
          airline: "Air France / Air Canada",
          flightNo: "AF 146",
          departureTime: "10:45 PM",
          arrivalTime: "08:20 AM (+1)",
          duration: "13h 35m",
          stops: "1 Stop",
          operatingDays: [2, 4, 6],
          seatsLeft: 5,
          marketFareUSD: 970,
          ourFareUSD: 825,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-YYZ-KL",
        airline: "KLM / Air Canada",
        flightNo: "KL 588",
        departureTime: "09:30 PM",
        arrivalTime: "07:05 AM (+1)",
        duration: "13h 35m",
        stops: "1 Stop",
        operatingDays: [1, 3, 5, 0],
        seatsLeft: 6,
        marketFareUSD: 960,
        ourFareUSD: 816,
      },
    ],
  },
  {
    id: "route-sa-jed",
    country: "Saudi Arabia",
    region: "Middle East",
    city: "Jeddah",
    airportCode: "JED",
    arrivalAirport: "Jeddah King Abdulaziz (JED)",
    flag: "🇸🇦",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)", "Kano (KAN)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-JED-SV402",
          airline: "Saudia",
          flightNo: "SV 402",
          departureTime: "12:50 PM",
          arrivalTime: "10:25 PM",
          duration: "6h 35m",
          stops: "Non-stop",
          operatingDays: [0, 1, 3, 4, 6],
          seatsLeft: 10,
          marketFareUSD: 560,
          ourFareUSD: 476,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-JED-SV404",
          airline: "Saudia",
          flightNo: "SV 404",
          departureTime: "02:10 PM",
          arrivalTime: "11:40 PM",
          duration: "6h 30m",
          stops: "Non-stop",
          operatingDays: [1, 3, 5, 0],
          seatsLeft: 8,
          marketFareUSD: 570,
          ourFareUSD: 485,
        },
      ],
      "Kano (KAN)": [
        {
          id: "KAN-JED-SV452",
          airline: "Saudia",
          flightNo: "SV 452",
          departureTime: "01:30 PM",
          arrivalTime: "10:15 PM",
          duration: "5h 45m",
          stops: "Non-stop",
          operatingDays: [2, 4, 6],
          seatsLeft: 9,
          marketFareUSD: 540,
          ourFareUSD: 459,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-JED-SV",
        airline: "Saudia",
        flightNo: "SV 402",
        departureTime: "12:50 PM",
        arrivalTime: "10:25 PM",
        duration: "6h 35m",
        stops: "Non-stop",
        operatingDays: [0, 1, 3, 4, 6],
        seatsLeft: 9,
        marketFareUSD: 560,
        ourFareUSD: 476,
      },
    ],
  },
  {
    id: "route-qa-doh",
    country: "Qatar",
    region: "Middle East",
    city: "Doha",
    airportCode: "DOH",
    arrivalAirport: "Doha Hamad (DOH)",
    flag: "🇶🇦",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-DOH-QR1408",
          airline: "Qatar Airways",
          flightNo: "QR 1408",
          departureTime: "05:55 PM",
          arrivalTime: "04:15 AM (+1)",
          duration: "8h 20m",
          stops: "Non-stop",
          operatingDays: [0, 1, 3, 5],
          seatsLeft: 7,
          marketFareUSD: 640,
          ourFareUSD: 544,
        },
      ],
      "Abuja (ABV)": [
        {
          id: "ABV-DOH-QR1410",
          airline: "Qatar Airways",
          flightNo: "QR 1410",
          departureTime: "07:20 PM",
          arrivalTime: "05:35 AM (+1)",
          duration: "8h 15m",
          stops: "Non-stop",
          operatingDays: [2, 4, 6],
          seatsLeft: 6,
          marketFareUSD: 650,
          ourFareUSD: 553,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-DOH-QR",
        airline: "Qatar Airways",
        flightNo: "QR 1408",
        departureTime: "05:55 PM",
        arrivalTime: "04:15 AM (+1)",
        duration: "8h 20m",
        stops: "Non-stop",
        operatingDays: [0, 1, 3, 5],
        seatsLeft: 7,
        marketFareUSD: 640,
        ourFareUSD: 544,
      },
    ],
  },
  {
    id: "route-de-fra",
    country: "Germany",
    region: "Europe",
    city: "Frankfurt",
    airportCode: "FRA",
    arrivalAirport: "Frankfurt Airport (FRA)",
    flag: "🇩🇪",
    supportedOrigins: ["Lagos (LOS)", "Abuja (ABV)"],
    schedulesByOrigin: {
      "Lagos (LOS)": [
        {
          id: "LOS-FRA-LH569",
          airline: "Lufthansa",
          flightNo: "LH 569",
          departureTime: "10:05 PM",
          arrivalTime: "05:35 AM (+1)",
          duration: "7h 30m",
          stops: "Non-stop",
          operatingDays: [2, 4, 6],
          seatsLeft: 6,
          marketFareUSD: 760,
          ourFareUSD: 646,
        },
      ],
    },
    fallbackSchedules: [
      {
        id: "INTL-FRA-LH",
        airline: "Lufthansa",
        flightNo: "LH 569",
        departureTime: "10:05 PM",
        arrivalTime: "05:35 AM (+1)",
        duration: "7h 30m",
        stops: "Non-stop",
        operatingDays: [2, 4, 6],
        seatsLeft: 6,
        marketFareUSD: 760,
        ourFareUSD: 646,
      },
    ],
  },
];

const FARE_PACKAGES = [
  {
    id: "economy-saver",
    name: "Economy Saver",
    badge: "Lowest Rate",
    addonUSD: 0,
    baggage: "1 x 23kg Checked + 7kg Cabin",
    seatRule: "Standard Seat Assignment",
    refundRule: "Refundable Prior to Ticket Issuance (Service Fee Applies)",
  },
  {
    id: "standard-plus",
    name: "Standard Plus",
    badge: "Best Value",
    addonUSD: 75,
    baggage: "2 x 23kg Checked + 10kg Cabin",
    seatRule: "Advance Seat Selection Included",
    refundRule: "Flexible Refund & Date Change Option",
  },
  {
    id: "business-flex",
    name: "Business Flex",
    badge: "Priority & Comfort",
    addonUSD: 260,
    baggage: "2 x 32kg Business + 14kg Cabin",
    seatRule: "Priority Check-in, Boarding & Lounge",
    refundRule: "High-Flexibility Refund & Free Rescheduling",
  },
];

export default function FlightBookingForm() {
  const [activeMode, setActiveMode] = useState("book"); // 'book' | 'refund' | 'admin'
  const [routes, setRoutes] = useState(INITIAL_FLIGHT_ROUTES);
  const [adminNotice, setAdminNotice] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);

  // Load admin-modified routes if saved locally
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRoutes(parsed);
        }
      }
    } catch (err) {
      console.error("Failed to load saved flight routes:", err);
    }
  }, []);

  const persistRoutes = async (nextRoutes, message = "Schedule updated.") => {
    setRoutes(nextRoutes);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRoutes));
    } catch (err) {
      console.error("localStorage save failed:", err);
    }
    try {
      setSavingAdmin(true);
      await setDoc(doc(db, "flight_route_schedules", "live_timetable"), {
        routes: nextRoutes,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Firestore schedule sync failed:", err);
    } finally {
      setSavingAdmin(false);
    }
    setAdminNotice(message);
    setTimeout(() => setAdminNotice(""), 4000);
  };

  const getSchedulesForRouteAndOrigin = (routeObj, airportName) => {
    if (!routeObj) return [];
    const byOrigin = routeObj.schedulesByOrigin?.[airportName];
    if (Array.isArray(byOrigin) && byOrigin.length > 0) {
      return byOrigin;
    }
    return routeObj.fallbackSchedules || [];
  };

  const [bookingData, setBookingData] = useState({
    fullName: "",
    email: "",
    phone: "",
    passportNumber: "",
    originCountry: ORIGIN_COUNTRIES[0].country,
    departureAirport: ORIGIN_COUNTRIES[0].defaultAirport,
    destinationCountry: INITIAL_FLIGHT_ROUTES[0].country,
    departureDate: "",
    tripType: "One Way",
    passengers: 1,
    selectedScheduleId:
      INITIAL_FLIGHT_ROUTES[0].schedulesByOrigin["Lagos (LOS)"][0].id,
    selectedPackageId: FARE_PACKAGES[0].id,
    termsAgreed: false,
  });

  // Admin editor selection state
  const [adminRouteCountry, setAdminRouteCountry] = useState(
    INITIAL_FLIGHT_ROUTES[0].country
  );
  const [adminOriginAirport, setAdminOriginAirport] = useState("Lagos (LOS)");
  const [newSlot, setNewSlot] = useState({
    airline: "British Airways",
    flightNo: "BA 76",
    departureTime: "04:15 PM",
    arrivalTime: "10:00 PM",
    duration: "6h 45m",
    stops: "Non-stop",
    operatingDays: [1, 3, 5],
    seatsLeft: 8,
    marketFareUSD: 820,
    ourFareUSD: 697,
  });

  const [submittingFlight, setSubmittingFlight] = useState(false);
  const [flightReceipt, setFlightReceipt] = useState(null);

  const [refundReq, setRefundReq] = useState({
    bookingId: "",
    paymentRef: "",
    email: "",
    reason: "Flight Cancelled / Schedule Change",
    notes: "",
  });
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundReceipt, setRefundReceipt] = useState(null);

  const currentOrigin =
    ORIGIN_COUNTRIES.find((o) => o.country === bookingData.originCountry) ||
    ORIGIN_COUNTRIES[0];

  const currentRoute =
    routes.find((r) => r.country === bookingData.destinationCountry) ||
    routes[0];

  const availableSchedules = useMemo(
    () =>
      getSchedulesForRouteAndOrigin(currentRoute, bookingData.departureAirport),
    [currentRoute, bookingData.departureAirport]
  );

  const currentSchedule =
    availableSchedules.find((s) => s.id === bookingData.selectedScheduleId) ||
    availableSchedules[0];

  const currentPackage =
    FARE_PACKAGES.find((p) => p.id === bookingData.selectedPackageId) ||
    FARE_PACKAGES[0];

  // Keep selectedScheduleId valid when origin or destination changes
  useEffect(() => {
    if (
      availableSchedules.length > 0 &&
      !availableSchedules.some((s) => s.id === bookingData.selectedScheduleId)
    ) {
      setBookingData((prev) => ({
        ...prev,
        selectedScheduleId: availableSchedules[0].id,
      }));
    }
  }, [availableSchedules, bookingData.selectedScheduleId]);

  const getSelectedDayInfo = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split("-").map(Number);
    if (parts.length !== 3) return null;
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (Number.isNaN(dt.getTime())) return null;
    const dayIndex = dt.getUTCDay();
    const match = WEEKDAYS.find((d) => d.index === dayIndex) || WEEKDAYS[0];
    return {
      dayIndex,
      shortName: match.short,
      fullName: match.full,
    };
  };

  const selectedDayInfo = getSelectedDayInfo(bookingData.departureDate);
  const isScheduleOnSelectedDay =
    selectedDayInfo && currentSchedule
      ? currentSchedule.operatingDays.includes(selectedDayInfo.dayIndex)
      : true;

  const tripMultiplier = bookingData.tripType === "Round Trip" ? 1.85 : 1;
  const passengerCount = Math.max(1, Number(bookingData.passengers) || 1);

  const baseMarket = currentSchedule?.marketFareUSD ?? 820;
  const baseOur = currentSchedule?.ourFareUSD ?? 697;

  const marketPerPassengerUSD = Math.round(
    baseMarket * tripMultiplier + currentPackage.addonUSD
  );
  const ourPerPassengerUSD = Math.round(
    baseOur * tripMultiplier + currentPackage.addonUSD
  );

  const totalMarketUSD = marketPerPassengerUSD * passengerCount;
  const totalOurFareUSD = ourPerPassengerUSD * passengerCount;
  const totalSavingsUSD = Math.max(0, totalMarketUSD - totalOurFareUSD);
  const totalFareNGN = Math.round(totalOurFareUSD * USD_TO_NGN_RATE);

  const handleOriginCountryChange = (countryName) => {
    const originObj =
      ORIGIN_COUNTRIES.find((o) => o.country === countryName) ||
      ORIGIN_COUNTRIES[0];
    const nextAirport = originObj.defaultAirport;
    const nextSchedules = getSchedulesForRouteAndOrigin(
      currentRoute,
      nextAirport
    );
    setBookingData((prev) => ({
      ...prev,
      originCountry: originObj.country,
      departureAirport: nextAirport,
      selectedScheduleId: nextSchedules[0]?.id || "",
    }));
  };

  const handleDepartureAirportChange = (airportName) => {
    const nextSchedules = getSchedulesForRouteAndOrigin(
      currentRoute,
      airportName
    );
    setBookingData((prev) => ({
      ...prev,
      departureAirport: airportName,
      selectedScheduleId: nextSchedules[0]?.id || "",
    }));
  };

  const handleDestinationCountryChange = (countryName) => {
    const routeObj =
      routes.find((r) => r.country === countryName) || routes[0];
    const nextSchedules = getSchedulesForRouteAndOrigin(
      routeObj,
      bookingData.departureAirport
    );
    setBookingData((prev) => ({
      ...prev,
      destinationCountry: routeObj.country,
      selectedScheduleId: nextSchedules[0]?.id || "",
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "originCountry") {
      handleOriginCountryChange(value);
      return;
    }
    if (name === "departureAirport") {
      handleDepartureAirportChange(value);
      return;
    }
    if (name === "destinationCountry") {
      handleDestinationCountryChange(value);
      return;
    }
    setBookingData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Admin handlers
  const adminRouteObj =
    routes.find((r) => r.country === adminRouteCountry) || routes[0];

  const adminSlots = useMemo(() => {
    if (!adminRouteObj) return [];
    if (adminRouteObj.schedulesByOrigin?.[adminOriginAirport]) {
      return adminRouteObj.schedulesByOrigin[adminOriginAirport];
    }
    return adminRouteObj.fallbackSchedules || [];
  }, [adminRouteObj, adminOriginAirport]);

  const updateAdminSlotField = (slotId, field, value) => {
    const nextRoutes = routes.map((r) => {
      if (r.country !== adminRouteObj.country) return r;
      const existing = r.schedulesByOrigin?.[adminOriginAirport];
      const sourceList =
        Array.isArray(existing) && existing.length > 0
          ? existing
          : r.fallbackSchedules || [];

      const updatedList = sourceList.map((slot) => {
        if (slot.id !== slotId) return slot;
        return {
          ...slot,
          [field]: value,
        };
      });

      return {
        ...r,
        schedulesByOrigin: {
          ...(r.schedulesByOrigin || {}),
          [adminOriginAirport]: updatedList,
        },
      };
    });

    setRoutes(nextRoutes);
  };

  const toggleAdminSlotDay = (slotId, dayIndex) => {
    const target = adminSlots.find((s) => s.id === slotId);
    if (!target) return;
    const currentDays = target.operatingDays || [];
    const nextDays = currentDays.includes(dayIndex)
      ? currentDays.filter((d) => d !== dayIndex)
      : [...currentDays, dayIndex];
    updateAdminSlotField(slotId, "operatingDays", nextDays);
  };

  const handleAddAdminSlot = async (e) => {
    e.preventDefault();
    const createdSlot = {
      id: `SLOT-${Date.now().toString().slice(-5)}`,
      airline: newSlot.airline.trim() || "International Airline",
      flightNo: newSlot.flightNo.trim() || "INT 101",
      departureTime: newSlot.departureTime.trim() || "10:00 AM",
      arrivalTime: newSlot.arrivalTime.trim() || "04:00 PM",
      duration: newSlot.duration.trim() || "6h 00m",
      stops: newSlot.stops.trim() || "Non-stop",
      operatingDays:
        newSlot.operatingDays.length > 0 ? newSlot.operatingDays : [1, 3, 5],
      seatsLeft: Math.max(1, Number(newSlot.seatsLeft) || 6),
      marketFareUSD: Math.max(100, Number(newSlot.marketFareUSD) || 750),
      ourFareUSD: Math.max(100, Number(newSlot.ourFareUSD) || 635),
    };

    const nextRoutes = routes.map((r) => {
      if (r.country !== adminRouteObj.country) return r;
      const existing = r.schedulesByOrigin?.[adminOriginAirport];
      const baseList =
        Array.isArray(existing) && existing.length > 0
          ? existing
          : r.fallbackSchedules || [];
      return {
        ...r,
        schedulesByOrigin: {
          ...(r.schedulesByOrigin || {}),
          [adminOriginAirport]: [...baseList, createdSlot],
        },
      };
    });

    await persistRoutes(
      nextRoutes,
      `Added ${createdSlot.flightNo} (${createdSlot.departureTime}) for ${adminOriginAirport} → ${adminRouteObj.arrivalAirport}.`
    );
  };

  const handleDeleteAdminSlot = async (slotId) => {
    const nextRoutes = routes.map((r) => {
      if (r.country !== adminRouteObj.country) return r;
      const existing = r.schedulesByOrigin?.[adminOriginAirport];
      const baseList =
        Array.isArray(existing) && existing.length > 0
          ? existing
          : r.fallbackSchedules || [];
      if (baseList.length <= 1) return r;
      return {
        ...r,
        schedulesByOrigin: {
          ...(r.schedulesByOrigin || {}),
          [adminOriginAirport]: baseList.filter((s) => s.id !== slotId),
        },
      };
    });

    await persistRoutes(
      nextRoutes,
      `Removed flight slot from ${adminOriginAirport} → ${adminRouteObj.arrivalAirport}.`
    );
  };

  const buildReceiptText = (receipt) => {
    const ticketNo = `ETKT-${receipt.bookingId.replace("FLT-", "")}`;
    return [
      "============================================================",
      "OFFICIAL AIRLINE E-TICKET & PAYMENT RECEIPT",
      "============================================================",
      `E-Ticket Number   : ${ticketNo}`,
      `Booking ID        : ${receipt.bookingId}`,
      `Payment Reference : ${receipt.paymentRef}`,
      `Ticket Status     : CONFIRMED, PAID & TICKETED`,
      `Email Dispatch    : ${receipt.emailDeliveryStatus || "DISPATCHED"} -> ${receipt.email}`,
      `Issued Date       : ${new Date().toISOString()}`,
      "------------------------------------------------------------",
      `Passenger Name    : ${receipt.fullName}`,
      `Email / Phone     : ${receipt.email} / ${receipt.phone}`,
      `Passport Number   : ${receipt.passportNumber}`,
      `Departure Airport : ${receipt.departureAirport}, ${receipt.originCountry}`,
      `Arrival Airport   : ${receipt.arrivalAirport}, ${receipt.destinationCountry}`,
      `Departure Date    : ${receipt.departureDate} (${receipt.departureDayName || "Scheduled"})`,
      `Trip Type         : ${receipt.tripType} | Passengers: ${receipt.passengers}`,
      `Flight & Time     : ${receipt.flightNo} (${receipt.airline}) | ${receipt.departureTime} -> ${receipt.arrivalTime} (${receipt.duration})`,
      `Fare Package      : ${receipt.packageName} (${receipt.baggage})`,
      "------------------------------------------------------------",
      `Market Fare (USD) : $${receipt.totalMarketUSD}`,
      `Our Discounted Fare: $${receipt.totalOurFareUSD} (Saved $${receipt.totalSavingsUSD})`,
      `Total Paid (NGN)  : ₦${Number(receipt.totalFareNGN || 0).toLocaleString()}`,
      "------------------------------------------------------------",
      "REFUND TERMS:",
      "Use your Booking ID and Payment Reference in the Flight Refund",
      "tab to submit a refund request subject to package rules.",
      "============================================================",
    ].join("\n");
  };

  const downloadFlightReceipt = (receipt) => {
    const text = buildReceiptText(receipt);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receipt.bookingId}-ETicket-Receipt.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sendAutomaticTicketEmail = async (record) => {
    const ticketDocument = buildReceiptText(record);
    const endpoint = process.env.NEXT_PUBLIC_TICKET_EMAIL_ENDPOINT;

    if (!endpoint) {
      return {
        emailDeliveryStatus: "QUEUED_FOR_EMAIL_DISPATCH",
        emailDeliveryNote: `E-Ticket & Receipt prepared for ${record.email}. Connect NEXT_PUBLIC_TICKET_EMAIL_ENDPOINT to trigger automatic email delivery.`,
      };
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: record.email,
          passengerName: record.fullName,
          bookingId: record.bookingId,
          paymentRef: record.paymentRef,
          subject: `Your Flight E-Ticket & Payment Receipt (${record.bookingId})`,
          ticketDocument,
          bookingRecord: record,
        }),
      });

      if (!response.ok) {
        throw new Error(`Email dispatch failed with status ${response.status}`);
      }

      return {
        emailDeliveryStatus: "SENT_AUTOMATICALLY",
        emailDeliveryNote: `E-Ticket & Payment Receipt automatically sent to ${record.email}.`,
      };
    } catch (err) {
      console.error("Automatic ticket email error:", err);
      return {
        emailDeliveryStatus: "DISPATCH_PENDING_RETRY",
        emailDeliveryNote: `Payment confirmed. Download your receipt directly below or retry email delivery to ${record.email}.`,
      };
    }
  };

  const finalizeFlightBooking = async (paymentRef = "PAID-FLIGHT-BOOKING") => {
    const bookingId = `FLT-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const ticketNumber = `ETKT-${bookingId.replace("FLT-", "")}`;

    const baseRecord = {
      ...bookingData,
      bookingId,
      ticketNumber,
      departureDayName: selectedDayInfo?.fullName || "",
      region: currentRoute.region,
      destinationCity: currentRoute.city,
      airportCode: currentRoute.airportCode,
      arrivalAirport: currentRoute.arrivalAirport,
      airline: currentSchedule?.airline || "International Airline",
      flightNo: currentSchedule?.flightNo || "INT 101",
      departureTime: currentSchedule?.departureTime || "10:00 AM",
      arrivalTime: currentSchedule?.arrivalTime || "04:00 PM",
      duration: currentSchedule?.duration || "6h 30m",
      packageName: currentPackage.name,
      baggage: currentPackage.baggage,
      totalMarketUSD,
      totalOurFareUSD,
      totalSavingsUSD,
      totalFareNGN,
      paymentRef,
      paymentStatus: "PAID",
      refundStatus: "NONE",
      bookedAt: new Date(),
    };

    const emailMeta = await sendAutomaticTicketEmail(baseRecord);
    const finalRecord = {
      ...baseRecord,
      ...emailMeta,
    };

    await addDoc(collection(db, "flight_bookings"), finalRecord);
    setFlightReceipt(finalRecord);
    setRefundReq((prev) => ({
      ...prev,
      bookingId,
      paymentRef,
      email: bookingData.email,
    }));
  };

  const handleFlightPayment = async (e) => {
    e.preventDefault();
    if (!bookingData.termsAgreed) {
      alert("Please accept the flight booking and refund terms to continue.");
      return;
    }

    setSubmittingFlight(true);
    try {
      const PaystackPopModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackPopModule.default;
      const popup = new PaystackPop();
      const amountInKobo = Math.round(totalFareNGN * 100);

      popup.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_xxxxxx_your_key_here",
        email: bookingData.email,
        amount: amountInKobo,
        currency: "NGN",
        firstName: bookingData.fullName.split(" ")[0],
        lastName: bookingData.fullName.split(" ")[1] || "",
        phone: bookingData.phone,
        onSuccess: async (transaction) => {
          try {
            await finalizeFlightBooking(transaction.reference);
          } finally {
            setSubmittingFlight(false);
          }
        },
        onCancel: () => {
          setSubmittingFlight(false);
          alert("Flight payment was cancelled.");
        },
      });
    } catch (err) {
      console.error("Flight checkout error:", err);
      setSubmittingFlight(false);
      alert("Unable to launch payment gateway. Please try again.");
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRefund(true);
    try {
      const refundId = `FLR-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const payload = {
        refundId,
        bookingId: refundReq.bookingId.trim().toUpperCase(),
        paymentRef: refundReq.paymentRef.trim(),
        email: refundReq.email.trim(),
        reason: refundReq.reason,
        notes: refundReq.notes.trim(),
        status: "PENDING_REVIEW",
        requestedAt: new Date(),
      };

      await addDoc(collection(db, "flight_refund_requests"), payload);
      setRefundReceipt(payload);
    } catch (err) {
      console.error("Flight refund error:", err);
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
            Verified Airline Timetables • Live Admin Schedule Control
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-[#062148] uppercase italic tracking-tight">
            {activeMode === "book"
              ? "Flight Booking, Departure Dates & Times"
              : activeMode === "refund"
                ? "Flight Ticket Refund Request"
                : "Admin Flight Schedule & Fare Manager"}
          </h3>
        </div>

        <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap gap-2 border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveMode("book")}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
              activeMode === "book"
                ? "bg-[#062148] text-white shadow"
                : "text-slate-600 hover:text-[#062148]"
            }`}
          >
            ✈️ Book Flight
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
            ↩ Flight Refund
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("admin")}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer ${
              activeMode === "admin"
                ? "bg-slate-900 text-amber-300 shadow"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ⚙️ Admin Schedule
          </button>
        </div>
      </div>

      {adminNotice && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-mono font-bold px-4 py-3 rounded-2xl">
          ✓ {adminNotice}
        </div>
      )}

      {activeMode === "admin" ? (
        <div className="space-y-8">
          <div className="bg-slate-900 text-white p-6 rounded-[28px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                  Admin Live Timetable Control
                </span>
                <h4 className="text-xl font-black uppercase italic">
                  Edit Flight Times, Operating Days & Fares
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  persistRoutes(
                    INITIAL_FLIGHT_ROUTES,
                    "Restored default verified airline schedules."
                  )
                }
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer"
              >
                ↺ Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-300 mb-1.5">
                  Departure Airport (Origin)
                </label>
                <select
                  value={adminOriginAirport}
                  onChange={(e) => setAdminOriginAirport(e.target.value)}
                  className="w-full bg-slate-800 border border-white/15 rounded-xl px-4 py-2.5 text-sm font-bold text-white outline-none"
                >
                  <option value="Lagos (LOS)">Lagos (LOS)</option>
                  <option value="Abuja (ABV)">Abuja (ABV)</option>
                  <option value="Kano (KAN)">Kano (KAN)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-300 mb-1.5">
                  Destination Route
                </label>
                <select
                  value={adminRouteCountry}
                  onChange={(e) => setAdminRouteCountry(e.target.value)}
                  className="w-full bg-slate-800 border border-white/15 rounded-xl px-4 py-2.5 text-sm font-bold text-white outline-none"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.country}>
                      {r.flag} {r.country} — {r.arrivalAirport}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Existing Slots Editor */}
          <div className="space-y-4">
            <h5 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              Active Departure Slots: {adminOriginAirport} →{" "}
              {adminRouteObj.arrivalAirport}
            </h5>

            {adminSlots.map((slot) => (
              <div
                key={slot.id}
                className="bg-slate-50 border border-slate-200 rounded-3xl p-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Airline
                    </label>
                    <input
                      type="text"
                      value={slot.airline}
                      onChange={(e) =>
                        updateAdminSlotField(slot.id, "airline", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Flight Number
                    </label>
                    <input
                      type="text"
                      value={slot.flightNo}
                      onChange={(e) =>
                        updateAdminSlotField(slot.id, "flightNo", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Departure Time
                    </label>
                    <input
                      type="text"
                      value={slot.departureTime}
                      onChange={(e) =>
                        updateAdminSlotField(
                          slot.id,
                          "departureTime",
                          e.target.value
                        )
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Arrival Time
                    </label>
                    <input
                      type="text"
                      value={slot.arrivalTime}
                      onChange={(e) =>
                        updateAdminSlotField(
                          slot.id,
                          "arrivalTime",
                          e.target.value
                        )
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Market Fare (USD)
                    </label>
                    <input
                      type="number"
                      value={slot.marketFareUSD}
                      onChange={(e) =>
                        updateAdminSlotField(
                          slot.id,
                          "marketFareUSD",
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Our Fare (USD)
                    </label>
                    <input
                      type="number"
                      value={slot.ourFareUSD}
                      onChange={(e) =>
                        updateAdminSlotField(
                          slot.id,
                          "ourFareUSD",
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={slot.duration}
                      onChange={(e) =>
                        updateAdminSlotField(slot.id, "duration", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                      Seats Left
                    </label>
                    <input
                      type="number"
                      value={slot.seatsLeft}
                      onChange={(e) =>
                        updateAdminSlotField(
                          slot.id,
                          "seatsLeft",
                          Number(e.target.value) || 1
                        )
                      }
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-2">
                    Operating Days ({formatDaysText(slot.operatingDays)})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => {
                      const active = (slot.operatingDays || []).includes(
                        day.index
                      );
                      return (
                        <button
                          key={day.index}
                          type="button"
                          onClick={() => toggleAdminSlotDay(slot.id, day.index)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                            active
                              ? "bg-[#062148] text-white"
                              : "bg-white text-slate-500 border border-slate-200"
                          }`}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      persistRoutes(
                        routes,
                        `Saved changes for ${slot.flightNo} (${slot.departureTime}).`
                      )
                    }
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-5 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer"
                  >
                    {savingAdmin ? "Saving..." : "Save Slot Changes"}
                  </button>

                  {adminSlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAdminSlot(slot.id)}
                      className="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider transition cursor-pointer"
                    >
                      Remove Slot
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add New Flight Slot Form */}
          <form
            onSubmit={handleAddAdminSlot}
            className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-4"
          >
            <h5 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              + Add New Flight Departure Time Slot
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                value={newSlot.airline}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, airline: e.target.value })
                }
                placeholder="Airline (e.g. British Airways)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={newSlot.flightNo}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, flightNo: e.target.value })
                }
                placeholder="Flight No (e.g. BA 76)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={newSlot.departureTime}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, departureTime: e.target.value })
                }
                placeholder="Departure Time (e.g. 04:15 PM)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={newSlot.arrivalTime}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, arrivalTime: e.target.value })
                }
                placeholder="Arrival Time (e.g. 10:00 PM)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="number"
                value={newSlot.marketFareUSD}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, marketFareUSD: e.target.value })
                }
                placeholder="Market Fare USD"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="number"
                value={newSlot.ourFareUSD}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, ourFareUSD: e.target.value })
                }
                placeholder="Our Fare USD"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={newSlot.duration}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, duration: e.target.value })
                }
                placeholder="Duration (e.g. 6h 45m)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={newSlot.stops}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, stops: e.target.value })
                }
                placeholder="Stops (Non-stop / 1 Stop)"
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const active = newSlot.operatingDays.includes(day.index);
                return (
                  <button
                    key={day.index}
                    type="button"
                    onClick={() =>
                      setNewSlot((prev) => ({
                        ...prev,
                        operatingDays: active
                          ? prev.operatingDays.filter((d) => d !== day.index)
                          : [...prev.operatingDays, day.index],
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                      active
                        ? "bg-[#062148] text-white"
                        : "bg-white text-slate-500 border border-slate-200"
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white text-xs font-black px-6 py-3 rounded-xl uppercase tracking-wider transition cursor-pointer"
            >
              + Add Departure Slot to Timetable
            </button>
          </form>
        </div>
      ) : activeMode === "refund" ? (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-slate-700 space-y-1.5">
            <p className="font-black text-[#062148] uppercase tracking-wider">
              Flight Refund Policy
            </p>
            <p>
              • Refunds follow the rules of your chosen package (Economy Saver,
              Standard Plus, or Business Flex) and airline ticketing status.
            </p>
            <p>
              • Enter your Booking ID and Payment Reference below to submit a
              refund request.
            </p>
          </div>

          {refundReceipt ? (
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                    Flight Refund Request Submitted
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
                Booking ID: <strong>{refundReceipt.bookingId}</strong> | Payment
                Ref: <strong>{refundReceipt.paymentRef}</strong>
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
                    Booking ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={refundReq.bookingId}
                    onChange={(e) =>
                      setRefundReq({ ...refundReq, bookingId: e.target.value })
                    }
                    placeholder="FLT-2026-XXXXX"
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
                    value={refundReq.paymentRef}
                    onChange={(e) =>
                      setRefundReq({ ...refundReq, paymentRef: e.target.value })
                    }
                    placeholder="Transaction / Paystack Reference"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Passenger Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={refundReq.email}
                    onChange={(e) =>
                      setRefundReq({ ...refundReq, email: e.target.value })
                    }
                    placeholder="passenger@domain.com"
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Refund Reason *
                  </label>
                  <select
                    value={refundReq.reason}
                    onChange={(e) =>
                      setRefundReq({ ...refundReq, reason: e.target.value })
                    }
                    className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                  >
                    <option value="Flight Cancelled / Schedule Change">
                      Flight Cancelled / Schedule Change
                    </option>
                    <option value="Travel Plans Changed">
                      Travel Plans Changed
                    </option>
                    <option value="Duplicate Booking Payment">
                      Duplicate Booking Payment
                    </option>
                    <option value="Visa Delayed / Postponed">
                      Visa Delayed / Postponed
                    </option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Refund Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={refundReq.notes}
                    onChange={(e) =>
                      setRefundReq({ ...refundReq, notes: e.target.value })
                    }
                    placeholder="Enter flight date or refund details..."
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
                  ? "SUBMITTING FLIGHT REFUND..."
                  : "SUBMIT FLIGHT REFUND REQUEST →"}
              </button>
            </form>
          )}
        </div>
      ) : flightReceipt ? (
        <div className="bg-slate-50 rounded-[32px] p-6 sm:p-8 border-2 border-emerald-500 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-black">
                Confirmed Airline E-Ticket & Payment Receipt
              </span>
              <h4 className="text-2xl font-black text-[#062148] uppercase">
                {flightReceipt.ticketNumber} • {flightReceipt.bookingId}
              </h4>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-4 py-1.5 rounded-full">
              PAID & E-TICKETED ✓
            </span>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
            <div>
              <span className="font-black text-[#062148] uppercase tracking-wider block">
                ✉️ Automatic E-Ticket Email Dispatch
              </span>
              <span className="text-slate-700">
                {flightReceipt.emailDeliveryNote ||
                  `E-Ticket & Payment Receipt automatically sent to ${flightReceipt.email}`}
              </span>
            </div>
            <span className="font-mono text-[11px] font-bold px-3 py-1 rounded-full bg-blue-600 text-white shrink-0 w-fit">
              {flightReceipt.emailDeliveryStatus || "DISPATCHED"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PASSENGER</span>
              <strong className="text-slate-900 uppercase">
                {flightReceipt.fullName}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">AIRPORTS</span>
              <strong className="text-slate-900">
                {flightReceipt.departureAirport} → {flightReceipt.arrivalAirport}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">DEPARTURE DATE & TIME</span>
              <strong className="text-slate-900">
                {flightReceipt.departureDate} ({flightReceipt.departureDayName}) •{" "}
                {flightReceipt.departureTime}
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">AIRLINE & FLIGHT</span>
              <strong className="text-amber-700">
                {flightReceipt.airline} ({flightReceipt.flightNo})
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">DISCOUNTED FARE PAID</span>
              <strong className="text-emerald-700">
                ${flightReceipt.totalOurFareUSD} (Saved $
                {flightReceipt.totalSavingsUSD})
              </strong>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-slate-400 block">PAYMENT REF</span>
              <strong className="text-blue-700 break-all">
                {flightReceipt.paymentRef}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => downloadFlightReceipt(flightReceipt)}
              className="flex-1 min-w-[200px] bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg cursor-pointer"
            >
              ⬇ Download Receipt
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition shadow-lg cursor-pointer"
            >
              🖨 Print E-Ticket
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
        <form onSubmit={handleFlightPayment} className="space-y-8">
          {/* STEP 1: COUNTRY YOU ARE IN, AIRPORTS, DESTINATION & DEPARTURE DATE */}
          <div className="bg-slate-50 p-6 rounded-[28px] border border-slate-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
                1. Your Country, Airports, Destination & Departure Date
              </h4>
              <span className="text-[11px] font-mono text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {bookingData.departureAirport} → {currentRoute.arrivalAirport}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Your Current Country (Origin) *
                </label>
                <select
                  name="originCountry"
                  value={bookingData.originCountry}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {ORIGIN_COUNTRIES.map((o) => (
                    <option key={o.country} value={o.country}>
                      {o.flag} {o.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Departure Airport ({currentOrigin.country}) *
                </label>
                <select
                  name="departureAirport"
                  value={bookingData.departureAirport}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {currentOrigin.airports.map((ap) => (
                    <option key={ap} value={ap}>
                      {ap}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Destination Country & Arrival Airport *
                </label>
                <select
                  name="destinationCountry"
                  value={bookingData.destinationCountry}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.country}>
                      {r.flag} {r.country} — {r.arrivalAirport}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Departure Date (Choose Your Travel Date) *
                </label>
                <input
                  type="date"
                  name="departureDate"
                  value={bookingData.departureDate}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
                {selectedDayInfo && currentSchedule && (
                  <p
                    className={`text-[11px] font-mono mt-1.5 font-bold ${
                      isScheduleOnSelectedDay
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {selectedDayInfo.fullName} •{" "}
                    {isScheduleOnSelectedDay
                      ? `${currentSchedule.flightNo} operates on ${selectedDayInfo.shortName}`
                      : `${currentSchedule.flightNo} operates ${formatDaysText(currentSchedule.operatingDays)}`}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Trip Type *
                </label>
                <select
                  name="tripType"
                  value={bookingData.tripType}
                  onChange={handleChange}
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                >
                  <option value="One Way">One Way</option>
                  <option value="Round Trip">Round Trip</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  Passengers *
                </label>
                <input
                  type="number"
                  min="1"
                  max="9"
                  name="passengers"
                  value={bookingData.passengers}
                  onChange={handleChange}
                  required
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 bg-white"
                />
              </div>
            </div>
          </div>

          {/* STEP 2: AIRLINE DEPARTURE TIMES & OPERATING DAYS FOR SELECTED ROUTE */}
          <div className="bg-[#062148] text-white p-6 sm:p-8 rounded-[28px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-block bg-[#b48629] text-[#062148] text-[10px] font-mono font-black uppercase tracking-widest px-3.5 py-1 rounded-full mb-2">
                  {bookingData.departureAirport} → {currentRoute.arrivalAirport}
                </span>
                <h4 className="text-xl sm:text-2xl font-black italic uppercase">
                  2. Airline Departure Times & Operating Days
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  Select a departure slot below. Editable anytime via Admin
                  Schedule.
                </p>
              </div>
              {currentSchedule && (
                <div className="text-left sm:text-right text-xs font-mono">
                  <span className="line-through text-slate-400 block">
                    Market Base: ${currentSchedule.marketFareUSD}
                  </span>
                  <span className="text-emerald-300 font-bold">
                    Our Base: ${currentSchedule.ourFareUSD}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableSchedules.map((slot) => {
                const isSelected = slot.id === currentSchedule?.id;
                const matchesSelectedDate = selectedDayInfo
                  ? (slot.operatingDays || []).includes(selectedDayInfo.dayIndex)
                  : true;
                const slotOurFare = Math.round(
                  slot.ourFareUSD * tripMultiplier
                );
                const slotMarketFare = Math.round(
                  slot.marketFareUSD * tripMultiplier
                );

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      setBookingData((prev) => ({
                        ...prev,
                        selectedScheduleId: slot.id,
                      }))
                    }
                    className={`text-left p-5 rounded-2xl border-2 transition cursor-pointer ${
                      isSelected
                        ? "bg-white text-[#062148] border-[#b48629] shadow-xl"
                        : "bg-white/[0.06] text-white border-white/15 hover:border-[#b48629]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold mb-2">
                      <span
                        className={
                          isSelected ? "text-[#b48629]" : "text-amber-300"
                        }
                      >
                        {slot.airline} • {slot.flightNo} • {slot.stops} •{" "}
                        {slot.duration}
                      </span>
                      <span
                        className={
                          isSelected ? "text-emerald-700" : "text-emerald-300"
                        }
                      >
                        {slot.seatsLeft} seats left
                      </span>
                    </div>

                    <div className="text-xl font-black tracking-tight">
                      Departs {slot.departureTime} → Arrives {slot.arrivalTime}
                    </div>

                    <div
                      className={`text-xs font-mono mt-2 ${
                        isSelected ? "text-slate-700" : "text-slate-200"
                      }`}
                    >
                      Days:{" "}
                      <strong>{formatDaysText(slot.operatingDays)}</strong>
                      {selectedDayInfo && (
                        <span className="ml-2">
                          {matchesSelectedDate
                            ? `(${selectedDayInfo.shortName} available)`
                            : `(Not on ${selectedDayInfo.shortName})`}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-current/10 flex items-center justify-between text-xs font-mono">
                      <span className="line-through opacity-70">
                        Market: ${slotMarketFare}
                      </span>
                      <span className="font-black text-sm">
                        Our Fare: ${slotOurFare}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: FLIGHT PACKAGES */}
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-[#062148]">
              3. Select Flight Package
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FARE_PACKAGES.map((pkg) => {
                const selected = pkg.id === currentPackage.id;
                return (
                  <div
                    key={pkg.id}
                    onClick={() =>
                      setBookingData((prev) => ({
                        ...prev,
                        selectedPackageId: pkg.id,
                      }))
                    }
                    className={`p-6 rounded-3xl border-2 transition cursor-pointer flex flex-col justify-between ${
                      selected
                        ? "border-[#062148] bg-amber-50/50 shadow-lg"
                        : "border-slate-200 bg-white hover:border-[#b48629]"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-lg font-black text-[#062148] uppercase">
                          {pkg.name}
                        </span>
                        <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-[#062148] text-white">
                          {pkg.badge}
                        </span>
                      </div>
                      <p className="text-xl font-black text-[#b48629]">
                        {pkg.addonUSD > 0
                          ? `+$${pkg.addonUSD}`
                          : "Included (Lowest Fare)"}
                      </p>
                      <p className="text-xs font-bold text-slate-700">
                        🧳 {pkg.baggage}
                      </p>
                      <p className="text-xs text-slate-600">💺 {pkg.seatRule}</p>
                      <p className="text-xs text-slate-600">
                        ↩ {pkg.refundRule}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 4: PASSENGER DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Passenger Full Name (As on Passport) *
              </label>
              <input
                type="text"
                name="fullName"
                value={bookingData.fullName}
                onChange={handleChange}
                required
                placeholder="FULL NAME"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 uppercase"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Email Address (Auto E-Ticket & Receipt) *
              </label>
              <input
                type="email"
                name="email"
                value={bookingData.email}
                onChange={handleChange}
                required
                placeholder="traveler@domain.com"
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
                value={bookingData.phone}
                onChange={handleChange}
                required
                placeholder="+234 800 000 0000"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Passport Number *
              </label>
              <input
                type="text"
                name="passportNumber"
                value={bookingData.passportNumber}
                onChange={handleChange}
                required
                placeholder="A00000000"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2 outline-none font-bold text-slate-800 uppercase"
              />
            </div>
          </div>

          {/* FARE COMPARISON & TOTAL */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1 text-xs font-mono">
              <p className="text-amber-300 uppercase font-bold">
                Our Discounted Portal Fare vs Market Fare
              </p>
              <p>
                {bookingData.departureAirport} → {currentRoute.arrivalAirport} •{" "}
                {bookingData.departureDate || "Select Date"} •{" "}
                {currentSchedule?.departureTime} ({currentSchedule?.flightNo})
              </p>
              <p className="text-emerald-300">
                Standard Market Total: ${totalMarketUSD} → You Save $
                {totalSavingsUSD}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="block text-[10px] font-mono uppercase text-slate-400">
                Our Total Fare ({passengerCount} pax)
              </span>
              <span className="text-2xl font-black text-amber-400">
                ${totalOurFareUSD}
              </span>
              <span className="block text-xs font-mono text-slate-300">
                ₦{totalFareNGN.toLocaleString()}
              </span>
            </div>
          </div>

          <label className="flex items-start gap-3 text-xs font-bold text-slate-700 cursor-pointer bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
            <input
              type="checkbox"
              name="termsAgreed"
              checked={bookingData.termsAgreed}
              onChange={handleChange}
              required
              className="accent-[#062148] h-4 w-4 mt-0.5"
            />
            <span>
              I confirm my airports, departure date, departure time, flight
              package, automatic email e-ticket delivery, and refund terms.
            </span>
          </label>

          <button
            type="submit"
            disabled={submittingFlight}
            className={`w-full py-5 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider transition shadow-xl cursor-pointer ${
              submittingFlight
                ? "bg-slate-400 text-white cursor-not-allowed"
                : "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white"
            }`}
          >
            {submittingFlight
              ? "INITIALIZING FLIGHT PAYMENT..."
              : `PAY LOW FARE & AUTO-SEND E-TICKET ($${totalOurFareUSD}) →`}
          </button>
        </form>
      )}
    </div>
  );
}