"use client";
import React, { useState, useEffect, useMemo } from "react";
import { db } from "../../../lib/firebase";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
  const auth = useMemo(() => getAuth(db.app), []);

  // Admin Authentication State
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          setIsAuthenticated(false);
          setAuthChecking(false);
          return;
        }

        const cleanEmail = (user.email || "").trim().toLowerCase();
        let isAdmin = false;

        const uidSnap = await getDoc(doc(db, "users", user.uid));
        if (uidSnap.exists() && uidSnap.data()?.role === "admin") {
          isAdmin = true;
        } else if (cleanEmail) {
          const q = query(
            collection(db, "users"),
            where("email", "==", cleanEmail)
          );
          const emailSnap = await getDocs(q);
          emailSnap.forEach((d) => {
            if (d.data()?.role === "admin") {
              isAdmin = true;
            }
          });
        }

        if (!isAdmin) {
          await signOut(auth);
          if (typeof window !== "undefined") {
            sessionStorage.removeItem("sevenvisa_admin_session");
            sessionStorage.removeItem("sevenvisa_admin_email");
            sessionStorage.removeItem("sevenvisa_admin_uid");
          }
          setIsAuthenticated(false);
          setAuthChecking(false);
          return;
        }

        setAdminEmail(cleanEmail || "Admin");
        setIsAuthenticated(true);

        if (typeof window !== "undefined") {
          sessionStorage.setItem("sevenvisa_admin_session", "authenticated");
          if (cleanEmail) {
            sessionStorage.setItem("sevenvisa_admin_email", cleanEmail);
          }
          sessionStorage.setItem("sevenvisa_admin_uid", user.uid);
        }
      } catch (err) {
        console.error("Admin session verification error:", err);
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    });

    return () => unsubscribe();
  }, [auth]);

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

  const handleAdminLogout = async () => {
    await recordHistory({
      actionType: "ADMIN_LOGOUT",
      applicationId: "SESSION",
      applicantName: adminEmail || "Admin",
      category: "auth",
      details: "Admin logged out of the command center.",
    });

    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out error:", err);
    }

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("sevenvisa_admin_session");
      sessionStorage.removeItem("sevenvisa_admin_email");
      sessionStorage.removeItem("sevenvisa_admin_uid");
      sessionStorage.removeItem("ayax_admin_session");
    }

    setIsAuthenticated(false);
    router.push("/login?role=admin");
  };

  const handleGalleryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (JPG, PNG, WEBP).");
      e.target.value = "";
      return;
    }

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
        uploadedBy: adminEmail || "Admin",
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

  // Loading / Redirect to /login if not authenticated as Firebase Admin
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#031126] flex items-center justify-center p-6">
        <div className="bg-white rounded-[28px] px-8 py-6 shadow-xl text-center space-y-2">
          <p className="text-sm font-black uppercase text-[#062148]">
            Verifying Firebase Admin Session...
          </p>
          <p className="text-xs font-mono text-slate-500">
            Checking role=&quot;admin&quot; in Firestore
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#031126] flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-md rounded-[36px] p-8 shadow-2xl border-t-[10px] border-[#b48629] space-y-5 text-center">
          <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
            Restricted Admin Command Center
          </span>
          <h1 className="text-2xl font-black text-[#062148] uppercase italic">
            Admin Sign In Required
          </h1>
          <p className="text-xs text-slate-600">
            Please sign in through the unified portal login using your Firebase
            Admin account.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/login?role=admin"
              className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-lg"
            >
              Go to Portal Login →
            </Link>
            <Link
              href="/"
              className="py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider bg-slate-100 hover:bg-slate-200 text-[#062148] transition"
            >
              ← Home
            </Link>
          </div>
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

              {selectedAccount && activeRightTab !== "gallery" && (
                <button
                  type="button"
                  disabled={deletingId === selectedAccount.id}
                  onClick={() => handleDeleteAccount(selectedAccount)}
                  className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-black px-3.5 py-2 rounded-xl uppercase tracking-wider transition cursor-pointer"
                >
                  {deletingId === selectedAccount.id
                    ? "Deleting..."
                    : "🗑 Delete Account"}
                </button>
              )}
            </div>

            {/* TAB 1: CONTROL & ISSUED DOCUMENTS */}
            {activeRightTab === "manage" &&
              (!selectedAccount ? (
                <p className="text-xs font-mono text-slate-500 py-16 text-center">
                  Select an applicant on the left to manage status and documents.
                </p>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] font-mono font-black uppercase text-[#b48629]">
                        {selectedAccount.applicationId} •{" "}
                        {selectedAccount.category}
                      </span>
                      <h3 className="text-xl font-black text-[#062148]">
                        {selectedAccount.fullName}
                      </h3>
                      <p className="text-xs font-mono text-slate-500">
                        {selectedAccount.email} • {selectedAccount.phone || "N/A"}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Paid Amount
                      </span>
                      <strong className="text-sm font-black text-emerald-700">
                        {selectedAccount.amountPaid || "Confirmed"}
                      </strong>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        Ref: {selectedAccount.paymentRef || "N/A"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-500 mb-2">
                      Application Status
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {STATUS_OPTIONS.map((st) => {
                        const active = activeDraft.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              updateDraftField(selectedAccount.id, "status", st)
                            }
                            className={`py-2.5 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                              active
                                ? st === "Approved"
                                  ? "bg-emerald-600 text-white shadow"
                                  : st === "Processing"
                                  ? "bg-blue-700 text-white shadow"
                                  : "bg-[#062148] text-white shadow"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                      Admin Case Note (Visible to Applicant)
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
                      placeholder="Enter processing update, embassy appointment info, or document instructions..."
                      className="w-full border-2 border-slate-200 focus:border-[#062148] rounded-2xl p-3 text-xs font-medium text-slate-800 outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-[#062148]">
                      Issued Documents & Letters (URLs)
                    </h4>

                    {[
                      {
                        key: "offerLetterUrl",
                        label: "Job / Offer Letter URL",
                      },
                      {
                        key: "admissionLetterUrl",
                        label: "Admission Letter URL",
                      },
                      {
                        key: "scholarshipLetterUrl",
                        label: "Scholarship Award Letter URL",
                      },
                      {
                        key: "visaDocumentUrl",
                        label: "Approved Visa / Travel Doc URL",
                      },
                      {
                        key: "travelItineraryUrl",
                        label: "Flight / Travel Itinerary URL",
                      },
                    ].map((docField) => (
                      <div key={docField.key}>
                        <label className="block text-[10px] font-mono font-bold uppercase text-slate-500 mb-1">
                          {docField.label}
                        </label>
                        <input
                          type="url"
                          value={activeDraft[docField.key] || ""}
                          onChange={(e) =>
                            updateDraftField(
                              selectedAccount.id,
                              docField.key,
                              e.target.value
                            )
                          }
                          placeholder="https://..."
                          className="w-full border border-slate-300 focus:border-[#062148] rounded-xl px-3 py-2 text-xs font-mono text-slate-800 outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      disabled={savingId === selectedAccount.id}
                      onClick={() => handleSaveAccount(selectedAccount)}
                      className="flex-1 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white transition shadow-lg cursor-pointer"
                    >
                      {savingId === selectedAccount.id
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      disabled={savingId === selectedAccount.id}
                      onClick={() =>
                        handleSaveAccount(selectedAccount, "Approved")
                      }
                      className="px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-lg cursor-pointer"
                    >
                      ✓ Approve File
                    </button>
                  </div>
                </div>
              ))}

            {/* TAB 2: FULL APPLICANT DETAILS */}
            {activeRightTab === "dossier" &&
              (!selectedAccount ? (
                <p className="text-xs font-mono text-slate-500 py-16 text-center">
                  Select an applicant to view full dossier details.
                </p>
              ) : (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-mono font-black uppercase text-[#b48629]">
                        Complete Applicant Record
                      </span>
                      <h3 className="text-lg font-black text-[#062148]">
                        {selectedAccount.fullName} ({selectedAccount.applicationId})
                      </h3>
                    </div>
                    <span className="font-mono font-bold text-emerald-700">
                      {selectedAccount.amountPaid || "Paid"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Email Address
                      </span>
                      <strong className="text-slate-800">
                        {selectedAccount.email || "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Phone Number
                      </span>
                      <strong className="text-slate-800">
                        {selectedAccount.phone || "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Category / Track
                      </span>
                      <strong className="text-slate-800">
                        {selectedAccount.category || "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Destination Country
                      </span>
                      <strong className="text-slate-800">
                        {selectedAccount.destinationCountry || "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Payment Reference
                      </span>
                      <strong className="font-mono text-slate-800">
                        {selectedAccount.paymentRef || "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Current Status
                      </span>
                      <strong className="text-[#062148]">
                        {selectedAccount.status || "Pending"}
                      </strong>
                    </div>
                  </div>

                  {selectedAccount.formData &&
                    typeof selectedAccount.formData === "object" && (
                      <div className="space-y-2">
                        <h4 className="text-[11px] font-black uppercase text-[#062148]">
                          Submitted Application Fields
                        </h4>
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 max-h-[380px] overflow-y-auto">
                          {Object.entries(selectedAccount.formData).map(
                            ([k, v]) => (
                              <div
                                key={k}
                                className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-200/70 pb-1.5 last:border-b-0"
                              >
                                <span className="font-mono text-[11px] text-slate-500">
                                  {k}
                                </span>
                                <span className="font-bold text-slate-800 break-all sm:text-right">
                                  {typeof v === "object" && v !== null
                                    ? JSON.stringify(v)
                                    : String(v ?? "")}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              ))}

            {/* TAB 3: PROOF GALLERY UPLOAD & MANAGEMENT */}
            {activeRightTab === "gallery" && (
              <div className="space-y-6">
                <form
                  onSubmit={handlePublishGalleryItem}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4"
                >
                  <h3 className="text-sm font-black uppercase text-[#062148]">
                    Publish Proof to Live Scrolling Gallery
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Proof Type
                      </label>
                      <select
                        value={galleryForm.proofType}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            proofType: e.target.value,
                          }))
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                      >
                        {PROOF_TYPES.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Country / Destination
                      </label>
                      <input
                        type="text"
                        value={galleryForm.country}
                        onChange={(e) =>
                          setGalleryForm((prev) => ({
                            ...prev,
                            country: e.target.value,
                          }))
                        }
                        placeholder="e.g. Poland, Canada, UK"
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={galleryForm.title}
                      onChange={(e) =>
                        setGalleryForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="e.g. Work Permit Approved - Warsaw"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                      Caption / Note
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
                      placeholder="Short description shown with the proof card"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Upload Image (Max 1.5 MB)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryFileChange}
                        className="w-full text-xs text-slate-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Or Paste Image URL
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
                        placeholder="https://..."
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={uploadingGallery}
                    className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-emerald-700 hover:bg-emerald-800 text-white transition shadow cursor-pointer"
                  >
                    {uploadingGallery
                      ? "Publishing Proof..."
                      : "+ Publish to Scrolling Gallery"}
                  </button>
                </form>

                <div className="space-y-3 max-h-[420px] overflow-y-auto">
                  {galleryItems.length === 0 ? (
                    <p className="text-xs font-mono text-slate-500 text-center py-8">
                      No gallery items published yet.
                    </p>
                  ) : (
                    galleryItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 border border-slate-200 rounded-2xl p-3 bg-white"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.title || "Proof"}
                              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                            />
                          )}
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono font-black uppercase text-[#b48629] block">
                              {item.proofType} • {item.country || "Global"}
                            </span>
                            <p className="text-xs font-black text-[#062148] truncate">
                              {item.title}
                            </p>
                            {item.caption && (
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.caption}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={deletingGalleryId === item.id}
                          onClick={() => handleDeleteGalleryItem(item)}
                          className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase transition shrink-0 cursor-pointer"
                        >
                          {deletingGalleryId === item.id ? "..." : "Delete"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: ACTIVITY & AUDIT HISTORY */}
            {activeRightTab === "history" && (
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {historyLogs.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500 text-center py-12">
                    No activity logs recorded yet.
                  </p>
                ) : (
                  historyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border border-slate-200 rounded-2xl p-4 bg-slate-50 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full bg-[#062148] text-white">
                          {log.actionType}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {formatTimestamp(log.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs font-black text-slate-900">
                        {log.applicantName} ({log.applicationId})
                      </p>
                      <p className="text-xs text-slate-600">{log.details}</p>
                      <p className="text-[10px] font-mono text-slate-400">
                        By: {log.performedBy || "Admin"}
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