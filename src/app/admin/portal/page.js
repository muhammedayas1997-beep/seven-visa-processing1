"use client";
import React, { useState, useEffect, useMemo } from "react";
import { db } from "../../../lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import Link from "next/link";

const ADMIN_PASSCODE =
  process.env.NEXT_PUBLIC_ADMIN_ACCESS_CODE || "AYAX-ADMIN-2026";

const STATUS_OPTIONS = ["Pending", "Processing", "Approved"];

const CATEGORY_TABS = [
  { id: "all", label: "All Applicants" },
  { id: "work-visa", label: "Work Visa" },
  { id: "scholarship", label: "Scholarship" },
  { id: "visit-visa", label: "Visit Visa" },
];

const PROOF_TYPES = [
  "Approved Visa",
  "Offer Letter",
  "Success Traveler",
  "Admission / Scholarship Proof",
];

const parsePaidAmount = (amountStr) => {
  if (!amountStr) return { ngn: 0, usd: 0 };
  const raw = String(amountStr);

  const ngnMatch = raw.match(/₦\s*([\d,]+(?:\.\d+)?)/);
  const usdMatch = raw.match(/\$\s*([\d,]+(?:\.\d+)?)/);

  const ngn = ngnMatch
    ? parseFloat(ngnMatch[1].replace(/,/g, "")) || 0
    : 0;
  const usd = usdMatch
    ? parseFloat(usdMatch[1].replace(/,/g, "")) || 0
    : 0;

  return { ngn, usd };
};

const formatTimestamp = (ts) => {
  if (!ts) return "Just now";
  if (typeof ts.toDate === "function") {
    return ts.toDate().toLocaleString();
  }
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? "Recorded" : d.toLocaleString();
};

