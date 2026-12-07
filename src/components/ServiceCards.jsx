"use client";
import React, { useState } from "react";

const SERVICE_CARDS = [
  {
    id: "work-visa",
    badge: "EMPLOYMENT TRACK",
    title: "WORK VISA & JOB PLACEMENT",
    summary:
      "Overseas job placement, work visa processing, 25% direct payment, 100% job guarantee, and structured passport & employer handover terms.",
    ctaLabel: "WORK VISA FORM →",
    targetSectionId: "work-visa-section",
    theme: {
      cardBg: "bg-white border-2 border-[#062148] text-slate-900 shadow-xl",
      badgeClass: "bg-[#062148] text-white",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-slate-100 hover:bg-amber-100 text-[#062148] border border-slate-300",
      panelBg: "bg-slate-50 border border-slate-200 text-slate-700",
      primaryBtnClass:
        "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white",
    },
    detailsHeading:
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
          "All personal, passport, health, criminal-record, and background information provided must be completely truthful, accurate, and consistent with a valid International Passport.",
          "Any false declaration, forged document, or concealment of material facts may result in file cancellation, rejection, or suspension of processing.",
          "Applicants must be medically fit for international travel and employment, comply with destination immigration and labor laws, and follow all instructions and schedules provided by our team.",
        ],
      },
    ],
  },
  {
    id: "scholarship",
    badge: "SCHOLARSHIPS",
    title: "FIRST DEGREE & MASTER'S",
    summary:
      "Scholarship universities for First Degree and Master's, country & school processing fees, instant receipt, and refund support.",
    ctaLabel: "OPEN SCHOLARSHIPS →",
    targetSectionId: "study-visa-section",
    theme: {
      cardBg:
        "bg-[#062148] border-2 border-[#062148] text-white shadow-2xl",
      badgeClass: "bg-[#b48629] text-[#062148]",
      titleClass: "text-white",
      summaryClass: "text-slate-200",
      toggleBtnClass:
        "bg-white/10 hover:bg-white/20 text-amber-300 border border-white/20",
      panelBg: "bg-[#041733] border border-white/15 text-slate-200",
      primaryBtnClass:
        "bg-[#b48629] hover:bg-amber-300 text-[#062148]",
    },
    detailsHeading:
      "First Degree & Master's Scholarships — Full Rules, Conditions, Tuition & Admission Terms",
    sections: [
      {
        heading: "1. Degree Track, Country, Scholarship University & Course Selection",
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
    targetSectionId: "visit-visa-section",
    theme: {
      cardBg: "bg-white border-2 border-slate-200 text-slate-900 shadow-xl",
      badgeClass: "bg-slate-100 text-slate-700",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-slate-100 hover:bg-amber-100 text-[#062148] border border-slate-300",
      panelBg: "bg-slate-50 border border-slate-200 text-slate-700",
      primaryBtnClass:
        "bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white",
    },
    detailsHeading:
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
    badge: "AIRLINE & TICKETING",
    title: "FLIGHT BOOKING & TICKETS",
    summary:
      "Low-fare worldwide flight booking, departure schedules, airline packages, instant receipts, and refund support.",
    ctaLabel: "BOOK FLIGHT ✈ →",
    targetSectionId: "flight-booking-section",
    theme: {
      cardBg:
        "bg-[#fffdf5] border-2 border-amber-200 text-slate-900 shadow-xl",
      badgeClass: "bg-amber-100 text-[#062148]",
      titleClass: "text-[#062148]",
      summaryClass: "text-slate-600",
      toggleBtnClass:
        "bg-amber-100 hover:bg-amber-200 text-[#062148] border border-amber-300",
      panelBg: "bg-white border border-amber-200 text-slate-700",
      primaryBtnClass:
        "bg-[#b48629] hover:bg-[#062148] hover:text-white text-[#062148]",
    },
    detailsHeading:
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

export default function ServiceCards({ onSelectService }) {
  const [expandedCardId, setExpandedCardId] = useState(null);

  const toggleDetails = (cardId) => {
    setExpandedCardId((prev) => (prev === cardId ? null : cardId));
  };

  const handleActionClick = (card) => {
    if (typeof onSelectService === "function") {
      onSelectService(card.id);
    }
    if (typeof document !== "undefined" && card.targetSectionId) {
      const el = document.getElementById(card.targetSectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
        {SERVICE_CARDS.map((card) => {
          const isExpanded = expandedCardId === card.id;

          return (
            <div
              key={card.id}
              className={`rounded-[32px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${card.theme.cardBg}`}
            >
              <div className="space-y-4">
                <span
                  className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-[10px] font-mono font-black uppercase tracking-widest ${card.theme.badgeClass}`}
                >
                  {card.badge}
                </span>

                <h3
                  className={`text-xl sm:text-2xl font-black uppercase italic leading-tight tracking-tight ${card.theme.titleClass}`}
                >
                  {card.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed ${card.theme.summaryClass}`}
                >
                  {card.summary}
                </p>

                {/* Clickable button on the card to expand full rules, conditions & process before opening form */}
                <button
                  type="button"
                  onClick={() => toggleDetails(card.id)}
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
                    className={`rounded-2xl p-4 space-y-4 text-xs leading-relaxed max-h-[460px] overflow-y-auto ${card.theme.panelBg}`}
                  >
                    <p className="font-black uppercase tracking-wide text-[11px] border-b border-current/15 pb-2">
                      {card.detailsHeading}
                    </p>

                    {card.sections.map((sec) => (
                      <div key={sec.heading} className="space-y-1.5">
                        <h4 className="font-black text-[11px] uppercase tracking-wide">
                          {sec.heading}
                        </h4>
                        <ul className="list-disc pl-4 space-y-1.5">
                          {sec.points.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => handleActionClick(card)}
                  className={`w-full py-4 px-5 rounded-2xl font-black text-xs uppercase tracking-widest transition shadow-lg cursor-pointer ${card.theme.primaryBtnClass}`}
                >
                  {card.ctaLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}