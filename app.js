// CaddyQ Application Logic

// --- Golf Courses Database (Google Maps Simulator Data) ---
const GOLF_COURSES = [
  {
    name: "Nikanti Golf Club",
    address: "333 Moo 2, T. Thamma Sala, A. Mueang, Nakhon Pathom 73000",
    lat: 13.8447,
    lng: 100.0482,
    details: "18 Holes, Par 72. Unique layout with three loops of six holes."
  },
  {
    name: "Alpine Golf Club",
    address: "99 Moo 9, T. Khlong Ha, A. Khlong Luang, Pathum Thani 12120",
    lat: 14.0792,
    lng: 100.7025,
    details: "18 Holes, Par 72. Ronald M. Garl championship course, hosted Johnnie Walker Classic."
  },
  {
    name: "Thai Country Club",
    address: "88 Moo 1, Bangna-Trad Km 35.5, Bang Pakong, Chachoengsao 24130",
    lat: 13.5701,
    lng: 100.9168,
    details: "18 Holes, Par 72. Managed by Peninsula Hotel, hosted Tiger Woods in 1997."
  },
  {
    name: "Amata Spring Country Club",
    address: "700/3-9 Moo 6, T. Nong Mai Daeng, A. Mueang, Chonburi 20000",
    lat: 13.4184,
    lng: 101.0028,
    details: "18 Holes, Par 72. Private exclusive club, hosted Thailand Golf Championship."
  },
  {
    name: "Ayodhya Links",
    address: "99 Moo 2, T. Phra Phrathat, A. Uthai, Ayutthaya 13210",
    lat: 14.3642,
    lng: 100.6715,
    details: "18 Holes, Par 72. Ultra-exclusive private club, Ranked Top 100 in the world."
  },
  {
    name: "Chee Chan Golf Resort",
    address: "108/18 Moo 6, T. Na Jomtien, A. Sattahip, Chonburi 20250",
    lat: 12.7621,
    lng: 100.9576,
    details: "18 Holes, Par 72. Located under the shadow of Chee Chan Buddha Mountain."
  },
  {
    name: "Black Mountain Golf Club",
    address: "565 Moo 7, T. Hin Lek Fai, A. Hua Hin, Prachuap Khiri Khan 77110",
    lat: 12.6138,
    lng: 99.8924,
    details: "27 Holes, Par 72. Award-winning championship course set in a valley."
  },
  {
    name: "Siam Country Club Old Course",
    address: "50 Moo 9, T. Pong, A. Bang Lamung, Chonburi 20150",
    lat: 12.9234,
    lng: 100.9945,
    details: "18 Holes, Par 72. First private golf course in Thailand, hosted Honda LPGA Thailand."
  }
];

// --- Supabase Config & Client Initialization ---
// กรอก URL และ Anon Key ของ Supabase จริงของคุณที่ได้จากการสมัครที่นี่
const SUPABASE_URL = "https://your-project-url.supabase.co"; 
const SUPABASE_ANON_KEY = "your-anon-key";

let supabase = null;
let isSupabaseActive = false;

try {
  if (typeof window.supabase !== 'undefined' && SUPABASE_URL !== "https://your-project-url.supabase.co" && SUPABASE_ANON_KEY !== "your-anon-key") {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    isSupabaseActive = true;
    console.log("🌸 CaddyQ Supabase database status: CONNECTED");
  } else {
    console.log("💡 CaddyQ Status: Using Local Mock Database (Enter Supabase keys in app.js to go live!)");
  }
} catch (e) {
  console.warn("Supabase init error, running fallback:", e);
}

// --- Global App State & Mock Database ---
const DB_VERSION = "caddyq_db_v2";
let state = {
  loggedInUser: null, // Session state
  activeRole: 'caddy', // 'golfer' | 'caddy'
  caddyProfileId: 1, // The logged-in caddy's ID in Caddy Mode
  filters: {
    date: '',
    slot: '',
    club: '',
    traits: []
  },
  boardPosts: [
    {
      id: 201,
      golferName: "คุณ สุรชัย (K. Surachai)",
      golfClub: "Nikanti Golf Club",
      date: "2026-06-22",
      teeTime: "08:15",
      notes: "ต้องการแคดดี้ช่วยดูระยะเหล็กแม่นๆ และขับรถสุภาพครับ",
      applicants: [
        { caddyId: 2, caddyName: "แคดดี้ แอน (Caddy Ann)", avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&q=80&w=200", date: "2026-06-16" }
      ]
    }
  ],
  caddies: [
    {
      id: 1,
      name: "แคดดี้ เมย์ (Caddy May)",
      avatar: "assets/caddy_avatar.png",
      rating: 4.9,
      club: "Nikanti Golf Club",
      fee: 500,
      lineId: "caddy_may",
      lat: 13.8447,
      lng: 100.0482,
      traits: ["บอกไลน์แม่น", "พูดอังกฤษได้", "พัตต์ดี", "อารมณ์ดี"],
      bio: "สวัสดีค่ะ เมย์มีประสบการณ์ดูแลนักกอล์ฟมากกว่า 5 ปี เชี่ยวชาญสนามนิกันติและอัลไพน์เป็นพิเศษ แนะนำเหล็กและช่วยอ่านกรีนให้จบสกอร์สวยๆ ได้แน่นอนค่ะ!",
      bgDefault: "assets/golf_course_sunset.png",
      availability: {
        "2026-06-20": { morning: "available", afternoon: "busy" },
        "2026-06-21": { morning: "available", afternoon: "available" }
      },
      reviews: [
        { golferName: "คุณ สมชาย", rating: 5, comment: "น้องเมย์บอกไลน์กอล์ฟแม่นมากครับ เดินทางง่าย บริการดีประทับใจสุดๆ", date: "2026-06-10" },
        { golferName: "คุณ อภิชาติ", rating: 5, comment: "ช่วยอ่านกรีนดีมากครับ ชวนคุยอารมณ์ดีตลอด 18 หลุม คราวหน้าจองอีกแน่นอน", date: "2026-06-12" },
        { golferName: "คุณ สุรชัย", rating: 4, comment: "บริการดีครับ มีความตั้งใจ แนะนำเหล็กได้ดีมาก", date: "2026-06-14" }
      ]
    },
    {
      id: 2,
      name: "แคดดี้ แอน (Caddy Ann)",
      avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&q=80&w=200", // Fallback, but we also have local avatar
      rating: 4.8,
      club: "Alpine Golf Club",
      fee: 450,
      lineId: "caddy_ann",
      lat: 14.0792,
      lng: 100.7025,
      traits: ["ขับรถดี", "ใจเย็น", "ชำนาญระยะ", "ถ่ายรูปสวย"],
      bio: "แคดดี้แอนค่ะ พร้อมดูแลเรื่องระยะไม้กอล์ฟอย่างแม่นยำ ขับรถปลอดภัย อารมณ์ดี ยิ้มแย้มแจ่มใส ช่วยถ่ายรูปเช็คอินสวยๆ ให้ได้ตลอดวันค่ะ!",
      bgDefault: "assets/golf_course_day.png",
      availability: {
        "2026-06-20": { morning: "busy", afternoon: "available" },
        "2026-06-22": { morning: "available", afternoon: "available" }
      },
      reviews: [
        { golferName: "คุณ วิทวัส", rating: 5, comment: "แคดดี้แอนขับรถกอล์ฟปลอดภัยมากครับ ช่วยถ่ายรูปเช็คอินตามกรีนได้สวยมากๆ เลยครับ", date: "2026-06-08" },
        { golferName: "คุณ พีรพล", rating: 4, comment: "วัดระยะได้แม่นยำดีครับ สุภาพเรียบร้อยดีมาก", date: "2026-06-11" }
      ]
    },
    {
      id: 3,
      name: "แคดดี้ ตั้ม (Caddy Tum)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      rating: 4.7,
      club: "Thai Country Club",
      fee: 600,
      lineId: "caddy_tum",
      lat: 13.5701,
      lng: 100.9168,
      traits: ["บอกไลน์แม่น", "เก๋าประสบการณ์", "สายเฮฮา", "ภาษาอังกฤษดี"],
      bio: "ยินดีให้บริการครับ ประสบการณ์กว่า 8 ปี สหายกอล์ฟคู่ใจที่จะช่วยคิดแผนการตี ท่องจำสนามได้อย่างดีเยี่ยม ออกรอบสนุก ไม่เครียดครับ",
      bgDefault: "assets/golf_course_day.png",
      availability: {
        "2026-06-20": { morning: "available", afternoon: "available" },
        "2026-06-23": { morning: "available", afternoon: "busy" }
      },
      reviews: [
        { golferName: "คุณ ธนวัฒน์", rating: 5, comment: "ประสบการณ์สูงมากครับ แนะนำตำแหน่งการตีหลบอุปสรรคได้เป็นอย่างดี ชวนคุยสนุกเฮฮาดีครับ", date: "2026-06-09" }
      ]
    }
  ],
  golfers: [
    {
      name: "คุณ สุรชัย (K. Surachai)",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150",
      handicap: 14,
      preferences: ["🚶‍♂️ เน้นเดิน", "⚡️ เล่นเร็ว", "ชอบแคดดี้สายฮา"],
      rating: 4.9,
      reviews: [
        { caddyName: "แคดดี้ เมย์", rating: 5, comment: "คุณสุรชัยตีสนุกมากค่ะ สุภาพและตรงเวลาสุดๆ เดินไวไม่ช้าเลยค่ะ", date: "2026-06-10" },
        { caddyName: "แคดดี้ แอน", rating: 5, comment: "สุภาพเรียบร้อย เป็นกันเอง ให้ทิปดีมากค่ะ แนะนำเลย!", date: "2026-06-12" }
      ]
    },
    {
      name: "คุณ สมชาย",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      handicap: 18,
      preferences: ["🚗 ใช้รถกอล์ฟ", "ชอบแคดดี้เงียบๆ", "เน้นสมาธิ"],
      rating: 4.7,
      reviews: [
        { caddyName: "แคดดี้ เมย์", rating: 4, comment: "นักกอล์ฟตั้งใจเล่นมากค่ะ สุภาพเรียบร้อยดีมากค่ะ", date: "2026-06-05" }
      ]
    },
    {
      name: "คุณ สมชาย (Google Gmail)",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      handicap: 18,
      preferences: ["🚗 ใช้รถกอล์ฟ", "ชอบแคดดี้เงียบๆ", "เน้นสมาธิ"],
      rating: 4.7,
      reviews: [
        { caddyName: "แคดดี้ เมย์", rating: 4, comment: "นักกอล์ฟตั้งใจเล่นมากค่ะ สุภาพเรียบร้อยดีมากค่ะ", date: "2026-06-05" }
      ]
    },
    {
      name: "คุณ สมชาย (Facebook)",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      handicap: 18,
      preferences: ["🚗 ใช้รถกอล์ฟ", "ชอบแคดดี้เงียบๆ", "เน้นสมาธิ"],
      rating: 4.7,
      reviews: [
        { caddyName: "แคดดี้ เมย์", rating: 4, comment: "นักกอล์ฟตั้งใจเล่นมากค่ะ สุภาพเรียบร้อยดีมากค่ะ", date: "2026-06-05" }
      ]
    }
  ],
  bookings: [
    {
      id: 101,
      caddyId: 1,
      caddyName: "แคดดี้ เมย์ (Caddy May)",
      golferName: "คุณ สุรชัย (K. Surachai)",
      date: "2026-06-20",
      timeSlot: "morning",
      golfClub: "Nikanti Golf Club",
      teeTime: "07:30",
      status: "pending"
    }
  ],
  customWallpaper: {
    bgType: 'sunset', // 'day' | 'sunset' | 'gradient-pink' | 'gradient-dark'
    caption: 'สวัสดีค่ะทุกคน! มารู้จักกับ เมย์ แคดดี้คู่ใจคนใหม่ของคุณกันนะคะ สามารถจองคิวเมย์มาออกรอบด้วยกันได้ที่ CaddyQ เลยค่ะ ⛳️🌸 #CaddyQ #CaddyMatching #GolfLife'
  },
  notifications: [
    {
      id: 1,
      text: "ยินดีต้อนรับสู่ CaddyQ! เริ่มต้นแชร์การ์ดโปรไฟล์ของคุณเพื่อแนะนำตัวเองในกลุ่มกอล์ฟได้เลยค่ะ",
      time: "10 นาทีที่แล้ว",
      unread: true
    }
  ],
  selectedCalendarDate: "2026-06-20",
  lineOaConnected: false
};

// --- Local Storage Management ---
function saveToLocalStorage() {
  localStorage.setItem(DB_VERSION, JSON.stringify(state));
}

function loadFromLocalStorage() {
  const data = localStorage.getItem(DB_VERSION);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      // Merge values safely
      state.caddies = parsed.caddies || state.caddies;
      state.golfers = parsed.golfers || state.golfers;
      state.bookings = parsed.bookings || state.bookings;
      state.customWallpaper = parsed.customWallpaper || state.customWallpaper;
      state.notifications = parsed.notifications || state.notifications;
      state.selectedCalendarDate = parsed.selectedCalendarDate || state.selectedCalendarDate;
      state.boardPosts = parsed.boardPosts || state.boardPosts;
      state.loggedInUser = parsed.loggedInUser || null;
      state.lineOaConnected = parsed.lineOaConnected || false;
      
      // Preserve custom uploaded avatar or fall back to default
      if (parsed.caddies && parsed.caddies[0] && parsed.caddies[0].avatar && (parsed.caddies[0].avatar.startsWith("data:") || parsed.caddies[0].avatar.startsWith("http"))) {
        state.caddies[0].avatar = parsed.caddies[0].avatar;
      } else {
        state.caddies[0].avatar = "assets/caddy_avatar.png";
      }
      state.caddies[0].bgDefault = "assets/golf_course_sunset.png";
      state.caddies[1].bgDefault = "assets/golf_course_day.png";
      state.caddies[2].bgDefault = "assets/golf_course_day.png";
    } catch (e) {
      console.error("Error loading localStorage data", e);
    }
  }
}

// --- Supabase Data Sync & Authentication ---
async function fetchSupabaseData() {
  if (!isSupabaseActive) return;
  
  try {
    // Clear mock data if live database is connected
    state.caddies = [];
    state.bookings = [];
    state.boardPosts = [];
    
    // 1. Fetch Caddies
    const { data: dbCaddies, error: caddiesErr } = await supabase.from('caddies').select('*').order('id', { ascending: true });
    if (caddiesErr) throw caddiesErr;
    if (dbCaddies) {
      state.caddies = dbCaddies.map(c => ({
        id: c.id,
        name: c.name,
        avatar: c.avatar || "assets/caddy_avatar.png",
        rating: parseFloat(c.rating) || 5.0,
        club: c.club || "สนามกอล์ฟทั่วไป",
        fee: parseInt(c.fee) || 450,
        lineId: c.line_id,
        lat: parseFloat(c.lat) || 13.8447,
        lng: parseFloat(c.lng) || 100.0482,
        address: c.address || "",
        traits: c.traits || [],
        bio: c.bio || "",
        bgDefault: c.bg_default || "assets/golf_course_day.png",
        availability: c.availability || {},
        reviews: []
      }));
    }

    // 2. Fetch Reviews and bind to Caddies
    const { data: dbReviews, error: reviewsErr } = await supabase.from('reviews').select('*');
    if (reviewsErr) throw reviewsErr;
    if (dbReviews) {
      dbReviews.forEach(rev => {
        const caddy = state.caddies.find(c => c.id === rev.caddy_id);
        if (caddy) {
          caddy.reviews.push({
            golferName: rev.golfer_name,
            rating: rev.rating,
            comment: rev.comment,
            date: rev.date
          });
        }
      });
    }

    // 3. Fetch Bookings
    const { data: dbBookings, error: bookingsErr } = await supabase.from('bookings').select('*').order('id', { ascending: false });
    if (bookingsErr) throw bookingsErr;
    if (dbBookings) {
      state.bookings = dbBookings.map(b => ({
        id: b.id,
        caddyId: b.caddy_id,
        caddyName: b.caddy_name,
        golferName: b.golfer_name,
        golferPhone: b.golfer_phone,
        date: b.date,
        timeSlot: b.time_slot,
        golfClub: b.golf_club,
        teeTime: b.tee_time,
        status: b.status,
        fee: b.fee
      }));
    }

    // 4. Fetch Board Posts
    const { data: dbPosts, error: postsErr } = await supabase.from('board_posts').select('*').order('id', { ascending: false });
    if (postsErr) throw postsErr;
    if (dbPosts) {
      state.boardPosts = dbPosts.map(p => ({
        id: p.id,
        golferName: p.golfer_name,
        golfClub: p.golf_club,
        date: p.date,
        teeTime: p.tee_time,
        notes: p.notes,
        applicants: p.applicants || []
      }));
    }

    console.log("🌸 Synced all data successfully from Supabase.");
    refreshViews();
  } catch (err) {
    console.error("Failed syncing data from Supabase, staying offline:", err);
    showToast("⚠️ ไม่สามารถโหลดข้อมูลจาก Supabase ได้", "error");
  }
}

// Helper to refresh all UI views after fetching
function refreshViews() {
  populateCaddyDropdown();
  renderCaddyGrid();
  renderCalendar();
  if (state.loggedInUser) {
    if (state.loggedInUser.role === 'golfer') {
      renderGolferBookings();
      renderGolferBoardPosts();
    } else {
      renderCaddyRequests();
      renderCaddyBoardPosts();
      loadCaddyDashboard();
    }
  }
}