export default function AdminPortalCommandPage() {
  // Admin Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("admin@ayaxglobal.com");
  const [adminPasscodeInput, setAdminPasscodeInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // Dashboard Data State
  const [accounts, setAccounts] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeRightTab, setActiveRightTab] = useState("manage"); // 'manage' | 'dossier' | 'history' | 'gallery'
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [drafts, setDrafts] = useState({});

  // Proof Gallery Upload Form State
  const [galleryForm, setGalleryForm] = useState({
    proofType: "Approved Visa",
    title: "",
    country: "",
    caption: "",
    imageUrl: "",
  });
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [deletingGalleryId, setDeletingGalleryId] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedSession = sessionStorage.getItem("ayax_admin_session");
      if (savedSession === "authenticated") {
        setIsAuthenticated(true);
      }
    }
  }, []);

  const recordHistory = async ({
    actionType,
    applicationId,
    applicantName,
    category,
    details,
  }) => {
    try {
      const logEntry = {
        actionType,
        applicationId: applicationId || "SYSTEM",
        applicantName: applicantName || "N/A",
        category: category || "system",
        details: details || "",
        performedBy: adminEmail || "Admin",
        createdAt: serverTimestamp(),
      };
      const refDoc = await addDoc(collection(db, "admin_activity_logs"), logEntry);
      setHistoryLogs((prev) => [
        {
          id: refDoc.id,
          ...logEntry,
          createdAt: new Date(),
        },
        ...prev,
      ]);
    } catch (err) {
      console.error("Failed to write activity log:", err);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setFeedback("");
    try {
      const accountsSnap = await getDocs(
        query(collection(db, "applicant_accounts"), orderBy("createdAt", "desc"))
      );
      const list = accountsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAccounts(list);

      const initialDrafts = {};
      for (const item of list) {
        const docs = item.documents || {};
        initialDrafts[item.id] = {
          status: item.status || "Pending",
          adminNote: item.adminNote || "",
          offerLetterUrl: docs.offerLetterUrl || "",
          admissionLetterUrl: docs.admissionLetterUrl || "",
          scholarshipLetterUrl: docs.scholarshipLetterUrl || "",
          visaDocumentUrl: docs.visaDocumentUrl || "",
          travelItineraryUrl: docs.travelItineraryUrl || "",
        };
      }
      setDrafts(initialDrafts);

      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }

      try {
        const logsSnap = await getDocs(
          query(
            collection(db, "admin_activity_logs"),
            orderBy("createdAt", "desc")
          )
        );
        setHistoryLogs(
          logsSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      } catch (logErr) {
        console.warn("History log query fallback:", logErr);
        const fallbackSnap = await getDocs(collection(db, "admin_activity_logs"));
        setHistoryLogs(
          fallbackSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      }

      try {
        const gallerySnap = await getDocs(
          query(collection(db, "proof_gallery"), orderBy("createdAt", "desc"))
        );
        setGalleryItems(
          gallerySnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      } catch (galErr) {
        console.warn("Gallery query fallback:", galErr);
        const fallbackGal = await getDocs(collection(db, "proof_gallery"));
        setGalleryItems(
          fallbackGal.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
      setFeedback("Unable to load records from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (!adminEmail.trim()) {
      setLoginError("Please enter your admin email.");
      return;
    }
    if (adminPasscodeInput.trim() !== ADMIN_PASSCODE) {
      setLoginError("Invalid admin security passcode.");
      return;
    }
    setLoginError("");
    setIsAuthenticated(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("ayax_admin_session", "authenticated");
    }
  };

  const handleAdminLogout = async () => {
    await recordHistory({
      actionType: "ADMIN_LOGOUT",
      applicationId: "SESSION",
      applicantName: adminEmail,
      category: "auth",
      details: "Admin logged out of the command center.",
    });
    setIsAuthenticated(false);
    setAdminPasscodeInput("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("ayax_admin_session");
    }
  };

  const handleGalleryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (JPG, PNG, WEBP).");
      e.target.value = "";
      return;
    }

    // Keep image size reasonable for Firestore / smooth gallery loading
    const maxBytes = 1.5 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert(
        "For fast scrolling gallery performance, please select an image under 1.5 MB or paste an image URL."
      );
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setGalleryForm((prev) => ({
          ...prev,
          imageUrl: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishGalleryItem = async (e) => {
    e.preventDefault();
    if (!galleryForm.imageUrl.trim()) {
      alert("Please upload an image or provide an image URL.");
      return;
    }

    setUploadingGallery(true);
    setFeedback("");

    try {
      const newItem = {
        proofType: galleryForm.proofType,
        title: galleryForm.title.trim() || galleryForm.proofType,
        country: galleryForm.country.trim() || "Global",
        caption: galleryForm.caption.trim(),
        imageUrl: galleryForm.imageUrl.trim(),
        uploadedBy: adminEmail,
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, "proof_gallery"), newItem);

      setGalleryItems((prev) => [
        {
          id: docRef.id,
          ...newItem,
          createdAt: new Date(),
        },
        ...prev,
      ]);

      await recordHistory({
        actionType: "UPLOAD_GALLERY_PROOF",
        applicationId: "GALLERY",
        applicantName: newItem.title,
        category: "gallery",
        details: `Published "${newItem.proofType}" (${newItem.country}) to scrolling gallery.`,
      });

      setGalleryForm({
        proofType: "Approved Visa",
        title: "",
        country: "",
        caption: "",
        imageUrl: "",
      });

      setFeedback(
        `Published "${newItem.title}" to the live scrolling gallery.`
      );
    } catch (err) {
      console.error("Failed to publish gallery item:", err);
      setFeedback("Unable to publish gallery image. Please try again.");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleDeleteGalleryItem = async (item) => {
    if (!item) return;
    setDeletingGalleryId(item.id);
    setFeedback("");

    try {
      await deleteDoc(doc(db, "proof_gallery", item.id));
      setGalleryItems((prev) => prev.filter((g) => g.id !== item.id));

      await recordHistory({
        actionType: "DELETE_GALLERY_PROOF",
        applicationId: "GALLERY",
        applicantName: item.title,
        category: "gallery",
        details: `Removed "${item.title}" (${item.proofType}) from scrolling gallery.`,
      });

      setFeedback(`Removed "${item.title}" from the scrolling gallery.`);
    } catch (err) {
      console.error("Failed to delete gallery item:", err);
      setFeedback("Unable to delete gallery item.");
    } finally {
      setDeletingGalleryId(null);
    }
  };

  // Financial & Category Analytics
  const financialSummary = useMemo(() => {
    let totalNGN = 0;
    let totalUSD = 0;
    let workCount = 0;
    let scholarshipCount = 0;
    let visitCount = 0;
    let approvedCount = 0;

    for (const acc of accounts) {
      const parsed = parsePaidAmount(acc.amountPaid);
      totalNGN += parsed.ngn;
      totalUSD += parsed.usd;

      if (acc.category === "work-visa") workCount += 1;
      else if (acc.category === "scholarship") scholarshipCount += 1;
      else if (acc.category === "visit-visa") visitCount += 1;

      if ((acc.status || "").toLowerCase() === "approved") {
        approvedCount += 1;
      }
    }

    return {
      totalNGN,
      totalUSD,
      totalApplicants: accounts.length,
      workCount,
      scholarshipCount,
      visitCount,
      approvedCount,
    };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const matchesCat =
        activeCategory === "all" || acc.category === activeCategory;
      const needle = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !needle ||
        (acc.applicationId || "").toLowerCase().includes(needle) ||
        (acc.fullName || "").toLowerCase().includes(needle) ||
        (acc.email || "").toLowerCase().includes(needle) ||
        (acc.paymentRef || "").toLowerCase().includes(needle) ||
        (acc.destinationCountry || "").toLowerCase().includes(needle);
      return matchesCat && matchesSearch;
    });
  }, [accounts, activeCategory, searchTerm]);

  const selectedAccount = useMemo(() => {
    return (
      filteredAccounts.find((a) => a.id === selectedId) ||
      filteredAccounts[0] ||
      null
    );
  }, [filteredAccounts, selectedId]);

  const updateDraftField = (docId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [docId]: {
        ...(prev[docId] || {}),
        [field]: value,
      },
    }));
  };

  const handleSaveAccount = async (account, overrideStatus = null) => {
    const draft = drafts[account.id];
    if (!draft) return;

    const nextStatus = overrideStatus || draft.status;
    setSavingId(account.id);
    setFeedback("");

    try {
      const docRef = doc(db, "applicant_accounts", account.id);
      const updatedDocs = {
        offerLetterUrl: (draft.offerLetterUrl || "").trim(),
        admissionLetterUrl: (draft.admissionLetterUrl || "").trim(),
        scholarshipLetterUrl: (draft.scholarshipLetterUrl || "").trim(),
        visaDocumentUrl: (draft.visaDocumentUrl || "").trim(),
        travelItineraryUrl: (draft.travelItineraryUrl || "").trim(),
      };
      const cleanNote = (draft.adminNote || "").trim();

      await updateDoc(docRef, {
        status: nextStatus,
        adminNote: cleanNote,
        documents: updatedDocs,
        updatedAt: serverTimestamp(),
      });

      setDrafts((prev) => ({
        ...prev,
        [account.id]: {
          ...prev[account.id],
          status: nextStatus,
          adminNote: cleanNote,
        },
      }));

      setAccounts((prev) =>
        prev.map((item) =>
          item.id === account.id
            ? {
                ...item,
                status: nextStatus,
                adminNote: cleanNote,
                documents: updatedDocs,
              }
            : item
        )
      );

      await recordHistory({
        actionType: "UPDATE_APPLICANT_FILE",
        applicationId: account.applicationId,
        applicantName: account.fullName,
        category: account.category,
        details: `Status set to "${nextStatus}". Note: "${cleanNote || "None"}". Issued docs updated.`,
      });

      setFeedback(
        `Saved ${account.applicationId} (${account.fullName}) — Status: ${nextStatus}.`
      );
    } catch (err) {
      console.error("Failed to save updates:", err);
      setFeedback("Failed to save applicant updates.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteAccount = async (account, e = null) => {
    if (e && typeof e.stopPropagation === "function") {
      e.stopPropagation();
    }
    if (!account) return;
    const confirmed =
      typeof window !== "undefined"
        ? window.confirm(
            `Permanently delete portal account ${account.applicationId} (${account.fullName})?`
          )
        : true;
    if (!confirmed) return;

    setDeletingId(account.id);
    setFeedback("");

    try {
      await deleteDoc(doc(db, "applicant_accounts", account.id));
      const remaining = accounts.filter((a) => a.id !== account.id);
      setAccounts(remaining);

      setDrafts((prev) => {
        const next = { ...prev };
        delete next[account.id];
        return next;
      });

      if (selectedId === account.id) {
        setSelectedId(remaining[0]?.id || null);
      }

      await recordHistory({
        actionType: "DELETE_APPLICANT_ACCOUNT",
        applicationId: account.applicationId,
        applicantName: account.fullName,
        category: account.category,
        details: `Deleted account ${account.applicationId} (${account.email}).`,
      });

      setFeedback(`Deleted account ${account.applicationId} (${account.fullName}).`);
    } catch (err) {
      console.error("Delete error:", err);
      setFeedback("Unable to delete account.");
    } finally {
      setDeletingId(null);
    }
  };

  // ADMIN LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#031126] flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-lg rounded-[36px] p-8 sm:p-10 shadow-2xl border-t-[10px] border-[#b48629] space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
              Restricted Admin Command Center
            </span>
            <Link
              href="/"
              className="text-xs font-black text-[#062148] hover:text-[#b48629] uppercase"
            >
              ← Home
            </Link>
          </div>

          <div>
            <h1 className="text-3xl font-black text-[#062148] uppercase italic tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Sign in to manage all applicants, track total payments, issue
              documents, publish gallery proofs, and view audit history.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-4 rounded-2xl">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Admin Email *
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                Admin Security Passcode *
              </label>
              <input
                type="password"
                required
                value={adminPasscodeInput}
                onChange={(e) => setAdminPasscodeInput(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full border-b-2 border-slate-200 focus:border-[#062148] py-2.5 outline-none font-bold text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-xl cursor-pointer"
            >
              SIGN IN TO ADMIN PANEL →
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeDraft = selectedAccount ? drafts[selectedAccount.id] || {} : {};

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Admin Header + Logout */}
        <div className="bg-[#062148] text-white rounded-[32px] p-6 sm:p-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
              Executive Operations • Full Administrative Control
            </span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tight">
              Admin Command & Revenue Center
            </h1>
            <p className="text-xs font-mono text-slate-300 mt-1">
              Signed in as: <strong>{adminEmail}</strong> • Total Accounts:{" "}
              <strong>{financialSummary.totalApplicants}</strong> • Gallery
              Items: <strong>{galleryItems.length}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchAllData}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider transition cursor-pointer"
            >
              ↻ Refresh Data
            </button>
            <Link
              href="/portal/work-visa"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider transition"
            >
              Work Portal
            </Link>
            <Link
              href="/portal/scholarship"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider transition"
            >
              Scholarship Portal
            </Link>
            <Link
              href="/portal/visit-visa"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-black px-4 py-2.5 rounded-xl uppercase tracking-wider transition"
            >
              Visit Portal
            </Link>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-5 py-2.5 rounded-xl uppercase tracking-wider transition shadow cursor-pointer"
            >
              ⎋ Logout
            </button>
          </div>
        </div>

        {/* TOTAL REVENUE & PAID BREAKDOWN CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block">
              Total Revenue Received (NGN)
            </span>
            <strong className="text-2xl font-black text-emerald-700 block mt-1">
              ₦{financialSummary.totalNGN.toLocaleString()}
            </strong>
            <span className="text-[11px] font-mono text-slate-500">
              USD Equivalent Tracked: $
              {financialSummary.totalUSD.toLocaleString()}
            </span>
          </div>

          <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block">
              Total Paid Applicants
            </span>
            <strong className="text-2xl font-black text-[#062148] block mt-1">
              {financialSummary.totalApplicants}
            </strong>
            <span className="text-[11px] font-mono text-emerald-700">
              Approved Files: {financialSummary.approvedCount}
            </span>
          </div>

          <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block">
              Work & Visit Visa Files
            </span>
            <strong className="text-2xl font-black text-[#062148] block mt-1">
              {financialSummary.workCount + financialSummary.visitCount}
            </strong>
            <span className="text-[11px] font-mono text-slate-500">
              Work: {financialSummary.workCount} • Visit:{" "}
              {financialSummary.visitCount}
            </span>
          </div>

          <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block">
              Scholarship & Gallery Proofs
            </span>
            <strong className="text-2xl font-black text-[#b48629] block mt-1">
              {financialSummary.scholarshipCount}
            </strong>
            <span className="text-[11px] font-mono text-slate-500">
              Gallery Photos: {galleryItems.length} • Logs: {historyLogs.length}
            </span>
          </div>
        </div>

        {feedback && (
          <div className="bg-emerald-50 border-2 border-emerald-400 text-emerald-900 text-xs font-bold p-4 rounded-2xl">
            {feedback}
          </div>
        )}

        {/* Category Filter & Search */}
        <div className="bg-white rounded-[28px] p-5 shadow border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? "bg-[#062148] text-white shadow"
                      : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, name, email, payment ref, or country..."
            className="w-full sm:w-80 border-2 border-slate-200 focus:border-[#062148] rounded-xl px-4 py-2 text-xs font-bold text-slate-800 outline-none"
          />
        </div>

        {/* Main Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: All Paid Applicants & Individual Payment Amounts */}
          <div className="lg:col-span-5 bg-white rounded-[28px] p-5 shadow border border-slate-200 space-y-3 max-h-[860px] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-xs font-black uppercase tracking-wider text-[#062148]">
                Applicants & Payments ({filteredAccounts.length})
              </h2>
            </div>

            {loading ? (
              <p className="text-xs font-mono text-slate-500 py-10 text-center">
                Loading records...
              </p>
            ) : filteredAccounts.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-10 text-center">
                No applicant records found.
              </p>
            ) : (
              filteredAccounts.map((acc) => {
                const isSelected = selectedAccount?.id === acc.id;
                const currentStatus =
                  drafts[acc.id]?.status || acc.status || "Pending";
                return (
                  <div
                    key={acc.id}
                    onClick={() => setSelectedId(acc.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(acc.id);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition cursor-pointer ${
                      isSelected
                        ? "border-[#062148] bg-amber-50/50 shadow"
                        : "border-slate-200 bg-white hover:border-[#b48629]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-black text-[#062148]">
                        {acc.applicationId}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full ${
                            currentStatus === "Approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : currentStatus === "Processing"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {currentStatus}
                        </span>
                        <button
                          type="button"
                          disabled={deletingId === acc.id}
                          onClick={(e) => handleDeleteAccount(acc, e)}
                          title={`Delete ${acc.fullName}`}
                          className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-[10px] font-black px-2.5 py-0.5 rounded-lg uppercase transition cursor-pointer"
                        >
                          {deletingId === acc.id ? "..." : "🗑 Delete"}
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-black text-slate-900 mt-1">
                      {acc.fullName}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono mt-1">
                      <span className="text-slate-500 truncate">
                        {acc.category} • {acc.destinationCountry || "N/A"}
                      </span>
                      <strong className="text-emerald-700 shrink-0">
                        {acc.amountPaid || "Paid"}
                      </strong>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Full Control, Full Dossier, Scrolling Proof Gallery & History Tabs */}
          <div className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 shadow border border-slate-200 space-y-6">
            {/* Sub-navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveRightTab("manage")}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    activeRightTab === "manage"
                      ? "bg-[#062148] text-white"
                      : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                  }`}
                >
                  ⚙ Control & Docs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRightTab("dossier")}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    activeRightTab === "dossier"
                      ? "bg-[#062148] text-white"
                      : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                  }`}
                >
                  📋 Full Details
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRightTab("gallery")}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    activeRightTab === "gallery"
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                  }`}
                >
                  🖼 Proof Gallery ({galleryItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRightTab("history")}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    activeRightTab === "history"
                      ? "bg-[#b48629] text-[#062148]"
                      : "bg-slate-100 text-slate-600 hover:text-[#062148]"
                  }`}
                >
                  🕒 History ({historyLogs.length})
                </button>
              </div>

              {selectedAccount &&
                activeRightTab !== "history" &&
                activeRightTab !== "gallery" && (
                  <button
                    type="button"
                    disabled={deletingId === selectedAccount.id}
                    onClick={() => handleDeleteAccount(selectedAccount)}
                    className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-[11px] font-black px-3.5 py-2 rounded-xl uppercase tracking-wider transition cursor-pointer"
                  >
                    {deletingId === selectedAccount.id
                      ? "Deleting..."
                      : "🗑 Delete Account"}
                  </button>
                )}
            </div>

            {/* TAB 1: CONTROL, STATUS & DOCUMENT ISSUANCE */}
            {activeRightTab === "manage" &&
              (!selectedAccount ? (
                <p className="text-xs font-mono text-slate-500 py-12 text-center">
                  Select an applicant to manage status and issue documents.
                </p>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629]">
                        {selectedAccount.category} •{" "}
                        {selectedAccount.destinationCountry}
                      </span>
                      <h2 className="text-2xl font-black text-[#062148] uppercase">
                        {selectedAccount.fullName}
                      </h2>
                      <p className="text-xs font-mono text-slate-600 mt-1">
                        ID: <strong>{selectedAccount.applicationId}</strong> •
                        Paid: <strong>{selectedAccount.amountPaid || "—"}</strong>{" "}
                        • Ref: <strong>{selectedAccount.paymentRef || "—"}</strong>
                      </p>
                    </div>

                    <div className="bg-slate-100 px-3.5 py-2 rounded-xl text-xs font-mono">
                      <span className="text-slate-400 block text-[10px]">
                        LOGIN PASSWORD
                      </span>
                      <strong className="text-[#062148]">
                        {selectedAccount.password || "—"}
                      </strong>
                    </div>
                  </div>

                  {/* Status Controls */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      Application Status
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {STATUS_OPTIONS.map((st) => {
                        const active = activeDraft.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              updateDraftField(selectedAccount.id, "status", st)
                            }
                            className={`py-3 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition cursor-pointer ${
                              active
                                ? "bg-[#062148] text-amber-300 border-[#062148] shadow"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#b48629]"
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Case Officer Note */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                      Case Officer Note (Shown on Applicant Dashboard)
                    </label>
                    <textarea
                      rows={3}
                      value={activeDraft.adminNote || ""}
                      onChange={(e) =>
                        updateDraftField(
                          selectedAccount.id,
                          "adminNote",
                          e.target.value
                        )
                      }
                      placeholder="Write instructions, interview date, or approval note..."
                      className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-2xl p-3 text-xs font-medium text-slate-800 outline-none"
                    />
                  </div>

                  {/* Issued Document URLs */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#062148]">
                      Official Document Download URLs
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Offer Letter URL (Work Visa)
                        </label>
                        <input
                          type="url"
                          value={activeDraft.offerLetterUrl || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              "offerLetterUrl",
                              e.target.value
                            )
                          }
                          placeholder="https://.../offer-letter.pdf"
                          className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Admission Letter URL (Scholarship)
                        </label>
                        <input
                          type="url"
                          value={activeDraft.admissionLetterUrl || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              "admissionLetterUrl",
                              e.target.value
                            )
                          }
                          placeholder="https://.../admission-letter.pdf"
                          className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Scholarship Award Letter URL
                        </label>
                        <input
                          type="url"
                          value={activeDraft.scholarshipLetterUrl || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              "scholarshipLetterUrl",
                              e.target.value
                            )
                          }
                          placeholder="https://.../scholarship-letter.pdf"
                          className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Approved Visa URL (Work / Study / Visit)
                        </label>
                        <input
                          type="url"
                          value={activeDraft.visaDocumentUrl || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              "visaDocumentUrl",
                              e.target.value
                            )
                          }
                          placeholder="https://.../approved-visa.pdf"
                          className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Travel Itinerary URL (Visit Visa)
                        </label>
                        <input
                          type="url"
                          value={activeDraft.travelItineraryUrl || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              "travelItineraryUrl",
                              e.target.value
                            )
                          }
                          placeholder="https://.../travel-itinerary.pdf"
                          className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      disabled={savingId === selectedAccount.id}
                      onClick={() => handleSaveAccount(selectedAccount)}
                      className="py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-xl cursor-pointer"
                    >
                      {savingId === selectedAccount.id
                        ? "SAVING..."
                        : "SAVE CHANGES →"}
                    </button>

                    <button
                      type="button"
                      disabled={savingId === selectedAccount.id}
                      onClick={() =>
                        handleSaveAccount(selectedAccount, "Approved")
                      }
                      className="py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-xl cursor-pointer"
                    >
                      ✓ SAVE & APPROVE APPLICATION
                    </button>
                  </div>
                </div>
              ))}

            {/* TAB 2: FULL APPLICANT DOSSIER */}
            {activeRightTab === "dossier" &&
              (!selectedAccount ? (
                <p className="text-xs font-mono text-slate-500 py-12 text-center">
                  Select an applicant to view complete details.
                </p>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg font-black text-[#062148] uppercase italic">
                    Complete Applicant Dossier — {selectedAccount.applicationId}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        FULL NAME
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.fullName}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        CATEGORY & STATUS
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.category} • {selectedAccount.status}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        EMAIL
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.email}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        PHONE NUMBER
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.phone || "—"}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        DESTINATION COUNTRY
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.destinationCountry || "—"}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        PROGRAM / ROLE
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.programOrRole || "—"}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        INSTITUTION / EMPLOYER
                      </span>
                      <strong className="text-slate-900">
                        {selectedAccount.institutionOrEmployer || "—"}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        AMOUNT PAID & PAYMENT REF
                      </span>
                      <strong className="text-emerald-700">
                        {selectedAccount.amountPaid || "—"} (
                        {selectedAccount.paymentRef || "—"})
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        PORTAL CREDENTIALS
                      </span>
                      <strong className="text-[#062148]">
                        ID: {selectedAccount.applicationId} / Pass:{" "}
                        {selectedAccount.password || "—"}
                      </strong>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        CREATED AT
                      </span>
                      <strong className="text-slate-900">
                        {formatTimestamp(selectedAccount.createdAt)}
                      </strong>
                    </div>
                  </div>

                  {selectedAccount.extraDetails &&
                    Object.keys(selectedAccount.extraDetails).length > 0 && (
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                        <span className="text-[10px] font-black uppercase text-slate-500 block">
                          Additional Submitted Fields
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                          {Object.entries(selectedAccount.extraDetails).map(
                            ([k, v]) => (
                              <div
                                key={k}
                                className="bg-white p-2.5 rounded-xl border border-slate-200"
                              >
                                <span className="text-slate-400 text-[10px] block uppercase">
                                  {k}
                                </span>
                                <strong className="text-slate-800">
                                  {typeof v === "object"
                                    ? JSON.stringify(v)
                                    : String(v || "—")}
                                </strong>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              ))}

            {/* TAB 3: SCROLLING PROOF GALLERY UPLOADER & MANAGER */}
            {activeRightTab === "gallery" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-black text-[#062148] uppercase italic">
                    Publish Visas, Offer Letters & Success Photos to Gallery
                  </h2>
                  <p className="text-xs text-slate-500">
                    Uploaded items stream continuously in the bottom gallery on
                    the home page.
                  </p>
                </div>

                <form
                  onSubmit={handlePublishGalleryItem}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Proof / Photo Type *
                      </label>
                      <select
                        value={galleryForm.proofType}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            proofType: e.target.value,
                          }))
                        }
                        className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-bold"
                      >
                        {PROOF_TYPES.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Destination Country *
                      </label>
                      <input
                        type="text"
                        required
                        value={galleryForm.country}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            country: e.target.value,
                          }))
                        }
                        placeholder="e.g. United Kingdom, Canada, Poland"
                        className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Title / Label *
                      </label>
                      <input
                        type="text"
                        required
                        value={galleryForm.title}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        placeholder="e.g. Approved Work Visa • Offer Letter Issued"
                        className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Upload Image File (JPG / PNG / WEBP)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryFileChange}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-[#062148] file:text-white cursor-pointer"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Image URL (Optional if file uploaded above)
                      </label>
                      <input
                        type="text"
                        value={galleryForm.imageUrl}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            imageUrl: e.target.value,
                          }))
                        }
                        placeholder="https://.../visa-or-offer-photo.jpg"
                        className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                        Short Caption / Note
                      </label>
                      <input
                        type="text"
                        value={galleryForm.caption}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            caption: e.target.value,
                          }))
                        }
                        placeholder="e.g. Client visa approved & offer letter issued for departure"
                        className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-xl px-3 py-2 bg-white"
                      />
                    </div>
                  </div>

                  {galleryForm.imageUrl && (
                    <div className="pt-2 flex items-center gap-4">
                      <img
                        src={galleryForm.imageUrl}
                        alt="Preview"
                        className="w-24 h-20 object-cover rounded-xl border border-slate-300"
                      />
                      <span className="text-[11px] font-mono text-emerald-700 font-bold">
                        Image preview ready to publish
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={uploadingGallery}
                    className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white transition shadow cursor-pointer"
                  >
                    {uploadingGallery
                      ? "PUBLISHING TO GALLERY..."
                      : "PUBLISH TO SCROLLING GALLERY →"}
                  </button>
                </form>

                {/* Existing Gallery Items List */}
                <div className="space-y-3 max-h-[340px] overflow-y-auto">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#062148]">
                    Published Gallery Items ({galleryItems.length})
                  </h3>

                  {galleryItems.length === 0 ? (
                    <p className="text-xs font-mono text-slate-400 py-4">
                      No gallery items published yet.
                    </p>
                  ) : (
                    galleryItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-2xl border border-slate-200 bg-slate-50"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-16 h-14 object-cover rounded-xl border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono font-black uppercase text-[#b48629] block">
                              {item.proofType} • {item.country}
                            </span>
                            <strong className="text-xs font-black text-[#062148] block truncate">
                              {item.title}
                            </strong>
                            {item.caption && (
                              <span className="text-[11px] text-slate-500 block truncate">
                                {item.caption}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={deletingGalleryId === item.id}
                          onClick={() => handleDeleteGalleryItem(item)}
                          className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-[10px] font-black px-3 py-2 rounded-xl uppercase shrink-0 transition cursor-pointer"
                        >
                          {deletingGalleryId === item.id ? "..." : "Remove"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: AUDIT & ACTIVITY HISTORY */}
            {activeRightTab === "history" && (
              <div className="space-y-4 max-h-[620px] overflow-y-auto">
                <h2 className="text-lg font-black text-[#062148] uppercase italic">
                  Admin Action & Audit History
                </h2>

                {historyLogs.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 py-8 text-center">
                    No activity history recorded yet. Changes you make will
                    appear here automatically.
                  </p>
                ) : (
                  historyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                        <span className="font-black text-[#062148]">
                          {log.actionType} • {log.applicationId}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatTimestamp(log.createdAt)}
                        </span>
                      </div>
                      <p className="text-slate-700 font-medium">
                        {log.details}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        Applicant: <strong>{log.applicantName}</strong> • By:{" "}
                        <strong>{log.performedBy}</strong>
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
