"use client";
import React, { useState } from "react";

const initialComments = [
  {
    id: 1,
    name: "Musa Ibrahim",
    location: "Kano, Nigeria",
    text: "Working with the team made my UK work visa and flight booking smooth, clear, and transparent from day one.",
    reply: "Thank you Musa! Wishing you every success on your UK journey.",
  },
  {
    id: 2,
    name: "Chinedu Okafor",
    location: "Enugu, Nigeria",
    text: "Very straightforward process. My Canada work permit and low-fare flight ticket were handled without stress.",
    reply: "We appreciate your trust, Chinedu. Safe travels to Canada!",
  },
  {
    id: 3,
    name: "Oluwaseun Adeyemi",
    location: "Lagos, Nigeria",
    text: "Great support for my UK visit visa and flight schedule. Everything was well-coordinated and honest.",
    reply: "Thank you Oluwaseun! Enjoy your trip and let us know if you need more help.",
  },
  {
    id: 4,
    name: "Fatima Yusuf",
    location: "Kaduna, Nigeria",
    text: "Professional guidance throughout my study and travel documentation. The team kept me updated at every stage.",
    reply: "Wishing you outstanding success in your studies, Fatima!",
  },
  {
    id: 5,
    name: "Ngozi Eze",
    location: "Onitsha, Nigeria",
    text: "I got clear information on requirements and flight options before paying. No hidden surprises at all.",
    reply: "Transparency is core to what we do, Ngozi. Thank you!",
  },
  {
    id: 6,
    name: "Adeola Ogunleye",
    location: "Ibadan, Nigeria",
    text: "Booked my Dubai flight at a great rate and received my confirmation details right away.",
    reply: "Safe flight to Dubai, Adeola! We value your business.",
  },
  {
    id: 7,
    name: "Abba Mohammed",
    location: "Abuja, Nigeria",
    text: "Reliable service for both visa processing and flight reservations. Everything went according to plan.",
    reply: "Thank you Abba! Wishing you smooth travels ahead.",
  },
  {
    id: 8,
    name: "Ifeanyi Nwosu",
    location: "Owerri, Nigeria",
    text: "The step-by-step guidance made my application easy to follow and saved me a lot of time.",
    reply: "Glad we could make the process clear for you, Ifeanyi!",
  },
  {
    id: 9,
    name: "Bukola Ajayi",
    location: "Abeokuta, Nigeria",
    text: "Courteous staff and prompt responses whenever I had questions about my travel dates.",
    reply: "Thank you Bukola! Always happy to assist.",
  },
  {
    id: 10,
    name: "Zainab Aliyu",
    location: "Sokoto, Nigeria",
    text: "A very dependable service for international travel and visa coordination. I will gladly recommend them.",
    reply: "Alhamdulillah, Zainab. Safe travels always!",
  },
  {
    id: 11,
    name: "Emeka Chukwu",
    location: "Asaba, Nigeria",
    text: "From document checklist to departure planning, the support was steady and well-organized.",
    reply: "Thank you Emeka! Wishing you the best abroad.",
  },
  {
    id: 12,
    name: "Tunde Bakare",
    location: "Akure, Nigeria",
    text: "Good flight pricing and clear schedule options. Booking took just a few minutes.",
    reply: "We are glad you found a convenient schedule, Tunde!",
  },
  {
    id: 13,
    name: "Umar Faruk",
    location: "Katsina, Nigeria",
    text: "Clear communication and honest expectations regarding timelines and visa requirements.",
    reply: "Thank you Umar! Wishing you success ahead.",
  },
  {
    id: 14,
    name: "Chinelo Ugwu",
    location: "Nsukka, Nigeria",
    text: "Helpful advice on visit visa preparation and flight dates. Everything felt structured and safe.",
    reply: "Thank you Chinelo! Enjoy your upcoming travel.",
  },
  {
    id: 15,
    name: "Folake Williams",
    location: "Surulere, Lagos",
    text: "Smooth experience from start to finish. My e-ticket and booking details arrived cleanly.",
    reply: "Thank you Folake! We look forward to serving you again.",
  },
  {
    id: 16,
    name: "Aisha Bello",
    location: "Gombe, Nigeria",
    text: "Patient team that answered all my questions before I submitted my application.",
    reply: "Your peace of mind matters to us, Aisha. Thank you!",
  },
  {
    id: 17,
    name: "Kelechi Obi",
    location: "Umuahia, Nigeria",
    text: "Solid work visa support and clear breakdown of what is required at each step.",
    reply: "Thank you Kelechi! Wishing you a rewarding career overseas.",
  },
  {
    id: 18,
    name: "Yemi Balogun",
    location: "Ilorin, Nigeria",
    text: "Convenient flight options and fair fares compared to what I saw elsewhere.",
    reply: "We work hard to keep fares competitive, Yemi. Thank you!",
  },
  {
    id: 19,
    name: "Suleiman Danladi",
    location: "Bauchi, Nigeria",
    text: "Straightforward guidance on overseas work opportunities and travel preparation.",
    reply: "Best of luck on your journey, Suleiman!",
  },
  {
    id: 20,
    name: "Chidinma Okeke",
    location: "Awka, Nigeria",
    text: "Very responsive and organized. My travel documents and itinerary were handled professionally.",
    reply: "Thank you Chidinma! Safe travels to you.",
  },
  {
    id: 21,
    name: "Gbenga Adeleke",
    location: "Osogbo, Nigeria",
    text: "Easy portal to use and clear package choices when booking flights.",
    reply: "Thank you Gbenga! Safe and pleasant travels.",
  },
  {
    id: 22,
    name: "Maryam Hassan",
    location: "Jigawa, Nigeria",
    text: "Honest service with zero confusion about fees or timelines.",
    reply: "Integrity is our standard, Maryam. Thank you!",
  },
  {
    id: 23,
    name: "Obinna Nnamdi",
    location: "Port Harcourt, Nigeria",
    text: "Great coordination for my international trip. Everything was delivered as promised.",
    reply: "Thank you Obinna! Wishing you great success.",
  },
  {
    id: 24,
    name: "Halima Sani",
    location: "Niger State, Nigeria",
    text: "Supportive team that guided me through every step of my application calmly.",
    reply: "Thank you Halima! Wishing you safe travels.",
  },
  {
    id: 25,
    name: "Damilola Peters",
    location: "Lekki, Lagos",
    text: "Fast booking flow and helpful travel support whenever I needed clarification.",
    reply: "Thank you Damilola! We appreciate your feedback.",
  },
  {
    id: 26,
    name: "Kwame Mensah",
    location: "Accra, Ghana",
    text: "Booked a regional and international flight connection smoothly. Clear schedules and fair rates.",
    reply: "Medaase, Kwame! Safe travels from Accra.",
  },
  {
    id: 27,
    name: "Akosua Boateng",
    location: "Kumasi, Ghana",
    text: "Very helpful assistance with visit visa planning and flight timing options.",
    reply: "Thank you Akosua! Wishing you a wonderful trip.",
  },
  {
    id: 28,
    name: "Wanjiku Kamau",
    location: "Nairobi, Kenya",
    text: "Clean booking experience and transparent fare comparison. Very easy to navigate.",
    reply: "Asante, Wanjiku! Safe travels to you.",
  },
  {
    id: 29,
    name: "Brian Ochieng",
    location: "Mombasa, Kenya",
    text: "Reliable travel and visa coordination across borders with clear communication.",
    reply: "Thank you Brian! Wishing you smooth journeys ahead.",
  },
  {
    id: 30,
    name: "Thabo Mokoena",
    location: "Johannesburg, South Africa",
    text: "Straightforward flight options and clear package rules. Everything worked as expected.",
    reply: "Thank you Thabo! Safe travels from Johannesburg.",
  },
  {
    id: 31,
    name: "Zanele Dlamini",
    location: "Cape Town, South Africa",
    text: "Great support with travel itinerary planning and prompt confirmation details.",
    reply: "Thank you Zanele! Enjoy your upcoming trip.",
  },
  {
    id: 32,
    name: "Karim Hassan",
    location: "Cairo, Egypt",
    text: "Smooth coordination for international travel and clear schedule details.",
    reply: "Shukran, Karim! Wishing you safe and pleasant travels.",
  },
  {
    id: 33,
    name: "Nour El-Din Mansour",
    location: "Alexandria, Egypt",
    text: "Helpful and organized service for cross-border travel and booking.",
    reply: "Thank you Nour! We appreciate your trust.",
  },
  {
    id: 34,
    name: "David Mukasa",
    location: "Kampala, Uganda",
    text: "Easy to select departure times and compare fare packages before paying.",
    reply: "Webale, David! Wishing you safe travels.",
  },
  {
    id: 35,
    name: "Abebe Bikila",
    location: "Addis Ababa, Ethiopia",
    text: "Clear schedule information and dependable support for international routes.",
    reply: "Thank you Abebe! Safe travels to you.",
  },
  {
    id: 36,
    name: "Diane Uwimana",
    location: "Kigali, Rwanda",
    text: "Well-structured process and quick responses to my travel questions.",
    reply: "Murakoze, Diane! Wishing you a smooth journey.",
  },
  {
    id: 37,
    name: "Juma Mwinyi",
    location: "Dar es Salaam, Tanzania",
    text: "Good flight choices and transparent pricing without hidden add-ons.",
    reply: "Asante sana, Juma! Safe travels ahead.",
  },
  {
    id: 38,
    name: "Moussa Diallo",
    location: "Dakar, Senegal",
    text: "Clear guidance on travel requirements and convenient flight schedules.",
    reply: "Merci, Moussa! Wishing you safe and successful travels.",
  },
  {
    id: 39,
    name: "Jean-Paul Ndongo",
    location: "Douala, Cameroon",
    text: "Practical and reliable booking flow with clear receipt details.",
    reply: "Merci, Jean-Paul! Safe travels from Douala.",
  },
  {
    id: 40,
    name: "Chanda Banda",
    location: "Lusaka, Zambia",
    text: "Smooth travel planning experience with helpful customer support.",
    reply: "Thank you Chanda! Wishing you a great trip.",
  },
  {
    id: 41,
    name: "Youssef El-Amrani",
    location: "Casablanca, Morocco",
    text: "Clear flight times and easy selection of fare tiers and travel dates.",
    reply: "Shukran, Youssef! Safe travels ahead.",
  },
  {
    id: 42,
    name: "Grace Mensah-Bonsu",
    location: "Tema, Ghana",
    text: "Very organized service that made my international travel preparation stress-free.",
    reply: "Thank you Grace! Wishing you smooth travels.",
  },
  {
    id: 43,
    name: "Samuel Kiprop",
    location: "Eldoret, Kenya",
    text: "Dependable support and clear travel information from start to finish.",
    reply: "Thank you Samuel! Safe travels to you.",
  },
  {
    id: 44,
    name: "Lindiwe Khumalo",
    location: "Durban, South Africa",
    text: "Clear package terms and easy-to-follow booking steps.",
    reply: "Thank you Lindiwe! Enjoy your travels.",
  },
  {
    id: 45,
    name: "Aarav Sharma",
    location: "New Delhi, India",
    text: "Very clear flight schedules, baggage rules, and instant booking confirmation for my international trip.",
    reply: "Namaste, Aarav! Wishing you a smooth and safe journey.",
  },
  {
    id: 46,
    name: "Priya Nair",
    location: "Bengaluru, India",
    text: "Well-organized travel and visa guidance with transparent fare details and quick responses.",
    reply: "Thank you Priya! Safe travels to you.",
  },
  {
    id: 47,
    name: "Rohan Verma",
    location: "Mumbai, India",
    text: "Smooth booking flow and helpful support when coordinating my travel dates and flight options.",
    reply: "Thank you Rohan! Wishing you great success on your trip.",
  },
  {
    id: 48,
    name: "Ananya Iyer",
    location: "Chennai, India",
    text: "Clear requirements checklist and straightforward process from application to ticket confirmation.",
    reply: "Thank you Ananya! We appreciate your feedback.",
  },
  {
    id: 49,
    name: "Vikram Singh",
    location: "Hyderabad, India",
    text: "Reliable international travel support with clear communication and fair fare options.",
    reply: "Thank you Vikram! Safe travels ahead.",
  },
  {
    id: 50,
    name: "Meera Patel",
    location: "Ahmedabad, India",
    text: "Easy to review schedules, choose a fare package, and get clear confirmation details right away.",
    reply: "Thank you Meera! Wishing you safe and pleasant travels.",
  },
];