// Auth State Change listener for Social Logins (Google, FB, Line)
function initSupabaseAuthListener() {
  if (!isSupabaseActive) return;
  
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session && session.user) {
      const user = session.user;
      const socialName = user.user_metadata.full_name || user.email.split('@')[0];
      const socialAvatar = user.user_metadata.avatar_url || "assets/caddy_avatar.png";
      const socialPhone = user.phone || "";
      
      state.loggedInUser = {
        name: socialName,
        role: state.activeRole,
        phone: socialPhone,
        avatar: socialAvatar
      };
      
      saveToLocalStorage();
      showToast(`👋 ยินดีต้อนรับคุณ ${socialName} เข้าสู่ระบบแล้วค่ะ!`, "success");
      
      if (dom.loginGate) dom.loginGate.style.display = 'none';
      refreshViews();
    }
  });
}

// Handlers for Social Logins
async function handleSocialLogin(provider) {
  if (!isSupabaseActive) {
    const mockName = `คุณ ${provider} (จำลองระบบ)`;
    state.loggedInUser = {
      name: mockName,
      role: state.activeRole,
      phone: "089-1112222",
      avatar: "assets/caddy_avatar.png"
    };
    saveToLocalStorage();
    showToast(`✨ จำลองเชื่อมต่อ ${provider} Login สำเร็จ!`, "success");
    if (dom.loginGate) dom.loginGate.style.display = 'none';
    refreshViews();
    return;
  }

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider.toLowerCase(),
      options: {
        redirectTo: window.location.origin + window.location.pathname
      }
    });
    if (error) throw error;
  } catch (err) {
    console.error("Social login error:", err);
    showToast("เข้าสู่ระบบล้มเหลว: " + err.message, "error");
  }
}

// --- DOM elements ---
let dom = {};

function initDOMElements() {
  dom = {
    roleBtns: document.querySelectorAll('.role-btn'),
    golferPanel: document.getElementById('golferPanel'),
    caddyPanel: document.getElementById('caddyPanel'),
    
    // URL Analyzer
    urlInput: document.getElementById('urlInput'),
    analyzeBtn: document.getElementById('analyzeBtn'),
    suggestionBox: document.getElementById('suggestionBox'),
    suggestionText: document.getElementById('suggestionText'),
    suggestionAction: document.getElementById('suggestionAction'),
    
    // Golfer matching filters
    filterDate: document.getElementById('filterDate'),
    filterSlot: document.getElementById('filterSlot'),
    filterClub: document.getElementById('filterClub'),
    caddiesList: document.getElementById('caddiesList'),
    
    // Booking Modal
    bookingModal: document.getElementById('bookingModal'),
    bookingModalClose: document.getElementById('bookingModalClose'),
    bookingForm: document.getElementById('bookingForm'),
    modalCaddyName: document.getElementById('modalCaddyName'),
    bookingCaddyId: document.getElementById('bookingCaddyId'),
    bookingDate: document.getElementById('bookingDate'),
    bookingSlot: document.getElementById('bookingSlot'),
    bookingClub: document.getElementById('bookingClub'),
    
    // Caddy dashboard profile & availability
    caddyNameInput: document.getElementById('caddyNameInput'),
    caddyFeeInput: document.getElementById('caddyFeeInput'),
    caddyClubInput: document.getElementById('caddyClubInput'),
    caddyLineIdInput: document.getElementById('caddyLineIdInput'),
    caddyBioInput: document.getElementById('caddyBioInput'),
    caddyAvatarUpload: document.getElementById('caddyAvatarUpload'),
    caddyAvatarPreview: document.getElementById('caddyAvatarPreview'),
    saveProfileBtn: document.getElementById('saveProfileBtn'),
    calendarGrid: document.getElementById('calendarGrid'),
    detailsDateTitle: document.getElementById('detailsDateTitle'),
    detailsDateContent: document.getElementById('detailsDateContent'),
    requestsList: document.getElementById('requestsList'),
    
    // Google Maps Simulator
    caddyMapSearchInput: document.getElementById('caddyMapSearchInput'),
    caddyMapSuggestions: document.getElementById('caddyMapSuggestions'),
    caddyMapCanvas: document.getElementById('caddyMapCanvas'),
    caddyMapAddress: document.getElementById('caddyMapAddress'),
    caddyMapLat: document.getElementById('caddyMapLat'),
    caddyMapLng: document.getElementById('caddyMapLng'),
    mapZoomIn: document.getElementById('mapZoomIn'),
    mapZoomOut: document.getElementById('mapZoomOut'),
    mapCenter: document.getElementById('mapCenter'),

    // Golfer Maps Simulator
    golferMapSearchInput: document.getElementById('golferMapSearchInput'),
    golferMapSuggestions: document.getElementById('golferMapSuggestions'),
    
    // Wallpaper Generator
    wallpaperCanvas: document.getElementById('wallpaperCanvas'),
    bgOptions: document.querySelectorAll('.bg-option'),
    caddyBgUpload: document.getElementById('caddyBgUpload'),
    customBgUploadBtn: document.getElementById('customBgUploadBtn'),
    customCaption: document.getElementById('customCaption'),
    downloadWallpaperBtn: document.getElementById('downloadWallpaperBtn'),
    shareFbBtn: document.getElementById('shareFbBtn'),
    
    // Facebook Simulator Modal
    fbModal: document.getElementById('fbModal'),
    fbModalClose: document.getElementById('fbModalClose'),
    fbAvatar: document.querySelector('.fb-avatar'),
    fbUserName: document.querySelector('.fb-user-details h5'),
    fbPostText: document.querySelector('.fb-post-text'),
    fbPostImage: document.querySelector('.fb-post-image'),
    fbPublishBtn: document.getElementById('fbPublishBtn'),
    
    // Notifications elements
    notiContainer: document.getElementById('notiContainer'),
    notiBellBtn: document.getElementById('notiBellBtn'),
    notiBadge: document.getElementById('notiBadge'),
    notiDropdown: document.getElementById('notiDropdown'),
    notiClearBtn: document.getElementById('notiClearBtn'),
    notiList: document.getElementById('notiList'),
    simulateBookingBtn: document.getElementById('simulateBookingBtn'),
    
    // Login Gate Elements
    loginGate: document.getElementById('loginGate'),
    loginCard: document.querySelector('.login-card'),
    loginTabGolfer: document.getElementById('loginTabGolfer'),
    loginTabCaddy: document.getElementById('loginTabCaddy'),
    golferLoginForm: document.getElementById('golferLoginForm'),
    caddyLoginForm: document.getElementById('caddyLoginForm'),
    loginGolferName: document.getElementById('loginGolferName'),
    loginGolferPhone: document.getElementById('loginGolferPhone'),
    loginCaddySelect: document.getElementById('loginCaddySelect'),
    caddyLoginSubmitBtn: document.getElementById('caddyLoginSubmitBtn'),
    btnToggleCaddySignup: document.getElementById('btnToggleCaddySignup'),
    caddyRegistrationFormPanel: document.getElementById('caddyRegistrationFormPanel'),
    newCaddyRegForm: document.getElementById('newCaddyRegForm'),
    regCaddyName: document.getElementById('regCaddyName'),
    regCaddyClub: document.getElementById('regCaddyClub'),
    regCaddyMapSuggestions: document.getElementById('regCaddyMapSuggestions'),
    regCaddyMapCanvas: document.getElementById('regCaddyMapCanvas'),
    regCaddyMapAddress: document.getElementById('regCaddyMapAddress'),
    regCaddyMapLat: document.getElementById('regCaddyMapLat'),
    regCaddyMapLng: document.getElementById('regCaddyMapLng'),
    regMapZoomIn: document.getElementById('regMapZoomIn'),
    regMapZoomOut: document.getElementById('regMapZoomOut'),
    regMapCenter: document.getElementById('regMapCenter'),
    regCaddyFee: document.getElementById('regCaddyFee'),
    regCaddyLine: document.getElementById('regCaddyLine'),
    regCaddyBio: document.getElementById('regCaddyBio'),
    regCaddyAvatarFile: document.getElementById('regCaddyAvatarFile'),
    btnUploadRegAvatar: document.getElementById('btnUploadRegAvatar'),
    regAvatarStatus: document.getElementById('regAvatarStatus'),
    regCaddyTraitsContainer: document.getElementById('regCaddyTraitsContainer'),
    btnCancelReg: document.getElementById('btnCancelReg'),
    btnSimulateReminder: document.getElementById('btnSimulateReminder'),
    googleLoginBtn: document.getElementById('googleLoginBtn'),
    fbLoginBtn: document.getElementById('fbLoginBtn'),
    lineLoginBtn: document.getElementById('lineLoginBtn'),
    headerSessionInfo: document.getElementById('headerSessionInfo'),
    sessionUserBadge: document.getElementById('sessionUserBadge'),
    logoutBtn: document.getElementById('logoutBtn'),
    
    // Golfer booking status list
    golferBookingsList: document.getElementById('golferBookingsList'),
    
    // LINE QR Elements
    lineQrModal: document.getElementById('lineQrModal'),
    lineQrModalClose: document.getElementById('lineQrModalClose'),
    lineCaddyName: document.getElementById('lineCaddyName'),
    lineCaddyIdText: document.getElementById('lineCaddyIdText'),
    lineChatLink: document.getElementById('lineChatLink'),
    
    // Caddy Profile & Reviews Modal
    caddyProfileModal: document.getElementById('caddyProfileModal'),
    caddyProfileModalClose: document.getElementById('caddyProfileModalClose'),
    modalCaddyAvatar: document.getElementById('modalCaddyAvatar'),
    modalCaddyNameText: document.getElementById('modalCaddyNameText'),
    modalCaddyClubText: document.getElementById('modalCaddyClubText'),
    modalCaddyRatingBadge: document.getElementById('modalCaddyRatingBadge'),
    modalCaddyFeeText: document.getElementById('modalCaddyFeeText'),
    modalCaddyBioText: document.getElementById('modalCaddyBioText'),
    modalCaddyTraitsContainer: document.getElementById('modalCaddyTraitsContainer'),
    modalCaddyAddressText: document.getElementById('modalCaddyAddressText'),
    modalCaddyReviewsTitle: document.getElementById('modalCaddyReviewsTitle'),
    modalCaddyReviewsList: document.getElementById('modalCaddyReviewsList'),
    modalBookCaddyBtn: document.getElementById('modalBookCaddyBtn'),
    caddyProfileMapCanvas: document.getElementById('caddyProfileMapCanvas'),

    // Golfer Profile & Reviews Modal
    golferProfileModal: document.getElementById('golferProfileModal'),
    golferProfileModalClose: document.getElementById('golferProfileModalClose'),
    modalGolferAvatar: document.getElementById('modalGolferAvatar'),
    modalGolferNameText: document.getElementById('modalGolferNameText'),
    modalGolferHandicapBadge: document.getElementById('modalGolferHandicapBadge'),
    modalGolferRatingBadge: document.getElementById('modalGolferRatingBadge'),
    modalGolferPrefsContainer: document.getElementById('modalGolferPrefsContainer'),
    modalGolferReviewsTitle: document.getElementById('modalGolferReviewsTitle'),
    modalGolferReviewsList: document.getElementById('modalGolferReviewsList'),
    
    // Toast
    toastContainer: document.getElementById('toastContainer'),

    // LINE OA elements
    lineOaModal: document.getElementById('lineOaModal'),
    lineOaModalClose: document.getElementById('lineOaModalClose'),
    btnLinkLineOa: document.getElementById('btnLinkLineOa'),
    btnConfirmLineOa: document.getElementById('btnConfirmLineOa'),
    lineOaStatusText: document.getElementById('lineOaStatusText'),
    lineNotificationBanner: document.getElementById('lineNotificationBanner'),
    lineNotificationBody: document.getElementById('lineNotificationBody'),
    
    // Hashtags
    btnAutoDecorate: document.getElementById('btnAutoDecorate'),
    decoratorTags: document.querySelectorAll('.decorator-tag'),

    // Golfer Traits Multi-select
    golferTraitsFilterContainer: document.getElementById('golferTraitsFilterContainer'),

    // Bulletin Board Elements
    boardPostForm: document.getElementById('boardPostForm'),
    boardClubSelect: document.getElementById('boardClubSelect'),
    boardDate: document.getElementById('boardDate'),
    boardTeeTime: document.getElementById('boardTeeTime'),
    boardNotes: document.getElementById('boardNotes'),
    golferBoardPostsList: document.getElementById('golferBoardPostsList'),
    caddyBoardPostsList: document.getElementById('caddyBoardPostsList')
  };
}

