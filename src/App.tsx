import React, { useState, useEffect, useMemo } from "react";
import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
} from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import {
  Clock,
  ShieldCheck,
  Search,
  MessageSquare,
  LogOut,
  ChevronLeft,
  Download,
  LogIn,
} from "lucide-react";

// ============================================================
// 1. CẤU HÌNH FIREBASE
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyAVr_kDWuNabc0XWPE4r7Ez1-AUVMzNgfs",
  authDomain: "diem-danh-test-4.firebaseapp.com",
  projectId: "diem-danh-test-4",
  storageBucket: "diem-danh-test-4.firebasestorage.app",
  messagingSenderId: "651736514341",
  appId: "1:651736514341:web:5a533bae2f01da540264cc",
  measurementId: "G-Q5VM0YP7XR",
};

// ============================================================
// 2. DANH SÁCH EMAIL ĐƯỢC CẤP PHÉP
// ============================================================
const ALLOWED_USERS = {
  "tiensinttbenluc@gmail.com": { role: "commander", team: "Tất cả" },
  "thcsttbenluctieni8a5@gmail.com": { role: "leader", team: "Đội 1" },
  "doitruong2@gmail.com": { role: "leader", team: "Đội 2" },
  "doitruong3@gmail.com": { role: "leader", team: "Đội 3" },
  "doitruong4@gmail.com": { role: "leader", team: "Đội 4" },
};

const ACTIVITIES = [
  "Hoạt động 1: Tập trung",
  "Hoạt động 2: Trò chơi",
  "Hoạt động 3: Ăn trưa",
  "Hoạt động 4: Kỹ năng",
  "Hoạt động 5: Teambuilding",
  "Hoạt động 6: Tổng kết",
];

