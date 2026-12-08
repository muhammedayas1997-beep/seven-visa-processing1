"use client";
import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "../lib/firebase";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export default function Navbar({ onOpenPortal }) {
  const router = useRouter();
  const auth = useMemo(() => getAuth(), []);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Unified Login State ('user' | 'admin')
  const [loginRole, setLoginRole] = useState("user");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [submittingLogin, setSubmittingLogin] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const openUnifiedLogin = (role = "user") => {
    setIsMenuOpen(false);
    setLoginRole(role);
    setLoginError("");
    setPassword("");
    setIsLoginModalOpen(true);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsLoginModalOpen(false);
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleUnifiedLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    if (!cleanId || !cleanPass) {
      setLoginError("Please enter your login ID/email and password.");
      return;
    }

    setSubmittingLogin(true);

    try {
      if (loginRole === "admin") {
        const cleanEmail = cleanId.toLowerCase();
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
        const userSnap = await getDoc(doc(db, "users", cred.user.uid));

        if (!userSnap.exists() || userSnap.data()?.role !== "admin") {
          await signOut(auth);
          setLoginError(
            "Wannan asusun ba shi da izinin Admin (role: admin) a Firestore users collection."
          );
          setSubmittingLogin(false);
          return;
        }

        if (typeof window !== "undefined") {
          sessionStorage.setItem("sevenvisa_admin_session", "authenticated");
          sessionStorage.setItem("sevenvisa_admin_email", cleanEmail);
          sessionStorage.setItem("sevenvisa_admin_uid", cred.user.uid);
        }

        setIsLoginModalOpen(false);
        router.push("/admin/portal");
        return;
      }

      // Standard Applicant / User Portal Login
      if (typeof window !== "undefined") {
        sessionStorage.setItem("sevenvisa_portal_user_id", cleanId.toLowerCase());
        sessionStorage.setItem("sevenvisa_portal_user_pass", cleanPass);
      }

      setIsLoginModalOpen(false);
      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setLoginError(
        loginRole === "admin"
          ? "Firebase Admin sign-in failed. Check your admin email and password."
          : "Unable to sign in right now. Please try again."
      );
    } finally {
      setSubmittingLogin(false);
    }
  };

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
    <>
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

            <button
              type="button"
              onClick={() => openUnifiedLogin("user")}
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
            </button>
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
            <button
              type="button"
              onClick={() => openUnifiedLogin("user")}
              className="bg-[#062148] text-white text-center py-4 rounded-xl font-black uppercase shadow-lg active:scale-95 hover:bg-[#b48629] hover:text-[#062148] transition-colors cursor-pointer"
            >
              Portal Login (User / Admin)
            </button>
          </div>
        )}
      </nav>

      {/* --- UNIFIED LOGIN PORTAL MODAL (SINGLE GATEWAY FOR USER & ADMIN) --- */}
      {isLoginModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
          onClick={() => setIsLoginModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-[36px] p-7 sm:p-9 shadow-2xl border-t-[10px] border-[#b48629] space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
                  Seven Visa Processing • Single Portal Gateway
                </span>
                <h2 className="text-2xl font-black text-[#062148] uppercase italic mt-0.5">
                  Portal Sign In
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  One login gateway for applicants/users and administrators.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsLoginModalOpen(false)}
                className="bg-slate-100 hover:bg-red-600 text-slate-700 hover:text-white w-9 h-9 rounded-full font-black text-sm flex items-center justify-center transition cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Role Switcher inside the Single Portal */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setLoginRole("user");
                  setLoginError("");
                  setPassword("");
                }}
                className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  loginRole === "user"
                    ? "bg-[#062148] text-white shadow"
                    : "text-slate-600 hover:text-[#062148]"
                }`}
              >
                Applicant / User
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginRole("admin");
                  setLoginError("");
                  setPassword("");
                }}
                className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  loginRole === "admin"
                    ? "bg-[#b48629] text-[#062148] shadow"
                    : "text-slate-600 hover:text-[#062148]"
                }`}
              >
                Admin
              </button>
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3.5 rounded-2xl">
                {loginError}
              </div>
            )}

            <form onSubmit={handleUnifiedLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  {loginRole === "admin"
                    ? "Firebase Admin Email *"
                    : "Application ID or Email *"}
                </label>
                <input
                  type={loginRole === "admin" ? "email" : "text"}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    loginRole === "admin"
                      ? "ayas@sevenvisaprocessing.com"
                      : "e.g. APP-2026-001 or user@email.com"
                  }
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                  {loginRole === "admin"
                    ? "Firebase Admin Password *"
                    : "Portal Password *"}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    loginRole === "admin"
                      ? "Enter Firebase password"
                      : "Enter your password"
                  }
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLogin}
                className="w-full py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] disabled:bg-slate-400 text-white transition shadow-xl cursor-pointer"
              >
                {submittingLogin
                  ? "VERIFYING ADMIN..."
                  : loginRole === "admin"
                  ? "SIGN IN TO ADMIN DASHBOARD →"
                  : "SIGN IN TO APPLICANT PORTAL →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}