// --- Toast notification ---
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : '🔔'}</span>
    <span>${message}</span>
  `;
  dom.toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s reverse forwards';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// --- Login Gate & Session Management ---
let activeLoginTab = 'golfer'; // 'golfer' | 'caddy'

function initLoginGate() {
  if (!dom.loginTabGolfer) return;

  // Function to populate Caddy Select Dropdown
  const populateCaddyDropdown = () => {
    if (!dom.loginCaddySelect) return;
    dom.loginCaddySelect.innerHTML = state.caddies.map(c => 
      `<option value="${c.id}">${c.name} (${c.club})</option>`
    ).join('');
  };

  populateCaddyDropdown();

  // Tabs switching
  dom.loginTabGolfer.onclick = () => {
    dom.loginTabGolfer.classList.add('active');
    dom.loginTabCaddy.classList.remove('active');
    dom.golferLoginForm.classList.add('active');
    dom.caddyLoginForm.classList.remove('active');
    activeLoginTab = 'golfer';
  };
  
  dom.loginTabCaddy.onclick = () => {
    dom.loginTabCaddy.classList.add('active');
    dom.loginTabGolfer.classList.remove('active');
    dom.caddyLoginForm.classList.add('active');
    dom.golferLoginForm.classList.remove('active');
    activeLoginTab = 'caddy';
    populateCaddyDropdown();
  };

  // Golfer Manual Form Submit
  dom.golferLoginForm.onsubmit = (e) => {
    e.preventDefault();
    const name = dom.loginGolferName.value.trim();
    const phone = dom.loginGolferPhone.value.trim();
    loginAs('golfer', name, phone);
  };

  // Caddy Manual Submit (with dropdown support)
  dom.caddyLoginSubmitBtn.onclick = () => {
    if (dom.loginCaddySelect) {
      const selectedId = parseInt(dom.loginCaddySelect.value);
      const caddy = state.caddies.find(c => c.id === selectedId);
      if (caddy) {
        state.caddyProfileId = selectedId;
        saveToLocalStorage();
        loginAs('caddy', caddy.name, caddy.club);
        return;
      }
    }
    // Fallback
    loginAs('caddy', 'แคดดี้ เมย์ (Caddy May)', 'Nikanti Golf Club');
  };

  // Caddy Sign-up Toggle
  let selectedRegAvatar = "assets/caddy_avatar.png";
  if (dom.btnToggleCaddySignup) {
    dom.btnToggleCaddySignup.onclick = () => {
      dom.caddyRegistrationFormPanel.style.display = 'block';
      dom.loginCaddySelect.parentElement.style.display = 'none';
      dom.caddyLoginSubmitBtn.style.display = 'none';
      dom.btnToggleCaddySignup.style.display = 'none';
      if (dom.loginCard) dom.loginCard.classList.add('register-active');

      // Reset reg map state to defaults
      regMapBaseLat = 13.8447;
      regMapBaseLng = 100.0482;
      regMapOffsetX = 0;
      regMapOffsetY = 0;
      regMapZoom = 1.0;

      // Populate traits checkboxes
      const tagLabels = ["บอกไลน์แม่น", "พูดอังกฤษได้", "พัตต์ดี", "อารมณ์ดี", "ขับรถดี", "ใจเย็น", "ชำนาญระยะ", "ถ่ายรูปสวย", "ภาษาอังกฤษดี"];
      if (dom.regCaddyTraitsContainer) {
        dom.regCaddyTraitsContainer.innerHTML = tagLabels.map(tag => `
          <div class="badge-checkbox">
            <input type="checkbox" id="reg_trait_${tag}" value="${tag}">
            <label for="reg_trait_${tag}">${tag}</label>
          </div>
        `).join('');
      }

      // Draw map on signup panel open
      setTimeout(() => {
        renderRegMockMap();
      }, 50);
    };
  }

  // Cancel registration
  if (dom.btnCancelReg) {
    dom.btnCancelReg.onclick = () => {
      dom.caddyRegistrationFormPanel.style.display = 'none';
      dom.loginCaddySelect.parentElement.style.display = 'block';
      dom.caddyLoginSubmitBtn.style.display = 'block';
      dom.btnToggleCaddySignup.style.display = 'inline-flex';
      dom.newCaddyRegForm.reset();
      if (dom.loginCard) dom.loginCard.classList.remove('register-active');
    };
  }

  // Avatar presets click handler
  const presets = document.querySelectorAll('.avatar-preset');
  presets.forEach(preset => {
    preset.onclick = () => {
      presets.forEach(p => p.classList.remove('active'));
      preset.classList.add('active');
      selectedRegAvatar = preset.getAttribute('data-img');
      if (dom.regAvatarStatus) dom.regAvatarStatus.innerText = "เลือกภาพโปรไฟล์จำลองแล้ว";
    };
  });

  // Custom avatar upload handler
  if (dom.btnUploadRegAvatar && dom.regCaddyAvatarFile) {
    dom.btnUploadRegAvatar.onclick = () => dom.regCaddyAvatarFile.click();
    dom.regCaddyAvatarFile.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          selectedRegAvatar = event.target.result;
          if (dom.regAvatarStatus) dom.regAvatarStatus.innerText = "อัปโหลดรูปภาพแล้ว";
          presets.forEach(p => p.classList.remove('active'));
        };
        reader.readAsDataURL(file);
      }
    };
  }

  // New Caddy Submit
  if (dom.newCaddyRegForm) {
    dom.newCaddyRegForm.onsubmit = async (e) => {
      e.preventDefault();
      const name = dom.regCaddyName.value.trim();
      const club = dom.regCaddyClub.value.trim();
      const fee = parseInt(dom.regCaddyFee.value) || 450;
      const lineId = dom.regCaddyLine.value.trim();
      const bio = dom.regCaddyBio.value.trim();
      
      const traits = Array.from(document.querySelectorAll('#regCaddyTraitsContainer input:checked')).map(cb => cb.value);
      
      const lat = parseFloat(dom.regCaddyMapLat.innerText) || 13.8447;
      const lng = parseFloat(dom.regCaddyMapLng.innerText) || 100.0482;
      const address = dom.regCaddyMapAddress.innerText || "สนามกอล์ฟปักหมุดจำลอง";

      const newId = state.caddies.reduce((max, c) => c.id > max ? c.id : max, 0) + 1;
      const newCaddy = {
        id: newId,
        name: name,
        avatar: selectedRegAvatar,
        rating: 5.0,
        club: club,
        fee: fee,
        lineId: lineId,
        lat: lat,
        lng: lng,
        address: address,
        traits: traits,
        bio: bio || "สวัสดีค่ะ ยินดีให้บริการออกรอบค่ะ!",
        bgDefault: "assets/golf_course_day.png",
        availability: {},
        reviews: []
      };

      if (isSupabaseActive) {
        const dbCaddyData = {
          name: newCaddy.name,
          avatar: newCaddy.avatar,
          rating: newCaddy.rating,
          club: newCaddy.club,
          fee: newCaddy.fee,
          line_id: newCaddy.lineId,
          lat: newCaddy.lat,
          lng: newCaddy.lng,
          address: newCaddy.address,
          traits: newCaddy.traits,
          bio: newCaddy.bio,
          bg_default: newCaddy.bgDefault,
          availability: newCaddy.availability
        };
        const { data, error } = await supabase.from('caddies').insert([dbCaddyData]).select();
        if (error) {
          showToast("เกิดข้อผิดพลาดในการลงทะเบียนฐานข้อมูล: " + error.message, "error");
          return;
        }
        if (data && data[0]) {
          newCaddy.id = data[0].id;
        }
      }

      state.caddies.push(newCaddy);
      state.caddyProfileId = newCaddy.id;
      saveToLocalStorage();
      
      // Update UI elements
      populateCaddyDropdown();
      dom.loginCaddySelect.value = newCaddy.id;
      
      // Reset registration form UI
      dom.caddyRegistrationFormPanel.style.display = 'none';
      dom.loginCaddySelect.parentElement.style.display = 'block';
      dom.caddyLoginSubmitBtn.style.display = 'block';
      dom.btnToggleCaddySignup.style.display = 'inline-flex';
      dom.newCaddyRegForm.reset();
      if (dom.loginCard) dom.loginCard.classList.remove('register-active');

      // Log in as new caddy
      loginAs('caddy', newCaddy.name, newCaddy.club);
    };
  }

  // Google Social Login click
  dom.googleLoginBtn.onclick = () => {
    handleSocialLogin('Google');
  };

  // Facebook Social Login click
  dom.fbLoginBtn.onclick = () => {
    handleSocialLogin('Facebook');
  };

  // LINE Social Login click
  if (dom.lineLoginBtn) {
    dom.lineLoginBtn.onclick = () => {
      handleSocialLogin('Line');
    };
  }
}

function loginAs(role, name, detail) {
  state.loggedInUser = { role, name, detail };
  saveToLocalStorage();
  
  triggerNotification(`ผู้ใช้ ${name} เข้าสู่ระบบแล้วค่ะ`);
  checkSession();
  
  showToast(`เข้าสู่ระบบสำเร็จในบทบาท${role === 'golfer' ? 'นักกอล์ฟ' : 'แคดดี้'}ค่ะ`, "success");
}

function logout() {
  if (state.loggedInUser) {
    showToast(`ออกจากระบบจากบัญชี ${state.loggedInUser.name} แล้วค่ะ`, "info");
  }
  state.loggedInUser = null;
  saveToLocalStorage();
  checkSession();
}

function checkSession() {
  if (!state.loggedInUser) {
    // Show login screen
    dom.loginGate.style.display = 'flex';
    dom.headerSessionInfo.style.display = 'none';
    
    // Clear inputs
    dom.loginGolferName.value = '';
    dom.loginGolferPhone.value = '';
  } else {
    // Hide login screen
    dom.loginGate.style.display = 'none';
    dom.headerSessionInfo.style.display = 'flex';
    
    // Set Header Info
    const isCaddy = state.loggedInUser.role === 'caddy';
    dom.sessionUserBadge.innerText = `${isCaddy ? '🌸' : '👤'} ${state.loggedInUser.name}`;
    
    // Setup views
    setRole(state.loggedInUser.role);
    
    if (isCaddy) {
      renderCalendar();
      updateCalendarDetails();
      renderCaddyRequests();
    } else {
      renderCaddyGrid();
      renderGolferBookings();
    }
  }
}

// --- Golfer Bookings rendering ---
function renderGolferBookings() {
  const container = dom.golferBookingsList;
  if (!container) return;
  
  container.innerHTML = '';
  
  if (!state.loggedInUser || state.loggedInUser.role !== 'golfer') return;
  
  // Filter golfer bookings (match golfer name)
  const golferBookings = state.bookings.filter(b => b.golferName === state.loggedInUser.name);
  
  if (golferBookings.length === 0) {
    container.innerHTML = `
      <p style="text-align: center; color: var(--text-sub); font-size: 13px; padding: 24px;">
        คุณยังไม่มีประวัติการจองคิวแคดดี้ในขณะนี้
      </p>
    `;
    return;
  }
  
  golferBookings.forEach(b => {
    const item = document.createElement('div');
    item.className = 'request-item';
    
    let statusClass = 'pending';
    let statusLabel = '⏳ รอยืนยัน';
    let actionHtml = '';
    
    if (b.status === 'approved') {
      statusClass = 'approved';
      statusLabel = '🟢 ยืนยันแล้ว';
      item.style.borderLeftColor = 'var(--success)';
      actionHtml = `
        <button class="btn-primary btn-line-pulse" style="background: #06C755; box-shadow: 0 4px 10px rgba(6,199,85,0.25); border: none; font-size: 11px; padding: 6px 12px; border-radius: 12px; margin-top: 8px;" onclick="openLineQrModal(${b.caddyId})">
          💬 คุยทาง LINE
        </button>
      `;
    } else if (b.status === 'rejected') {
      statusClass = 'rejected';
      statusLabel = '🔴 ปฏิเสธ';
      item.style.borderLeftColor = '#cc0000';
    }
    
    item.innerHTML = `
      <div style="flex: 1;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h4 style="font-size: 14px; font-weight: 700;">${b.caddyName}</h4>
          <span style="font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: ${statusClass === 'approved' ? 'var(--primary-light)' : (statusClass === 'rejected' ? '#fff0f0' : 'var(--secondary)')}; color: ${statusClass === 'approved' ? 'var(--primary)' : (statusClass === 'rejected' ? '#cc0000' : 'var(--text-sub)')};">${statusLabel}</span>
        </div>
        <p style="font-size: 12px; color: var(--text-sub); margin-top: 4px;">📅 วันออกรอบ: ${b.date} | ⛳️ สนาม: ${b.golfClub}</p>
        <p style="font-size: 11px; color: var(--text-sub);">เวลา Tee-off: ${b.teeTime} น. (${b.timeSlot === 'morning' ? 'ช่วงเช้า' : 'ช่วงบ่าย'})</p>
        ${actionHtml}
      </div>
    `;
    container.appendChild(item);
  });
}

// --- LINE QR Code Modal Popup ---
function openLineQrModal(caddyId) {
  const caddy = state.caddies.find(c => c.id === caddyId);
  if (!caddy) return;
  
  dom.lineCaddyName.innerText = caddy.name;
  if (dom.lineCaddyIdText) dom.lineCaddyIdText.innerText = `LINE ID: ${caddy.lineId || 'caddy_q'}`;
  dom.lineChatLink.href = `https://line.me/ti/p/~${caddy.lineId || 'caddy_q'}`;
  
  dom.lineQrModal.style.display = 'flex';
}

function closeLineQrModal() {
  dom.lineQrModal.style.display = 'none';
}

// --- Notifications Management ---
function triggerNotification(text) {
  const newNoti = {
    id: Date.now(),
    text: text,
    time: "เมื่อสักครู่",
    unread: true
  };
  state.notifications.unshift(newNoti);
  saveToLocalStorage();
  renderNotifications();
  showToast(text, "info");
}

function renderNotifications() {
  const unreadCount = state.notifications.filter(n => n.unread).length;
  if (unreadCount > 0) {
    dom.notiBadge.innerText = unreadCount;
    dom.notiBadge.style.display = 'flex';
  } else {
    dom.notiBadge.style.display = 'none';
  }

  dom.notiList.innerHTML = '';
  if (state.notifications.length === 0) {
    dom.notiList.innerHTML = `<p style="text-align: center; color: var(--text-sub); font-size: 11px; padding: 16px;">ไม่มีการแจ้งเตือนใหม่</p>`;
    return;
  }

  state.notifications.forEach(n => {
    const item = document.createElement('div');
    item.className = `noti-item ${n.unread ? 'unread' : ''}`;
    item.innerHTML = `
      <div class="noti-item-title">${n.text}</div>
      <div class="noti-item-time">⏰ ${n.time}</div>
    `;
    item.onclick = () => {
      n.unread = false;
      saveToLocalStorage();
      renderNotifications();
      // If Caddy mode, open requests
      if (state.activeRole === 'golfer') {
        setRole('caddy');
      }
    };
    dom.notiList.appendChild(item);
  });
}

function clearAllNotifications() {
  state.notifications.forEach(n => n.unread = false);
  saveToLocalStorage();
  renderNotifications();
  showToast("เคลียร์แจ้งเตือนทั้งหมดแล้วค่ะ", "success");
}

// --- Booking Simulation Engine ---
function simulateIncomingBooking() {
  const golferNames = ["คุณ อภิชาต (K. Apichat)", "คุณ ณัฐพงษ์ (K. Nattapong)", "คุณ พงศธร (K. Pongsatorn)", "คุณ ธนพล (K. Thanapon)", "คุณ พีรพงศ์ (K. Peerapong)"];
  const golfClubs = ["Nikanti Golf Club", "Alpine Golf Club", "Thai Country Club"];
  const slots = ["morning", "afternoon"];
  const times = { morning: ["06:30", "07:15", "08:00"], afternoon: ["12:30", "13:00", "13:45"] };

  const randomGolfer = golferNames[Math.floor(Math.random() * golferNames.length)];
  const randomClub = golfClubs[Math.floor(Math.random() * golfClubs.length)];
  const randomSlot = slots[Math.floor(Math.random() * slots.length)];
  const randomTime = times[randomSlot][Math.floor(Math.random() * times[randomSlot].length)];
  const randomDayNum = Math.floor(Math.random() * 10) + 15; // Random day between June 15 and June 24
  const dateStr = `2026-06-${randomDayNum}`;

  const request = {
    id: Date.now(),
    caddyId: state.caddyProfileId,
    caddyName: state.caddies[0].name,
    golferName: randomGolfer,
    date: dateStr,
    timeSlot: randomSlot,
    golfClub: randomClub,
    teeTime: randomTime,
    status: 'pending'
  };

  // Add booking to list
  state.bookings.push(request);
  saveToLocalStorage();
  
  // Update Caddy Dashboard Views
  renderCaddyRequests();
  renderCalendar();
  if (state.selectedCalendarDate === dateStr) {
    updateCalendarDetails();
  }

  // Trigger alert notification & toast
  triggerNotification(`คำขอจองคิวใหม่จาก ${randomGolfer} ที่สนาม ${randomClub} วันที่ ${randomDayNum} มิ.ย.`);
  triggerLineOaNotification(`🟢 CaddyQ: มีคำขอจองคิวงานใหม่จาก ${randomGolfer} วันที่ ${dateStr} เข้ามาค่ะ!`);
}

// --- Interactive Month Calendar (June 2026) ---
// June 2026 starts on Monday (1 empty slot for Sunday index 0)
function renderCalendar() {
  const grid = dom.calendarGrid;
  if (!grid) return;
  
  grid.innerHTML = '';
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  // Add empty day for Sunday (since 1st is Monday)
  const emptyCell = document.createElement('div');
  emptyCell.className = 'calendar-day empty';
  grid.appendChild(emptyCell);

  const totalDays = 30; // June has 30 days
  const today = 16; // Demo date is June 16, 2026

  for (let day = 1; day <= totalDays; day++) {
    const dayCell = document.createElement('div');
    const dayStr = day.toString().padStart(2, '0');
    const dateStr = `2026-06-${dayStr}`;

    dayCell.className = 'calendar-day';
    if (day === today) {
      dayCell.classList.add('today');
    }
    if (dateStr === state.selectedCalendarDate) {
      dayCell.classList.add('selected');
    }

    // Determine availability dots
    const dayAvail = caddy.availability[dateStr] || { morning: 'available', afternoon: 'available' };
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'calendar-day-dots';

    // Morning dot
    const mDot = document.createElement('span');
    mDot.className = `calendar-day-dot ${dayAvail.morning === 'available' ? 'vacant' : (dayAvail.morning === 'busy' ? 'busy' : 'off')}`;
    dotsContainer.appendChild(mDot);

    // Afternoon dot
    const aDot = document.createElement('span');
    aDot.className = `calendar-day-dot ${dayAvail.afternoon === 'available' ? 'vacant' : (dayAvail.afternoon === 'busy' ? 'busy' : 'off')}`;
    dotsContainer.appendChild(aDot);

    // If both off, gray background
    if (dayAvail.morning === 'off' && dayAvail.afternoon === 'off') {
      dayCell.classList.add('off-day');
    }

    dayCell.innerHTML = `
      <span class="calendar-day-num">${day}</span>
    `;
    dayCell.appendChild(dotsContainer);

    dayCell.onclick = () => {
      // Set selected
      document.querySelectorAll('.calendar-day').forEach(cell => cell.classList.remove('selected'));
      dayCell.classList.add('selected');
      
      state.selectedCalendarDate = dateStr;
      saveToLocalStorage();
      updateCalendarDetails();
    };

    grid.appendChild(dayCell);
  }
}

