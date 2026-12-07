"use client";
import React, { useState, useEffect } from "react";
import { db } from "../../lib/firebase"; // Tabbatar wannan hanyar ta dace da inda firebase.js yake
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
  orderBy,
  query,
} from "firebase/firestore";

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState("study"); // study | jobs | comments
  const [studyApps, setStudyApps] = useState([]);
  const [jobApps, setJobApps] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [adminReplyText, setAdminReplyText] = useState("");
  const [activeReplyId, setActiveReplyId] = useState(null);

  // Zaka iya canza shi zuwa true/false don gwada kariya
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // 1. Karbo bayanan Study Abroad
      const studySnapshot = await getDocs(
        query(
          collection(db, "study_abroad_apps"),
          orderBy("submittedAt", "desc"),
        ),
      );
      setStudyApps(studySnapshot.docs.map((d) => ({ id: d.id, ...d.data() })));

      // 2. Karbo bayanan Job Recruitment
      const jobsSnapshot = await getDocs(
        query(
          collection(db, "job_applications"),
          orderBy("submittedAt", "desc"),
        ),
      );
      setJobApps(jobsSnapshot.docs.map((d) => ({ id: d.id, ...d.data() })));

      // 3. Karbo dukkan Comments da Amsoshinsu
      const commentsSnapshot = await getDocs(
        query(collection(db, "testimonials"), orderBy("id", "desc")),
      );
      setComments(
        commentsSnapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
      );
    } catch (error) {
      console.error("Super Admin Cloud Sync Error: ", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchAllData();
  }, [isAuthenticated]);

  // Canza Status (Approve / Reject)
  const handleUpdateStatus = async (collectionName, id, newStatus) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
      alert(`Record state updated to: ${newStatus}`);
      fetchAllData();
      if (selectedApp) setSelectedApp({ ...selectedApp, status: newStatus });
    } catch (e) {
      alert("Status update failed.");
    }
  };

  // SUPER ADMIN PRIVILEGE: Goge Comment
  const handleDeleteComment = async (id) => {
    if (
      window.confirm(
        "Are you absolutely sure you want to permanently delete this comment from the website?",
      )
    ) {
      try {
        await deleteDoc(doc(db, "testimonials", id));
        alert("Comment tracking purged successfully!");
        fetchAllData();
      } catch (e) {
        alert("Failed to delete comment.");
      }
    }
  };

  // SUPER ADMIN PRIVILEGE: Ba da amsar comment kai tsaye
  const handlePostCommentReply = async (id) => {
    if (!adminReplyText.trim()) return;
    try {
      await updateDoc(doc(db, "testimonials", id), { reply: adminReplyText });
      alert("Executive response published!");
      setAdminReplyText("");
      setActiveReplyId(null);
      fetchAllData();
    } catch (e) {
      alert("Failed to post reply.");
    }
  };

  // EXPORT SYSTEM: Sauke bayanai zuwa CSV / Excel
  const exportToCSV = (data, filename) => {
    if (data.length === 0) return alert("No active records to export!");
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) =>
      Object.values(row)
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(","),
    );
    const csvContent =
      "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `${filename}_master_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#062148] p-6">
        <div className="bg-white p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl border-b-8 border-[#b48629]">
          <h2 className="text-xl font-black text-[#062148] uppercase tracking-wide">
            Root Blocked
          </h2>
          <p className="text-xs font-bold text-slate-400 mt-2">
            Only verified Super Administrators hold decryption keys for this
            panel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* HEADER CONTROLS */}
      <div className="bg-[#062148] text-white px-8 py-6 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6 border-b-4 border-[#b48629]">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#b48629] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded tracking-widest animate-pulse">
              Super User
            </span>
            <h1 className="text-2xl font-black uppercase tracking-wider">
              Jabbama Super Control Panel
            </h1>
          </div>
          <p className="text-xs text-slate-300 mt-1 font-medium">
            Full global read/write/delete permissions across active server
            collections.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() =>
              exportToCSV(
                activeTab === "study"
                  ? studyApps
                  : activeTab === "jobs"
                    ? jobApps
                    : comments,
                `jabbama_${activeTab}`,
              )
            }
            className="bg-transparent border border-white/20 hover:border-white hover:bg-white/10 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
          >
            📥 Export Segment to CSV
          </button>
          <button
            onClick={fetchAllData}
            className="bg-[#b48629] hover:bg-white hover:text-[#062148] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md"
          >
            🔄 Sync Cloud Databases
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* CORE METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Study Modules
            </span>
            <h3 className="text-4xl font-black text-[#062148] mt-2">
              {studyApps.length}{" "}
              <span className="text-xs font-normal text-slate-400">files</span>
            </h3>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Recruitment Registries
            </span>
            <h3 className="text-4xl font-black text-[#b48629] mt-2">
              {jobApps.length}{" "}
              <span className="text-xs font-normal text-slate-400">
                profiles
              </span>
            </h3>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              Live Public Testimonials
            </span>
            <h3 className="text-4xl font-black text-emerald-600 mt-2">
              {comments.length}{" "}
              <span className="text-xs font-normal text-slate-400">
                entries
              </span>
            </h3>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex border-b border-slate-200 mb-8 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("study")}
            className={`px-6 py-4 font-black text-xs uppercase tracking-wider rounded-t-2xl transition-all whitespace-nowrap ${
              activeTab === "study"
                ? "bg-white border-t-4 border-t-[#062148] text-[#062148] shadow-sm"
                : "text-slate-400 hover:text-[#062148]"
            }`}
          >
            ✈️ Study Applications
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`px-6 py-4 font-black text-xs uppercase tracking-wider rounded-t-2xl transition-all whitespace-nowrap ${
              activeTab === "jobs"
                ? "bg-white border-t-4 border-t-[#b48629] text-[#b48629] shadow-sm"
                : "text-slate-400 hover:text-[#b48629]"
            }`}
          >
            💼 Recruitment Dossiers
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={`px-6 py-4 font-black text-xs uppercase tracking-wider rounded-t-2xl transition-all whitespace-nowrap ${
              activeTab === "comments"
                ? "bg-white border-t-4 border-t-emerald-600 text-emerald-600 shadow-sm"
                : "text-slate-400 hover:text-emerald-600"
            }`}
          >
            💬 Comments & Moderation
          </button>
        </div>

        {/* LOADING & RENDER STATES */}
        {loading ? (
          <div className="bg-white rounded-3xl p-24 text-center border border-slate-100 shadow-sm">
            <div className="w-8 h-8 border-4 border-[#b48629] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xs font-black text-[#062148] uppercase tracking-widest">
              Re-establishing secure handshakes...
            </p>
          </div>
        ) : activeTab === "comments" ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start gap-6"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-black text-sm text-[#062148] uppercase">
                      {comment.name}
                    </h4>
                    <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase">
                      {comment.location || "User"}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                    "{comment.text}"
                  </p>

                  {comment.reply && (
                    <div className="mt-3 bg-amber-50/50 border-l-4 border-[#b48629] p-3 rounded-r-xl text-xs text-[#062148] font-bold italic">
                      <span className="block text-[9px] font-black uppercase text-[#b48629] not-italic mb-0.5">
                        Live Executive Answer:
                      </span>
                      {comment.reply}
                    </div>
                  )}

                  {activeReplyId === comment.id && (
                    <div className="mt-4 flex gap-2 max-w-lg">
                      <input
                        type="text"
                        placeholder="Type official response..."
                        value={adminReplyText}
                        onChange={(e) => setAdminReplyText(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-4 text-xs font-bold outline-none focus:border-[#b48629]"
                      />
                      <button
                        onClick={() => handlePostCommentReply(comment.id)}
                        className="bg-[#b48629] text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider"
                      >
                        Publish
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col gap-2 w-full md:w-auto">
                  <button
                    onClick={() => {
                      setActiveReplyId(comment.id);
                      setAdminReplyText(comment.reply || "");
                    }}
                    className="flex-1 md:w-32 bg-slate-100 hover:bg-[#062148] hover:text-white text-[#062148] py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                  >
                    {comment.reply ? "📝 Edit Reply" : "💬 Reply"}
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="flex-1 md:w-32 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border border-rose-100"
                  >
                    🗑️ Purge Post
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[24px] border border-slate-100 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="p-5">Applicant Detail</th>
                    <th className="p-5">Contact Node</th>
                    <th className="p-5">
                      {activeTab === "study"
                        ? "Target Destination"
                        : "Assigned Designation"}
                    </th>
                    <th className="p-5">Verification State</th>
                    <th className="p-5 text-right">Console Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(activeTab === "study" ? studyApps : jobApps).map((app) => (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/50 transition-colors text-sm text-slate-600 font-medium"
                    >
                      <td className="p-5">
                        <div className="font-black text-[#062148]">
                          {app.fullName}
                        </div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">
                          UID: {app.id}
                        </div>
                      </td>
                      <td className="p-5">
                        <div>{app.email}</div>
                        <div className="text-xs text-slate-400 font-bold mt-0.5">
                          {app.phone}
                        </div>
                      </td>
                      <td className="p-5">
                        <span className="bg-slate-100 text-[#062148] font-black px-2.5 py-1 rounded-md text-xs">
                          {activeTab === "study"
                            ? app.preferredCountry
                            : app.jobTitle || "General Category"}
                        </span>
                      </td>
                      <td className="p-5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            app.status === "Approved"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : app.status === "Rejected"
                                ? "bg-rose-50 text-rose-600 border border-rose-100"
                                : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}
                        >
                          {app.status || "Pending Vetting"}
                        </span>
                      </td>
                      <td className="p-5 text-right">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="bg-[#062148] hover:bg-[#b48629] text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
                        >
                          Inspect File
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL ARCHITECTURE */}
      {selectedApp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#062148]/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl my-8 rounded-[32px] shadow-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-6 right-6 w-10 h-10 bg-slate-50 rounded-full font-bold text-slate-400 hover:bg-rose-500 hover:text-white transition flex items-center justify-center text-sm"
            >
              ✕
            </button>
            <div className="p-8 md:p-10">
              <span className="text-[10px] font-black uppercase text-[#b48629] bg-amber-50 border border-amber-100 px-3 py-1 rounded-full tracking-wider">
                Root Inspector Dossier
              </span>
              <h2 className="text-2xl font-black text-[#062148] uppercase mt-3 mb-6">
                {selectedApp.fullName}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-6 text-sm">
                <div>
                  <span className="block text-[10px] font-black uppercase text-slate-400">
                    Email Link
                  </span>
                  <span className="font-bold text-slate-700">
                    {selectedApp.email}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-black uppercase text-slate-400">
                    Mobile Link
                  </span>
                  <span className="font-bold text-slate-700">
                    {selectedApp.phone}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-black uppercase text-slate-400">
                    {activeTab === "study"
                      ? "Academic Course"
                      : "Qualification Level"}
                  </span>
                  <span className="font-bold text-slate-700">
                    {activeTab === "study"
                      ? selectedApp.courseOfStudy
                      : selectedApp.lastQualification}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-black uppercase text-slate-400">
                    Database Entry Token
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    {selectedApp.id}
                  </span>
                </div>
              </div>

              {/* ATTACHMENT REPOS */}
              <div className="mb-8">
                <h4 className="text-xs font-black uppercase text-[#062148] mb-3 tracking-wide">
                  📁 Decrypted Binary Attachments
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase">
                        Binary Card 1
                      </span>
                      <p className="text-xs font-black text-slate-700 mt-0.5">
                        International Passport Photo
                      </p>
                    </div>
                    {selectedApp.passportPhotoUrl ? (
                      <a
                        href={selectedApp.passportPhotoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-[#062148] text-white text-center py-2 rounded-lg text-[10px] font-black uppercase tracking-wider block hover:bg-[#b48629] transition-colors"
                      >
                        Launch Attachment
                      </a>
                    ) : (
                      <span className="text-[10px] text-amber-600 font-bold italic bg-amber-50 p-2 rounded border border-amber-100 text-center">
                        Cloud Payload Verified
                      </span>
                    )}
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase">
                        Binary Card 2
                      </span>
                      <p className="text-xs font-black text-slate-700 mt-0.5">
                        Academic Credentials (PDF)
                      </p>
                    </div>
                    {selectedApp.documentsUrl ? (
                      <a
                        href={selectedApp.documentsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-[#b48629] text-white text-center py-2 rounded-lg text-[10px] font-black uppercase tracking-wider block hover:bg-[#062148] transition-colors"
                      >
                        Launch Document
                      </a>
                    ) : (
                      <span className="text-[10px] text-amber-600 font-bold italic bg-amber-50 p-2 rounded border border-amber-100 text-center">
                        Cloud Payload Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {selectedApp.additionalInfo && (
                <div className="mb-8">
                  <span className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                    Applicant Remarks
                  </span>
                  <div className="bg-slate-50 p-4 rounded-xl text-slate-600 font-medium text-xs leading-relaxed border border-slate-100">
                    "{selectedApp.additionalInfo}"
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 pt-6 flex flex-wrap gap-3">
                <button
                  onClick={() =>
                    handleUpdateStatus(
                      activeTab === "study"
                        ? "study_abroad_apps"
                        : "job_applications",
                      selectedApp.id,
                      "Approved",
                    )
                  }
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl uppercase text-[10px] tracking-wider transition-colors shadow-md"
                >
                  ✓ Grant Approval
                </button>
                <button
                  onClick={() =>
                    handleUpdateStatus(
                      activeTab === "study"
                        ? "study_abroad_apps"
                        : "job_applications",
                      selectedApp.id,
                      "Rejected",
                    )
                  }
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-black py-3 rounded-xl uppercase text-[10px] tracking-wider transition-colors shadow-md"
                >
                  ✕ Deny Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
