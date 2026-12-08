"use client";
import React, { useState, useEffect, useMemo } from "react";
import { db } from "../../../lib/firebase";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  setDoc,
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

const SIDEBAR_ITEMS = [
  { id: "dashboard", label: "Applicants & Revenue", badge: null },
  { id: "musashi-umrah", label: "Musashi Ramadan Visa", badge: "musashi" },
  { id: "create-user", label: "Create User", badge: "+ New" },
  { id: "users", label: "All Users", badge: "users" },
  { id: "gallery", label: "Proof Gallery", badge: "gallery" },
  { id: "history", label: "Audit History", badge: "logs" },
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

const generateStrongPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#!";
  let pass = "";
  for (let i = 0; i < 10; i += 1) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
};

export default function AdminPortalCommandPage() {
  const router = useRouter();
  const auth = useMemo(() => getAuth(db.app), []);

  // Admin Authentication State
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  // Sidebar & Navigation State
  const [activeSection, setActiveSection] = useState("dashboard"); // 'dashboard' | 'musashi-umrah' | 'create-user' | 'users' | 'gallery' | 'history'
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Dashboard Data State
  const [accounts, setAccounts] = useState([]);
  const [musashiVisas, setMusashiVisas] = useState([]);
  const [musashiSearchTerm, setMusashiSearchTerm] = useState("");
  const [savingMusashiId, setSavingMusashiId] = useState(null);
  const [deletingMusashiId, setDeletingMusashiId] = useState(null);
  const [portalUsers, setPortalUsers] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeRightTab, setActiveRightTab] = useState("manage"); // 'manage' | 'dossier'
  const [searchTerm, setSearchTerm] = useState("");
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [drafts, setDrafts] = useState({});

  // Create Portal User Form State
  const [newUserForm, setNewUserForm] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    applicationId: "",
    trackType: "Work Visa",
    sendEmail: true,
  });
  const [creatingUser, setCreatingUser] = useState(false);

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

      // Fetch Musashi Ramadan Umrah Visas
      try {
        const musashiSnap = await getDocs(
          query(collection(db, "ramadan_umrah_visas"), orderBy("createdAt", "desc"))
        );
        setMusashiVisas(
          musashiSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      } catch (musErr) {
        console.warn("Musashi Ramadan visas query fallback:", musErr);
        const fallbackMusashi = await getDocs(collection(db, "ramadan_umrah_visas"));
        setMusashiVisas(
          fallbackMusashi.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
      }

      // Fetch Portal Users from portal_accounts
      try {
        const usersSnap = await getDocs(
          query(collection(db, "portal_accounts"), orderBy("createdAt", "desc"))
        );
        setPortalUsers(
          usersSnap.docs.map((d) => ({
            id: d.id,
            email: decodeURIComponent(d.id),
            ...d.data(),
          }))
        );
      } catch (usrErr) {
        console.warn("Portal users query fallback:", usrErr);
        const fallbackUsers = await getDocs(collection(db, "portal_accounts"));
        setPortalUsers(
          fallbackUsers.docs.map((d) => ({
            id: d.id,
            email: decodeURIComponent(d.id),
            ...d.data(),
          }))
        );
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

  const handleUpdateMusashiStatus = async (item, nextStatus) => {
    if (!item) return;
    setSavingMusashiId(item.id);
    setFeedback("");

    try {
      await updateDoc(doc(db, "ramadan_umrah_visas", item.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });

      setMusashiVisas((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, status: nextStatus } : m))
      );

      await recordHistory({
        actionType: "UPDATE_MUSASHI_RAMADAN_VISA",
        applicationId: item.referenceId || item.id,
        applicantName: item.applicant?.fullName || "Applicant",
        category: "musashi-umrah",
        details: `Musashi Ramadan visa status updated to "${nextStatus}".`,
      });

      setFeedback(
        `Updated Musashi Ramadan Visa ${item.referenceId || item.id} to ${nextStatus}.`
      );
    } catch (err) {
      console.error("Error updating Musashi visa status:", err);
      setFeedback("Unable to update Musashi visa record.");
    } finally {
      setSavingMusashiId(null);
    }
  };

  const handleDeleteMusashiVisa = async (item) => {
    if (!item) return;
    const confirmed =
      typeof window !== "undefined"
        ? window.confirm(
            `Delete Musashi Ramadan visa record ${item.referenceId || item.id}?`
          )
        : true;
    if (!confirmed) return;

    setDeletingMusashiId(item.id);
    setFeedback("");

    try {
      await deleteDoc(doc(db, "ramadan_umrah_visas", item.id));
      setMusashiVisas((prev) => prev.filter((m) => m.id !== item.id));

      await recordHistory({
        actionType: "DELETE_MUSASHI_RAMADAN_VISA",
        applicationId: item.referenceId || item.id,
        applicantName: item.applicant?.fullName || "Applicant",
        category: "musashi-umrah",
        details: `Deleted Musashi Ramadan visa application ${item.referenceId || item.id}.`,
      });

      setFeedback(
        `Deleted Musashi Ramadan visa record ${item.referenceId || item.id}.`
      );
    } catch (err) {
      console.error("Error deleting Musashi visa record:", err);
      setFeedback("Unable to delete Musashi visa record.");
    } finally {
      setDeletingMusashiId(null);
    }
  };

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

  const handleCreatePortalUser = async (e) => {
    e.preventDefault();
    const cleanEmail = newUserForm.email.trim().toLowerCase();
    const cleanPass = newUserForm.password.trim();
    const cleanAppId =
      newUserForm.applicationId.trim() ||
      `SVP-${Math.floor(100000 + Math.random() * 900000)}`;

    if (!cleanEmail || !cleanPass) {
      setFeedback("Please enter both user email and password.");
      return;
    }

    setCreatingUser(true);
    setFeedback("");

    try {
      const docId = encodeURIComponent(cleanEmail);
      const userPayload = {
        email: cleanEmail,
        loginUser: cleanEmail,
        password: cleanPass,
        fullName: newUserForm.fullName.trim() || "Portal Applicant",
        phone: newUserForm.phone.trim(),
        applicationId: cleanAppId,
        trackType: newUserForm.trackType,
        role: "user",
        status: "Active",
        createdBy: adminEmail || "Admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, "portal_accounts", docId), userPayload, {
        merge: true,
      });

      const createdItem = {
        id: docId,
        ...userPayload,
        createdAt: new Date(),
      };

      setPortalUsers((prev) => {
        const filtered = prev.filter(
          (u) => u.id !== docId && (u.email || "").toLowerCase() !== cleanEmail
        );
        return [createdItem, ...filtered];
      });

      let emailStatusNote = "";
      if (newUserForm.sendEmail) {
        try {
          const res = await fetch("/api/send-portal-credentials", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              toEmail: cleanEmail,
              fullName: userPayload.fullName,
              loginUser: cleanEmail,
              password: cleanPass,
              applicationId: cleanAppId,
              trackType: userPayload.trackType,
              portalUrl:
                typeof window !== "undefined"
                  ? `${window.location.origin}/login`
                  : "/login",
            }),
          });
          if (res.ok) {
            emailStatusNote = ` Credentials emailed to ${cleanEmail}.`;
          }
        } catch (mailErr) {
          console.warn("Credentials email skipped/failed:", mailErr);
        }
      }

      await recordHistory({
        actionType: "CREATE_PORTAL_USER",
        applicationId: cleanAppId,
        applicantName: userPayload.fullName,
        category: "users",
        details: `Created portal user account for ${cleanEmail} (${userPayload.trackType}).`,
      });

      setNewUserForm({
        email: "",
        password: "",
        fullName: "",
        phone: "",
        applicationId: "",
        trackType: "Work Visa",
        sendEmail: true,
      });

      setFeedback(
        `User account created for ${cleanEmail} (ID: ${cleanAppId}).${emailStatusNote}`
      );
      setActiveSection("users");
    } catch (err) {
      console.error("Failed to create portal user:", err);
      setFeedback("Unable to create user account in Firestore.");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeletePortalUser = async (userItem) => {
    if (!userItem) return;
    const confirmed =
      typeof window !== "undefined"
        ? window.confirm(
            `Remove portal user ${userItem.email || userItem.id}?`
          )
        : true;
    if (!confirmed) return;

    setDeletingUserId(userItem.id);
    setFeedback("");

    try {
      await deleteDoc(doc(db, "portal_accounts", userItem.id));
      setPortalUsers((prev) => prev.filter((u) => u.id !== userItem.id));

      await recordHistory({
        actionType: "DELETE_PORTAL_USER",
        applicationId: userItem.applicationId || "USER",
        applicantName: userItem.fullName || userItem.email || "User",
        category: "users",
        details: `Deleted portal user ${userItem.email || userItem.id}.`,
      });

      setFeedback(`Deleted user ${userItem.email || userItem.id}.`);
    } catch (err) {
      console.error("Error deleting user:", err);
      setFeedback("Unable to delete portal user.");
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleCopyText = async (text, label = "Value") => {
    if (!text || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(String(text));
      setFeedback(`${label} copied to clipboard.`);
    } catch (err) {
      console.error("Copy error:", err);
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

  const filteredMusashiVisas = useMemo(() => {
    const needle = musashiSearchTerm.trim().toLowerCase();
    if (!needle) return musashiVisas;
    return musashiVisas.filter(
      (m) =>
        (m.referenceId || "").toLowerCase().includes(needle) ||
        (m.applicant?.fullName || "").toLowerCase().includes(needle) ||
        (m.applicant?.passportNumber || "").toLowerCase().includes(needle) ||
        (m.tierTitle || "").toLowerCase().includes(needle)
    );
  }, [musashiVisas, musashiSearchTerm]);

  const musashiTotalNgn = useMemo(() => {
    return musashiVisas.reduce(
      (sum, item) => sum + (Number(item.payableAmountNgn) || 0),
      0
    );
  }, [musashiVisas]);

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

  const filteredPortalUsers = useMemo(() => {
    const needle = userSearchTerm.trim().toLowerCase();
    if (!needle) return portalUsers;
    return portalUsers.filter(
      (u) =>
        (u.email || "").toLowerCase().includes(needle) ||
        (u.fullName || "").toLowerCase().includes(needle) ||
        (u.applicationId || "").toLowerCase().includes(needle) ||
        (u.phone || "").toLowerCase().includes(needle)
    );
  }, [portalUsers, userSearchTerm]);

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

  const getBadgeValue = (badgeKey) => {
    if (badgeKey === "musashi") return musashiVisas.length;
    if (badgeKey === "users") return portalUsers.length;
    if (badgeKey === "gallery") return galleryItems.length;
    if (badgeKey === "logs") return historyLogs.length;
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* LEFT SIDEBAR */}
      <aside
        className={`${
          mobileNavOpen ? "block" : "hidden"
        } lg:block w-full lg:w-72 bg-[#062148] text-white lg:min-h-screen p-6 flex-shrink-0 shadow-2xl`}
      >
        <div className="space-y-6 lg:sticky lg:top-6">
          <div className="border-b border-white/10 pb-5">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
              Seven Visa Processing
            </span>
            <h2 className="text-xl font-black uppercase italic tracking-tight mt-1">
              Admin Sidebar
            </h2>
            <p className="text-[11px] font-mono text-slate-300 truncate mt-1">
              {adminEmail}
            </p>
          </div>

          <nav className="space-y-2">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeSection === item.id;
              const badgeCount = getBadgeValue(item.badge);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileNavOpen(false);
                    setFeedback("");
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? "bg-[#b48629] text-[#062148] shadow-lg"
                      : "bg-white/5 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge === "+ New" ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#062148] text-[#b48629]">
                      + New
                    </span>
                  ) : badgeCount !== null ? (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        active
                          ? "bg-[#062148] text-white"
                          : "bg-white/10 text-slate-200"
                      }`}
                    >
                      {badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 pt-5 space-y-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-400 block">
              Quick Portals
            </span>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <Link
                href="/portal/work-visa"
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 font-bold text-slate-200 transition"
              >
                Work Visa Portal
              </Link>
              <Link
                href="/portal/scholarship"
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 font-bold text-slate-200 transition"
              >
                Scholarship Portal
              </Link>
              <Link
                href="/portal/visit-visa"
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 font-bold text-slate-200 transition"
              >
                Visit Visa Portal
              </Link>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={fetchAllData}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              ↻ Refresh Records
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              ⎋ Logout
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 py-6 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Top Bar */}
          <div className="bg-white rounded-[28px] p-5 sm:p-6 shadow border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#b48629] block">
                Executive Operations • {activeSection.toUpperCase()}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#062148] uppercase italic tracking-tight">
                {activeSection === "dashboard" &&
                  "Admin Command & Revenue Center"}
                {activeSection === "musashi-umrah" &&
                  `Musashi Ramadan Umrah Visa Desk (${musashiVisas.length})`}
                {activeSection === "create-user" && "Create Portal User"}
                {activeSection === "users" &&
                  `Registered Portal Users (${portalUsers.length})`}
                {activeSection === "gallery" &&
                  `Scrolling Proof Gallery (${galleryItems.length})`}
                {activeSection === "history" &&
                  `Admin Audit History (${historyLogs.length})`}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                className="lg:hidden px-4 py-2.5 rounded-xl bg-[#062148] text-white text-xs font-black uppercase cursor-pointer"
              >
                {mobileNavOpen ? "Hide Menu" : "☰ Menu"}
              </button>
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#062148] text-xs font-black uppercase transition"
              >
                ← Main Site
              </Link>
            </div>
          </div>

          {feedback && (
            <div className="bg-amber-50 border border-[#b48629] text-[#062148] px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center justify-between gap-4">
              <span>{feedback}</span>
              <button
                type="button"
                onClick={() => setFeedback("")}
                className="text-[11px] font-black uppercase underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* MUSASHI RAMADAN UMRAH VISA SECTION FOR ADMIN */}
          {activeSection === "musashi-umrah" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#062148] text-white rounded-[24px] p-5 shadow">
                  <span className="text-[10px] font-mono uppercase text-amber-300 block">
                    Musashi Ramadan Applications
                  </span>
                  <div className="text-2xl font-black mt-1">
                    {musashiVisas.length}
                  </div>
                </div>
                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Total Ramadan Visa Volume (NGN)
                  </span>
                  <div className="text-2xl font-black text-[#062148] mt-1">
                    ₦{musashiTotalNgn.toLocaleString("en-NG")}
                  </div>
                </div>
                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Scope
                  </span>
                  <div className="text-sm font-black text-emerald-700 mt-2">
                    Ramadan Visa Only • No Flight Ticket
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-black text-[#062148] uppercase">
                    Musashi Ramadan Visa Submissions (Firestore: ramadan_umrah_visas)
                  </h2>
                  <input
                    type="text"
                    value={musashiSearchTerm}
                    onChange={(e) => setMusashiSearchTerm(e.target.value)}
                    placeholder="Search Ref ID, Name, Passport, Tier..."
                    className="w-full sm:w-72 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                </div>

                {loading ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Loading Musashi Ramadan visa applications...
                  </p>
                ) : filteredMusashiVisas.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No Musashi Ramadan visa records found yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                          <th className="py-3 pr-3">Ref ID</th>
                          <th className="py-3 pr-3">Applicant &amp; Passport</th>
                          <th className="py-3 pr-3">Ramadan Tier</th>
                          <th className="py-3 pr-3">Fee (NGN)</th>
                          <th className="py-3 pr-3">Status</th>
                          <th className="py-3 text-right">Admin Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredMusashiVisas.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3 font-mono font-bold text-[#062148]">
                              {item.referenceId || item.id}
                            </td>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-slate-900">
                                {item.applicant?.fullName || "N/A"}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                Passport: {item.applicant?.passportNumber || "N/A"} •{" "}
                                {item.applicant?.whatsapp || ""}
                              </div>
                            </td>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-slate-800">
                                {item.tierTitle || "Ramadan Visa"}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {item.applicantsCount || 1} applicant(s) •{" "}
                                {item.ramadanWindow || "Ramadan"}
                              </div>
                            </td>
                            <td className="py-3 pr-3 font-black text-[#062148]">
                              ₦
                              {Number(item.payableAmountNgn || 0).toLocaleString(
                                "en-NG"
                              )}
                            </td>
                            <td className="py-3 pr-3">
                              <select
                                value={item.status || "Pending"}
                                disabled={savingMusashiId === item.id}
                                onChange={(e) =>
                                  handleUpdateMusashiStatus(item, e.target.value)
                                }
                                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold bg-white"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Approved">Approved</option>
                                <option value="Paid — Musashi Ramadan Visa Processing Active">
                                  Paid / Active
                                </option>
                              </select>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                disabled={deletingMusashiId === item.id}
                                onClick={() => handleDeleteMusashiVisa(item)}
                                className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] cursor-pointer"
                              >
                                {deletingMusashiId === item.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 1: APPLICANTS & REVENUE DASHBOARD */}
          {activeSection === "dashboard" && (
            <div className="space-y-6">
              {/* KPI / Revenue Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Total Applicants
                  </span>
                  <div className="text-2xl font-black text-[#062148] mt-1">
                    {financialSummary.totalApplicants}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Work: {financialSummary.workCount} • Study:{" "}
                    {financialSummary.scholarshipCount} • Visit:{" "}
                    {financialSummary.visitCount}
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Approved Files
                  </span>
                  <div className="text-2xl font-black text-emerald-700 mt-1">
                    {financialSummary.approvedCount}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Cleared &amp; processed records
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Total Paid (NGN)
                  </span>
                  <div className="text-2xl font-black text-[#062148] mt-1">
                    ₦{financialSummary.totalNGN.toLocaleString("en-NG")}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Recorded Naira payments
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-5 shadow border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Total Paid (USD)
                  </span>
                  <div className="text-2xl font-black text-[#b48629] mt-1">
                    ${financialSummary.totalUSD.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Recorded Dollar payments
                  </div>
                </div>
              </div>

              {/* Category Tabs & Search */}
              <div className="bg-white rounded-[28px] p-5 shadow border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                        activeCategory === tab.id
                          ? "bg-[#062148] text-[#b48629]"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ID, name, email, country, payment ref..."
                  className="w-full md:w-80 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {/* Left List + Right Manage/Dossier */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Applicants List */}
                <div className="lg:col-span-5 bg-white rounded-[28px] p-5 shadow border border-slate-200 space-y-3 max-h-[760px] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="text-sm font-black uppercase text-[#062148]">
                      Applicants ({filteredAccounts.length})
                    </h2>
                    {loading && (
                      <span className="text-[11px] font-mono text-slate-400">
                        Loading...
                      </span>
                    )}
                  </div>

                  {filteredAccounts.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">
                      No matching applicant records found.
                    </p>
                  ) : (
                    filteredAccounts.map((acc) => {
                      const isSelected = selectedAccount?.id === acc.id;
                      return (
                        <div
                          key={acc.id}
                          onClick={() => setSelectedId(acc.id)}
                          className={`p-4 rounded-2xl border cursor-pointer transition ${
                            isSelected
                              ? "border-[#062148] bg-amber-50/50"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-mono font-bold text-[#b48629]">
                                {acc.applicationId || acc.id}
                              </span>
                              <div className="font-bold text-sm text-slate-900">
                                {acc.fullName || "Applicant"}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {acc.email || ""} •{" "}
                                {acc.destinationCountry || acc.category || ""}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5">
                              <span
                                className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                                  (acc.status || "").toLowerCase() ===
                                  "approved"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : (acc.status || "").toLowerCase() ===
                                      "processing"
                                    ? "bg-sky-100 text-sky-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {acc.status || "Pending"}
                              </span>
                              <button
                                type="button"
                                disabled={deletingId === acc.id}
                                onClick={(e) => handleDeleteAccount(acc, e)}
                                className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                              >
                                {deletingId === acc.id ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right Pane: Manage vs Dossier */}
                <div className="lg:col-span-7 bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-5">
                  {!selectedAccount ? (
                    <p className="text-xs text-slate-500 py-12 text-center">
                      Select an applicant from the list to inspect or update.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <span className="text-[10px] font-mono uppercase text-[#b48629] font-bold">
                            {selectedAccount.applicationId || selectedAccount.id}
                          </span>
                          <h3 className="text-lg font-black text-[#062148]">
                            {selectedAccount.fullName || "Applicant"}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {selectedAccount.email} • {selectedAccount.phone}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveRightTab("manage")}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase cursor-pointer ${
                              activeRightTab === "manage"
                                ? "bg-[#062148] text-white"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            Manage File
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveRightTab("dossier")}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase cursor-pointer ${
                              activeRightTab === "dossier"
                                ? "bg-[#062148] text-white"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            Full Dossier
                          </button>
                        </div>
                      </div>

                      {activeRightTab === "manage" ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-black uppercase text-slate-700 mb-1">
                                Application Status
                              </label>
                              <select
                                value={activeDraft.status || "Pending"}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "status",
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-bold bg-white"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-black uppercase text-slate-700 mb-1">
                                Recorded Payment
                              </label>
                              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-[#062148]">
                                {selectedAccount.amountPaid || "Not recorded"} •{" "}
                                {selectedAccount.paymentRef || "No Ref"}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-black uppercase text-slate-700 mb-1">
                              Admin Note / Case Instructions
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
                              placeholder="Enter internal or portal notes for this applicant..."
                              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block font-bold text-slate-600 mb-1">
                                Offer Letter URL
                              </label>
                              <input
                                type="text"
                                value={activeDraft.offerLetterUrl || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "offerLetterUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-600 mb-1">
                                Admission Letter URL
                              </label>
                              <input
                                type="text"
                                value={activeDraft.admissionLetterUrl || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "admissionLetterUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-600 mb-1">
                                Scholarship Letter URL
                              </label>
                              <input
                                type="text"
                                value={activeDraft.scholarshipLetterUrl || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "scholarshipLetterUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-600 mb-1">
                                Visa Document URL
                              </label>
                              <input
                                type="text"
                                value={activeDraft.visaDocumentUrl || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "visaDocumentUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block font-bold text-slate-600 mb-1">
                                Travel Itinerary URL
                              </label>
                              <input
                                type="text"
                                value={activeDraft.travelItineraryUrl || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    selectedAccount.id,
                                    "travelItineraryUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://..."
                                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3 pt-2">
                            <button
                              type="button"
                              disabled={savingId === selectedAccount.id}
                              onClick={() => handleSaveAccount(selectedAccount)}
                              className="px-5 py-2.5 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase transition cursor-pointer"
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
                              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase transition cursor-pointer"
                            >
                              Quick Approve
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2 overflow-x-auto">
                          <div className="font-black uppercase text-[#062148]">
                            Applicant Dossier Payload
                          </div>
                          <pre className="text-[11px] text-slate-700 whitespace-pre-wrap">
                            {JSON.stringify(selectedAccount, null, 2)}
                          </pre>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: CREATE PORTAL USER */}
          {activeSection === "create-user" && (
            <form
              onSubmit={handleCreatePortalUser}
              className="bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4 max-w-2xl"
            >
              <h2 className="text-base font-black text-[#062148] uppercase">
                Create New Portal User Account
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newUserForm.fullName}
                    onChange={(e) =>
                      setNewUserForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    placeholder="Applicant full name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={newUserForm.phone}
                    onChange={(e) =>
                      setNewUserForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="+234..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    User Email (Login Username) *
                  </label>
                  <input
                    type="email"
                    required
                    value={newUserForm.email}
                    onChange={(e) =>
                      setNewUserForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="user@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Portal Password *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newUserForm.password}
                      onChange={(e) =>
                        setNewUserForm((p) => ({
                          ...p,
                          password: e.target.value,
                        }))
                      }
                      placeholder="Set password"
                      className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewUserForm((p) => ({
                          ...p,
                          password: generateStrongPassword(),
                        }))
                      }
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#062148] cursor-pointer"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Application ID (Auto if blank)
                  </label>
                  <input
                    type="text"
                    value={newUserForm.applicationId}
                    onChange={(e) =>
                      setNewUserForm((p) => ({
                        ...p,
                        applicationId: e.target.value,
                      }))
                    }
                    placeholder="SVP-123456"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Track Type
                  </label>
                  <select
                    value={newUserForm.trackType}
                    onChange={(e) =>
                      setNewUserForm((p) => ({
                        ...p,
                        trackType: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs bg-white"
                  >
                    <option value="Work Visa">Work Visa</option>
                    <option value="Scholarship">Scholarship</option>
                    <option value="Visit Visa">Visit Visa</option>
                    <option value="Ramadan Umrah Visa">Ramadan Umrah Visa</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newUserForm.sendEmail}
                  onChange={(e) =>
                    setNewUserForm((p) => ({
                      ...p,
                      sendEmail: e.target.checked,
                    }))
                  }
                />
                <span>Send login credentials via email (/api/send-portal-credentials)</span>
              </label>

              <button
                type="submit"
                disabled={creatingUser}
                className="px-6 py-3 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase transition cursor-pointer"
              >
                {creatingUser ? "Creating User..." : "Create Portal User"}
              </button>
            </form>
          )}

          {/* SECTION 3: ALL PORTAL USERS */}
          {activeSection === "users" && (
            <div className="bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-black text-[#062148] uppercase">
                  Portal Accounts ({filteredPortalUsers.length})
                </h2>
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={(e) => setUserSearchTerm(e.target.value)}
                  placeholder="Search user email, name, app ID..."
                  className="w-full sm:w-72 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              {filteredPortalUsers.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No portal users found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                        <th className="py-3 pr-3">User / Email</th>
                        <th className="py-3 pr-3">App ID</th>
                        <th className="py-3 pr-3">Track</th>
                        <th className="py-3 pr-3">Password</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPortalUsers.map((usr) => (
                        <tr key={usr.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-3">
                            <div className="font-bold text-slate-900">
                              {usr.fullName || "Portal User"}
                            </div>
                            <div className="font-mono text-[11px] text-slate-600">
                              {usr.email}
                            </div>
                          </td>
                          <td className="py-3 pr-3 font-mono font-bold text-[#062148]">
                            {usr.applicationId || "-"}
                          </td>
                          <td className="py-3 pr-3">{usr.trackType || "-"}</td>
                          <td className="py-3 pr-3 font-mono">
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(usr.password || "", "Password")
                              }
                              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] cursor-pointer"
                            >
                              {usr.password ? `${usr.password} (Copy)` : "-"}
                            </button>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              disabled={deletingUserId === usr.id}
                              onClick={() => handleDeletePortalUser(usr)}
                              className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] cursor-pointer"
                            >
                              {deletingUserId === usr.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: SCROLLING PROOF GALLERY */}
          {activeSection === "gallery" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handlePublishGalleryItem}
                className="lg:col-span-5 bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4 h-fit"
              >
                <h2 className="text-base font-black text-[#062148] uppercase">
                  Publish Proof To Gallery
                </h2>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Proof Category
                  </label>
                  <select
                    value={galleryForm.proofType}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        proofType: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs bg-white"
                  >
                    {PROOF_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={galleryForm.title}
                    onChange={(e) =>
                      setGalleryForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. UK Skilled Visa Issued"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={galleryForm.country}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        country: e.target.value,
                      }))
                    }
                    placeholder="e.g. United Kingdom"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Caption
                  </label>
                  <input
                    type="text"
                    value={galleryForm.caption}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        caption: e.target.value,
                      }))
                    }
                    placeholder="Short description"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Image URL or File (&lt; 1.5 MB) *
                  </label>
                  <input
                    type="text"
                    value={galleryForm.imageUrl}
                    onChange={(e) =>
                      setGalleryForm((p) => ({
                        ...p,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://... or upload below"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs mb-2"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryFileChange}
                    className="text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={uploadingGallery}
                  className="w-full py-3 rounded-xl bg-[#062148] hover:bg-[#b48629] hover:text-[#062148] text-white font-black text-xs uppercase transition cursor-pointer"
                >
                  {uploadingGallery ? "Publishing..." : "Publish To Gallery"}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4">
                <h2 className="text-base font-black text-[#062148] uppercase">
                  Published Gallery Proofs ({galleryItems.length})
                </h2>

                {galleryItems.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    No gallery items published yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {galleryItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between"
                      >
                        <div>
                          <img
                            src={item.imageUrl}
                            alt={item.title || item.proofType}
                            className="w-full h-36 object-cover"
                          />
                          <div className="p-3.5">
                            <div className="text-[10px] font-black uppercase text-[#b48629]">
                              {item.proofType} • {item.country}
                            </div>
                            <div className="font-bold text-xs text-slate-900 mt-0.5">
                              {item.title}
                            </div>
                            {item.caption && (
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {item.caption}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="px-3.5 pb-3.5">
                          <button
                            type="button"
                            disabled={deletingGalleryId === item.id}
                            onClick={() => handleDeleteGalleryItem(item)}
                            className="w-full py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[11px] cursor-pointer"
                          >
                            {deletingGalleryId === item.id
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 5: AUDIT HISTORY */}
          {activeSection === "history" && (
            <div className="bg-white rounded-[28px] p-6 shadow border border-slate-200 space-y-4">
              <h2 className="text-base font-black text-[#062148] uppercase">
                Admin Activity &amp; Audit Logs ({historyLogs.length})
              </h2>

              {historyLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No audit logs recorded yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {historyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-xs flex flex-wrap items-start justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="font-black text-[#062148]">
                          {log.actionType} — {log.applicationId} ({log.applicantName})
                        </div>
                        <div className="text-slate-600">{log.details}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          By: {log.performedBy || "Admin"} • Category:{" "}
                          {log.category || "system"}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {formatTimestamp(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}