function updateCalendarDetails() {
  const dateStr = state.selectedCalendarDate;
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  const parts = dateStr.split('-');
  const dayNum = parseInt(parts[2]);
  const formattedDate = `${dayNum} มิถุนายน 2026`;

  dom.detailsDateTitle.innerText = `📅 ตารางงานวันที่ ${formattedDate}`;

  const dayAvail = caddy.availability[dateStr] || { morning: 'available', afternoon: 'available' };

  // Check bookings for this date
  const dayBookings = state.bookings.filter(b => b.caddyId === state.caddyProfileId && b.date === dateStr);

  let morningHtml = '';
  let afternoonHtml = '';

  // Morning details
  if (dayAvail.morning === 'busy') {
    const bk = dayBookings.find(b => b.timeSlot === 'morning' && b.status === 'approved');
    morningHtml = `<span style="color: #cc0000; font-weight: 600;">🔴 ติดงานจอง: ${bk ? bk.golferName + ' (' + bk.golfClub + ')' : 'จองแล้ว'}</span>`;
  } else if (dayAvail.morning === 'off') {
    morningHtml = `<span style="color: #6c757d;">⚪ ปิดรับงาน</span> <button class="btn-secondary" style="padding: 2px 6px; font-size: 11px; margin-left:8px;" onclick="toggleCalendarDaySlot('${dateStr}', 'morning')">เปิดรับงาน</button>`;
  } else {
    morningHtml = `<span style="color: var(--success); font-weight: 600;">🟢 ว่างรับงาน</span> <button class="btn-secondary" style="padding: 2px 6px; font-size: 11px; margin-left:8px;" onclick="toggleCalendarDaySlot('${dateStr}', 'morning')">ปิดรับงาน</button>`;
  }

  // Afternoon details
  if (dayAvail.afternoon === 'busy') {
    const bk = dayBookings.find(b => b.timeSlot === 'afternoon' && b.status === 'approved');
    afternoonHtml = `<span style="color: #cc0000; font-weight: 600;">🔴 ติดงานจอง: ${bk ? bk.golferName + ' (' + bk.golfClub + ')' : 'จองแล้ว'}</span>`;
  } else if (dayAvail.afternoon === 'off') {
    afternoonHtml = `<span style="color: #6c757d;">⚪ ปิดรับงาน</span> <button class="btn-secondary" style="padding: 2px 6px; font-size: 11px; margin-left:8px;" onclick="toggleCalendarDaySlot('${dateStr}', 'afternoon')">เปิดรับงาน</button>`;
  } else {
    afternoonHtml = `<span style="color: var(--success); font-weight: 600;">🟢 ว่างรับงาน</span> <button class="btn-secondary" style="padding: 2px 6px; font-size: 11px; margin-left:8px;" onclick="toggleCalendarDaySlot('${dateStr}', 'afternoon')">ปิดรับงาน</button>`;
  }

  // Add list of pending golfer bookings for this date (if any)
  const pendingBookings = dayBookings.filter(b => b.status === 'pending');
  let pendingHtml = '';
  if (pendingBookings.length > 0) {
    pendingHtml = `
      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed rgba(0,0,0,0.1);">
        <h5 style="color: var(--primary); font-weight: 600; font-size: 12px;">คำขอจองรอยืนยันสำหรับวันนี้:</h5>
        ${pendingBookings.map(b => `<div style="font-size: 12px; background: rgba(0,0,0,0.02); padding: 4px 8px; margin-top: 4px; border-radius: 4px; display: flex; justify-content: space-between;"><span>${b.golferName} (ออกรอบ ${b.teeTime} น.)</span> <a href="#requestsList" style="color: var(--primary); font-weight: 600; text-decoration: none;">ดูคำขอ</a></div>`).join('')}
      </div>
    `;
  }

  dom.detailsDateContent.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span>☀️ ช่วงเช้า:</span>
        <div>${morningHtml}</div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span>⛅ ช่วงบ่าย:</span>
        <div>${afternoonHtml}</div>
      </div>
      ${pendingHtml}
    </div>
  `;
}

function toggleCalendarDaySlot(dateStr, slotKey) {
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  if (!caddy.availability[dateStr]) {
    caddy.availability[dateStr] = { morning: 'available', afternoon: 'available' };
  }

  const current = caddy.availability[dateStr][slotKey] || 'available';
  const next = current === 'available' ? 'off' : 'available';

  caddy.availability[dateStr][slotKey] = next;
  saveToLocalStorage();
  renderCalendar();
  updateCalendarDetails();
  
  triggerNotification(`แก้ไขคิวงานช่วง${slotKey === 'morning' ? 'เช้า' : 'บ่าย'} วันที่ ${parseInt(dateStr.split('-')[2])} มิ.ย. สำเร็จ`);
}

// --- Navigation & Role Toggle ---
function setRole(role) {
  state.activeRole = role;
  dom.roleBtns.forEach(btn => {
    if (btn.dataset.role === role) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  if (role === 'golfer') {
    dom.golferPanel.classList.add('active');
    dom.caddyPanel.classList.remove('active');
    renderCaddyGrid();
    renderGolferBookings();
    renderGolferTraitsFilter();
    renderGolferBoardPosts();
  } else {
    dom.golferPanel.classList.remove('active');
    dom.caddyPanel.classList.add('active');
    loadCaddyDashboard();
  }
}

// --- Link Analyzer ("Input -> Processing -> Results") ---
function analyzeURL() {
  const url = dom.urlInput.value.trim();
  if (!url) {
    showToast("กรุณาใส่ลิงก์เว็บไซต์ก่อนค่ะ", "warning");
    return;
  }

  // Visual feedback - loading state
  dom.analyzeBtn.disabled = true;
  dom.analyzeBtn.innerHTML = `<span class="spinner"></span> กำลังวิเคราะห์...`;
  dom.suggestionBox.style.display = 'none';

  setTimeout(() => {
    dom.analyzeBtn.disabled = false;
    dom.analyzeBtn.innerHTML = `🎯 วิเคราะห์ลิงก์`;

    let golfClubName = "สนามกอล์ฟยอดนิยม";
    let matchedCaddy = state.caddies[0]; // May
    let dateStr = "2026-06-20";
    let slotName = "morning";
    let slotText = "ช่วงเช้า";

    // URL Parsing heuristics
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes("alpine")) {
      golfClubName = "Alpine Golf Club";
      matchedCaddy = state.caddies[1]; // Ann
      dateStr = "2026-06-20";
      slotName = "afternoon";
      slotText = "ช่วงบ่าย";
    } else if (urlLower.includes("nikanti")) {
      golfClubName = "Nikanti Golf Club";
      matchedCaddy = state.caddies[0]; // May
      dateStr = "2026-06-20";
      slotName = "morning";
      slotText = "ช่วงเช้า";
    } else if (urlLower.includes("thai-country") || urlLower.includes("thaicountry")) {
      golfClubName = "Thai Country Club";
      matchedCaddy = state.caddies[2]; // Tum
      dateStr = "2026-06-20";
      slotName = "morning";
      slotText = "ช่วงเช้า";
    }

    // Output Suggestions based on input
    dom.suggestionText.innerHTML = `
      <strong>วิเคราะห์ลิงก์จองเรียบร้อย!</strong> พบความเชื่อมโยงกับสนาม <strong>${golfClubName}</strong><br>
      🎯 แนะนำให้จับคู่จอง <strong>${matchedCaddy.name}</strong> ผู้เชี่ยวชาญสนามนี้เป็นพิเศษ (${matchedCaddy.traits.slice(0, 2).join(", ")})<br>
      📅 วันที่จองที่เหมาะสม: <strong>${dateStr} (${slotText})</strong>
    `;

    // Bind action
    dom.suggestionAction.onclick = () => {
      // Auto-fill filters
      dom.filterClub.value = golfClubName;
      dom.filterDate.value = dateStr;
      dom.filterSlot.value = slotName;
      
      // Update filters in state
      state.filters.club = golfClubName;
      state.filters.date = dateStr;
      state.filters.slot = slotName;
      
      // Render
      renderCaddyGrid();
      
      // Highlight the recommended caddy in results
      setTimeout(() => {
        const targetCard = document.querySelector(`[data-caddy-id="${matchedCaddy.id}"]`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetCard.style.outline = '3px solid var(--primary)';
          targetCard.style.boxShadow = 'var(--shadow-lg)';
          setTimeout(() => {
            targetCard.style.transition = 'outline 1s ease';
            targetCard.style.outline = '3px solid transparent';
          }, 3000);
        }
      }, 500);

      showToast("กรอกฟิลเตอร์การจองอัตโนมัติแล้วค่ะ!", "success");
    };

    dom.suggestionBox.style.display = 'block';
    showToast("วิเคราะห์ข้อมูลลิงก์จองกอล์ฟเสร็จสิ้น!", "success");
  }, 1200);
}

// --- Golfer Matching & Render Caddies ---
function filterCaddies() {
  state.filters.date = dom.filterDate.value;
  state.filters.slot = dom.filterSlot.value;
  state.filters.club = dom.filterClub.value;
  renderCaddyGrid();
}

function renderGolferTraitsFilter() {
  const container = dom.golferTraitsFilterContainer;
  if (!container) return;
  
  const allTraits = ["บอกไลน์แม่น", "พูดอังกฤษได้", "พัตต์ดี", "อารมณ์ดี", "ขับรถดี", "ใจเย็น", "ชำนาญระยะ", "ถ่ายรูปสวย", "ภาษาอังกฤษดี"];
  container.innerHTML = '';
  
  allTraits.forEach(trait => {
    const isSelected = state.filters.traits.includes(trait);
    const badge = document.createElement('span');
    badge.className = `trait-badge filter-trait-badge ${isSelected ? 'active' : ''}`;
    badge.style.cursor = 'pointer';
    badge.style.padding = '6px 12px';
    badge.style.fontSize = '12px';
    badge.style.borderRadius = '20px';
    badge.style.border = isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)';
    badge.style.background = isSelected ? 'rgba(224, 17, 95, 0.08)' : 'rgba(0,0,0,0.02)';
    badge.style.color = isSelected ? 'var(--primary)' : 'var(--text-sub)';
    badge.style.transition = 'all 0.2s';
    
    badge.innerText = trait;
    
    badge.addEventListener('click', () => {
      if (state.filters.traits.includes(trait)) {
        state.filters.traits = state.filters.traits.filter(t => t !== trait);
      } else {
        state.filters.traits.push(trait);
      }
      renderGolferTraitsFilter();
      filterCaddies();
    });
    container.appendChild(badge);
  });
}

function renderCaddyGrid() {
  dom.caddiesList.innerHTML = '';
  
  const filtered = state.caddies.filter(c => {
    // Check club match
    if (state.filters.club && c.club !== state.filters.club) return false;
    
    // Check traits match (caddy must have ALL selected traits)
    if (state.filters.traits && state.filters.traits.length > 0) {
      const hasAll = state.filters.traits.every(t => c.traits.includes(t));
      if (!hasAll) return false;
    }
    
    // Check availability match
    if (state.filters.date && state.filters.slot) {
      const dayAvail = c.availability[state.filters.date];
      if (!dayAvail) return true; // Assume available if date not defined
      if (dayAvail[state.filters.slot] !== 'available') return false;
    }
    
    return true;
  });

  if (filtered.length === 0) {
    dom.caddiesList.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-sub);">
        <p style="font-size: 24px;">🔍</p>
        <p style="font-weight: 500; margin-top: 8px;">ไม่พบแคดดี้ที่ตรงกับเงื่อนไขการค้นหาของคุณ</p>
        <p style="font-size: 13px;">ลองปรับฟิลเตอร์ หรือค้นหาวันเวลาอื่นดูนะคะ</p>
      </div>
    `;
    return;
  }

  filtered.forEach(c => {
    const card = document.createElement('article');
    card.className = 'caddy-card';
    card.setAttribute('data-caddy-id', c.id);
    
    // Render tags
    const traitsHtml = c.traits.map(t => `<span class="trait-badge">${t}</span>`).join('');
    
    card.innerHTML = `
      <div class="caddy-card-header" style="background-image: url('${c.bgDefault}');">
        <div class="caddy-card-overlay"></div>
        <div class="caddy-card-avatar" style="background-image: url('${c.avatar}');"></div>
        <span class="caddy-card-tag">${c.rating.toFixed(1)} ★</span>
      </div>
      <div class="caddy-card-body">
        <h3 class="caddy-name">${c.name}</h3>
        <p class="caddy-club">⛳️ ประจำสนาม: ${c.club}</p>
        <p style="font-size: 13px; color: var(--text-sub); margin-bottom: 12px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
          ${c.bio}
        </p>
        <div class="caddy-traits">
          ${traitsHtml}
        </div>
        <div class="caddy-footer">
          <div class="caddy-price">ค่าบริการ/รอบ<br><span>฿${c.fee}</span></div>
          <button class="btn-primary" onclick="event.stopPropagation(); openBookingModal(${c.id})">จองคิวงาน</button>
        </div>
      </div>
    `;
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => {
      openCaddyProfileModal(c.id);
    });
    dom.caddiesList.appendChild(card);
  });
}

// --- Booking Modal Flow ---
function openBookingModal(caddyId) {
  const caddy = state.caddies.find(c => c.id === caddyId);
  if (!caddy) return;
  
  dom.modalCaddyName.innerText = caddy.name;
  dom.bookingCaddyId.value = caddy.id;
  
  // Pre-fill inputs from active filters
  dom.bookingDate.value = state.filters.date || new Date().toISOString().split('T')[0];
  dom.bookingSlot.value = state.filters.slot || 'morning';
  dom.bookingClub.value = state.filters.club || caddy.club;
  
  dom.bookingModal.style.display = 'flex';
}

function closeBookingModal() {
  dom.bookingModal.style.display = 'none';
}

// --- Caddy Profile Modal & Mini Map ---
function openCaddyProfileModal(caddyId) {
  const caddy = state.caddies.find(c => c.id === caddyId);
  if (!caddy) return;

  if (dom.modalCaddyAvatar) dom.modalCaddyAvatar.style.backgroundImage = `url('${caddy.avatar}')`;
  if (dom.modalCaddyNameText) dom.modalCaddyNameText.innerText = caddy.name;
  if (dom.modalCaddyClubText) dom.modalCaddyClubText.innerText = `⛳️ ประจำสนาม: ${caddy.club}`;
  if (dom.modalCaddyRatingBadge) dom.modalCaddyRatingBadge.innerText = `${caddy.rating.toFixed(1)} ★`;
  if (dom.modalCaddyFeeText) dom.modalCaddyFeeText.innerText = `฿${caddy.fee} / รอบ`;
  if (dom.modalCaddyBioText) dom.modalCaddyBioText.innerText = caddy.bio ? `"${caddy.bio}"` : '"ไม่มีข้อมูลการแนะนำตัว"';

  // Render traits
  if (dom.modalCaddyTraitsContainer) {
    dom.modalCaddyTraitsContainer.innerHTML = '';
    if (caddy.traits && caddy.traits.length > 0) {
      caddy.traits.forEach(t => {
        const badge = document.createElement('span');
        badge.className = 'trait-badge';
        badge.style.margin = '2px';
        badge.innerText = t;
        dom.modalCaddyTraitsContainer.appendChild(badge);
      });
    } else {
      dom.modalCaddyTraitsContainer.innerHTML = `<span style="font-size:12px; color:var(--text-sub);">ไม่มีระบุความเชี่ยวชาญ</span>`;
    }
  }

  // Draw mini map simulator for caddy
  renderMiniMap(caddy.lat, caddy.lng, caddy.club, dom.caddyProfileMapCanvas);
  
  if (dom.modalCaddyAddressText) {
    dom.modalCaddyAddressText.innerText = caddy.address || "สนามกอล์ฟและปักหมุดแผนที่จำลอง";
  }

  // Reviews
  if (dom.modalCaddyReviewsList) {
    dom.modalCaddyReviewsList.innerHTML = '';
    const reviews = caddy.reviews || [];
    if (dom.modalCaddyReviewsTitle) {
      dom.modalCaddyReviewsTitle.innerText = `🏆 รีวิวจากนักกอล์ฟ (${reviews.length} รีวิว)`;
    }
    
    if (reviews.length === 0) {
      dom.modalCaddyReviewsList.innerHTML = `
        <p style="font-size:12.5px; color:var(--text-sub); text-align:center; padding: 12px 0;">
          ยังไม่มีรีวิวจากนักกอล์ฟคนอื่นในระบบค่ะ
        </p>
      `;
    } else {
      reviews.forEach(r => {
        const revItem = document.createElement('div');
        revItem.className = 'review-item';
        
        let stars = '';
        for (let i = 0; i < 5; i++) {
          stars += i < r.rating ? '★' : '☆';
        }
        
        revItem.innerHTML = `
          <div class="review-item-header">
            <span class="reviewer-name">${r.golferName || 'นักกอล์ฟนิรนาม'}</span>
            <span class="reviewer-date">${r.date || ''}</span>
          </div>
          <div class="review-stars">${stars}</div>
          <p class="review-comment">${r.comment || ''}</p>
        `;
        dom.modalCaddyReviewsList.appendChild(revItem);
      });
    }
  }

  // Hook book button
  if (dom.modalBookCaddyBtn) {
    dom.modalBookCaddyBtn.onclick = () => {
      closeCaddyProfileModal();
      openBookingModal(caddy.id);
    };
  }

  if (dom.caddyProfileModal) dom.caddyProfileModal.style.display = 'flex';
}

function closeCaddyProfileModal() {
  if (dom.caddyProfileModal) dom.caddyProfileModal.style.display = 'none';
}

// --- Golfer Profile Modal ---
function openGolferProfileModal(golferName) {
  let golfer = state.golfers.find(g => g.name === golferName);
  if (!golfer) {
    golfer = state.golfers.find(g => golferName.includes(g.name) || g.name.includes(golferName));
  }
  if (!golfer) {
    // Fallback default profile
    golfer = {
      name: golferName,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      handicap: 18,
      preferences: ["🚶‍♂️ เน้นเดิน", "⚡️ เล่นเร็ว", "สุภาพยิ้มแย้ม"],
      rating: 5.0,
      reviews: [
        { caddyName: "แคดดี้ เมย์", rating: 5, comment: "ลูกค้าตีกอล์ฟสนุกมากค่ะ เดินไว อารมณ์ดี ยิ้มแย้มแจ่มใส สุภาพมากค่ะ", date: "2026-06-15" }
      ]
    };
  }

  if (dom.modalGolferAvatar) dom.modalGolferAvatar.style.backgroundImage = `url('${golfer.avatar}')`;
  if (dom.modalGolferNameText) dom.modalGolferNameText.innerText = golfer.name;
  if (dom.modalGolferHandicapBadge) dom.modalGolferHandicapBadge.innerText = `HC: ${golfer.handicap}`;
  if (dom.modalGolferRatingBadge) dom.modalGolferRatingBadge.innerText = `${golfer.rating.toFixed(1)} ★`;

  // Render preferences
  if (dom.modalGolferPrefsContainer) {
    dom.modalGolferPrefsContainer.innerHTML = '';
    if (golfer.preferences && golfer.preferences.length > 0) {
      golfer.preferences.forEach(p => {
        const badge = document.createElement('span');
        badge.className = 'pref-badge';
        badge.innerText = p;
        dom.modalGolferPrefsContainer.appendChild(badge);
      });
    } else {
      dom.modalGolferPrefsContainer.innerHTML = `<span style="font-size:12px; color:var(--text-sub);">ไม่มีระบุความชอบ</span>`;
    }
  }

  // Render reviews
  if (dom.modalGolferReviewsList) {
    dom.modalGolferReviewsList.innerHTML = '';
    const reviews = golfer.reviews || [];
    if (dom.modalGolferReviewsTitle) {
      dom.modalGolferReviewsTitle.innerText = `💬 รีวิวและบันทึกจากแคดดี้คนอื่นๆ (${reviews.length} รีวิว)`;
    }

    if (reviews.length === 0) {
      dom.modalGolferReviewsList.innerHTML = `
        <p style="font-size:12.5px; color:var(--text-sub); text-align:center; padding: 12px 0;">
          ยังไม่มีความเห็นจากแคดดี้ท่านอื่นในระบบค่ะ
        </p>
      `;
    } else {
      reviews.forEach(r => {
        const revItem = document.createElement('div');
        revItem.className = 'review-item';
        
        let stars = '';
        for (let i = 0; i < 5; i++) {
          stars += i < r.rating ? '★' : '☆';
        }

        revItem.innerHTML = `
          <div class="review-item-header">
            <span class="reviewer-name">${r.caddyName || 'แคดดี้ร่วมสนาม'}</span>
            <span class="reviewer-date">${r.date || ''}</span>
          </div>
          <div class="review-stars" style="color: hsl(45, 95%, 48%);">${stars}</div>
          <p class="review-comment">${r.comment || ''}</p>
        `;
        dom.modalGolferReviewsList.appendChild(revItem);
      });
    }
  }

  if (dom.golferProfileModal) dom.golferProfileModal.style.display = 'flex';
}

