"use client";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "../../lib/firebase";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import Navbar from "../../components/Navbar";

export default function UnifiedLoginPage() {
  const router = useRouter();
  const auth = useMemo(() => getAuth(db.app), []);

  // 'user' for Applicant/User (email as loginUser + password) | 'admin' for Firebase Admin
  const [role, setRole] = useState("user");
  const [loginUser, setLoginUser] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const presetEmail = params.get("email");
    const presetRole = params.get("role");
    if (presetRole === "admin" || presetRole === "user") {
      setRole(presetRole);
    }
    if (presetEmail) {
      setLoginUser(presetEmail);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const cleanUser = loginUser.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      setErrorMsg(
        role === "admin"
          ? "Please enter your Firebase Admin email and password."
          : "Please enter your email (login user) and password."
      );
      return;
    }

    setLoading(true);

    try {
      if (role === "admin") {
        // 1. Authenticate with Firebase Auth
        let cred;
        try {
          cred = await signInWithEmailAndPassword(auth, cleanUser, cleanPass);
        } catch (authErr) {
          console.error("Firebase Auth error:", authErr);
          const code = authErr?.code || "auth-error";
          setErrorMsg(
            `Auth failed (${code}): Check email/password or enable Email/Password sign-in in Firebase Authentication.`
          );
          setLoading(false);
          return;
        }

        // 2. Verify role === "admin" in Firestore users/{uid} (with email fallback)
        let isAdmin = false;
        try {
          const uidSnap = await getDoc(doc(db, "users", cred.user.uid));
          if (uidSnap.exists() && uidSnap.data()?.role === "admin") {
            isAdmin = true;
          } else {
            const q = query(
              collection(db, "users"),
              where("email", "==", cleanUser)
            );
            const emailSnap = await getDocs(q);
            emailSnap.forEach((d) => {
              if (d.data()?.role === "admin") {
                isAdmin = true;
              }
            });
          }
        } catch (fsErr) {
          console.error("Firestore role check error:", fsErr);
          const code = fsErr?.code || "firestore-error";
          await signOut(auth);
          setErrorMsg(
            `Firestore role check failed (${code}): Check Firestore rules for /users.`
          );
          setLoading(false);
          return;
        }

        if (!isAdmin) {
          await signOut(auth);
          setErrorMsg(
            `Signed in, but no document with role="admin" was found for UID (${cred.user.uid}) or ${cleanUser} in /users.`
          );
          setLoading(false);
          return;
        }

        if (typeof window !== "undefined") {
          sessionStorage.setItem("sevenvisa_admin_session", "authenticated");
          sessionStorage.setItem("sevenvisa_admin_email", cleanUser);
          sessionStorage.setItem("sevenvisa_admin_uid", cred.user.uid);
        }

        router.push("/admin/portal");
        return;
      }

      // Applicant / User login using their email as loginUser + password
      const accountDocId = encodeURIComponent(cleanUser);
      const accountSnap = await getDoc(doc(db, "portal_accounts", accountDocId));

      if (accountSnap.exists()) {
        const accData = accountSnap.data();
        if (accData?.password && accData.password !== cleanPass) {
          setErrorMsg(
            "Incorrect password for this email account. Check the password sent to your email."
          );
          setLoading(false);
          return;
        }

        if (typeof window !== "undefined") {
          sessionStorage.setItem("sevenvisa_portal_user_id", cleanUser);
          sessionStorage.setItem("sevenvisa_portal_user_email", cleanUser);
          sessionStorage.setItem("sevenvisa_portal_user_pass", cleanPass);
          if (accData?.applicationId) {
            sessionStorage.setItem(
              "sevenvisa_portal_application_id",
              accData.applicationId
            );
          }
        }

        router.push("/dashboard");
        return;
      }

      // Fallback if account record is checked by session/application lookup
      if (typeof window !== "undefined") {
        sessionStorage.setItem("sevenvisa_portal_user_id", cleanUser);
        sessionStorage.setItem("sevenvisa_portal_user_email", cleanUser);
        sessionStorage.setItem("sevenvisa_portal_user_pass", cleanPass);
      }

      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      const code = err?.code || err?.message || "unknown-error";
      setErrorMsg(`Unable to sign in right now (${code}).`);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCredentials = async () => {
    setErrorMsg("");
    setInfoMsg("");

    const cleanUser = loginUser.trim().toLowerCase();
    if (!cleanUser) {
      setErrorMsg("Enter your email address first to resend your credentials.");
      return;
    }

    setLoading(true);
    try {
      const accountDocId = encodeURIComponent(cleanUser);
      const accountSnap = await getDoc(doc(db, "portal_accounts", accountDocId));

      if (!accountSnap.exists() || !accountSnap.data()?.password) {
        setErrorMsg(
          "No paid portal account found for this email yet. Complete an application and payment first."
        );
        setLoading(false);
        return;
      }

      const accData = accountSnap.data();
      const res = await fetch("/api/send-portal-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail: cleanUser,
          fullName: accData.fullName || "",
          loginUser: cleanUser,
          password: accData.password,
          applicationId: accData.applicationId || "",
          trackType: accData.trackType || "Seven Visa Processing",
          portalUrl:
            typeof window !== "undefined"
              ? `${window.location.origin}/login`
              : "/login",
        }),
      });

      const data = await res.json();
      if (res.ok && data?.ok) {
        setInfoMsg(
          `Your login user (${cleanUser}) and password have been sent to ${cleanUser}.`
        );
      } else {
        setErrorMsg(
          data?.error || "Could not resend credentials email right now."
        );
      }
    } catch (err) {
      console.error("Error resending credentials:", err);
      setErrorMsg("Error resending credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-white rounded-[36px] shadow-2xl border-t-[12px] border-[#b48629] p-7 sm:p-10 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
              Seven Visa Processing • Single Gateway For Users & Admin
            </span>
            <h1 className="text-3xl font-black text-[#062148] uppercase italic">
              Portal Login
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              After completing application and payment, your{" "}
              <strong>email</strong> is automatically set as your{" "}
              <strong>Login User</strong> and your generated{" "}
              <strong>password</strong> is sent directly to your email.
            </p>
          </div>

          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setRole("user");
                setErrorMsg("");
                setInfoMsg("");
                setPassword("");
              }}
              className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                role === "user"
                  ? "bg-[#062148] text-white shadow"
                  : "text-slate-600 hover:text-[#062148]"
              }`}
            >
              Applicant / User
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setErrorMsg("");
                setInfoMsg("");
                setPassword("");
              }}
              className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                role === "admin"
                  ? "bg-[#b48629] text-[#062148] shadow"
                  : "text-slate-600 hover:text-[#062148]"
              }`}
            >
              Admin
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-4 rounded-2xl">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold p-4 rounded-2xl">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                {role === "admin"
                  ? "Firebase Admin Email *"
                  : "Login User (Your Registered Email) *"}
              </label>
              <input
                type="email"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder={
                  role === "admin"
                    ? "ayas@sevenvisaprocessing.com"
                    : "your-email@example.com"
                }
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                {role === "admin"
                  ? "Firebase Admin Password *"
                  : "Password (Sent To Your Email) *"}
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    role === "admin"
                      ? "Enter Firebase admin password"
                      : "Enter password sent to your email"
                  }
                  className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 pr-16 outline-none font-bold text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-[10px] font-mono font-black uppercase text-[#062148] hover:text-[#b48629] cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-xl disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? "VERIFYING..."
                : role === "admin"
                ? "LOGIN TO ADMIN DASHBOARD →"
                : "LOGIN TO USER DASHBOARD →"}
            </button>
          </form>

          {role === "user" && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={handleResendCredentials}
                disabled={loading}
                className="font-bold text-[#062148] hover:text-[#b48629] underline cursor-pointer"
              >
                Resend Login User & Password to My Email
              </button>
              <Link
                href="/"
                className="font-bold text-slate-500 hover:text-[#062148]"
              >
                ← Back to Home
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}