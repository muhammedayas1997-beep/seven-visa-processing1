import React from "react";
import Navbar from "../../components/Navbar";

export default function ServicesPage() {
  const allServices = [
    {
      title: "Hajj & Umrah",
      desc: "Reliable and seamless arrangements for your spiritual journey.",
    },
    {
      title: "Air & Sea Cargo",
      desc: "Efficient shipping and freight forwarding services from anywhere in the world.",
    },
    {
      title: "Citizenship by Investment",
      desc: "Acquire secondary citizenship and powerful passports through strategic investments.",
    },
    {
      title: "Holiday Packages",
      desc: "Curated premium vacation packages to the world's most beautiful destinations.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="py-20 px-6 container mx-auto">
        <h1 className="text-4xl font-black text-[#062148] border-b-4 border-[#b48629] inline-block mb-10 italic">
          OUR SERVICES
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {allServices.map((s, i) => (
            <div
              key={i}
              className="p-10 bg-gray-50 rounded-3xl border-2 border-transparent hover:border-[#062148] transition-all group"
            >
              <h3 className="text-2xl font-black text-[#062148] group-hover:text-[#b48629] mb-2">
                {s.title}
              </h3>
              <p className="text-gray-600 font-medium">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