const INITIAL_MEMBERS = [
  { id: "TV001", name: "Bùi Phạm Tấn Quốc", class: "11A3", team: "Đội 1" },
  { id: "TV002", name: "Nguyễn Phước Tài", class: "11A2", team: "Đội 1" },
  { id: "TV003", name: "Võ Ngọc Quỳnh Như", class: "11A5", team: "Đội 1" },
  { id: "TV004", name: "Phạm Gia Huy", class: "11a6", team: "Đội 1" },
  { id: "TV005", name: "Huỳnh Phù SuSan", class: "11a6", team: "Đội 1" },
  { id: "TV006", name: "Phạm Nguyễn Ngọc Tuyền", class: "11A6", team: "Đội 1" },
  { id: "TV007", name: "Huỳnh Nguyễn Thế Vinh", class: "10a1", team: "Đội 1" },
  { id: "TV008", name: "Nguyễn Thị Hồng Hạnh ", class: "11a13", team: "Đội 1" },
  { id: "TV009", name: "Võ Ngọc Cát Tường", class: "11A9", team: "Đội 1" },
  { id: "TV010", name: "Nguyễn Thành Minh", class: "12A3", team: "Đội 1" },
  { id: "TV011", name: "Nguyễn Tiến Thịnh", class: "10A1", team: "Đội 1" },
  { id: "TV012", name: "Ngyễn Thị Ngọc Diễm ", class: "10A8", team: "Đội 1" },
  { id: "TV013", name: "Dương Ngọc Tiên", class: "10A1", team: "Đội 1" },
  { id: "TV014", name: "Nguyễn Thị Tuyết Hồng ", class: "10A8", team: "Đội 1" },
  { id: "TV015", name: "Trần Mạnh Khang", class: "10A4", team: "Đội 1" },
  { id: "TV016", name: "Hà Minh Quang", class: "11A17", team: "Đội 1" },
  { id: "TV017", name: "Phạm Lê Khánh Thư", class: "10A11", team: "Đội 1" },
  { id: "TV018", name: "Trần Võ Quỳnh Như", class: "10A1", team: "Đội 1" },
  { id: "TV019", name: "Nguyễn Thị Hoài An", class: "10A8", team: "Đội 1" },
  { id: "TV020", name: "Phạm Ngọc Khánh Vy", class: "10A8", team: "Đội 1" },
  {
    id: "TV021",
    name: "Phạm Nguyễn Kha Minh ",
    class: "11A14 ",
    team: "Đội 2",
  },
  { id: "TV022", name: "Phùng Thị Hương Thủy", class: "10A3", team: "Đội 2" },
  { id: "TV023", name: "Nguyễn Xuân Nguyên", class: "11A15", team: "Đội 2" },
  {
    id: "TV024",
    name: "Nguyễn Ngọc Phương Quỳnh",
    class: "11A15",
    team: "Đội 2",
  },
  { id: "TV025", name: "Nguyễn Tấn Lộc", class: "11A15", team: "Đội 2" },
  { id: "TV026", name: "Nguyễn Huỳnh Khánh An", class: "10A1", team: "Đội 2" },
  { id: "TV027", name: "đặng đoàn thảo vy ", class: "10A8", team: "Đội 2" },
  { id: "TV028", name: "Trần Nguyễn Ngọc Trâm", class: "10A8", team: "Đội 2" },
  { id: "TV029", name: "Phạm Thảo Nguyên", class: "10A1", team: "Đội 2" },
  { id: "TV030", name: "Huỳnh Thu Ngân", class: "11A13", team: "Đội 2" },
  { id: "TV031", name: "Phạm Thị Thảo Quyên", class: "11A13", team: "Đội 2" },
  { id: "TV032", name: "Nguyễn Phú Vinh ", class: "10A8", team: "Đội 2" },
  { id: "TV033", name: "Trương Đoàn Minh Châu", class: "10A1", team: "Đội 2" },
  { id: "TV034", name: "Đặng Huỳnh Yến Nhi ", class: "10A1", team: "Đội 2" },
  { id: "TV035", name: "Đinh Hồ Kim Ngân ", class: "10A8", team: "Đội 2" },
  { id: "TV036", name: "Lê Thanh Tâm Nhi", class: "12A5", team: "Đội 2" },
  { id: "TV037", name: "Mai Tường Vy", class: "10A1", team: "Đội 2" },
  { id: "TV038", name: "Hồ Ngọc Thanh Loan", class: "10A1", team: "Đội 2" },
  { id: "TV039", name: "Nguyễn Chí Tài ", class: "10A11", team: "Đội 2" },
  { id: "TV040", name: "Đoàn Minh Đạt", class: "10A11", team: "Đội 2" },
  { id: "TV041", name: "Bùi Nguyễn Văn Hữu", class: "10A11", team: "Đội 2" },
  { id: "TV042", name: "Lê Đỗ Minh Luân ", class: "10A2", team: "Đội 2" },
  { id: "TV043", name: "Tưởng Phạm Thảo Vy ", class: "10A11", team: "Đội 2" },
  { id: "TV044", name: "Giang Bảo Khánh An", class: "10A2", team: "Đội 2" },
  { id: "TV045", name: "Trần Thị Bình ", class: "12A9", team: "Đội 2" },
  { id: "TV046", name: "Võ Tiến Quí", class: "10A8", team: "Đội 2" },
  {
    id: "TV047",
    name: "Lê Nguyễn Kim Thuỷ Tiên",
    class: "10A4",
    team: "Đội 2",
  },
  { id: "TV048", name: "Lương Quốc Thắng", class: "10A4", team: "Đội 3" },
  { id: "TV049", name: "Nguyễn Thị Mỹ Tiên ", class: "10A2", team: "Đội 3" },
  { id: "TV050", name: "Phạm Ngọc Như Quỳnh", class: "10A4", team: "Đội 3" },
  { id: "TV051", name: "Nguyễn Huỳnh Như Ngọc", class: "10A2", team: "Đội 3" },
  { id: "TV052", name: "Nguyễn Ngọc Tường Vy", class: "10A2", team: "Đội 3" },
  { id: "TV053", name: "Nguyễn Thị Mỹ An", class: "11A13", team: "Đội 3" },
  { id: "TV054", name: "Võ Hoàng Ngọc Tuyền", class: "10A11", team: "Đội 3" },
  { id: "TV055", name: "Nguyễn Ngọc Tâm Như", class: "10A11", team: "Đội 3" },
  { id: "TV056", name: "Hùynh Thiên Phúc", class: "10A11", team: "Đội 3" },
  { id: "TV057", name: "Huỳnh Ngọc Bảo Ngân", class: "10A11", team: "Đội 3" },
  { id: "TV058", name: "Lê Ngọc Thảo", class: "11A5", team: "Đội 3" },
  { id: "TV059", name: "Phạm Thị Minh Khánh ", class: "12A9", team: "Đội 3" },
  { id: "TV060", name: "Trà Thị Ly Na", class: "10A1", team: "Đội 3" },
  { id: "TV061", name: "Lê Hoàng Thúy Vy", class: "10A10", team: "Đội 3" },
  { id: "TV062", name: "Nguyễn Ngọc Khả Uyên ", class: "11A12", team: "Đội 3" },
  { id: "TV063", name: "Phạm Ngọc Anh Thư", class: "11A16", team: "Đội 3" },
  { id: "TV064", name: "Nguyễn Minh Thu", class: "10A8", team: "Đội 3" },
  { id: "TV065", name: "Trần Mỹ Nhàn", class: "10A2", team: "Đội 3" },
  { id: "TV066", name: "Trần Lê Yến Vy", class: "11A17", team: "Đội 3" },
  { id: "TV067", name: "Huỳnh Chí Thắng", class: "10A2", team: "Đội 3" },
  {
    id: "TV068",
    name: "Huỳnh Nguyễn Khánh Ngọc",
    class: "10A5",
    team: "Đội 3",
  },
  { id: "TV069", name: "Nguyễn Ngọc Thanh Ngân", class: "10A4", team: "Đội 3" },
  { id: "TV070", name: "Huỳnh Huệ Minh", class: "10A4", team: "Đội 3" },
  { id: "TV071", name: "Nguyễn Thị Thanh Thanh", class: "10A4", team: "Đội 3" },
  { id: "TV072", name: "Võ Trần Khánh Hân", class: "10A5", team: "Đội 3" },
  { id: "TV073", name: "Phan Thảo Nhi", class: "10A4", team: "Đội 3" },
  { id: "TV074", name: "Phạm Hà Ái Mi", class: "10A4", team: "Đội 3" },
  { id: "TV075", name: "Nguyễn Hoàng Nguyên", class: "10A6", team: "Đội 3" },
  { id: "TV076", name: "Lê Đức Thành Năng", class: "12A7", team: "Đội 3" },
  { id: "TV077", name: "Nguyễn Phạm Minh Chiến", class: "12A7", team: "Đội 3" },
  { id: "TV078", name: "Phạm Quốc Huy", class: "10A2", team: "Đội 3" },
  { id: "TV079", name: "Huỳnh Thị Hồng Trang", class: "10A2", team: "Đội 3" },
  { id: "TV080", name: "Nguyễn Thị Ngọc Hoa ", class: "10A2", team: "Đội 3" },
  { id: "TV081", name: "Nguyễn Ngọc Anh", class: "11A17", team: "Đội 3" },
  { id: "TV082", name: "Khấu Ngọc Quế Trân", class: "10A5", team: "Đội 3" },
  { id: "TV083", name: "Võ Khánh Thy ", class: "10A8", team: "Đội 3" },
  { id: "TV084", name: "Dương Quốc Bảo ", class: "11A15", team: "Đội 3" },
  { id: "TV085", name: "Mai Thị Thúy Vy", class: "10A5", team: "Đội 3" },
  { id: "TV086", name: "Nguyễn Hoài An", class: "10A5", team: "Đội 3" },
  { id: "TV087", name: "Trần Ngọc Như Ý", class: "11A15", team: "Đội 3" },
  { id: "TV088", name: "Đặng Ngọc Thuỳ Trâm", class: "10A10", team: "Đội 4" },
  { id: "TV089", name: "Võ Thành Nghĩa", class: "11A5", team: "Đội 4" },
  { id: "TV090", name: "Mai Huỳnh Ngọc", class: "12A9", team: "Đội 4" },
  { id: "TV091", name: "Hà Võ Hồng Hân", class: "10A4", team: "Đội 4" },
  { id: "TV092", name: "Nguyễn Đặng Tâm Thanh", class: "12A9", team: "Đội 4" },
  { id: "TV093", name: "Nguyễn Anh Khoa ", class: "12A8", team: "Đội 4" },
  { id: "TV094", name: "Phạm Thị Như Ý ", class: "10A1", team: "Đội 4" },
  { id: "TV095", name: "Trần Lê Quốc Duy", class: "10A10", team: "Đội 4" },
  { id: "TV096", name: "Đoàn Bảo Vy ", class: "10A10 ", team: "Đội 4" },
  { id: "TV097", name: "Nguyễn Việt Nhung", class: "10A10", team: "Đội 4" },
  { id: "TV098", name: "Nguyễn Thị Thảo Vy", class: "10A10", team: "Đội 4" },
  { id: "TV099", name: "Nguyễn Hồng Hương", class: "10A1", team: "Đội 4" },
  { id: "TV100", name: "Võ Nguyễn Bảo Ngọc", class: "10A1", team: "Đội 4" },
  { id: "TV101", name: "phạm tú quỳnh", class: "10A3", team: "Đội 4" },
  { id: "TV102", name: "Nguyễn Ngọc Gia Hân", class: "12A9", team: "Đội 4" },
  { id: "TV103", name: "Nguyễn Châu Phương", class: "12A10", team: "Đội 4" },
  { id: "TV104", name: "Trần Lý Hồng Ngọc", class: "10A8", team: "Đội 4" },
  { id: "TV105", name: "Bùi Duy Minh Nhật", class: "12A9", team: "Đội 4" },
  { id: "TV106", name: "Nguyễn Mai Thanh", class: "10A5", team: "Đội 4" },
  { id: "TV107", name: "Lê Thị Kim Ngân", class: "11A17", team: "Đội 4" },
  { id: "TV108", name: "Phạm Bá Gia Minh", class: "11A17", team: "Đội 4" },
  { id: "TV109", name: "Nguyễn Hoàng Gia Hân", class: "", team: "Đội 4" },
  { id: "TV110", name: "Phạm Thị Thu Thảo", class: "11A17", team: "Đội 4" },
  { id: "TV111", name: "Lê Phan Tường Vy", class: "11A17", team: "Đội 4" },
  { id: "TV112", name: "Tô Hồng Liên ", class: "11A17 ", team: "Đội 4" },
  { id: "TV113", name: "Trần Kim Ngân ", class: "11A17 ", team: "Đội 4" },
  { id: "TV114", name: "Nguyễn Quốc Quy", class: "11A17", team: "Đội 4" },
  { id: "TV115", name: "Phạm Ngọc Kim Thảo ", class: "11A17 ", team: "Đội 4" },
];

