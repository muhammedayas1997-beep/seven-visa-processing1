"use client";
import React, { useState } from "react";
import { auth, db } from "../../../lib/firebase"; // Na ƙara shigo da db (Firestore)
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore"; // Don duba role a Firestore
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Yi login a Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // 2. Duba role ɗin mai amfani a Firestore collection na "users" ko "admins"
      // Note: Tabbatar kana da document mai ID na UID ɗin mutum a Firestore, mai ɗauke da role: "superadmin"
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = docSnap.data();

        // 3. Tantance idan role ɗinsa "superadmin" ne
        if (userData.role === "superadmin") {
          // Idan shi superadmin ne, zai wuce zuwa sabon folder na /superadmin
          router.push("/superadmin");
        } else {
          // Idan ba superadmin ba ne, za mu fitar da shi (sign out) sannan mu hana shi shiga
          await signOut(auth);
          alert(
            "Kuskure: Ba ka da ikon shiga wannan sashen. Na Super Admin ne kawai.",
          );
        }
      } else {
        // Idan babu bayanansa kwata-kwata a Firestore
        await signOut(auth);
        alert("Kuskure: Ba a sami bayanan asusunka a tsarin mu ba.");
      }
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#062148] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md p-12 rounded-[40px] shadow-2xl">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-[#062148] uppercase italic">
            Seven Admin
          </h2>
          <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-2">
            Super Admin Console Access Only
          </p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <input
            type="email"
            placeholder="Admin Email"
            className="w-full bg-gray-50 p-5 rounded-2xl border-2 border-transparent focus:border-[#b48629] outline-none font-bold text-slate-900"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full bg-gray-50 p-5 rounded-2xl border-2 border-transparent focus:border-[#b48629] outline-none font-bold text-slate-900"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            disabled={loading}
            className={`w-full py-5 rounded-2xl font-black uppercase italic transition text-white ${
              loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#062148] hover:bg-[#b48629]"
            }`}
          >
            {loading ? "Authenticating Admin Role..." : "Login to Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