function closeGolferProfileModal() {
  if (dom.golferProfileModal) dom.golferProfileModal.style.display = 'none';
}

window.openCaddyProfileModal = openCaddyProfileModal;
window.closeCaddyProfileModal = closeCaddyProfileModal;
window.openGolferProfileModal = openGolferProfileModal;
window.closeGolferProfileModal = closeGolferProfileModal;

// Mini map renderer
function renderMiniMap(lat, lng, clubName, canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Draw simulated map background
  ctx.fillStyle = "#a3d9a5"; 
  ctx.fillRect(0, 0, W, H);

  // Draw grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 1;
  const gridSz = 40;
  for (let x = 0; x <= W; x += gridSz) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += gridSz) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Draw simulated fairways
  ctx.fillStyle = "#2e7d32";
  ctx.beginPath();
  ctx.arc(W / 4, H / 2, 25, 0, Math.PI * 2);
  ctx.arc(3 * W / 4, H / 3, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#81d4fa";
  ctx.beginPath();
  ctx.arc(W / 2 - 80, H / 2 + 10, 15, 0, Math.PI * 2);
  ctx.fill();

  // Draw some trees
  ctx.fillStyle = "#1b5e20";
  ctx.beginPath();
  ctx.arc(W - 60, H - 40, 8, 0, Math.PI * 2);
  ctx.arc(W - 54, H - 36, 6, 0, Math.PI * 2);
  ctx.fill();

  // Draw a flag at center
  ctx.fillStyle = "#4caf50";
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#37474f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2, H / 2);
  ctx.lineTo(W / 2, H / 2 - 15);
  ctx.stroke();

  ctx.fillStyle = "#e0115f";
  ctx.beginPath();
  ctx.moveTo(W / 2, H / 2 - 15);
  ctx.lineTo(W / 2 + 10, H / 2 - 12);
  ctx.lineTo(W / 2, H / 2 - 9);
  ctx.closePath();
  ctx.fill();

  // Draw coordinates text overlay
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.font = "bold 9px 'Montserrat', sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`, W - 10, H - 10);
}