export default function Testimonials() {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState({ name: "", text: "" });
  const [adminReply, setAdminReply] = useState({ id: null, text: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newComment.name && newComment.text) {
      const addedComment = {
        id: Date.now(),
        name: newComment.name,
        location: "Verified Traveler",
        text: newComment.text,
        reply: null,
      };
      setComments([addedComment, ...comments]);
      setNewComment({ name: "", text: "" });
    }
  };

  const handleAdminSubmitReply = (id) => {
    if (!adminReply.text) return;
    setComments(
      comments.map((c) => (c.id === id ? { ...c, reply: adminReply.text } : c)),
    );
    setAdminReply({ id: null, text: "" });
  };

  return (
    <section className="py-24 bg-gray-50 px-6 md:px-8">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-4xl font-black text-[#062148] uppercase tracking-tight">
            Client Feedback & Discussions
          </h3>
          <div className="w-20 h-2 bg-[#b48629] mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* --- LEFT: FORM FOR WRITING COMMENTS --- */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-[30px] shadow-xl border-b-8 border-[#b48629] sticky top-10">
              <h4 className="text-xl font-black text-[#062148] mb-6 uppercase tracking-wide">
                Leave a Comment
              </h4>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Full Name"
                  className="w-full p-4 rounded-xl bg-slate-50 border-2 border-slate-100 focus:border-[#b48629] focus:bg-white outline-none font-bold text-slate-700 transition-all text-sm"
                  value={newComment.name}
                  onChange={(e) =>
                    setNewComment({ ...newComment, name: e.target.value })
                  }
                />
                <textarea
                  placeholder="Share your experience with our visa and flight booking services..."
                  className="w-full p-4 rounded-xl bg-slate-50 border-2 border-slate-100 focus:border-[#b48629] focus:bg-white outline-none font-bold text-slate-700 h-32 transition-all resize-none text-sm"
                  value={newComment.text}
                  onChange={(e) =>
                    setNewComment({ ...newComment, text: e.target.value })
                  }
                ></textarea>
                <button className="w-full bg-[#062148] text-white py-4 rounded-xl font-black uppercase hover:bg-[#b48629] transition-colors shadow-lg tracking-wider text-xs cursor-pointer">
                  Post Comment
                </button>
              </form>
            </div>
          </div>

          {/* --- RIGHT: SCROLLABLE COMMENT BOX --- */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-[32px] shadow-xl border border-slate-100 overflow-hidden">
              <div className="bg-[#062148] p-6">
                <h4 className="text-white font-black uppercase tracking-widest flex items-center gap-3 text-sm">
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  Live Discussions ({comments.length})
                </h4>
              </div>

              {/* Scroll Container */}
              <div className="h-[600px] overflow-y-auto p-8 space-y-8 scrollbar-thin scrollbar-thumb-amber-600 scrollbar-track-slate-50">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="border-b border-slate-100 pb-8 last:border-0"
                  >
                    {/* User Comment */}
                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-[#b48629] font-black border border-amber-100 flex-shrink-0 text-md">
                        {c.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-2 gap-2">
                          <h4 className="font-black text-[#062148] uppercase text-xs tracking-wide">
                            {c.name}
                          </h4>
                          <span className="text-[9px] font-black text-[#b48629] uppercase bg-amber-50 border border-amber-100/50 px-2 py-1 rounded-md tracking-wider">
                            {c.location}
                          </span>
                        </div>
                        <p className="text-slate-600 font-medium text-sm leading-relaxed bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100/50">
                          {c.text}
                        </p>

                        {/* Admin Action */}
                        <div className="mt-3 flex items-center gap-4">
                          {!c.reply && (
                            <button
                              type="button"
                              onClick={() =>
                                setAdminReply({ id: c.id, text: "" })
                              }
                              className="text-[10px] font-black text-blue-600 hover:text-[#b48629] uppercase tracking-wider transition cursor-pointer"
                            >
                              [ Admin Reply ]
                            </button>
                          )}
                        </div>

                        {/* Admin Reply Input Area */}
                        {adminReply.id === c.id && (
                          <div className="mt-4 bg-amber-50/50 p-4 rounded-2xl border-2 border-dashed border-[#b48629]/30">
                            <textarea
                              className="w-full p-3 rounded-xl border border-slate-100 outline-none text-sm font-bold text-[#062148] bg-white shadow-sm h-20 resize-none"
                              placeholder="Write administrative response..."
                              value={adminReply.text}
                              onChange={(e) =>
                                setAdminReply({
                                  ...adminReply,
                                  text: e.target.value,
                                })
                              }
                            ></textarea>
                            <div className="flex justify-end gap-2 mt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setAdminReply({ id: null, text: "" })
                                }
                                className="px-3 py-1 text-[10px] font-black text-slate-400 uppercase tracking-wider cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdminSubmitReply(c.id)}
                                className="px-4 py-1.5 bg-[#b48629] hover:bg-[#062148] text-white text-[10px] font-black rounded-lg uppercase tracking-wider transition-colors cursor-pointer"
                              >
                                Send Reply
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Display Admin Reply */}
                        {c.reply && (
                          <div className="flex gap-3 items-start mt-4 ml-4 lg:ml-8 animate-in slide-in-from-top-2 duration-200">
                            <div className="w-8 h-8 rounded-xl bg-[#062148] flex items-center justify-center text-white font-black text-[10px] flex-shrink-0">
                              AG
                            </div>
                            <div className="flex-1 bg-sky-50/40 p-4 rounded-2xl rounded-tl-none border-l-4 border-[#062148] shadow-sm">
                              <h5 className="font-black text-[#062148] uppercase text-[9px] mb-1 flex items-center gap-1.5 tracking-wider">
                                Management Reply{" "}
                                <span className="text-emerald-500">✓</span>
                              </h5>
                              <p className="text-[#062148] font-bold text-xs italic leading-relaxed">
                                {c.reply}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}