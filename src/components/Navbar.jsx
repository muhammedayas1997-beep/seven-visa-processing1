"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Navbar({ onOpenPortal }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleApplicationsClick = (e) => {
    if (typeof onOpenPortal === "function") {
      e.preventDefault();
      setIsMenuOpen(false);
      onOpenPortal("fresh-apply");
    } else {
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className="bg-white border-b-2 border-[#b48629] py-3 px-6 md:px-8 sticky top-0 z-[100] shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* LOGO SECTION */}
        <Link
          href="/"
          className="flex items-center space-x-3 group cursor-pointer"
        >
          <div className="h-14 w-14 flex items-center justify-center overflow-hidden relative">
            <Image
              src="/assets/logo.png"
              alt="Seven Visa Processing Logo"
              fill
              sizes="56px"
              priority
              className="object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          <div className="flex flex-col">
            <span className="text-2xl font-black text-[#062148] tracking-tighter leading-none uppercase">
              Seven Visa
            </span>
            <span className="text-[10px] font-black text-[#b48629] tracking-[0.2em] uppercase leading-none mt-1">
              Processing
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION LINKS */}
        <div className="hidden md:flex items-center space-x-8 font-black text-[#062148] text-sm uppercase">
          <Link
            href="/"
            className="hover:text-[#b48629] transition-colors relative group"
          >
            Home
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#b48629] transition-all group-hover:w-full"></span>
          </Link>

          <Link
            href="#study-abroad"
            className="hover:text-[#b48629] transition-colors relative group"
          >
            Study Abroad
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#b48629] transition-all group-hover:w-full"></span>
          </Link>

          <Link
            href="#portal"
            onClick={handleApplicationsClick}
            className="hover:text-[#b48629] transition-colors relative group"
          >
            Applications
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#b48629] transition-all group-hover:w-full"></span>
          </Link>

          <Link
            href="#about-terms-privacy"
            className="hover:text-[#b48629] transition-colors relative group"
          >
            About & Terms
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#b48629] transition-all group-hover:w-full"></span>
          </Link>

          <Link
            href="/login"
            className="bg-[#062148] text-white px-7 py-3 rounded-xl hover:bg-[#b48629] hover:text-[#062148] transition-all shadow-lg active:scale-95 flex items-center gap-2 uppercase font-black text-xs tracking-wider cursor-pointer"
          >
            <span>Portal Login</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
              />
            </svg>
          </Link>
        </div>

        {/* MOBILE MENU ICON */}
        <div
          className="md:hidden bg-slate-50 p-2 rounded-lg text-[#062148] cursor-pointer hover:bg-amber-50 transition-colors"
          onClick={toggleMenu}
        >
          {isMenuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          )}
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-[100%] left-0 w-full bg-white border-b-4 border-[#062148] shadow-2xl flex flex-col p-6 space-y-4 animate-in slide-in-from-top duration-300">
          <Link
            href="/"
            onClick={toggleMenu}
            className="text-[#062148] font-black uppercase text-lg border-b border-slate-100 pb-2 hover:text-[#b48629]"
          >
            Home
          </Link>
          <Link
            href="#study-abroad"
            onClick={toggleMenu}
            className="text-[#062148] font-black uppercase text-lg border-b border-slate-100 pb-2 hover:text-[#b48629]"
          >
            Study Abroad
          </Link>
          <Link
            href="#portal"
            onClick={handleApplicationsClick}
            className="text-[#062148] font-black uppercase text-lg border-b border-slate-100 pb-2 hover:text-[#b48629]"
          >
            Applications
          </Link>
          <Link
            href="#about-terms-privacy"
            onClick={toggleMenu}
            className="text-[#062148] font-black uppercase text-lg border-b border-slate-100 pb-2 hover:text-[#b48629]"
          >
            About & Terms
          </Link>
          <Link
            href="/login"
            onClick={toggleMenu}
            className="bg-[#062148] text-white text-center py-4 rounded-xl font-black uppercase shadow-lg active:scale-95 hover:bg-[#b48629] hover:text-[#062148] transition-colors cursor-pointer"
          >
            Portal Login (User / Admin)
          </Link>
        </div>
      )}
    </nav>
  );
}