// Hashtags Highlighter
function highlightHashtags(text) {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped.replace(/(#[A-Za-z0-9_ก-๙]+)/g, '<span style="color: #1877f2; font-weight: 600; cursor: pointer;">$1</span>');
}

// Custom bg option thumbnail update
function updateCustomBgThumbnail(dataUrl) {
  if (dom.customBgUploadBtn && dataUrl) {
    dom.customBgUploadBtn.style.backgroundImage = `url('${dataUrl}')`;
    dom.customBgUploadBtn.style.backgroundSize = 'cover';
    dom.customBgUploadBtn.style.backgroundPosition = 'center';
    dom.customBgUploadBtn.innerHTML = '';
  }
}

// Simulated LINE OA push notification trigger
function triggerLineOaNotification(message) {
  if (!state.lineOaConnected) return;

  const banner = dom.lineNotificationBanner;
  const body = dom.lineNotificationBody;
  if (banner && body) {
    body.innerText = message;
    banner.classList.add('show');
    
    // Play vibration if supported
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
    
    setTimeout(() => {
      banner.classList.remove('show');
    }, 5500);
  }
}


async function handleBookingSubmit(e) {
  e.preventDefault();
  
  const caddyId = parseInt(dom.bookingCaddyId.value);
  const caddy = state.caddies.find(c => c.id === caddyId);
  
  const request = {
    id: Date.now(),
    caddyId: caddyId,
    caddyName: caddy ? caddy.name : "แคดดี้",
    golferName: state.loggedInUser ? state.loggedInUser.name : (document.getElementById('golferName').value || "นักกอล์ฟทั่วไป"),
    date: dom.bookingDate.value,
    timeSlot: dom.bookingSlot.value,
    golfClub: dom.bookingClub.value,
    teeTime: document.getElementById('bookingTeeTime').value || "08:00",
    status: 'pending'
  };

  // Check if double booking in simulated session
  const alreadyBooked = state.bookings.some(b => 
    b.caddyId === caddyId && 
    b.date === request.date && 
    b.timeSlot === request.timeSlot && 
    b.status === 'approved'
  );

  if (alreadyBooked) {
    showToast("แคดดี้ท่านนี้มีคิวงานที่ได้รับการยืนยันในช่วงเวลานี้แล้วค่ะ", "warning");
    return;
  }

  if (isSupabaseActive) {
    const dbBookingData = {
      caddy_id: request.caddyId,
      caddy_name: request.caddyName,
      golfer_name: request.golferName,
      golfer_phone: state.loggedInUser ? state.loggedInUser.phone : "",
      date: request.date,
      time_slot: request.timeSlot,
      golf_club: request.golfClub,
      tee_time: request.teeTime,
      status: request.status,
      fee: caddy ? caddy.fee : 450
    };
    
    const { data, error } = await supabase.from('bookings').insert([dbBookingData]).select();
    if (error) {
      showToast("เกิดข้อผิดพลาดในการบันทึกการจอง: " + error.message, "error");
      return;
    }
    if (data && data[0]) {
      request.id = data[0].id;
    }
  }

  state.bookings.push(request);
  saveToLocalStorage();
  
  closeBookingModal();
  showToast("ส่งคำขอจองคิวงานแล้ว! กรุณารอการตอบรับค่ะ", "success");
  
  triggerNotification(`ได้รับคำขอจองคิวใหม่จาก ${request.golferName} วันที่ ${request.date} (${request.timeSlot === 'morning' ? 'เช้า' : 'บ่าย'})`);
  triggerLineOaNotification(`🟢 CaddyQ: มีคำขอจองคิวงานใหม่จาก ${request.golferName} วันที่ ${request.date} เข้ามาค่ะ!`);
  
  // Re-render golfer bookings list if golfer is active
  renderGolferBookings();
  
  // If we are simulating, we can re-render golfer list
  renderCaddyGrid();
}

// --- Caddy Dashboard (Schedule & Profile Info) ---
function loadCaddyDashboard() {
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  dom.caddyNameInput.value = caddy.name;
  dom.caddyFeeInput.value = caddy.fee;
  if (dom.caddyClubInput) dom.caddyClubInput.value = caddy.club || "Nikanti Golf Club";
  if (dom.caddyMapSearchInput) dom.caddyMapSearchInput.value = caddy.club || "Nikanti Golf Club";
  if (dom.caddyLineIdInput) dom.caddyLineIdInput.value = caddy.lineId || "";
  dom.caddyBioInput.value = caddy.bio;
  if (dom.caddyAvatarPreview) dom.caddyAvatarPreview.style.backgroundImage = `url('${caddy.avatar}')`;

  // Initialize maps base coords from caddy profile
  mapBaseLat = caddy.lat || 13.8447;
  mapBaseLng = caddy.lng || 100.0482;
  mapOffsetX = 0;
  mapOffsetY = 0;
  mapZoom = 1.0;
  
  if (dom.caddyMapAddress) {
    const matchedCourse = GOLF_COURSES.find(g => g.name === caddy.club);
    dom.caddyMapAddress.innerText = matchedCourse ? matchedCourse.address : (caddy.address || "สนามกอล์ฟและปักหมุดแผนที่จำลอง");
  }

  // Draw the maps canvas
  setTimeout(renderMockMap, 50);

  // Set tags checkboxes
  const tagLabels = ["บอกไลน์แม่น", "พูดอังกฤษได้", "พัตต์ดี", "อารมณ์ดี", "ขับรถดี", "ใจเย็น", "ชำนาญระยะ", "ถ่ายรูปสวย", "ภาษาอังกฤษดี"];
  const badgesContainer = document.querySelector('.badge-checkbox-group');
  if (badgesContainer) {
    badgesContainer.innerHTML = '';
    tagLabels.forEach(tag => {
      const isChecked = caddy.traits.includes(tag) ? 'checked' : '';
      const wrapper = document.createElement('div');
      wrapper.className = 'badge-checkbox';
      wrapper.innerHTML = `
        <input type="checkbox" id="trait_${tag}" value="${tag}" ${isChecked}>
        <label for="trait_${tag}">${tag}</label>
      `;
      badgesContainer.appendChild(wrapper);
    });
  }

  renderCalendar();
  updateCalendarDetails();
  renderCaddyRequests();
  updateLineOaUI();
  renderCaddyBoardPosts();
  generateWallpaperCard(); // Generate card dynamically
}

function updateLineOaUI() {
  if (dom.lineOaStatusText) {
    if (state.lineOaConnected) {
      dom.lineOaStatusText.innerText = "🟢 เชื่อมต่อกับ CaddyQ Line OA แล้ว";
      dom.lineOaStatusText.style.color = "#06C755";
      if (dom.btnLinkLineOa) dom.btnLinkLineOa.innerText = "⚙️ ตั้งค่าใหม่";
    } else {
      dom.lineOaStatusText.innerText = "🔴 ยังไม่ได้เชื่อมต่อไลน์แจ้งเตือน";
      dom.lineOaStatusText.style.color = "var(--text-sub)";
      if (dom.btnLinkLineOa) dom.btnLinkLineOa.innerText = "🔗 เชื่อมต่อ LINE OA";
    }
  }
}

// --- Bulletin Board Functions ---
async function handleBoardSubmit(e) {
  e.preventDefault();
  
  const club = dom.boardClubSelect.value;
  const dateStr = dom.boardDate.value;
  const teeTime = dom.boardTeeTime.value;
  const notes = dom.boardNotes.value.trim();
  
  if (!dateStr) {
    showToast("กรุณาระบุวันที่ต้องการออกรอบด้วยค่ะ", "warning");
    return;
  }
  
  const golferName = state.loggedInUser ? state.loggedInUser.name : "นักกอล์ฟทั่วไป";
  const post = {
    id: Date.now(),
    golferName: golferName,
    golfClub: club,
    date: dateStr,
    teeTime: teeTime,
    notes: notes || "หาแคดดี้อารมณ์ดี บริการดีครับ",
    applicants: []
  };

  if (isSupabaseActive) {
    const dbPostData = {
      golfer_name: post.golferName,
      golf_club: post.golfClub,
      date: post.date,
      tee_time: post.teeTime,
      notes: post.notes,
      applicants: post.applicants
    };
    
    const { data, error } = await supabase.from('board_posts').insert([dbPostData]).select();
    if (error) {
      showToast("เกิดข้อผิดพลาดในการลงประกาศ: " + error.message, "error");
      return;
    }
    if (data && data[0]) {
      post.id = data[0].id;
    }
  }
  
  state.boardPosts.unshift(post);
  saveToLocalStorage();
  
  dom.boardNotes.value = '';
  renderGolferBoardPosts();
  renderCaddyBoardPosts();
  
  showToast("ลงประกาศหาแคดดี้สำเร็จแล้วค่ะ! 📌", "success");
  
  // Auto-simulate: nearby caddies see this and apply after 4 seconds to show off the system!
  setTimeout(() => {
    // Pick a caddy other than May
    const otherCaddies = state.caddies.filter(c => c.id !== state.caddyProfileId);
    const randomCaddy = otherCaddies[Math.floor(Math.random() * otherCaddies.length)] || state.caddies[0];
    post.applicants.push({
      caddyId: randomCaddy.id,
      caddyName: randomCaddy.name,
      avatar: randomCaddy.avatar,
      date: new Date().toISOString().split('T')[0]
    });
    saveToLocalStorage();
    renderGolferBoardPosts();
    renderCaddyBoardPosts();
    triggerNotification(`แคดดี้ ${randomCaddy.name} ได้ยื่นข้อเสนอขอร่วมงานตามประกาศของคุณที่สนาม ${post.golfClub} แล้วค่ะ!`);
  }, 4000);
}

function renderGolferBoardPosts() {
  const list = dom.golferBoardPostsList;
  if (!list) return;
  
  list.innerHTML = '';
  
  const posts = state.boardPosts;
  if (posts.length === 0) {
    list.innerHTML = `<p style="text-align:center; font-size:12.5px; color:var(--text-sub); padding:10px 0;">ยังไม่มีกระทู้ประกาศหาแคดดี้ของคุณในบอร์ด</p>`;
    return;
  }
  
  posts.forEach(p => {
    const card = document.createElement('div');
    card.className = 'booking-card mb-2';
    card.style.background = 'rgba(224,17,95,0.02)';
    card.style.border = '1px solid rgba(224,17,95,0.08)';
    card.style.padding = '12px';
    card.style.borderRadius = '12px';
    card.style.textAlign = 'left';
    
    // Render applicants
    let appsHtml = '';
    if (p.applicants && p.applicants.length > 0) {
      appsHtml = `
        <div style="margin-top: 10px; border-top: 1px dashed rgba(0,0,0,0.05); padding-top: 8px;">
          <p style="font-size: 11.5px; font-weight: bold; color: var(--primary); margin-bottom: 6px;">🙋‍♀️ แคดดี้ที่ยื่นข้อเสนอแนะนำตัวเข้ามา (${p.applicants.length}):</p>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${p.applicants.map(a => `
              <div style="display: flex; align-items: center; justify-content: space-between; background: #fff; padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(0,0,0,0.04);">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div style="width: 24px; height: 24px; border-radius: 50%; background-image: url('${a.avatar}'); background-size: cover; background-position: center; border: 1px solid var(--primary);"></div>
                  <span style="font-size: 12px; font-weight: 600; color: var(--text-main);">${a.caddyName}</span>
                </div>
                <div style="display: flex; gap: 4px;">
                  <button type="button" class="btn-secondary" style="padding: 2px 8px; font-size: 10.5px; border-radius: 12px; font-family: var(--font-sans);" onclick="openCaddyProfileModal(${a.caddyId})">🔍 โปรไฟล์</button>
                  <button type="button" class="btn-primary" style="padding: 2px 8px; font-size: 10.5px; border-radius: 12px; font-family: var(--font-sans);" onclick="event.stopPropagation(); openBookingModal(${a.caddyId})">⛳️ จองคิว</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      appsHtml = `<p style="font-size: 11px; color: var(--text-sub); margin-top: 8px; border-top: 1px dashed rgba(0,0,0,0.05); padding-top: 8px; font-style: italic;">⏳ รอแคดดี้ในพื้นที่เข้ามาตอบรับและแนะนำตัวเอง...</p>`;
    }
    
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h4 style="font-size:13.5px; font-weight:bold; color:var(--text-main); margin: 0;">${p.golfClub}</h4>
        <span style="font-size:10.5px; color:var(--text-sub);">${p.date} @ ${p.teeTime} น.</span>
      </div>
      <p style="font-size:12px; color:var(--text-sub); margin-top: 4px; line-height: 1.4; margin-bottom: 0;">
        สเปกแคดดี้: "${p.notes}"
      </p>
      ${appsHtml}
    `;
    list.appendChild(card);
  });
}

function renderCaddyBoardPosts() {
  const list = dom.caddyBoardPostsList;
  if (!list) return;
  
  list.innerHTML = '';
  
  const currentCaddy = state.caddies.find(c => c.id === state.caddyProfileId);
  const homeClub = currentCaddy ? currentCaddy.club : '';
  
  const posts = state.boardPosts;
  if (posts.length === 0) {
    list.innerHTML = `<p style="text-align:center; font-size:12.5px; color:var(--text-sub); padding:10px 0;">ยังไม่มีประกาศหาแคดดี้ในบอร์ดค่ะ</p>`;
    return;
  }
  
  posts.forEach(p => {
    const isMatchingClub = p.golfClub === homeClub;
    const isAlreadyApplied = p.applicants.some(a => a.caddyId === state.caddyProfileId);
    
    const card = document.createElement('div');
    card.className = 'request-item';
    card.style.flexDirection = 'column';
    card.style.alignItems = 'stretch';
    card.style.gap = '6px';
    if (isMatchingClub) {
      card.style.borderLeft = '4px solid var(--primary)';
      card.style.background = 'rgba(224,17,95,0.01)';
    }
    
    let btnHtml = '';
    if (isAlreadyApplied) {
      btnHtml = `<span style="font-size: 11.5px; font-weight: bold; color: var(--success); text-align: right; display: block;">🟢 แนะนำตัวเรียบร้อยแล้ว</span>`;
    } else {
      btnHtml = `
        <button type="button" class="btn-primary" style="padding: 4px 10px; font-size: 11px; align-self: flex-end; border-radius: 12px; width: auto; font-family: var(--font-sans);" onclick="applyToBoardPost(${p.id})">
          🙋‍♀️ แนะนำตัวเอง (Introduce Self)
        </button>
      `;
    }
    
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h4 style="font-size:13px; font-weight:bold; color:var(--text-main); margin:0;">${p.golferName}</h4>
        <span style="font-size:10px; background:${isMatchingClub ? 'var(--primary-light)' : 'rgba(0,0,0,0.06)'}; color:${isMatchingClub ? 'var(--primary)' : 'var(--text-sub)'}; padding:2px 8px; border-radius:10px; font-weight:bold;">${isMatchingClub ? 'สนามประจำการของคุณ' : p.golfClub}</span>
      </div>
      <p style="font-size:11.5px; color:var(--text-sub); margin:0;">
        วันที่ต้องการออกรอบ: <strong>${p.date}</strong> | ทีออฟ: <strong>${p.teeTime} น.</strong>
      </p>
      <p style="font-size:11.5px; color:var(--text-sub); margin:0; line-height: 1.4; font-style: italic; background: #fafafa; padding: 6px; border-radius: 6px;">
        "${p.notes}"
      </p>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
        <span style="font-size: 10px; color: var(--text-sub);">ผู้สมัครรวม: ${p.applicants.length} ท่าน</span>
        ${btnHtml}
      </div>
    `;
    list.appendChild(card);
  });
}

function applyToBoardPost(postId) {
  const post = state.boardPosts.find(p => p.id === postId);
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!post || !caddy) return;
  
  if (post.applicants.some(a => a.caddyId === caddy.id)) {
    showToast("คุณเคยแนะนำตัวเองสำหรับประกาศนี้แล้วค่ะ", "warning");
    return;
  }
  
  post.applicants.push({
    caddyId: caddy.id,
    caddyName: caddy.name,
    avatar: caddy.avatar,
    date: new Date().toISOString().split('T')[0]
  });
  
  saveToLocalStorage();
  renderCaddyBoardPosts();
  renderGolferBoardPosts();
  
  showToast("แนะนำโปรไฟล์ตัวคุณสำเร็จ! ⛳️", "success");
  
  // Send notification banner to golfer simulator
  triggerNotification(`แคดดี้ ${caddy.name} ยื่นข้อเสนอแนะนำตัวสำหรับงานที่ ${post.golfClub} แล้วค่ะ!`);
}

window.applyToBoardPost = applyToBoardPost;
window.handleBoardSubmit = handleBoardSubmit;
window.renderGolferBoardPosts = renderGolferBoardPosts;
window.renderCaddyBoardPosts = renderCaddyBoardPosts;

function renderCaddyRequests() {
  dom.requestsList.innerHTML = '';
  
  const caddyBookings = state.bookings.filter(b => b.caddyId === state.caddyProfileId);
  
  if (caddyBookings.length === 0) {
    dom.requestsList.innerHTML = `
      <p style="text-align: center; color: var(--text-sub); font-size: 13px; padding: 20px;">
        ยังไม่มีคำขอจองคิวงานในขณะนี้
      </p>
    `;
    return;
  }

  caddyBookings.forEach(b => {
    const item = document.createElement('div');
    item.className = `request-item ${b.status === 'approved' ? 'approved' : ''}`;
    
    let actionsHtml = '';
    if (b.status === 'pending') {
      actionsHtml = `
        <div class="request-actions">
          <button class="btn-icon btn-approve" onclick="updateBookingStatus(${b.id}, 'approved')" title="อนุมัติ">✓</button>
          <button class="btn-icon btn-reject" onclick="updateBookingStatus(${b.id}, 'rejected')" title="ปฏิเสธ">✗</button>
        </div>
      `;
    } else {
      actionsHtml = `
        <span style="font-size: 12px; font-weight: 600; color: ${b.status === 'approved' ? 'var(--success)' : '#cc0000'}">
          ${b.status === 'approved' ? 'รับงานแล้ว' : 'ปฏิเสธแล้ว'}
        </span>
      `;
    }

    item.innerHTML = `
      <div class="request-info">
        <h4 class="golfer-name-click" style="cursor: pointer; color: var(--primary); text-decoration: underline;" onclick="openGolferProfileModal('${b.golferName.replace(/'/g, "\\\'")}')">${b.golferName}</h4>
        <p>สนาม: ${b.golfClub} | วันที่: ${b.date}</p>
        <p style="font-size: 11px;">เวลาออกรอบ: ${b.teeTime} น. (${b.timeSlot === 'morning' ? 'เช้า' : 'บ่าย'})</p>
      </div>
      ${actionsHtml}
    `;
    dom.requestsList.appendChild(item);
  });
}

function updateBookingStatus(bookingId, status) {
  const booking = state.bookings.find(b => b.id === bookingId);
  if (!booking) return;

  booking.status = status;
  
  // Sync caddy availability status if approved
  if (status === 'approved') {
    const caddy = state.caddies.find(c => c.id === booking.caddyId);
    if (caddy) {
      if (!caddy.availability[booking.date]) {
        caddy.availability[booking.date] = {};
      }
      caddy.availability[booking.date][booking.timeSlot] = 'busy';
    }
  }

  saveToLocalStorage();
  renderCaddyRequests();
  
  // Re-draw calendar to show busy status and update info panel
  renderCalendar();
  if (state.selectedCalendarDate === booking.date) {
    updateCalendarDetails();
  }
  
  // Update golfer bookings list
  renderGolferBookings();
  
  triggerNotification(`คุณได้${status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'}การจองของ ${booking.golferName} วันที่ ${booking.date}`);
  showToast(status === 'approved' ? 'ยอมรับการจองคิวงานเสร็จสิ้น!' : 'ปฏิเสธคำจองเรียบร้อย', status === 'approved' ? 'success' : 'warning');

  // If approved and logged in as Caddy, auto-show the Line QR QR Code they just shared
  if (status === 'approved' && state.loggedInUser && state.loggedInUser.role === 'caddy') {
    setTimeout(() => {
      openLineQrModal(booking.caddyId);
      showToast("แชร์ LINE QR Code ให้ลูกค้าเรียบร้อยแล้วค่ะ", "success");
    }, 1000);
  }
}

function saveCaddyProfile(e) {
  e.preventDefault();
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  caddy.name = dom.caddyNameInput.value.trim() || caddy.name;
  caddy.fee = parseInt(dom.caddyFeeInput.value) || caddy.fee;
  if (dom.caddyClubInput) caddy.club = dom.caddyClubInput.value;
  if (dom.caddyLineIdInput) caddy.lineId = dom.caddyLineIdInput.value.trim();
  caddy.bio = dom.caddyBioInput.value.trim() || caddy.bio;
  caddy.lat = parseFloat(dom.caddyMapLat.innerText) || caddy.lat;
  caddy.lng = parseFloat(dom.caddyMapLng.innerText) || caddy.lng;
  caddy.address = dom.caddyMapAddress.innerText;

  // Selected traits
  const checkedBoxes = document.querySelectorAll('.badge-checkbox-group input:checked');
  caddy.traits = Array.from(checkedBoxes).map(cb => cb.value);

  saveToLocalStorage();
  showToast("บันทึกการแก้ไขโปรไฟล์แคดดี้แล้วค่ะ!", "success");
  
  // Re-generate wallpaper card with new text details
  generateWallpaperCard();
}

// --- Wallpaper Canvas Card Generator & Customization ---
let bgImages = {
  day: null,
  sunset: null,
  avatar: null
};

function preloadAssets(callback) {
  let loadedCount = 0;
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  const avatarSrc = caddy ? caddy.avatar : "assets/caddy_avatar.png";
  
  let totalAssets = 3;
  if (state.customWallpaper && state.customWallpaper.customBgDataUrl) {
    totalAssets++;
  }

  function checkDone() {
    loadedCount++;
    if (loadedCount === totalAssets) {
      callback();
    }
  }

  bgImages.day = new Image();
  bgImages.day.src = "assets/golf_course_day.png";
  bgImages.day.onload = checkDone;
  bgImages.day.onerror = () => {
    console.error("Error loading day asset");
    checkDone();
  };

  bgImages.sunset = new Image();
  bgImages.sunset.src = "assets/golf_course_sunset.png";
  bgImages.sunset.onload = checkDone;
  bgImages.sunset.onerror = () => {
    console.error("Error loading sunset asset");
    checkDone();
  };

  bgImages.avatar = new Image();
  bgImages.avatar.src = avatarSrc;
  bgImages.avatar.onload = checkDone;
  bgImages.avatar.onerror = () => {
    console.error("Error loading avatar asset");
    checkDone();
  };

  if (state.customWallpaper && state.customWallpaper.customBgDataUrl) {
    bgImages.custom = new Image();
    bgImages.custom.src = state.customWallpaper.customBgDataUrl;
    bgImages.custom.onload = checkDone;
    bgImages.custom.onerror = () => {
      console.error("Error loading custom background asset");
      checkDone();
    };
  }
}

function generateWallpaperCard() {
  const canvas = dom.wallpaperCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  if (!caddy) return;

  // Canvas Dimension: 800 x 1000 pixels (Excellent for mobile sharing/wallpaper)
  const W = 800;
  const H = 1000;
  canvas.width = W;
  canvas.height = H;

  // Clear Canvas
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // 1. Draw Background
  const type = state.customWallpaper.bgType;
  if (type === 'custom' && bgImages.custom && bgImages.custom.complete) {
    ctx.drawImage(bgImages.custom, 0, 0, W, H);
  } else if (type === 'day' && bgImages.day && bgImages.day.complete) {
    ctx.drawImage(bgImages.day, 0, 0, W, H);
  } else if (type === 'sunset' && bgImages.sunset && bgImages.sunset.complete) {
    ctx.drawImage(bgImages.sunset, 0, 0, W, H);
  } else if (type === 'gradient-pink') {
    let grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "hsl(340, 85%, 55%)");
    grad.addColorStop(1, "hsl(310, 70%, 90%)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  } else {
    // gradient-dark
    let grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "hsl(340, 90%, 25%)");
    grad.addColorStop(1, "hsl(310, 60%, 10%)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Add White Glass Card Overlay in bottom half
  const cardY = 480;
  const cardH = 460;
  const cardMargin = 40;
  const cardW = W - (cardMargin * 2);
  const cardR = 32;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.15)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  
  // Glassmorphism background
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.beginPath();
  ctx.roundRect(cardMargin, cardY, cardW, cardH, cardR);
  ctx.fill();
  
  // Border
  ctx.shadowColor = "transparent"; // Reset shadow
  ctx.strokeStyle = "rgba(224, 17, 95, 0.2)"; // Pink borders
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // 3. Draw Caddy Avatar (Circular with outline)
  const avatarX = W / 2;
  const avatarY = cardY;
  const avatarRad = 100;

  ctx.save();
  // Border ring
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRad + 8, 0, Math.PI * 2);
  ctx.fillStyle = "var(--primary, #e0115f)";
  ctx.fill();
  
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRad + 3, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  // Clip avatar
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRad, 0, Math.PI * 2);
  ctx.clip();

  if (bgImages.avatar && bgImages.avatar.complete) {
    // Draw centered aspect ratio
    ctx.drawImage(bgImages.avatar, avatarX - avatarRad, avatarY - avatarRad, avatarRad * 2, avatarRad * 2);
  } else {
    // Fallback solid pink
    ctx.fillStyle = "#ffccd5";
    ctx.fillRect(avatarX - avatarRad, avatarY - avatarRad, avatarRad * 2, avatarRad * 2);
  }
  ctx.restore();

  // 4. Render Profile Content (Text)
  ctx.textAlign = "center";
  
  // Name
  ctx.fillStyle = "hsl(340, 25%, 12%)";
  ctx.font = "bold 38px 'Kanit', 'Inter', sans-serif";
  ctx.fillText(caddy.name, W / 2, cardY + 140);

  // Title
  ctx.fillStyle = "var(--primary, #e0115f)";
  ctx.font = "600 20px 'Kanit', 'Inter', sans-serif";
  ctx.fillText("แคดดี้กอล์ฟมืออาชีพ (PROFESSIONAL CADDY)", W / 2, cardY + 175);

  // Rating Stars
  ctx.fillStyle = "hsl(45, 95%, 48%)";
  ctx.font = "30px sans-serif";
  ctx.fillText("★ ★ ★ ★ ★", W / 2, cardY + 215);
  ctx.fillStyle = "hsl(340, 15%, 35%)";
  ctx.font = "600 16px 'Kanit', sans-serif";
  ctx.fillText(`คะแนน 5 ดาวเต็ม (${caddy.rating.toFixed(1)} เรทติ้งเฉลี่ย)`, W / 2, cardY + 245);

  // Tags (Draw Badges)
  const tagY = cardY + 275;
  const tagHeight = 36;
  const paddingX = 14;
  ctx.font = "500 14px 'Kanit', sans-serif";
  
  // Calculate tag positions horizontally
  let totalWidth = 0;
  const tagMetrics = caddy.traits.map(t => {
    const w = ctx.measureText(t).width + (paddingX * 2);
    totalWidth += w + 10;
    return { text: t, width: w };
  });
  totalWidth -= 10; // subtract last margin
  
  let startX = (W - totalWidth) / 2;
  
  tagMetrics.forEach(tm => {
    // Draw badge background
    ctx.fillStyle = "rgba(224, 17, 95, 0.08)";
    ctx.strokeStyle = "rgba(224, 17, 95, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(startX, tagY, tm.width, tagHeight, 18);
    ctx.fill();
    ctx.stroke();

    // Draw text
    ctx.fillStyle = "var(--primary, #e0115f)";
    ctx.textAlign = "center";
    ctx.fillText(tm.text, startX + (tm.width / 2), tagY + 22);

    startX += tm.width + 10;
  });

  // Golf Club and Fee details
  ctx.fillStyle = "hsl(340, 85%, 30%)";
  ctx.font = "bold 18px 'Kanit', sans-serif";
  ctx.fillText(`⛳️ สนามประจำการ: ${caddy.club}   |   💵 ค่าบริการ: ฿${caddy.fee}/รอบ`, W / 2, cardY + 325);

  // Short Bio
  ctx.fillStyle = "hsl(340, 10%, 30%)";
  ctx.font = "italic 16px 'Kanit', sans-serif";
  wrapText(ctx, `"${caddy.bio}"`, W / 2, cardY + 365, cardW - 80, 24);

  // 5. Draw Footer (Watermark & App Details)
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.font = "bold 20px 'Kanit', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("สแกนเพื่อจองคิวงานในแอป CaddyQ", W / 2, H - 90);

  // Draw simulated QR Code
  const qrSize = 56;
  const qrX = (W - qrSize) / 2;
  const qrY = H - 76;
  
  // Simple QR Code Box
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8);
  
  ctx.fillStyle = "hsl(340, 85%, 20%)";
  ctx.fillRect(qrX, qrY, qrSize, qrSize);
  
  // Add some mock QR spots
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(qrX + 6, qrY + 6, 16, 16);
  ctx.fillRect(qrX + qrSize - 22, qrY + 6, 16, 16);
  ctx.fillRect(qrX + 6, qrY + qrSize - 22, 16, 16);
  ctx.fillRect(qrX + 10, qrY + 10, 8, 8);
  ctx.fillRect(qrX + qrSize - 18, qrY + 10, 8, 8);
  ctx.fillRect(qrX + 10, qrY + qrSize - 18, 8, 8);
  
  // Random small dots inside QR
  for(let i=0; i<12; i++) {
    const rx = qrX + Math.floor(Math.random() * (qrSize-12)) + 6;
    const ry = qrY + Math.floor(Math.random() * (qrSize-12)) + 6;
    ctx.fillRect(rx, ry, 3, 3);
  }
}

// Text wrapping utility for Canvas
function wrapText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split('');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    let testLine = line + words[n];
    let metrics = context.measureText(testLine);
    let testWidth = metrics.width;
    
    // Check width or new line characters
    if (testWidth > maxWidth && n > 0) {
      context.fillText(line, x, currentY);
      line = words[n];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line, x, currentY);
}

// Download wallpaper file
function downloadWallpaper() {
  const canvas = dom.wallpaperCanvas;
  if (!canvas) return;

  const dataURL = canvas.toDataURL("image/png");
  
  const link = document.createElement('a');
  link.download = `CaddyQ_Wallpaper_${state.caddies[0].name.split(" ")[0]}.png`;
  link.href = dataURL;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast("ดาวน์โหลดภาพ Wallpaper เรียบร้อยแล้วค่ะ!", "success");
}

// --- Facebook Simulator Modal Flow ---
function openFbShareModal() {
  // Update Simulator Preview Image
  const canvas = dom.wallpaperCanvas;
  if (!canvas) return;

  const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
  
  dom.fbAvatar.style.backgroundImage = `url('${caddy.avatar}')`;
  dom.fbUserName.innerText = caddy.name;
  
  // Caption
  dom.fbPostText.innerText = dom.customCaption.value || state.customWallpaper.caption;
  
  // Render Canvas to Image
  dom.fbPostImage.src = canvas.toDataURL("image/png");
  
  dom.fbModal.style.display = 'flex';
}

function closeFbModal() {
  dom.fbModal.style.display = 'none';
}

function handleFbPublish() {
  dom.fbPublishBtn.disabled = true;
  dom.fbPublishBtn.innerHTML = `<span class="spinner"></span> กำลังอัปโหลด...`;

  setTimeout(() => {
    dom.fbPublishBtn.disabled = false;
    dom.fbPublishBtn.innerHTML = `โพสต์ลง Facebook`;
    
    closeFbModal();
    showToast("แชร์โปรไฟล์แนะนำตัวลง Facebook สำเร็จแล้วค่ะ!", "success");
  }, 1500);
}

// --- Google Maps Simulator Engine ---
let mapZoom = 1.0;
let mapOffsetX = 0;
let mapOffsetY = 0;
let isMapDragging = false;
let mapDragStartX = 0;
let mapDragStartY = 0;
let mapBaseLat = 13.8447;
let mapBaseLng = 100.0482;