const app = initializeApp(firebaseConfig);
const db = initializeFirestore(app, { experimentalForceLongPolling: true });
const auth = getAuth(app);
const appId = "diem-danh-doan-doi-2024";

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [selectedActivityIdx, setSelectedActivityIdx] = useState(null);
  const [attendanceData, setAttendanceData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // FIX TS2538: Đảm bảo email tồn tại và không bao giờ là undefined trước khi lookup
        const email = firebaseUser.email
          ? firebaseUser.email.toLowerCase()
          : "";

        if (email && email in ALLOWED_USERS) {
          // @ts-ignore - Ép kiểu để Vercel không bắt lỗi index
          const profile = ALLOWED_USERS[email];
          setUser(firebaseUser);
          setUserProfile(profile);
          setAuthError("");
        } else {
          signOut(auth);
          setAuthError(`Email ${email || "ẩn"} không có quyền truy cập.`);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !userProfile) return;
    const q = query(
      collection(db, "artifacts", appId, "public", "data", "attendance")
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const data = {};
        snapshot.forEach((doc) => {
          data[doc.id] = doc.data();
        });
        setAttendanceData(data);
      },
      (err) => console.error("Firebase Sync Error:", err)
    );
  }, [user, userProfile]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Auth Error:", error);
      setAuthError("Lỗi kết nối Google. Hãy kiểm tra Authorized domains.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setSelectedActivityIdx(null);
  };

  const updateAttendance = async (memberId, activityIdx, field, value) => {
    if (!user || !userProfile || userProfile.role === "commander") return;
    const docId = `${memberId}_act_${activityIdx}`;
    const current = attendanceData[docId] || {
      memberId,
      activityIdx,
      start: false,
      end: false,
      confirmed: false,
      note: "",
    };
    try {
      await setDoc(
        doc(db, "artifacts", appId, "public", "data", "attendance", docId),
        { ...current, [field]: value }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMembers = useMemo(() => {
    let list = INITIAL_MEMBERS;
    if (userProfile?.role === "leader")
      list = list.filter((m) => m.team === userProfile.team);
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(s) || m.id.toLowerCase().includes(s)
      );
    }
    return list;
  }, [userProfile, searchTerm]);

  const exportToCSV = () => {
    let csvContent =
      "Ma TV,Ho Ten,Lop,Doi,Hoat Dong,Bat dau,Ket thuc,Xac nhan,Ghi chu\n";
    INITIAL_MEMBERS.forEach((member) => {
      ACTIVITIES.forEach((act, idx) => {
        const data = attendanceData[`${member.id}_act_${idx}`] || {};
        const row = [
          member.id,
          member.name,
          member.class,
          member.team,
          act,
          data.start ? "X" : "",
          data.end ? "X" : "",
          data.confirmed ? "X" : "",
          data.note || "",
        ].join(",");
        csvContent += row + "\n";
      });
    });
    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute(
      "download",
      `Bao_Cao_${new Date().toLocaleDateString()}.csv`
    );
    link.click();
  };

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 text-center">
          <div className="bg-blue-600 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3">
            <ShieldCheck className="text-white" size={48} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2">
            Hệ Thống Nội Bộ
          </h1>
          <p className="text-slate-500 text-sm mb-8 font-medium">
            Đăng nhập bằng Email Google cấp phép.
          </p>
          <button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-3 py-4 bg-white border-2 border-slate-100 hover:border-blue-500 rounded-2xl font-bold text-slate-700 transition-all active:scale-95 shadow-sm"
          >
            {isLoggingIn ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            ) : (
              <>
                <LogIn size={20} className="text-blue-600" /> Đăng nhập ngay
              </>
            )}
          </button>
          {authError && (
            <div className="mt-6 p-4 bg-red-50 rounded-xl border border-red-100">
              <p className="text-red-600 text-xs font-bold leading-relaxed">
                {authError}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b sticky top-0 z-40 px-4 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          {selectedActivityIdx !== null && (
            <button
              onClick={() => setSelectedActivityIdx(null)}
              className="p-2 hover:bg-slate-100 rounded-full"
            >
              <ChevronLeft size={24} />
            </button>
          )}
          <div className="flex flex-col">
            <span className="font-black text-blue-600 text-[10px] uppercase tracking-widest leading-none">
              {userProfile.role === "commander" ? "CHỈ HUY" : userProfile.team}
            </span>
            <span className="font-bold text-slate-800 truncate text-sm sm:text-base">
              {selectedActivityIdx !== null
                ? ACTIVITIES[selectedActivityIdx]
                : "Trang chính"}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-red-500 transition-colors"
        >
          <LogOut size={20} />
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {userProfile.role === "commander" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border text-center">
                <div className="text-[10px] text-slate-400 font-black mb-1 uppercase tracking-widest">
                  Sĩ số
                </div>
                <div className="text-3xl font-black text-slate-800">
                  {INITIAL_MEMBERS.length}
                </div>
              </div>
              <button
                onClick={exportToCSV}
                className="bg-green-600 p-6 rounded-3xl shadow-lg text-white flex flex-col items-center justify-center active:scale-95 transition-all"
              >
                <Download size={24} className="mb-1" />
                <span className="text-xs font-black uppercase tracking-widest">
                  Xuất Excel
                </span>
              </button>
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border overflow-hidden">
              <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Giám sát nhanh
                </span>
                <input
                  placeholder="Tìm..."
                  className="text-xs border rounded-full px-4 py-1 outline-none focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 text-left uppercase">
                      <th className="p-4">Thành viên</th>
                      {ACTIVITIES.map((_, i) => (
                        <th key={i} className="p-3 text-center">
                          HĐ {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredMembers.map((m) => (
                      <tr key={m.id} className="hover:bg-blue-50/30">
                        <td className="p-4">
                          <div className="font-bold">{m.name}</div>
                          <div className="text-[9px] text-slate-400 uppercase">
                            {m.team}
                          </div>
                        </td>
                        {ACTIVITIES.map((_, i) => (
                          <td key={i} className="p-3 text-center">
                            <div
                              className={`w-2.5 h-2.5 rounded-full mx-auto ${
                                attendanceData[`${m.id}_act_${i}`]?.confirmed
                                  ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"
                                  : "bg-slate-200"
                              }`}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {userProfile.role === "leader" && selectedActivityIdx === null && (
          <div className="grid gap-4 sm:grid-cols-2">
            {ACTIVITIES.map((act, idx) => {
              const teamMembers = INITIAL_MEMBERS.filter(
                (m) => m.team === userProfile.team
              );
              const doneCount = teamMembers.filter(
                (m) => attendanceData[`${m.id}_act_${idx}`]?.confirmed
              ).length;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedActivityIdx(idx)}
                  className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-transparent hover:border-blue-500 hover:shadow-xl transition-all flex items-center justify-between group text-left"
                >
                  <div>
                    <div className="text-[10px] font-black text-blue-500 uppercase mb-1">
                      Hoạt động {idx + 1}
                    </div>
                    <div className="font-bold text-slate-800 group-hover:text-blue-700 leading-tight">
                      {act}
                    </div>
                  </div>
                  <div
                    className={`text-xl font-black ${
                      doneCount === teamMembers.length
                        ? "text-green-600"
                        : "text-slate-300"
                    }`}
                  >
                    {doneCount}/{teamMembers.length}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {userProfile.role === "leader" && selectedActivityIdx !== null && (
          <div className="space-y-4">
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                size={18}
              />
              <input
                placeholder="Tìm tên..."
                className="w-full pl-12 pr-4 py-4 bg-white border-none rounded-2xl shadow-sm outline-none text-lg font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="space-y-3 pb-20">
              {filteredMembers.map((member) => {
                const data =
                  attendanceData[`${member.id}_act_${selectedActivityIdx}`] ||
                  {};
                return (
                  <div
                    key={member.id}
                    className="bg-white rounded-3xl shadow-sm p-5 border-2 border-transparent transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center font-black text-blue-600 text-[10px]">
                          {member.id.slice(-3)}
                        </div>
                        <div>
                          <div className="font-black text-slate-800 leading-none">
                            {member.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-tight">
                            {member.class}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          updateAttendance(
                            member.id,
                            selectedActivityIdx,
                            "confirmed",
                            !data.confirmed
                          )
                        }
                        className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-1.5 ${
                          data.confirmed
                            ? "bg-green-600 text-white shadow-lg"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {data.confirmed ? "ĐÃ CHỐT" : "CHỐT"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <button
                        onClick={() =>
                          updateAttendance(
                            member.id,
                            selectedActivityIdx,
                            "start",
                            !data.start
                          )
                        }
                        className={`py-3 rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
                          data.start
                            ? "bg-blue-50 border-blue-500 text-blue-700"
                            : "bg-white border-slate-50 text-slate-200"
                        }`}
                      >
                        <Clock size={18} className="mb-1" />
                        <span className="text-[9px] font-black uppercase tracking-widest">
                          Đầu
                        </span>
                      </button>
                      <button
                        onClick={() =>
                          updateAttendance(
                            member.id,
                            selectedActivityIdx,
                            "end",
                            !data.end
                          )
                        }
                        className={`py-3 rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
                          data.end
                            ? "bg-amber-50 border-amber-500 text-amber-700"
                            : "bg-white border-slate-50 text-slate-200"
                        }`}
                      >
                        <Clock size={18} className="mb-1" />
                        <span className="text-[9px] font-black uppercase tracking-widest">
                          Cuối
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3 focus-within:bg-white border-2 border-transparent focus-within:border-blue-100 transition-all">
                      <MessageSquare size={16} className="text-slate-300" />
                      <input
                        placeholder="Ghi chú..."
                        className="bg-transparent outline-none w-full text-xs font-bold text-slate-600"
                        value={data.note || ""}
                        onChange={(e) =>
                          updateAttendance(
                            member.id,
                            selectedActivityIdx,
                            "note",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