function renderMockMap() {
  const canvas = dom.caddyMapCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Clear background (standard light-green golf area)
  ctx.fillStyle = "#a3d9a5"; 
  ctx.fillRect(0, 0, W, H);

  // Apply Panning and Zoom offsets centered on viewport
  ctx.save();
  ctx.translate(W / 2 + mapOffsetX, H / 2 + mapOffsetY);
  ctx.scale(mapZoom, mapZoom);

  // Draw Grid Lines representing streets/boundaries (gray lines)
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2;
  const gridSz = 100;
  for (let x = -800; x <= 800; x += gridSz) {
    ctx.beginPath();
    ctx.moveTo(x, -800);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }
  for (let y = -800; y <= 800; y += gridSz) {
    ctx.beginPath();
    ctx.moveTo(-800, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }

  // Draw Fairway loops (darker green shapes)
  ctx.fillStyle = "#2e7d32";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(-200 + (i * 80), -120 + (Math.sin(i) * 50), 30, 0, Math.PI * 2);
    ctx.arc(-150 + (i * 80), 80 + (Math.cos(i) * 60), 35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Driving Range or Clubhouse zone (gray rectangle)
  ctx.fillStyle = "#cfd8dc";
  ctx.fillRect(-60, -40, 120, 80);
  ctx.fillStyle = "#37474f";
  ctx.font = "bold 10px 'Montserrat', sans-serif";
  ctx.fillText("CLUBHOUSE", -30, 5);

  // Draw Lakes (Water Hazards) (light blue circles)
  ctx.fillStyle = "#81d4fa";
  ctx.strokeStyle = "#29b6f6";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(150, -100, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-220, 100, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Draw Bunkers (Sand Traps) (beige shapes)
  ctx.fillStyle = "#fff9c4";
  ctx.beginPath();
  ctx.ellipse(-100, -80, 20, 10, Math.PI / 4, 0, Math.PI * 2);
  ctx.ellipse(80, 70, 25, 12, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  // Draw Green circles (putting greens with flagpoles)
  ctx.fillStyle = "#4caf50";
  ctx.beginPath();
  ctx.arc(200, 150, 20, 0, Math.PI * 2);
  ctx.fill();
  // Flagstick
  ctx.strokeStyle = "#37474f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 150);
  ctx.lineTo(200, 125);
  ctx.stroke();
  // Red flag
  ctx.fillStyle = "#e0115f";
  ctx.beginPath();
  ctx.moveTo(200, 125);
  ctx.lineTo(215, 130);
  ctx.lineTo(200, 135);
  ctx.closePath();
  ctx.fill();

  // Draw trees (bunches of small circles)
  ctx.fillStyle = "#1b5e20";
  const treeCoords = [
    [-300, -150], [-280, -160], [100, -200], [120, -210], [-50, 200], [250, -50]
  ];
  treeCoords.forEach(tc => {
    ctx.beginPath();
    ctx.arc(tc[0], tc[1], 10, 0, Math.PI * 2);
    ctx.arc(tc[0] + 5, tc[1] + 5, 8, 0, Math.PI * 2);
    ctx.arc(tc[0] - 5, tc[1] + 3, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();

  // Update Lat/Lng displays dynamically based on offsets
  const currentLat = mapBaseLat - (mapOffsetY * 0.0001 / mapZoom);
  const currentLng = mapBaseLng + (mapOffsetX * 0.0001 / mapZoom);

  if (dom.caddyMapLat) dom.caddyMapLat.innerText = currentLat.toFixed(5);
  if (dom.caddyMapLng) dom.caddyMapLng.innerText = currentLng.toFixed(5);
}

function selectGolfCourse(course, isCaddySide = true) {
  if (isCaddySide) {
    mapBaseLat = course.lat;
    mapBaseLng = course.lng;
    mapOffsetX = 0;
    mapOffsetY = 0;
    mapZoom = 1.0;

    if (dom.caddyClubInput) dom.caddyClubInput.value = course.name;
    if (dom.caddyMapSearchInput) dom.caddyMapSearchInput.value = course.name;
    if (dom.caddyMapAddress) dom.caddyMapAddress.innerText = course.address;
    if (dom.caddyMapLat) dom.caddyMapLat.innerText = course.lat.toFixed(5);
    if (dom.caddyMapLng) dom.caddyMapLng.innerText = course.lng.toFixed(5);

    renderMockMap();
  } else {
    if (dom.filterClub) dom.filterClub.value = course.name;
    if (dom.golferMapSearchInput) dom.golferMapSearchInput.value = course.name;
    filterCaddies();
  }
}

function initMapSimulatorEvents() {
  const canvas = dom.caddyMapCanvas;
  if (!canvas) return;

  // Mouse Drag Events
  canvas.addEventListener('mousedown', (e) => {
    isMapDragging = true;
    mapDragStartX = e.clientX - mapOffsetX;
    mapDragStartY = e.clientY - mapOffsetY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isMapDragging) return;
    mapOffsetX = e.clientX - mapDragStartX;
    mapOffsetY = e.clientY - mapDragStartY;
    renderMockMap();
  });

  window.addEventListener('mouseup', () => {
    if (isMapDragging) {
      isMapDragging = false;
      // When dragging stops, adjust the base coordinates permanently and reset offsets to keep marker centered
      const latOffset = -(mapOffsetY * 0.0001 / mapZoom);
      const lngOffset = (mapOffsetX * 0.0001 / mapZoom);
      mapBaseLat += latOffset;
      mapBaseLng += lngOffset;
      mapOffsetX = 0;
      mapOffsetY = 0;
      renderMockMap();
    }
  });

  // Zoom Button Events
  if (dom.mapZoomIn) {
    dom.mapZoomIn.onclick = () => {
      mapZoom = Math.min(2.5, mapZoom + 0.25);
      renderMockMap();
    };
  }
  if (dom.mapZoomOut) {
    dom.mapZoomOut.onclick = () => {
      mapZoom = Math.max(0.5, mapZoom - 0.25);
      renderMockMap();
    };
  }
  if (dom.mapCenter) {
    dom.mapCenter.onclick = () => {
      mapOffsetX = 0;
      mapOffsetY = 0;
      mapZoom = 1.0;
      renderMockMap();
    };
  }

  // Caddy Autocomplete Keyup
  if (dom.caddyMapSearchInput) {
    dom.caddyMapSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const suggestionsBox = dom.caddyMapSuggestions;
      if (!q) {
        suggestionsBox.style.display = 'none';
        return;
      }

      const matches = GOLF_COURSES.filter(c => c.name.toLowerCase().includes(q));
      if (matches.length === 0) {
        suggestionsBox.style.display = 'none';
        return;
      }

      suggestionsBox.innerHTML = '';
      matches.forEach(course => {
        const item = document.createElement('div');
        item.className = 'map-suggestion-item';
        item.innerHTML = `
          <strong>⛳️ ${course.name}</strong>
          <span>${course.address}</span>
        `;
        item.onclick = () => {
          selectGolfCourse(course, true);
          suggestionsBox.style.display = 'none';
        };
        suggestionsBox.appendChild(item);
      });
      suggestionsBox.style.display = 'block';
    });

    dom.caddyMapSearchInput.addEventListener('focus', () => {
      const suggestionsBox = dom.caddyMapSuggestions;
      suggestionsBox.innerHTML = '';

      const header = document.createElement('div');
      header.style.cssText = "padding: 8px 14px; font-size: 11px; font-weight: bold; color: var(--primary); background: rgba(224,17,95,0.03); border-bottom: 1px solid rgba(0,0,0,0.05); text-align: left;";
      header.innerText = "รายชื่อสนามกอล์ฟยอดนิยมบน Google Maps:";
      suggestionsBox.appendChild(header);

      GOLF_COURSES.forEach(course => {
        const item = document.createElement('div');
        item.className = 'map-suggestion-item';
        item.innerHTML = `
          <strong>⛳️ ${course.name}</strong>
          <span>${course.address}</span>
        `;
        item.onclick = () => {
          selectGolfCourse(course, true);
          suggestionsBox.style.display = 'none';
        };
        suggestionsBox.appendChild(item);
      });
      suggestionsBox.style.display = 'block';
    });
  }

  // Golfer Autocomplete Keyup (Suggests only clubs where caddies are registered!)
  if (dom.golferMapSearchInput) {
    dom.golferMapSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const suggestionsBox = dom.golferMapSuggestions;
      if (!q) {
        suggestionsBox.style.display = 'none';
        if (dom.filterClub) {
          dom.filterClub.value = '';
          filterCaddies();
        }
        return;
      }

      // Dynamic lookup of clubs of registered caddies
      const registeredClubs = Array.from(new Set(state.caddies.map(c => c.club))).filter(Boolean);

      const matches = GOLF_COURSES.filter(c => 
        c.name.toLowerCase().includes(q) && 
        registeredClubs.includes(c.name)
      );

      if (matches.length === 0) {
        suggestionsBox.style.display = 'none';
        return;
      }

      suggestionsBox.innerHTML = '';
      matches.forEach(course => {
        const item = document.createElement('div');
        item.className = 'map-suggestion-item';
        item.innerHTML = `
          <strong>⛳️ ${course.name}</strong>
          <span>${course.address}</span>
        `;
        item.onclick = () => {
          selectGolfCourse(course, false);
          suggestionsBox.style.display = 'none';
        };
        suggestionsBox.appendChild(item);
      });
      suggestionsBox.style.display = 'block';
    });

    dom.golferMapSearchInput.addEventListener('focus', () => {
      const suggestionsBox = dom.golferMapSuggestions;
      const registeredClubs = Array.from(new Set(state.caddies.map(c => c.club))).filter(Boolean);
      
      const matches = GOLF_COURSES.filter(c => registeredClubs.includes(c.name));
      if (matches.length === 0) return;

      suggestionsBox.innerHTML = '';
      const header = document.createElement('div');
      header.style.cssText = "padding: 8px 14px; font-size: 11px; font-weight: bold; color: var(--primary); background: rgba(224,17,95,0.03); border-bottom: 1px solid rgba(0,0,0,0.05); text-align: left;";
      header.innerText = "สนามกอล์ฟที่มีแคดดี้ลงทะเบียนอยู่:";
      suggestionsBox.appendChild(header);

      matches.forEach(course => {
        const item = document.createElement('div');
        item.className = 'map-suggestion-item';
        item.innerHTML = `
          <strong>⛳️ ${course.name}</strong>
          <span>${course.address}</span>
        `;
        item.onclick = () => {
          selectGolfCourse(course, false);
          suggestionsBox.style.display = 'none';
        };
        suggestionsBox.appendChild(item);
      });
      suggestionsBox.style.display = 'block';
    });
  }

  // Hide suggestions if clicking outside
  document.addEventListener('click', (e) => {
    if (dom.caddyMapSuggestions && !dom.caddyMapSearchInput.contains(e.target) && !dom.caddyMapSuggestions.contains(e.target)) {
      dom.caddyMapSuggestions.style.display = 'none';
    }
    if (dom.golferMapSuggestions && !dom.golferMapSearchInput.contains(e.target) && !dom.golferMapSuggestions.contains(e.target)) {
      dom.golferMapSuggestions.style.display = 'none';
    }
    if (dom.regCaddyMapSuggestions && dom.regCaddyClub && !dom.regCaddyClub.contains(e.target) && !dom.regCaddyMapSuggestions.contains(e.target)) {
      dom.regCaddyMapSuggestions.style.display = 'none';
    }
  });
}

// --- Caddy Registration Map Simulator State & Engine ---
let regMapZoom = 1.0;
let regMapOffsetX = 0;
let regMapOffsetY = 0;
let isRegMapDragging = false;
let regMapDragStartX = 0;
let regMapDragStartY = 0;
let regMapBaseLat = 13.8447;
let regMapBaseLng = 100.0482;

function renderRegMockMap() {
  const canvas = dom.regCaddyMapCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Clear background (standard light-green golf area)
  ctx.fillStyle = "#a3d9a5"; 
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2 + regMapOffsetX, H / 2 + regMapOffsetY);
  ctx.scale(regMapZoom, regMapZoom);

  // Draw Grid Lines (gray lines)
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2;
  const gridSz = 100;
  for (let x = -800; x <= 800; x += gridSz) {
    ctx.beginPath();
    ctx.moveTo(x, -800);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }
  for (let y = -800; y <= 800; y += gridSz) {
    ctx.beginPath();
    ctx.moveTo(-800, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }

  // Draw Fairway loops
  ctx.fillStyle = "#2e7d32";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(-200 + (i * 80), -120 + (Math.sin(i) * 50), 30, 0, Math.PI * 2);
    ctx.arc(-150 + (i * 80), 80 + (Math.cos(i) * 60), 35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clubhouse
  ctx.fillStyle = "#cfd8dc";
  ctx.fillRect(-60, -40, 120, 80);
  ctx.fillStyle = "#37474f";
  ctx.font = "bold 10px 'Montserrat', sans-serif";
  ctx.fillText("CLUBHOUSE", -30, 5);

  // Lakes
  ctx.fillStyle = "#81d4fa";
  ctx.strokeStyle = "#29b6f6";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(150, -100, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-220, 100, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bunkers
  ctx.fillStyle = "#fff9c4";
  ctx.beginPath();
  ctx.ellipse(-100, -80, 20, 10, Math.PI / 4, 0, Math.PI * 2);
  ctx.ellipse(80, 70, 25, 12, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  // Green with flag
  ctx.fillStyle = "#4caf50";
  ctx.beginPath();
  ctx.arc(200, 150, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#37474f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 150);
  ctx.lineTo(200, 125);
  ctx.stroke();
  ctx.fillStyle = "#e0115f";
  ctx.beginPath();
  ctx.moveTo(200, 125);
  ctx.lineTo(215, 130);
  ctx.lineTo(200, 135);
  ctx.closePath();
  ctx.fill();

  // Trees
  ctx.fillStyle = "#1b5e20";
  const treeCoords = [
    [-300, -150], [-280, -160], [100, -200], [120, -210], [-50, 200], [250, -50]
  ];
  treeCoords.forEach(tc => {
    ctx.beginPath();
    ctx.arc(tc[0], tc[1], 10, 0, Math.PI * 2);
    ctx.arc(tc[0] + 5, tc[1] + 5, 8, 0, Math.PI * 2);
    ctx.arc(tc[0] - 5, tc[1] + 3, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();

  // Update Lat/Lng displays
  const currentLat = regMapBaseLat - (regMapOffsetY * 0.0001 / regMapZoom);
  const currentLng = regMapBaseLng + (regMapOffsetX * 0.0001 / regMapZoom);

  if (dom.regCaddyMapLat) dom.regCaddyMapLat.innerText = currentLat.toFixed(5);
  if (dom.regCaddyMapLng) dom.regCaddyMapLng.innerText = currentLng.toFixed(5);
}

function initRegMapSimulatorEvents() {
  const canvas = dom.regCaddyMapCanvas;
  if (!canvas) return;

  // Mouse Drag Events
  canvas.addEventListener('mousedown', (e) => {
    isRegMapDragging = true;
    regMapDragStartX = e.clientX - regMapOffsetX;
    regMapDragStartY = e.clientY - regMapOffsetY;
    canvas.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isRegMapDragging) return;
    regMapOffsetX = e.clientX - regMapDragStartX;
    regMapOffsetY = e.clientY - regMapDragStartY;
    renderRegMockMap();
  });

  document.addEventListener('mouseup', () => {
    if (isRegMapDragging) {
      isRegMapDragging = false;
      canvas.style.cursor = 'grab';
    }
  });

  // Touch Drag Events for Mobile
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isRegMapDragging = true;
      regMapDragStartX = e.touches[0].clientX - regMapOffsetX;
      regMapDragStartY = e.touches[0].clientY - regMapOffsetY;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (isRegMapDragging && e.touches.length === 1) {
      e.preventDefault(); // Prevent screen scrolling when dragging inside map simulator
      regMapOffsetX = e.touches[0].clientX - regMapDragStartX;
      regMapOffsetY = e.touches[0].clientY - regMapDragStartY;
      renderRegMockMap();
    }
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    isRegMapDragging = false;
  });

  // Zoom controls
  if (dom.regMapZoomIn) {
    dom.regMapZoomIn.onclick = () => {
      regMapZoom = Math.min(regMapZoom + 0.1, 2.5);
      renderRegMockMap();
    };
  }
  if (dom.regMapZoomOut) {
    dom.regMapZoomOut.onclick = () => {
      regMapZoom = Math.max(regMapZoom - 0.1, 0.5);
      renderRegMockMap();
    };
  }
  if (dom.regMapCenter) {
    dom.regMapCenter.onclick = () => {
      regMapOffsetX = 0;
      regMapOffsetY = 0;
      regMapZoom = 1.0;
      renderRegMockMap();
    };
  }

  // Auto-suggestions search for registration club input
  if (dom.regCaddyClub) {
    dom.regCaddyClub.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      const suggestionsBox = dom.regCaddyMapSuggestions;
      if (!suggestionsBox) return;

      if (!q) {
        suggestionsBox.style.display = 'none';
        return;
      }

      const matches = GOLF_COURSES.filter(g => g.name.toLowerCase().includes(q));
      if (matches.length === 0) {
        suggestionsBox.style.display = 'none';
        return;
      }

      suggestionsBox.innerHTML = matches.map(course => `
        <div class="suggestion-item" data-name="${course.name}">
          <strong>${course.name}</strong><br>
          <small style="font-size: 11px; color: var(--text-sub);">${course.address}</small>
        </div>
      `).join('');
      suggestionsBox.style.display = 'block';

      // Bind click on suggestion items
      const items = suggestionsBox.querySelectorAll('.suggestion-item');
      items.forEach(item => {
        item.onclick = () => {
          const name = item.getAttribute('data-name');
          const matchedCourse = GOLF_COURSES.find(g => g.name === name);
          if (matchedCourse) {
            regMapBaseLat = matchedCourse.lat;
            regMapBaseLng = matchedCourse.lng;
            regMapOffsetX = 0;
            regMapOffsetY = 0;
            regMapZoom = 1.0;
            
            dom.regCaddyClub.value = matchedCourse.name;
            if (dom.regCaddyMapAddress) dom.regCaddyMapAddress.innerText = matchedCourse.address;
            if (dom.regCaddyMapLat) dom.regCaddyMapLat.innerText = matchedCourse.lat.toFixed(5);
            if (dom.regCaddyMapLng) dom.regCaddyMapLng.innerText = matchedCourse.lng.toFixed(5);
            
            renderRegMockMap();
          }
          suggestionsBox.style.display = 'none';
        };
      });
    });

    dom.regCaddyClub.addEventListener('focus', () => {
      const q = dom.regCaddyClub.value.trim().toLowerCase();
      const suggestionsBox = dom.regCaddyMapSuggestions;
      if (q && suggestionsBox && suggestionsBox.children.length > 0) {
        suggestionsBox.style.display = 'block';
      }
    });
  }

  // Address geocode simulation on dragging/pinning
  const handleGeocode = () => {
    if (!state.loggedInUser && dom.caddyRegistrationFormPanel && dom.caddyRegistrationFormPanel.style.display === 'block') {
      const currentLat = parseFloat(dom.regCaddyMapLat.innerText);
      const currentLng = parseFloat(dom.regCaddyMapLng.innerText);
      
      let matchedAddress = "ปักหมุดพิกัดตำแหน่งใหม่ในสนามกอล์ฟ";
      GOLF_COURSES.forEach(g => {
        const dLat = Math.abs(g.lat - currentLat);
        const dLng = Math.abs(g.lng - currentLng);
        if (dLat < 0.01 && dLng < 0.01) {
          matchedAddress = g.address;
        }
      });
      
      if (dom.regCaddyMapAddress) dom.regCaddyMapAddress.innerText = matchedAddress;
    }
  };

  document.addEventListener('mouseup', handleGeocode);
  canvas.addEventListener('touchend', () => setTimeout(handleGeocode, 50));
}

// --- Tee-Time Reminders & Simulator System ---
let triggeredReminders = new Set();

function checkTeeTimeReminders() {
  if (!state.loggedInUser) return;
  
  const now = new Date();
  const todayStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'); // YYYY-MM-DD
  
  state.bookings.forEach(booking => {
    // Only check approved bookings for the logged-in user
    if (booking.status !== 'approved') return;
    
    const isUserGolfer = state.loggedInUser.role === 'golfer' && booking.golferName === state.loggedInUser.name;
    const isUserCaddy = state.loggedInUser.role === 'caddy' && booking.caddyId === state.caddyProfileId;
    
    if (!isUserGolfer && !isUserCaddy) return;
    
    // Check if the booking is scheduled for today
    if (booking.date !== todayStr) return;
    
    // Parse tee time (HH:MM)
    const [hrs, mins] = booking.teeTime.split(':').map(Number);
    const teeDateTime = new Date();
    teeDateTime.setHours(hrs, mins, 0, 0);
    
    const diffMs = teeDateTime - now;
    const diffMins = diffMs / 1000 / 60;
    
    // Alert if tee time is in the next 2 hours (120 minutes) and not already played (diffMins > -30 to avoid alerting for old rounds)
    if (diffMins > -30 && diffMins <= 120) {
      const reminderKey = `booking_${booking.id}_reminder`;
      if (!triggeredReminders.has(reminderKey)) {
        triggeredReminders.add(reminderKey);
        
        let alertText = "";
        if (isUserGolfer) {
          // Find caddy's Line ID
          const caddy = state.caddies.find(c => c.id === booking.caddyId);
          const lineId = caddy ? caddy.lineId : "caddy_may";
          alertText = `⏰ ด่วน: คิวจองออกรอบกับ ${booking.caddyName} ที่สนาม ${booking.golfClub} เวลา ${booking.teeTime} น. (ในอีก ${Math.round(diffMins)} นาที) กำลังจะถึงแล้วค่ะ! ติดต่อพูดคุยผ่าน Line ID: ${lineId} ⛳️`;
        } else {
          // Find caddy's Line ID / Golfer name
          alertText = `⏰ ด่วน: งานจองออกรอบกับ ${booking.golferName} ที่สนาม ${booking.golfClub} เวลา ${booking.teeTime} น. (ในอีก ${Math.round(diffMins)} นาที) กำลังจะถึงแล้วค่ะ! กรุณาเตรียมพร้อมบริการลูกค้า 🏌️‍♂️`;
        }
        
        triggerNotification(alertText);
        showToast(alertText, "info");
      }
    }
  });
}

function initReminderSimulator() {
  if (!dom.btnSimulateReminder) return;
  
  dom.btnSimulateReminder.onclick = (e) => {
    e.stopPropagation(); // Avoid closing dropdown
    
    if (!state.loggedInUser) {
      showToast("กรุณาเข้าสู่ระบบก่อนทำการจำลองการแจ้งเตือนค่ะ", "warning");
      return;
    }
    
    const now = new Date();
    const todayStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    
    // Let's set a simulated tee-time 45 minutes from now
    const simulatedTeeTime = new Date(now.getTime() + 45 * 60 * 1000);
    const hrs = String(simulatedTeeTime.getHours()).padStart(2, '0');
    const mins = String(simulatedTeeTime.getMinutes()).padStart(2, '0');
    const teeTimeStr = `${hrs}:${mins}`;
    
    let simulatedBooking = null;
    
    if (state.loggedInUser.role === 'golfer') {
      // Find an approved booking for today, or create one
      const existing = state.bookings.find(b => 
        b.golferName === state.loggedInUser.name && 
        b.date === todayStr && 
        b.status === 'approved'
      );
      
      if (existing) {
        simulatedBooking = existing;
        // Shift time close to now for testing
        simulatedBooking.teeTime = teeTimeStr;
      } else {
        // Create one
        const caddy = state.caddies.find(c => c.id === 1) || state.caddies[0];
        simulatedBooking = {
          id: Date.now(),
          caddyId: caddy.id,
          caddyName: caddy.name,
          golferName: state.loggedInUser.name,
          date: todayStr,
          timeSlot: simulatedTeeTime.getHours() < 12 ? 'morning' : 'afternoon',
          golfClub: caddy.club || "Nikanti Golf Club",
          teeTime: teeTimeStr,
          status: "approved"
        };
        state.bookings.push(simulatedBooking);
      }
    } else {
      // Logged in as Caddy
      const existing = state.bookings.find(b => 
        b.caddyId === state.caddyProfileId && 
        b.date === todayStr && 
        b.status === 'approved'
      );
      
      if (existing) {
        simulatedBooking = existing;
        simulatedBooking.teeTime = teeTimeStr;
      } else {
        simulatedBooking = {
          id: Date.now(),
          caddyId: state.caddyProfileId,
          caddyName: state.loggedInUser.name,
          golferName: "คุณ สุรชัย (K. Surachai)",
          date: todayStr,
          timeSlot: simulatedTeeTime.getHours() < 12 ? 'morning' : 'afternoon',
          golfClub: "Nikanti Golf Club",
          teeTime: teeTimeStr,
          status: "approved"
        };
        state.bookings.push(simulatedBooking);
      }
    }
    
    saveToLocalStorage();
    
    // Reset reminder key in the set to force trigger
    const reminderKey = `booking_${simulatedBooking.id}_reminder`;
    triggeredReminders.delete(reminderKey);
    
    // Run checking immediately
    checkTeeTimeReminders();
    
    // Re-render appropriate views
    if (state.loggedInUser.role === 'golfer') {
      renderGolferBookings();
    } else {
      renderCaddyRequests();
    }
    
    showToast("⏰ จำลองแจ้งเตือนคิวงานใกล้ตัวสำเร็จแล้วค่ะ! ระบบดึงการแจ้งเตือนเข้าไปที่รายการของท่านเรียบร้อย", "success");
  };
}

// --- App Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  initDOMElements();
  initMapSimulatorEvents();
  initRegMapSimulatorEvents();
  
  // Initialize Supabase Auth & Sync data
  initSupabaseAuthListener();
  fetchSupabaseData();

  // Setup Role Navigation Click Handlers
  dom.roleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setRole(btn.dataset.role);
    });
  });

  // URL Analyzer Event
  dom.analyzeBtn.addEventListener('click', analyzeURL);

  // Golfer Filter Events
  dom.filterDate.addEventListener('change', filterCaddies);
  dom.filterSlot.addEventListener('change', filterCaddies);
  dom.filterClub.addEventListener('change', filterCaddies);

  // Booking Modal Close click
  dom.bookingModalClose.addEventListener('click', closeBookingModal);
  window.addEventListener('click', (e) => {
    if (e.target === dom.bookingModal) closeBookingModal();
    if (e.target === dom.fbModal) closeFbModal();
    if (e.target === dom.lineQrModal) closeLineQrModal();
    if (e.target === dom.caddyProfileModal) closeCaddyProfileModal();
    if (e.target === dom.golferProfileModal) closeGolferProfileModal();
    if (e.target === dom.lineOaModal) {
      dom.lineOaModal.style.display = 'none';
    }
    if (dom.notiContainer && !dom.notiContainer.contains(e.target)) {
      dom.notiDropdown.classList.remove('show');
    }
  });

  // Profile Close click listeners
  if (dom.caddyProfileModalClose) {
    dom.caddyProfileModalClose.addEventListener('click', closeCaddyProfileModal);
  }
  if (dom.golferProfileModalClose) {
    dom.golferProfileModalClose.addEventListener('click', closeGolferProfileModal);
  }

  // Profile Photo Upload Handler
  if (dom.caddyAvatarUpload) {
    dom.caddyAvatarUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          const caddy = state.caddies.find(c => c.id === state.caddyProfileId);
          if (caddy) {
            caddy.avatar = dataUrl;
            if (dom.caddyAvatarPreview) {
              dom.caddyAvatarPreview.style.backgroundImage = `url('${dataUrl}')`;
            }
            saveToLocalStorage();
            preloadAssets(() => {
              generateWallpaperCard();
              renderCaddyGrid();
            });
            showToast("อัปโหลดรูปโปรไฟล์แล้วค่ะ!", "success");
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Custom Wallpaper Background Upload Handler
  if (dom.customBgUploadBtn && dom.caddyBgUpload) {
    dom.customBgUploadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.caddyBgUpload.click();
    });

    dom.caddyBgUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target.result;
          state.customWallpaper.customBgDataUrl = dataUrl;
          state.customWallpaper.bgType = 'custom';

          // Update active option classes
          dom.bgOptions.forEach(o => o.classList.remove('active'));
          dom.customBgUploadBtn.classList.add('active');

          updateCustomBgThumbnail(dataUrl);
          saveToLocalStorage();
          
          preloadAssets(() => {
            generateWallpaperCard();
          });
          showToast("อัปโหลดพื้นหลังวอลเปเปอร์แล้วค่ะ!", "success");
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Custom post caption input
  if (dom.customCaption) {
    dom.customCaption.value = state.customWallpaper.caption || "";
    dom.customCaption.addEventListener('input', () => {
      state.customWallpaper.caption = dom.customCaption.value;
      saveToLocalStorage();
    });
  }

  // Quick hashtag tags click handler
  if (dom.decoratorTags) {
    dom.decoratorTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const tagText = tag.dataset.tag;
        let val = dom.customCaption.value;
        if (val && !val.endsWith(' ')) {
          val += ' ';
        }
        dom.customCaption.value = val + tagText + ' ';
        state.customWallpaper.caption = dom.customCaption.value;
        saveToLocalStorage();
        showToast(`เพิ่มแฮชแท็ก ${tagText} แล้วค่ะ`, "success");
      });
    });
  }

  // Auto-decorate hashtags click handler
  if (dom.btnAutoDecorate) {
    dom.btnAutoDecorate.addEventListener('click', () => {
      let val = dom.customCaption.value;
      if (val && !val.endsWith(' ')) {
        val += ' ';
      }
      const popular = ["#CaddyQ", "#CaddyMatching", "#ออกรอบ", "#แคดดี้บอกไลน์แม่น"];
      popular.forEach(tag => {
        if (!val.includes(tag)) {
          val += tag + ' ';
        }
      });
      if (!val.includes('⛳️') && !val.includes('🌸')) {
        val = '⛳️🌸 ' + val;
      }
      dom.customCaption.value = val.trim();
      state.customWallpaper.caption = dom.customCaption.value;
      saveToLocalStorage();
      showToast("ตกแต่งแฮชแท็กสำเร็จค่ะ! ⛳️🌸", "success");
    });
  }

  // LINE OA linking event handlers
  if (dom.btnLinkLineOa) {
    dom.btnLinkLineOa.addEventListener('click', () => {
      if (dom.lineOaModal) dom.lineOaModal.style.display = 'flex';
    });
  }

  if (dom.lineOaModalClose) {
    dom.lineOaModalClose.addEventListener('click', () => {
      if (dom.lineOaModal) dom.lineOaModal.style.display = 'none';
    });
  }

  if (dom.btnConfirmLineOa) {
    dom.btnConfirmLineOa.addEventListener('click', () => {
      state.lineOaConnected = true;
      saveToLocalStorage();
      updateLineOaUI();
      if (dom.lineOaModal) dom.lineOaModal.style.display = 'none';
      showToast("เชื่อมต่อรับการแจ้งเตือนผ่าน CaddyQ LINE OA สำเร็จแล้วค่ะ!", "success");
      
      setTimeout(() => {
        triggerLineOaNotification("🟢 CaddyQ: ยินดีต้อนรับเข้าสู่บริการแจ้งเตือนผ่าน LINE OA ค่ะ! บัญชีของคุณเชื่อมต่อเรียบร้อยแล้ว");
      }, 1500);
    });
  }

  // Bulletin Board Form Submit
  if (dom.boardPostForm) {
    dom.boardPostForm.addEventListener('submit', handleBoardSubmit);
  }

  // LINE QR modal close
  if (dom.lineQrModalClose) {
    dom.lineQrModalClose.addEventListener('click', closeLineQrModal);
  }

  // Logout button click
  if (dom.logoutBtn) {
    dom.logoutBtn.addEventListener('click', logout);
  }

  // Notification Bell Toggle
  if (dom.notiBellBtn) {
    dom.notiBellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dom.notiDropdown.classList.toggle('show');
    });
  }

  // Clear Notifications click
  if (dom.notiClearBtn) {
    dom.notiClearBtn.addEventListener('click', clearAllNotifications);
  }

  // Simulation Button click
  if (dom.simulateBookingBtn) {
    dom.simulateBookingBtn.addEventListener('click', simulateIncomingBooking);
  }

  // Booking submit
  dom.bookingForm.addEventListener('submit', handleBookingSubmit);

  // Caddy Profile Submit
  dom.saveProfileBtn.addEventListener('click', saveCaddyProfile);

  // Wallpaper Options
  dom.bgOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      dom.bgOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      
      state.customWallpaper.bgType = opt.dataset.bg;
      saveToLocalStorage();
      generateWallpaperCard();
    });
  });

  // Download Action
  dom.downloadWallpaperBtn.addEventListener('click', downloadWallpaper);

  // Facebook share modal triggers
  dom.shareFbBtn.addEventListener('click', openFbShareModal);
  dom.fbModalClose.addEventListener('click', closeFbModal);
  dom.fbPublishBtn.addEventListener('click', handleFbPublish);

  // Setup dynamic placeholder image backgrounds on option grids (so we see what we select)
  document.querySelector('.bg-option[data-bg="day"]').style.backgroundImage = "url('assets/golf_course_day.png')";
  document.querySelector('.bg-option[data-bg="sunset"]').style.backgroundImage = "url('assets/golf_course_sunset.png')";
  document.querySelector('.bg-option[data-bg="gradient-pink"]').style.background = "linear-gradient(135deg, hsl(340, 85%, 55%), hsl(310, 70%, 90%))";
  document.querySelector('.bg-option[data-bg="gradient-dark"]').style.background = "linear-gradient(135deg, hsl(340, 90%, 25%), hsl(310, 60%, 10%))";

  // Pre-load assets and render initial canvas
  preloadAssets(() => {
    // Initial Render of Caddies, Notifications & Wallpaper Canvas
    initLoginGate();
    checkSession();
    renderNotifications();
    renderGolferTraitsFilter();
    renderGolferBoardPosts();
    renderCaddyBoardPosts();
    initReminderSimulator();
    checkTeeTimeReminders();
    setInterval(checkTeeTimeReminders, 10000);
    if (state.customWallpaper && state.customWallpaper.customBgDataUrl) {
      updateCustomBgThumbnail(state.customWallpaper.customBgDataUrl);
    }
    generateWallpaperCard();
    
    // Auto-simulate first incoming request 8 seconds after startup to guide the user (only in caddy mode)
    setTimeout(() => {
      if (state.loggedInUser && state.loggedInUser.role === 'caddy') {
        simulateIncomingBooking();
      }
    }, 8000);
  });
});
