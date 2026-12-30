import React, { useState, useEffect, useRef } from 'react';
import { Home, ShoppingBag, Plus, MessageCircle, Sparkles, BookOpen, Package, Search, MoreHorizontal, X, History, Settings, Info } from 'lucide-react';
import './App.css';
import AskAI from "./pages/AskAI";
import NotFound from "./pages/NotFound";
import EscrowProgressBar from "./components/EscrowProgressBar";
import MiniProjectPosterModal from "./components/MiniProjectPosterModal";
import PhysicalDeck from "./components/PhysicalDeck";

const SWIPE_TABS = ['dashboard', 'swap', 'messages', 'askai'];
const TAB_ORDER = ['dashboard', 'swap', 'sell', 'academics', 'bundles', 'lostfound', 'messages', 'askai'];

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const WS_URL = API_URL.replace(/^http/, 'ws');

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const CITIES_BY_STATE = {
  "Karnataka": ["Bidar", "Kalaburagi (Gulbarga)", "Bengaluru", "Hubli-Dharwad", "Mangaluru", "Mysuru", "Belagavi", "Tumakuru"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Kolhapur", "Solapur"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"]
};

const COLLEGES_BY_CITY = {
  "Bidar": ["Guru Nanak Dev Engineering College (GNDEC Bidar)", "BIMS Bidar", "BLDE College Bidar", "Government Engineering College Bidar"],
  "Kalaburagi (Gulbarga)": ["PDA College of Engineering", "SLN College of Engineering", "KBN College of Engineering"],
  "Bengaluru": ["RV College of Engineering", "BMS College of Engineering", "PES University", "MS Ramaiah Institute of Technology", "Bangalore University"],
  "Hyderabad": ["IIT Hyderabad", "BITS Pilani Hyderabad", "Osmania University", "JNTU Hyderabad"],
  "Mumbai": ["IIT Bombay", "VJTI Mumbai", "Mumbai University", "SPIT Mumbai"],
  "Pune": ["COEP Pune", "PICT Pune", "VIT Pune", "Savitribai Phule Pune University"],
  "Chennai": ["IIT Madras", "Anna University", "SSN College of Engineering", "SRM Institute of Science and Technology"]
};

const UNIVERSITIES_LIST = [
  "Visvesvaraya Technological University (VTU)",
  "Mumbai University",
  "Anna University",
  "JNTU Hyderabad",
  "Savitribai Phule Pune University",
  "Bangalore University",
  "Osmania University"
];

const SAMPLE_COURSES = [
  "Computer Science & Engineering (CSE)",
  "Information Science & Engineering (ISE)",
  "Artificial Intelligence & Machine Learning (AIML)",
  "Electronics & Communication Engineering (ECE)",
  "Mechanical Engineering (ME)",
  "Civil Engineering (CV)",
  "Bachelor of Business Administration (BBA)"
];

const CATEGORY_DATA = {
  'Books & Academics': { 'Engineering Textbooks': [], 'Study Guides & Notes': [], 'Flashcards & Past Papers': [] },
  'Short-Term Rentals': { 'Cameras & Media Gear': [], 'Formal Wear / Blazers': [], 'Event Props & Gear': [] },
  'Lab & Engineering Gear': { 'Calculators': [], 'Drafting Tools': [], 'Lab Apparel': [] },
  'Electronics': { 'Smartphones': [], 'Laptops': [], 'Accessories': [] },
  'Clothes & Apparel': { 'Casual Wear': [], 'Formal / Blazers': [], 'Hostel Essentials': [] },
  'Batteries & Power': { 'Power Banks': [], 'Laptop / AA Batteries': [], 'Chargers & Adapters': [] },
  'Everyday Essentials': { 'Dorm Gear': [], 'Sports & Fitness': [], 'General': [] }
};

const DROPZONES = ["Library Lobby", "Student Union Hub", "Science Quad", "Main Canteen", "Hostel Gate A"];
const TIME_SLOTS = ["Today @ 4:00 PM", "Today @ 6:00 PM", "Tomorrow @ 10:00 AM", "Tomorrow @ 2:00 PM", "Tomorrow @ 5:00 PM"];
const STRICT_CONDITIONS = ["New / Unopened", "Excellent (No Highlights)", "Gently Used", "Functional / Fair"];
const LISTING_TYPES = ["Swap/Sell", "Rent (Short-term)", "Giveaway (Earn Eco-Credits)", "Off-Campus"];
const AGE_OPTIONS = ["< 6 months", "6 months", "1 year", "1.5 years", "2+ years"];

const CATEGORY_FALLBACK_MRP = {
  'Books & Academics': 720,
  'Short-Term Rentals': 3600,
  'Lab & Engineering Gear': 1500,
  'Electronics': 14500,
  'Clothes & Apparel': 1650,
  'Batteries & Power': 1750,
  'Everyday Essentials': 950
};

const VTU_CURRICULUM = {
  "Computer Science & Engineering (CSE)": {
    5: [
      { code: "BCS501", name: "Software Engineering & Project Management", books: ["Pressman - Software Engineering", "Sommerville - Software Engineering"] },
      { code: "BCS502", name: "Computer Networks", books: ["Kurose & Ross - Computer Networking", "Tanenbaum - Computer Networks"] },
      { code: "BCS503", name: "Database Management Systems", books: ["Silberschatz, Korth - Database System Concepts", "Elmasri & Navathe - Fundamentals of Database Systems"] },
      { code: "BCSL504", name: "Networking Laboratory", books: ["Cisco CCNA Lab Manual", "Wireshark Network Analysis Guide"] },
      { code: "BCS515D", name: "Advanced Java and J2EE", books: ["Herbert Schildt - Java The Complete Reference", "Black Book - Java Server Programming"] }
    ],
    3: [
      { code: "BCS301", name: "Digital Design and Computer Organization", books: ["M. Morris Mano - Digital Design", "Carl Hamacher - Computer Organization"] },
      { code: "BCS302", name: "Operating Systems", books: ["Silberschatz - Operating System Concepts", "Stallings - Operating Systems"] },
      { code: "BCS303", name: "Data Structures and Applications", books: ["Horowitz & Sahni - Fundamentals of Data Structures", "Tanenbaum - Data Structures Using C"] }
    ]
  }
};

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [homeTab, setHomeTab] = useState('dashboard');
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); 
  
  const [authForm, setAuthForm] = useState({ 
    username: '', 
    email: '', 
    password: '', 
    state: INDIAN_STATES[10],
    city: 'Bidar', 
    university: UNIVERSITIES_LIST[0], 
    college: COLLEGES_BY_CITY['Bidar'][0],
    course: SAMPLE_COURSES[0], 
    semester: 5, 
    hostel: '' 
  });
  
  const [category, setCategory] = useState('Books & Academics');
  const [subCategory, setSubCategory] = useState('Engineering Textbooks');
  const [brand, setBrand] = useState('');
  const [modelName, setModelName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [usageAge, setUsageAge] = useState('6 months');
  const [listingType, setListingType] = useState(LISTING_TYPES[0]);
  const [isbn, setIsbn] = useState('');
  const [file1, setFile1] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [strictCondition, setStrictCondition] = useState(STRICT_CONDITIONS[2]);
  const [lookingFor, setLookingFor] = useState('');
  const [itemLocation, setItemLocation] = useState('On-Campus');
  const [listSuccess, setListSuccess] = useState('');

  const [swapFeed, setSwapFeed] = useState([]);
  const [wishlistAlerts, setWishlistAlerts] = useState([]);
  const [curriculumAlert, setCurriculumAlert] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [syllabusInput, setSyllabusInput] = useState('');
  const [scopeFilter, setScopeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [targetItem, setTargetItem] = useState(null);
  const [myInventory, setMyInventory] = useState([]);
  const [selectedMyItems, setSelectedMyItems] = useState([]);
  const [cashAdj, setCashAdj] = useState(0);
  const [creditAdj, setCreditAdj] = useState(0);
  const [meetupSpot, setMeetupSpot] = useState(DROPZONES[0]);
  const [meetupTime, setMeetupTime] = useState(TIME_SLOTS[0]);
  const [tradeSuccessPopup, setTradeSuccessPopup] = useState(false);
  const [mySwaps, setMySwaps] = useState([]);
  const [swapHistory, setSwapHistory] = useState([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [selectedSwapForTerms, setSelectedSwapForTerms] = useState(null);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState('Want more cash / expectations not met.');
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [inputOtp, setInputOtp] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ semester: 5, course: SAMPLE_COURSES[0], hostel: '' });

  const [darkMode, setDarkMode] = useState(false);
  const [finalsMode, setFinalsMode] = useState(false);

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const [showScanner, setShowScanner] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [posterModalOpen, setPosterModalOpen] = useState(true);
  const [tabAnimDir, setTabAnimDir] = useState('fade');
  const [portalProgress, setPortalProgress] = useState(0);
  const [statementProgress, setStatementProgress] = useState(0);
  const [publicFeed, setPublicFeed] = useState([]);
  const [publicLfFeed, setPublicLfFeed] = useState([]);
  const heroRef = useRef(null);
  const statementRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0, ignored: true });
  const touchCurrentRef = useRef({ x: 0, y: 0 });
  
  const [chatPeer, setChatPeer] = useState(null); 
  const [chatMessages, setChatMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [msgInput, setMsgInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const chatPeerRef = useRef(chatPeer);
  
  const [lfFeed, setLfFeed] = useState([]);
  const [lfForm, setLfForm] = useState({ type: 'Lost', item: '', desc: '', loc: '' });

  const ws = useRef(null);

  useEffect(() => {
    const syncFromPath = () => {
      const p = window.location.pathname.replace(/\/+$/, '') || '/';
      if (p === '/') {
        setCurrentPage('home');
      } else if (p === '/login') {
        setCurrentPage('login');
      } else if (p === '/about') {
        setCurrentPage('about');
      } else if (p === '/dashboard') {
        setCurrentPage('home');
        setHomeTab('dashboard');
      } else if (p === '/marketplace' || p === '/swap') {
        setCurrentPage('home');
        setHomeTab('swap');
      } else if (p === '/sell') {
        setCurrentPage('home');
        setHomeTab('sell');
      } else if (p === '/academics') {
        setCurrentPage('home');
        setHomeTab('academics');
      } else if (p === '/bundles') {
        setCurrentPage('home');
        setHomeTab('bundles');
      } else if (p === '/lost-found') {
        setCurrentPage('home');
        setHomeTab('lostfound');
      } else if (p === '/chats' || p === '/messages') {
        setCurrentPage('home');
        setHomeTab('messages');
      } else if (p === '/ask-ai') {
        setCurrentPage('home');
        setHomeTab('askai');
      } else {
        setCurrentPage('notfound');
      }
    };
    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  useEffect(() => { chatPeerRef.current = chatPeer; }, [chatPeer]);

  useEffect(() => {
    document.body.className = `${darkMode ? 'dark-mode' : ''} ${finalsMode ? 'finals-mode' : ''}`.trim();
  }, [darkMode, finalsMode]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) setAccountMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const noReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (noReduce) {
      document.documentElement.classList.add('motion-ready');
    }

    let rafId = null;
    const updateScroll = () => {
      rafId = null;
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const maxTravel = Math.max(1, heroRef.current.offsetHeight - window.innerHeight);
        const scrollRange = Math.min(maxTravel, 900);
        const p = Math.min(1, Math.max(0, -rect.top / scrollRange));
        setPortalProgress(noReduce ? p : 1);
      }
      if (statementRef.current) {
        const sRect = statementRef.current.getBoundingClientRect();
        const span = window.innerHeight + statementRef.current.offsetHeight;
        const sp = Math.min(1, Math.max(0, (window.innerHeight - sRect.top) / Math.max(1, span)));
        setStatementProgress(noReduce ? sp : 0.5);
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const revealEls = Array.from(document.querySelectorAll('.reveal-once'));
    let observer = null;
    if (noReduce && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }

    return () => {
      document.documentElement.classList.remove('motion-ready');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [currentPage, isLoggedIn]);

  useEffect(() => {
    const defaultCollege = COLLEGES_BY_CITY['Bidar'][0];
    fetch(`${API_URL}/swap-feed/?user_id=0&college=${encodeURIComponent(defaultCollege)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) setPublicFeed(data.items);
      })
      .catch(() => {});
    fetch(`${API_URL}/lost-found-feed/?college=${encodeURIComponent(defaultCollege)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) setPublicLfFeed(data);
      })
      .catch(() => {});
  }, []);

  const handleStateChange = (e) => {
    const newState = e.target.value;
    const availableCities = CITIES_BY_STATE[newState] || ["Main Campus City"];
    const defaultCity = availableCities[0];
    const availableColleges = COLLEGES_BY_CITY[defaultCity] || ["Campus College"];
    
    setAuthForm({
      ...authForm,
      state: newState,
      city: defaultCity,
      college: availableColleges[0]
    });
  };

  const handleCityChange = (e) => {
    const newCity = e.target.value;
    const availableColleges = COLLEGES_BY_CITY[newCity] || ["Campus College"];
    
    setAuthForm({
      ...authForm,
      city: newCity,
      college: availableColleges[0]
    });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 0) {
      const matches = ["BCS501", "BCS502", "BCS503", "BCSL504", "BCS515D"].filter(item => item.toLowerCase().includes(val.toLowerCase()));
      setFilteredSuggestions(matches);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const fetchSwapFeed = async () => {
    if (!user) return;
    setIsFetching(true);
    try {
      const res = await fetch(`${API_URL}/swap-feed/?user_id=${user.user_id}&college=${encodeURIComponent(user.college)}&search_query=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSwapFeed(data.items);
      setWishlistAlerts(data.wishlist_alerts);
      setCurriculumAlert(data.curriculum_alert);
    } catch (err) { console.error(err); }
    setTimeout(() => setIsFetching(false), 500);
  };

  const fetchLeaderboard = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/leaderboard/?college=${encodeURIComponent(user.college)}`);
    setLeaderboard(await res.json());
  };

  const fetchLostFound = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/lost-found-feed/?college=${encodeURIComponent(user.college)}`);
    setLfFeed(await res.json());
  };

  const fetchConversations = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/conversations/${user.user_id}`);
    setConversations(await res.json());
  };

  const fetchMySwaps = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/my-swaps/${user.user_id}`);
    setMySwaps(await res.json());
  };

  const fetchSwapHistory = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/swap-history/${user.user_id}`);
    setSwapHistory(await res.json());
  };

  useEffect(() => { 
    if (user) { 
      fetchSwapFeed(); fetchLeaderboard(); fetchConversations(); fetchMySwaps(); fetchSwapHistory();
      if (homeTab === 'lostfound') fetchLostFound();
    } 
  }, [searchQuery, user, homeTab]);

  useEffect(() => {
    if (user) {
      ws.current = new WebSocket(`${WS_URL}/ws/${user.user_id}`);
      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "chat_message") {
          if (chatPeerRef.current && chatPeerRef.current.id === data.sender_id) {
            setChatMessages(prev => [...prev, { sender_id: data.sender_id, content: data.content }]);
          } else {
            setUnreadCount(prev => prev + 1);
            fetchConversations();
          }
          fetchMySwaps();
          fetchSwapHistory();
        }
      };
      return () => { if (ws.current) ws.current.close(); };
    }
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = authMode === 'register' ? '/register/' : '/login/';
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(authForm)
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.detail || 'Authentication failed');

      if (authMode === 'register') {
        setAuthMode('login'); 
        alert('Registration successful! You earned 50 Eco-Credits.');
      } else {
        setIsLoggedIn(true); 
        setUser({ ...data, email: authForm.email }); 
        setProfileForm({ semester: data.semester, course: data.course, hostel: data.hostel || '' });
        setHomeTab('dashboard'); 
        setCurrentPage('home');
      }
    } catch (err) { 
      alert(err.message); 
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/update-profile/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, semester: Number(profileForm.semester), course: profileForm.course, hostel: profileForm.hostel })
    });
    const updated = await res.json();
    if (res.ok) {
      setUser({ ...user, semester: updated.semester, course: updated.course, hostel: updated.hostel });
      setProfileModalOpen(false);
      alert('Academic profile updated successfully!');
      fetchSwapFeed();
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false); setUser(null); setAccountMenuOpen(false); setCurrentPage('home'); setHomeTab('dashboard');
  };

  const requestDynamicValuation = async (overrides = {}) => {
    const payload = {
      category: overrides.category ?? category,
      sub_category: overrides.sub_category ?? subCategory,
      condition: overrides.condition ?? strictCondition,
      original_price: (overrides.originalPrice ?? originalPrice) ? Number(overrides.originalPrice ?? originalPrice) : null,
      age: overrides.age ?? usageAge,
      brand: overrides.brand ?? brand,
      model_name: overrides.modelName ?? modelName,
      isbn: overrides.isbn ?? isbn,
    };
    const res = await fetch(`${API_URL}/estimate-price/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Fair value estimation failed');
    return await res.json();
  };

  useEffect(() => {
    if (!result || homeTab !== 'sell') return;
    const timer = setTimeout(async () => {
      try {
        const updated = await requestDynamicValuation();
        setResult((prev) => (prev ? { ...prev, ...updated } : updated));
      } catch (err) {
        console.error(err);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [category, subCategory, strictCondition, originalPrice, usageAge, brand, modelName, isbn]);

  const startScanner = () => {
    setShowScanner(true);
    setTimeout(async () => {
      setShowScanner(false);
      const scannedIsbn = '9780134093413';
      const scannedTitle = 'Curriculum Textbook Edition';
      setIsbn(scannedIsbn);
      setModelName(scannedTitle);
      try {
        const estimated = await requestDynamicValuation({
          category: 'Books & Academics',
          sub_category: 'Engineering Textbooks',
          modelName: scannedTitle,
          isbn: scannedIsbn,
        });
        setResult(estimated);
      } catch (err) {
        console.error(err);
      }
      alert('Textbook Barcode scanned successfully!');
    }, 2500);
  };

  const handleAppraiseSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setResult(null); setListSuccess('');
    const formData = new FormData();
    formData.append('category', category);
    formData.append('sub_category', subCategory);
    formData.append('brand', brand || '');
    formData.append('modelName', modelName);
    formData.append('age', usageAge);
    formData.append('condition', strictCondition);
    if (originalPrice && Number(originalPrice) > 0) {
      formData.append('original_price', String(Number(originalPrice)));
    }
    if (isbn) formData.append('isbn', isbn);
    if (file1) formData.append('file1', file1);
    
    try {
      const res = await fetch(`${API_URL}/analyze-item/`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Valuation endpoint failed');
      const appraisalData = await res.json();
      setResult(appraisalData);
    } catch (err) {
      console.error(err);
      const baseMrp = Number(originalPrice) > 0 ? Number(originalPrice) : (CATEGORY_FALLBACK_MRP[category] || 950);
      const fallbackPrice = Math.max(50, Math.round((baseMrp * 0.42) / 10) * 10);
      setResult({
        make_and_model: modelName || `${brand} ${subCategory}`.trim() || "Campus Item",
        condition: strictCondition,
        estimated_price: fallbackPrice,
        original_price: Math.round(baseMrp),
        fair_range: { min: Math.round(fallbackPrice * 0.88), max: Math.round(fallbackPrice * 1.12) },
        pricing_source: 'client_offline_fallback',
      });
    }
    setLoading(false);
  };

  const handlePublishListing = async () => {
    if (!user || !user.user_id) {
      alert('Error: User session not found. Please log in again.');
      return;
    }
    
    try {
      const resolvedValue = listingType.includes('Giveaway')
        ? 0
        : (Number(result?.estimated_price) || Math.round((Number(originalPrice) || CATEGORY_FALLBACK_MRP[category] || 950) * 0.42));
      const payload = {
        user_id: Number(user.user_id),
        item_title: result?.make_and_model || modelName || "Campus Item",
        category: category,
        sub_category: subCategory,
        condition_grade: strictCondition,
        condition: result?.condition || strictCondition,
        estimated_value: resolvedValue,
        estimated_price: resolvedValue,
        original_price: Number(result?.original_price) || (Number(originalPrice) || 0),
        age: usageAge,
        pricing_justification: result?.pricing_justification || '',
        looking_for: lookingFor || "",
        course_code: courseCode || "",
        listing_type: listingType,
        location: listingType === 'Off-Campus' ? 'Off-Campus' : itemLocation
      };

      const res = await fetch(`${API_URL}/list-item/`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Server failed to list item.');

      setListSuccess('Item live on Campus Marketplace with 30-day auto-expiry protection!');
      if(listingType.includes('Giveaway')) setUser({...user, eco_credits: user.eco_credits + 20});
      alert('Item successfully listed on Campus Marketplace!');
      setHomeTab('swap');
      fetchSwapFeed(); 
    } catch (err) { 
      alert(err.message); 
    }
  };

  const openChat = async (owner_id, owner_name) => {
    if (!owner_id) return;
    setChatPeer({id: owner_id, name: owner_name});
    setHomeTab('messages');
    setUnreadCount(0);
    const res = await fetch(`${API_URL}/messages/${user.user_id}/${owner_id}`);
    setChatMessages(await res.json());
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    const messagePayload = { sender_id: user.user_id, receiver_id: chatPeer.id, content: msgInput };
    setChatMessages(prev => [...prev, messagePayload]); 
    setMsgInput('');
    await fetch(`${API_URL}/send-message/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(messagePayload) });
    fetchConversations();
  };

  const handleLfSubmit = async (e) => {
    e.preventDefault();
    await fetch(`${API_URL}/post-lost-found/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.user_id, post_type: lfForm.type, item_name: lfForm.item, description: lfForm.desc, location: lfForm.loc })
    });
    setLfForm({ type: 'Lost', item: '', desc: '', loc: '' });
    fetchLostFound();
    alert('Pinned to Campus Bulletin Board!');
  };

  const openTradeModal = async (item) => {
    setTargetItem(item); setSelectedMyItems([]); setCashAdj(0); setCreditAdj(0); setMeetupSpot(DROPZONES[0]); setMeetupTime(TIME_SLOTS[0]);
    const res = await fetch(`${API_URL}/my-inventory/${user.user_id}`);
    setMyInventory(await res.json());
    setModalOpen(true);
  };

  const toggleMyItem = (item) => {
    if (selectedMyItems.find(i => i.id === item.id)) setSelectedMyItems(selectedMyItems.filter(i => i.id !== item.id));
    else setSelectedMyItems([...selectedMyItems, item]);
  };

  const submitSwapOffer = async () => {
    const payload = {
      sender_id: user.user_id,
      target_item_id: targetItem.id,
      offered_item_ids: selectedMyItems.map(i => i.id),
      cash_adjustment: Number(cashAdj) || 0,
      eco_credits_adjustment: Number(creditAdj) || 0,
      meetup_spot: meetupSpot,
      meetup_time: meetupTime
    };
    try {
      const res = await fetch(`${API_URL}/propose-swap/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to propose swap');
      setModalOpen(false);
      setTradeSuccessPopup(true);
      fetchMySwaps();
      fetchSwapHistory();
      fetchConversations();
      setTimeout(() => setTradeSuccessPopup(false), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const openTermsModal = (sw) => {
    setSelectedSwapForTerms(sw);
    setAgreedTerms(false);
    setTermsModalOpen(true);
  };

  const handleAcceptTermsAndGenerateOTP = async () => {
    if (!agreedTerms) {
      alert('You must agree to the Terms & Conditions to proceed.');
      return;
    }
    const res = await fetch(`${API_URL}/generate-swap-otp/${selectedSwapForTerms.id}`, { method: 'POST' });
    if (res.ok) {
      alert('Deal accepted! Secure 24-hour OTP sent to the buyer.');
      setTermsModalOpen(false);
      fetchMySwaps();
      fetchSwapHistory();
      fetchConversations();
    }
  };

  const handleRejectSwapSubmit = async () => {
    const res = await fetch(`${API_URL}/reject-swap/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ swap_id: selectedSwapForTerms.id, note: rejectNote })
    });
    if (res.ok) {
      alert('Deal successfully rejected with note.');
      setRejectModalOpen(false);
      fetchMySwaps();
      fetchSwapHistory();
      fetchConversations();
    }
  };

  const verifyAndCompleteSwap = async () => {
    const res = await fetch(`${API_URL}/verify-swap-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ swap_id: selectedSwapForTerms.id, otp: inputOtp })
    });
    if (res.ok) {
      alert('Swap Verified & Completed Successfully! Eco-credits and stats updated.');
      setOtpModalOpen(false);
      setInputOtp('');
      setUser({
        ...user, 
        eco_credits: user.eco_credits + 20, 
        swaps_completed: user.swaps_completed + 1,
        stats: {
          co2_saved: (user.stats?.co2_saved || 12.5) + 4.2,
          total_value: (user.stats?.total_value || 450) + 200
        }
      });
      fetchMySwaps();
      fetchSwapHistory();
      fetchSwapFeed();
    } else {
      alert('Invalid or expired OTP code.');
    }
  };

  const getInitials = (name) => name ? name.substring(0, 2).toUpperCase() : 'U';
  const SkeletonCard = () => (<div className="item-card"><div className="skeleton skel-title"></div><div className="skeleton skel-text"></div><div className="skeleton skel-price"></div></div>);

  const switchTab = (nextTab, explicitDir) => {
    if (nextTab === homeTab && currentPage === 'home') return;
    if (explicitDir) {
      setTabAnimDir(explicitDir);
    } else {
      const prevIdx = TAB_ORDER.indexOf(homeTab);
      const nextIdx = TAB_ORDER.indexOf(nextTab);
      setTabAnimDir(nextIdx > prevIdx ? 'next' : nextIdx < prevIdx ? 'prev' : 'fade');
    }
    setCurrentPage('home');
    setHomeTab(nextTab);
    setMoreDrawerOpen(false);
  };

  const isAnyModalOpen =
    modalOpen ||
    termsModalOpen ||
    rejectModalOpen ||
    otpModalOpen ||
    historyModalOpen ||
    profileModalOpen ||
    moreDrawerOpen ||
    posterModalOpen ||
    showScanner;

  const handleContentTouchStart = (e) => {
    if (
      !isLoggedIn ||
      currentPage !== 'home' ||
      isAnyModalOpen ||
      typeof window === 'undefined' ||
      window.innerWidth >= 768 ||
      e.touches.length !== 1
    ) {
      touchStartRef.current = { x: 0, y: 0, ignored: true };
      return;
    }

    const blockedTarget = e.target.closest(
      'input, textarea, select, [data-no-swipe="true"], .filter-bar, .action-tabs'
    );
    if (blockedTarget) {
      touchStartRef.current = { x: 0, y: 0, ignored: true };
      return;
    }

    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, ignored: false };
    touchCurrentRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleContentTouchMove = (e) => {
    if (touchStartRef.current.ignored || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchCurrentRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleContentTouchEnd = () => {
    if (touchStartRef.current.ignored) return;
    const deltaX = touchCurrentRef.current.x - touchStartRef.current.x;
    const deltaY = touchCurrentRef.current.y - touchStartRef.current.y;
    touchStartRef.current.ignored = true;

    if (Math.abs(deltaX) <= 60 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.5) {
      return;
    }

    const currentIdx = SWIPE_TABS.indexOf(homeTab);
    if (currentIdx === -1) return;

    if (deltaX < 0 && currentIdx < SWIPE_TABS.length - 1) {
      switchTab(SWIPE_TABS[currentIdx + 1], 'next');
    } else if (deltaX > 0 && currentIdx > 0) {
      switchTab(SWIPE_TABS[currentIdx - 1], 'prev');
    }
  };

  const filteredSwapFeed = swapFeed.filter((item) => {
    const isOffCampus = (item.listing_type || '').toLowerCase().includes('off-campus') || (item.location || '').toLowerCase().includes('off-campus');
    const matchesScope =
      scopeFilter === 'All' ||
      (scopeFilter === 'Off-Campus' && isOffCampus) ||
      (scopeFilter === 'On-Campus' && !isOffCampus);
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesScope && matchesCategory;
  });

  const filteredTotalValue = filteredSwapFeed.reduce(
    (sum, item) => sum + ((item.listing_type || '').toLowerCase().includes('giveaway') ? 0 : (Number(item.estimated_value) || 0)),
    0
  );

  const navTabs = [
    { id: 'swap', label: 'Marketplace' },
    { id: 'academics', label: 'Academics' },
    { id: 'bundles', label: 'Bundles' },
    { id: 'lostfound', label: 'Lost & Found' },
    { id: 'messages', label: 'Chats' },
    { id: 'askai', label: 'Ask AI' },
  ];

  const handlePrimaryNav = (tabId) => {
    if (isLoggedIn) {
      switchTab(tabId);
      return;
    }
    if (tabId === 'dashboard') {
      if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
      setCurrentPage('home');
      return;
    }
    if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
    setCurrentPage('login');
  };

  const liveListingsSource = isLoggedIn && swapFeed.length > 0 ? swapFeed : publicFeed;
  const liveLfSource = isLoggedIn && lfFeed.length > 0 ? lfFeed : publicLfFeed;

  const deckCards =
    liveListingsSource.length > 0
      ? liveListingsSource.slice(0, 6).map((item) => ({
          id: item.id,
          badge: item.course_code || item.category || 'Campus Listing',
          title: item.title,
          meta: `${item.location || 'On-Campus'} • ${item.listing_type || 'Swap/Sell'} • Listed by ${item.owner || 'GNDEC Peer'}`,
          ownerLabel: item.listing_type?.includes('Giveaway') ? 'Eco-Credit Giveaway' : 'Fair Value Estimate',
          value: item.listing_type?.includes('Giveaway') ? 'FREE' : `₹${item.estimated_value}`,
          actionLabel: isLoggedIn ? 'Inspect' : 'Access Portal',
          rawItem: item,
        }))
      : [
          {
            id: 'cat-books',
            badge: 'Books & Academics',
            title: 'VTU Engineering Textbooks & Guides',
            meta: `On-Campus • ${VTU_CURRICULUM['Computer Science & Engineering (CSE)'][5].map((s) => s.code).join(' · ')}`,
            ownerLabel: 'Track Reference',
            value: 'Syllabus Match',
            actionLabel: isLoggedIn ? 'Open Marketplace' : 'Log In',
            tabTarget: 'swap',
          },
          {
            id: 'cat-lab',
            badge: 'Lab & Engineering Gear',
            title: 'Scientific Calculators & Drafting Gear',
            meta: 'On-Campus • Verified via 24h Meetup OTP Escrow',
            ownerLabel: 'Escrow Protected',
            value: '24h Handover',
            actionLabel: isLoggedIn ? 'Open Marketplace' : 'Log In',
            tabTarget: 'swap',
          },
          {
            id: 'cat-elec',
            badge: 'Electronics & Power',
            title: 'Campus Tech, Batteries & Power Banks',
            meta: 'On-Campus & Off-Campus • Fair-Value ML Estimation',
            ownerLabel: 'Scikit-learn Valuation',
            value: 'Dynamic Pricing',
            actionLabel: isLoggedIn ? 'Open Marketplace' : 'Log In',
            tabTarget: 'swap',
          },
          {
            id: 'cat-lf',
            badge: 'Lost & Found Bulletin',
            title: 'Campus Lost & Found Desk',
            meta: 'GNDEC Bidar • Instant peer alerts across labs, library & hostels',
            ownerLabel: 'Active Bulletin',
            value: `${liveLfSource.length} Posts`,
            actionLabel: isLoggedIn ? 'Open Bulletin' : 'Log In',
            tabTarget: 'lostfound',
          },
        ];

  const countByCategory = (matchers) =>
    liveListingsSource.filter((it) => {
      const cat = (it.category || '').toLowerCase();
      return matchers.some((m) => cat.includes(m));
    }).length;

  const rosterRows = [
    {
      code: '01 / ACADEMICS',
      accent: '#E8913C',
      name: 'Textbooks',
      detail: 'VTU subject guides, notes & past papers',
      count: countByCategory(['book', 'academic']),
      tab: 'swap',
      category: 'Books & Academics',
    },
    {
      code: '02 / EQUIPMENT',
      accent: '#2E6B72',
      name: 'Lab Gear',
      detail: 'Calculators, drafting tools & lab coats',
      count: countByCategory(['lab', 'gear']),
      tab: 'swap',
      category: 'Lab & Engineering Gear',
    },
    {
      code: '03 / DEVICES',
      accent: '#E8913C',
      name: 'Electronics',
      detail: 'Laptops, peripherals, power banks & batteries',
      count: countByCategory(['electronic', 'batter', 'power']),
      tab: 'swap',
      category: 'Electronics',
    },
    {
      code: '04 / BULLETIN',
      accent: '#2E6B72',
      name: 'Lost & Found',
      detail: 'Campus-wide missing & recovered items board',
      count: liveLfSource.length,
      tab: 'lostfound',
      category: null,
    },
  ];

  const vtuSubjects = VTU_CURRICULUM['Computer Science & Engineering (CSE)'][5];

  return (
    <div className="app-container">
      <header className="portal-navbar">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            className="font-display font-extrabold text-[15px] tracking-[-0.02em] text-[#EDE7DC] bg-transparent border-0 p-0 cursor-pointer shrink-0"
            onClick={() => {
              if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
              setCurrentPage('home');
              setHomeTab('dashboard');
            }}
          >
            ECOSWAP<span className="text-[#E8913C]">.</span>
          </button>

          <nav className="hidden lg:flex items-center gap-5" aria-label="Primary Editorial Navigation">
            {navTabs.map((tab) => {
              const isActive = currentPage === 'home' && isLoggedIn && homeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handlePrimaryNav(tab.id)}
                  className={`portal-nav-link ${isActive ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => switchTab('sell')}
                  className="portal-nav-pill hidden sm:inline-flex"
                >
                  List Item
                </button>
                <div className="account-dropdown-wrapper" ref={accountMenuRef}>
                  <button type="button" className="account-btn" onClick={() => setAccountMenuOpen(!accountMenuOpen)}>
                    <div className="avatar">{getInitials(user.username)}</div>
                    <span className="hidden sm:inline">{user.eco_credits} CR</span>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: accountMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </button>
                  {accountMenuOpen && (
                    <div className="account-dropdown-menu">
                      <div className="dropdown-header">
                        <div className="dropdown-name">{user.username}</div>
                        <div className="dropdown-username">@{user.username.toLowerCase().replace(/\s+/g, '')}1231</div>
                        <div className="dropdown-college-badge">{user.college}</div>
                        <div className="dropdown-subtext">{user.course} • Sem {user.semester}</div>
                      </div>
                      <div className="dropdown-divider"></div>
                      <div className="dropdown-group">
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('dashboard'); }}>
                          <span className="dropdown-icon">👤</span> <span>Dashboard</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); setProfileModalOpen(true); }}>
                          <span className="dropdown-icon">⚙️</span> <span>Profile</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('academics'); }}>
                          <span className="dropdown-icon">📚</span> <span>Academics</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('bundles'); }}>
                          <span className="dropdown-icon">📦</span> <span>Bundles</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('lostfound'); }}>
                          <span className="dropdown-icon">🔍</span> <span>Lost &amp; Found</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); setHistoryModalOpen(true); }}>
                          <span className="dropdown-icon">📜</span> <span>History ({swapHistory.length})</span>
                        </button>
                        <button type="button" className="dropdown-item" onClick={() => { setAccountMenuOpen(false); if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about'); setCurrentPage('about'); }}>
                          <span className="dropdown-icon">ℹ️</span> <span>About</span>
                        </button>
                      </div>
                      <div className="dropdown-divider"></div>
                      <div className="dropdown-logout">
                        <button type="button" className="dropdown-item logout-item" onClick={handleLogout}>
                          <span className="dropdown-icon">🚪</span> <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                  setCurrentPage('login');
                }}
                className="portal-nav-pill"
              >
                Log In
              </button>
            )}
          </div>
        </div>
      </header>

      {tradeSuccessPopup && (
        <div style={{position: 'fixed', top: '72px', left: '50%', transform: 'translateX(-50%)', background: '#101317', color: '#EDE7DC', padding: '14px 24px', borderRadius: '9999px', zIndex: 3000, display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #E8913C'}}>
          <span style={{width: '8px', height: '8px', borderRadius: '50%', background: '#E8913C'}} />
          <div>
            <strong style={{fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase'}}>Escrow Offer Proposed</strong>
            <p style={{fontSize: '12px', color: '#9EA5A8', margin: 0}}>Check your chat inbox to manage the meetup slot and deal approval.</p>
          </div>
        </div>
      )}

      {showScanner && (
        <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.92)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: '300px', height: '200px', border: '2px dashed rgba(237, 231, 220, 0.4)', borderRadius: '12px', position: 'relative', overflow: 'hidden', marginBottom: '24px'}}>
            <div style={{width: '100%', height: '2px', background: '#E8913C', position: 'absolute', animation: 'scan 2s linear infinite'}}></div>
            <style>{`@keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }`}</style>
          </div>
          <p className="label-caps text-[#EDE7DC]">Scanning Textbook Barcode...</p>
          <button className="portal-outline-pill" style={{marginTop: '20px'}} onClick={() => setShowScanner(false)}>Cancel</button>
        </div>
      )}

      <main
        className={isLoggedIn || currentPage !== 'home' ? 'content pt-20 md:pt-24 px-4 sm:px-8 pb-24 md:pb-16' : 'content pb-20 md:pb-0'}
        onTouchStart={handleContentTouchStart}
        onTouchMove={handleContentTouchMove}
        onTouchEnd={handleContentTouchEnd}
      >
        {currentPage === 'home' && (
          <div className={isLoggedIn ? 'home-layout' : 'w-full'}>
            {isLoggedIn && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(237,231,220,0.13)]" data-no-swipe="true">
                  <div className="search-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      className="header-search"
                      placeholder="Search Course Codes (e.g., BCS501)..."
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => { if (searchQuery) setShowSuggestions(true); }}
                    />
                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="autocomplete-dropdown">
                        {filteredSuggestions.map((sug, idx) => (
                          <div key={idx} className="autocomplete-item" onClick={() => { setSearchQuery(sug); setShowSuggestions(false); setCurrentPage('home'); setHomeTab('swap'); }}>
                            <span>{sug}</span>
                            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Syllabus Match</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="hidden md:flex lg:hidden items-center gap-2 overflow-x-auto">
                    {[{ id: 'dashboard', label: 'Dashboard' }, ...navTabs, { id: 'sell', label: 'List Item' }].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => switchTab(tab.id)}
                        className={`filter-pill ${homeTab === tab.id ? 'active' : ''}`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-1" data-no-swipe="true">
                  <button
                    type="button"
                    onClick={() => switchTab('academics')}
                    className={`filter-pill shrink-0 flex items-center gap-1.5 ${homeTab === 'academics' ? 'active' : ''}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Academics</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('bundles')}
                    className={`filter-pill shrink-0 flex items-center gap-1.5 ${homeTab === 'bundles' ? 'active' : ''}`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Bundles</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('lostfound')}
                    className={`filter-pill shrink-0 flex items-center gap-1.5 ${homeTab === 'lostfound' ? 'active' : ''}`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Lost &amp; Found</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoreDrawerOpen(true)}
                    className="filter-pill shrink-0 flex items-center gap-1.5"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                    <span>More</span>
                  </button>
                </div>

                {SWIPE_TABS.includes(homeTab) && (
                  <div className="flex md:hidden items-center justify-center gap-1.5 -mt-2">
                    {SWIPE_TABS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-label={`Switch to ${t}`}
                        onClick={() => switchTab(t)}
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          width: homeTab === t ? '20px' : '6px',
                          backgroundColor: homeTab === t ? '#E8913C' : 'rgba(237, 231, 220, 0.24)',
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <div key={isLoggedIn ? homeTab : 'guest'} className={`transition-opacity duration-200 tab-panel-anim-${tabAnimDir}`}>
            
            {isLoggedIn && homeTab === 'dashboard' && (
              <div className="space-y-8">
                <section className="rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                    <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
                      <span className="label-caps text-[#E8913C] inline-flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
                        {user.college}
                      </span>
                      <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#EDE7DC] m-0 leading-tight">
                        End of Semester Campus Exchange
                      </h1>
                      <p className="text-sm sm:text-base text-[#9EA5A8] max-w-xl m-0 leading-relaxed">
                        List textbooks, lab instruments, electronics, or bundles directly to peers at <strong className="text-[#EDE7DC] font-semibold">{user.college}</strong> with 24-hour OTP escrow verification.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button type="button" className="submit-btn !w-auto" onClick={() => setHomeTab('sell')}>List Items Now</button>
                        <button type="button" className="submit-btn btn-outline !w-auto" onClick={() => setHomeTab('swap')}>Browse Marketplace</button>
                      </div>
                    </div>
                    <div className="lg:col-span-5 h-56 lg:h-full border-t lg:border-t-0 lg:border-l border-[rgba(237,231,220,0.13)]">
                      <img src="/banner.jpeg" alt="EcoSwap Overview Banner" className="w-full h-full object-cover block" />
                    </div>
                  </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-3 border border-[rgba(237,231,220,0.13)] rounded-xl bg-[#101317] divide-y md:divide-y-0 md:divide-x divide-[rgba(237,231,220,0.13)]">
                  <div className="p-6 flex items-baseline justify-between gap-4">
                    <span className="label-caps text-[#9EA5A8]">CO2 Prevented</span>
                    <span className="font-display font-bold text-3xl text-[#EDE7DC]">{user.stats?.co2_saved || 12.5}kg</span>
                  </div>
                  <div className="p-6 flex items-baseline justify-between gap-4">
                    <span className="label-caps text-[#9EA5A8]">Wealth Circulated</span>
                    <span className="font-display font-bold text-3xl text-[#EDE7DC]">₹{user.stats?.total_value || 450}</span>
                  </div>
                  <div className="p-6 flex items-baseline justify-between gap-4">
                    <span className="label-caps text-[#E8913C]">Active Listings</span>
                    <span className="font-display font-bold text-3xl text-[#EDE7DC]">{swapFeed.length}</span>
                  </div>
                </section>

                {leaderboard.length > 0 && (
                  <section className="rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[rgba(237,231,220,0.13)] flex items-center justify-between">
                      <h3 className="font-display font-bold text-lg text-[#EDE7DC] m-0">Campus Hostel Leaderboard</h3>
                      <span className="label-caps text-[#2E6B72]">Verified Totals</span>
                    </div>
                    <div className="divide-y divide-[rgba(237,231,220,0.13)]">
                      {leaderboard.map((lb, idx) => (
                        <div key={idx} className="flex justify-between items-center px-6 py-4">
                          <strong className="text-sm font-medium text-[#EDE7DC]">{String(idx + 1).padStart(2, '0')} · {lb.hostel}</strong>
                          <span className="label-caps text-[#9EA5A8]">{lb.items} items recycled</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {mySwaps.length > 0 && (
                  <section className="rounded-xl border border-[rgba(237,231,220,0.13)] bg-[#101317] p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,231,220,0.13)]">
                      <h3 className="font-display font-bold text-lg text-[#EDE7DC] m-0">Active Escrow Swap Proposals</h3>
                      <span className="label-caps text-[#E8913C]">{mySwaps.length} Active</span>
                    </div>
                    <div className="space-y-3">
                      {mySwaps.map((sw, i) => {
                        const peerId = sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id);
                        const isRecipient = sw.owner_id === user.user_id;
                        const isPending = (sw.status || '').toLowerCase() === 'pending';
                        return (
                          <div key={sw.id || i} className="flex flex-wrap justify-between items-center gap-4 p-4 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)]">
                            <div>
                              <strong className="text-[#EDE7DC] font-semibold">{sw.item}</strong>
                              <span className="ml-2.5 label-caps" style={{ color: isRecipient ? '#E8913C' : '#2E6B72' }}>
                                • {isRecipient ? 'Incoming Offer' : 'Sent Offer'}
                              </span>
                              <p className="text-xs text-[#9EA5A8] mt-1 mb-0">Peer: {sw.peer} • Meetup: {sw.meetup} ({sw.meetup_time})</p>
                              <EscrowProgressBar status={sw.status} />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="badge-condition">{sw.status}</span>
                              {isPending && isRecipient && (
                                <>
                                  <button type="button" className="submit-btn !w-auto !py-2 !px-4" onClick={() => openTermsModal(sw)}>Accept</button>
                                  <button type="button" className="submit-btn btn-outline !w-auto !py-2 !px-4" onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject</button>
                                </>
                              )}
                              <button type="button" className="submit-btn btn-outline !w-auto !py-2 !px-4" onClick={() => openChat(peerId, sw.peer)}>Open in Chat</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* ACADEMICS & SYLLABUS TAB */}
            {isLoggedIn && homeTab === 'academics' && (
              <div className="card">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px'}}>
                  <div>
                    <h2>📚 Official Academic Curriculum & Syllabus</h2>
                    <p style={{color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px'}}>Displaying subjects and reference textbooks for <strong>{user.course} - Semester {user.semester}</strong></p>
                  </div>
                  <button className="submit-btn" style={{width: 'auto', padding: '10px 20px'}} onClick={() => setProfileModalOpen(true)}>Update Semester / Branch</button>
                </div>

                <div style={{display: 'grid', gap: '16px'}}>
                  {VTU_CURRICULUM[user.course]?.[user.semester] ? (
                    VTU_CURRICULUM[user.course][user.semester].map((sub, i) => (
                      <div key={i} style={{padding: '20px', background: 'var(--ground)', border: '1px solid var(--hairline)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <span className="label-caps text-[#E8913C]">{sub.code}</span>
                          <h3 style={{fontSize: '18px', margin: '8px 0 4px 0'}}>{sub.name}</h3>
                          <p style={{fontSize: '13px', color: 'var(--ink-2)'}}><strong>Recommended Books:</strong> {sub.books.join(' • ')}</p>
                        </div>
                        <button className="submit-btn btn-outline" style={{width: 'auto', padding: '8px 16px', fontSize: '10.5px'}} onClick={() => { setSearchQuery(sub.code); setHomeTab('swap'); }}>Find in Marketplace</button>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state" style={{padding: '40px'}}>
                      <h3>Curriculum details loading for Semester {user.semester}</h3>
                      <p style={{color: 'var(--text-muted)'}}>Use the search bar above or check back as university syllabi expand.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isLoggedIn && homeTab === 'sell' && (
              <div className="card">
                <h2>Appraise & List Campus Study Material</h2>
                <form onSubmit={handleAppraiseSubmit} className="form-grid">
                  <div className="input-group">
                    <label>Listing Strategy *</label>
                    <select value={listingType} onChange={(e) => setListingType(e.target.value)} className="select-input">{LISTING_TYPES.map(t => <option key={t}>{t}</option>)}</select>
                  </div>
                  <div className="input-group" style={{ background: 'var(--ground)', padding: '16px', borderRadius: '8px', border: '1px solid var(--hairline)' }}>
                    <label style={{color: '#E8913C'}}>Direct ISBN Barcode Scanner</label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <input type="text" placeholder="Or type ISBN manually" value={isbn} onChange={(e) => setIsbn(e.target.value)} className="text-input" />
                      <button type="button" onClick={startScanner} className="submit-btn" style={{ width: 'auto', whiteSpace: 'nowrap' }}>Scan Barcode</button>
                    </div>
                  </div>
                  <div className="input-group"><label>Main Category</label><select value={category} onChange={(e) => { setCategory(e.target.value); setSubCategory(Object.keys(CATEGORY_DATA[e.target.value])[0]); }} className="select-input">{Object.keys(CATEGORY_DATA).map(cat => <option key={cat}>{cat}</option>)}</select></div>
                  <div className="input-group"><label>Sub-Category</label><select value={subCategory} onChange={(e) => setSubCategory(e.target.value)} className="select-input">{Object.keys(CATEGORY_DATA[category]).map(sub => <option key={sub}>{sub}</option>)}</select></div>
                  <div className="input-group">
                    <label>Brand &amp; Item Name / Course Code (e.g. BCS501)</label>
                    <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                      <input type="text" placeholder="Brand (e.g. Casio, Dell, Anker)" value={brand} onChange={(e) => setBrand(e.target.value)} className="text-input" style={{flex: 1, minWidth: '140px'}} />
                      <input type="text" placeholder="Title or Model Name..." value={modelName} onChange={(e) => setModelName(e.target.value)} className="text-input" style={{flex: 2, minWidth: '180px'}} required />
                      <input type="text" placeholder="Course Code" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className="text-input" style={{flex: 1, minWidth: '120px'}} />
                    </div>
                  </div>
                  <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px'}}>
                    <div className="input-group">
                      <label>Condition Grade</label>
                      <select value={strictCondition} onChange={(e) => setStrictCondition(e.target.value)} className="select-input">
                        {STRICT_CONDITIONS.map(cond => <option key={cond}>{cond}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Usage Age</label>
                      <select value={usageAge} onChange={(e) => setUsageAge(e.target.value)} className="select-input">
                        {AGE_OPTIONS.map(a => <option key={a}>{a}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Original Price / MRP (₹, Optional)</label>
                      <input type="number" min="0" placeholder="Auto-inferred if blank" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className="text-input" />
                    </div>
                  </div>
                  <div className="input-group"><label>Upload Clear Photo (Optional)</label><input type="file" accept="image/*" onChange={(e) => setFile1(e.target.files[0])} /></div>
                  <div className="input-group"><label>Location</label><input type="text" placeholder="On-Campus or Off-Campus area" value={itemLocation} onChange={(e) => setItemLocation(e.target.value)} className="text-input" /></div>
                  <button type="submit" className="submit-btn" disabled={loading}>{loading ? 'Analyzing...' : 'Get Fair-Value Estimate'}</button>
                </form>

                {result && (
                  <div className="item-card" style={{ marginTop: '28px', borderColor: 'var(--hairline-strong)' }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'}}>
                      <h3 style={{color: '#E8913C', marginBottom: '4px'}}>Appraisal Complete</h3>
                      <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                        <span className="badge-condition">{result.condition || strictCondition}</span>
                        {result.pricing_source && (
                          <span className="badge-condition rental-tag">
                            {result.pricing_source === 'gemini_vision' ? 'Gemini Vision' : result.pricing_source === 'sklearn_model' ? 'Scikit-learn ML' : 'Depreciation Model'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{fontSize: '18px', fontWeight: '600', marginTop: '6px'}}>{result.make_and_model}</p>
                    <h4 style={{fontFamily: "'Syne', sans-serif", fontSize: '30px', fontWeight: '700', margin: '12px 0 4px 0', color: '#EDE7DC', letterSpacing: '-0.02em'}}>Fair Value: ₹{result.estimated_price}</h4>
                    {result.fair_range && (
                      <p style={{fontSize: '13px', color: 'var(--ink-2)', marginBottom: '6px'}}>
                        Swap Match Range: <strong style={{color: '#EDE7DC'}}>₹{result.fair_range.min} – ₹{result.fair_range.max}</strong>
                        {result.original_price > 0 && ` • Ref MRP: ₹${result.original_price}`}
                      </p>
                    )}
                    {result.pricing_justification && (
                      <p style={{fontSize: '12px', color: 'var(--muted)', marginBottom: '10px'}}>{result.pricing_justification}</p>
                    )}
                    <div className="valuation-meter">
                      <div className="valuation-meter-fill" style={{ width: `${Math.min(100, Math.max(15, result.original_price > 0 ? Math.round((Number(result.estimated_price) / Number(result.original_price)) * 100) : Math.round(Number(result.estimated_price) / 40)))}%` }} />
                    </div>
                    <div style={{borderTop: '1px solid var(--hairline)', paddingTop: '24px'}}>
                      {!listingType.includes('Giveaway') && <input type="text" placeholder="Looking for in return? (e.g. Mouse, ₹500)" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} className="text-input" style={{ marginBottom: '20px' }} />}
                      <button onClick={handlePublishListing} className="submit-btn">Publish to Campus Marketplace (30-Day Auto-Expiry)</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SYLLABUS BUNDLER TAB */}
            {isLoggedIn && homeTab === 'bundles' && (
              <div className="card">
                <h2>Curriculum Syllabus Bundler</h2>
                <p style={{color: 'var(--text-muted)', marginBottom: '24px'}}>Enter your course code (e.g., BCS501, BEC301) to instantly bundle required books from senior students.</p>
                <div style={{display: 'flex', gap: '8px', marginBottom: '32px'}}>
                  <input type="text" placeholder="e.g. BCS501, BEC301" value={syllabusInput} onChange={(e) => setSyllabusInput(e.target.value)} className="text-input" />
                  <button className="submit-btn" style={{width: 'auto', whiteSpace: 'nowrap'}} onClick={() => setSearchQuery(syllabusInput)}>Generate Curriculum Bundle</button>
                </div>
                {searchQuery && swapFeed.length > 0 && (
                  <div className="bundle-card">
                    <h3 style={{marginBottom: '16px'}}>📦 Official Course Bundle</h3>
                    <div className="swap-grid" style={{marginTop: 0}}>
                      {swapFeed.map(item => (
                        <div key={item.id} className="item-card">
                          <span className="badge-condition">{item.course_code}</span><h3 style={{fontSize: '18px', marginTop: '10px'}}>{item.title}</h3><h4 style={{ margin: '8px 0', fontSize: '20px', color: 'var(--ink)' }}>₹{item.estimated_value}</h4>
                          {item.user_id === user.user_id ? (
                            <div style={{ textAlign: 'center', padding: '8px', background: 'var(--ground)', borderRadius: '9999px', color: 'var(--ink-2)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.13em', border: '1px solid var(--hairline)' }}>
                              Your Listing
                            </div>
                          ) : (
                            <button onClick={() => openTradeModal(item)} className="submit-btn btn-outline" style={{padding: '8px'}}>Add to Request</button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* LOST & FOUND TAB */}
            {isLoggedIn && homeTab === 'lostfound' && (
              <div className="card">
                <h2>Campus Lost & Found Bulletin</h2>
                <form onSubmit={handleLfSubmit} className="form-grid" style={{background: 'var(--ground)', padding: '20px', borderRadius: '10px', border: '1px solid var(--hairline)', marginBottom: '28px'}}>
                  <div style={{display: 'flex', gap: '16px', flexWrap: 'wrap'}}>
                    <select value={lfForm.type} onChange={(e) => setLfForm({...lfForm, type: e.target.value})} className="select-input" style={{flex: 1, minWidth: '120px'}}><option>Lost</option><option>Found</option></select>
                    <input type="text" placeholder="Item Name (e.g. Calculator, ID Card)" value={lfForm.item} onChange={(e) => setLfForm({...lfForm, item: e.target.value})} className="text-input" style={{flex: 3, minWidth: '200px'}} required />
                  </div>
                  <input type="text" placeholder="Campus location (e.g. Department Lab 3)" value={lfForm.loc} onChange={(e) => setLfForm({...lfForm, loc: e.target.value})} className="text-input" required />
                  <input type="text" placeholder="Short description..." value={lfForm.desc} onChange={(e) => setLfForm({...lfForm, desc: e.target.value})} className="text-input" required />
                  <button type="submit" className="submit-btn" style={{width: 'auto', alignSelf: 'flex-start'}}>Pin to Bulletin</button>
                </form>
                <div style={{display: 'grid', gap: '12px'}}>
                  {lfFeed.length === 0 ? <p style={{color: 'var(--ink-2)'}}>No active lost &amp; found items.</p> : lfFeed.map(post => (
                    <div key={post.id} style={{padding: '16px', borderRadius: '10px', background: 'var(--ground)', border: '1px solid var(--hairline)', borderLeft: `3px solid ${(post.type || '').toLowerCase() === 'lost' ? '#E8913C' : '#2E6B72'}`, marginBottom: '8px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px'}}><h4 style={{fontSize: '15px', margin: 0}}>[{(post.type || 'POST').toUpperCase()}] {post.item_name || post.item}</h4><span style={{fontSize: '12px', color: 'var(--muted)'}}>{(post.time || '').split(' ')[0]}</span></div>
                      <p style={{fontSize: '14px', color: 'var(--ink-2)', margin: '6px 0'}}>{post.description || post.desc}</p>
                      <p style={{fontSize: '12px', color: 'var(--muted)', margin: 0}}>{post.location || post.loc} • Posted by {post.user}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {isLoggedIn && homeTab === 'messages' && (
              <div className="card">
                <h2>Secure In-App Chat & Deal Negotiations</h2>
                {chatPeer ? (
                  <div style={{marginTop: '24px', border: '1px solid var(--hairline)', borderRadius: '10px', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '520px', background: 'var(--ground)'}}>
                    <div style={{padding: '14px 20px', background: 'var(--ground-2)', borderBottom: '1px solid var(--hairline)', color: '#EDE7DC', fontWeight: '600', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span className="label-caps text-[#EDE7DC]">Chatting with: {chatPeer.name}</span>
                      <button className="portal-outline-pill" onClick={() => {setChatPeer(null);}}>Back to Inbox</button>
                    </div>
                    
                    <div style={{flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px'}}>
                      {chatMessages.length === 0 ? <p style={{textAlign: 'center', color: 'var(--ink-2)', margin: 'auto'}}>Send a message or check active proposal actions below.</p> : 
                        chatMessages.map((msg, i) => (
                          <div key={i} style={{maxWidth: '75%', padding: '11px 15px', borderRadius: '10px', fontSize: '14px', lineHeight: '1.5', background: msg.sender_id === user.user_id ? '#EDE7DC' : '#101317', color: msg.sender_id === user.user_id ? '#0A0C0E' : '#EDE7DC', alignSelf: msg.sender_id === user.user_id ? 'flex-end' : 'flex-start', border: msg.sender_id !== user.user_id ? '1px solid var(--hairline)' : 'none'}}>
                            {msg.content}
                          </div>
                        ))
                      }
                    </div>

                    {mySwaps.filter(sw => (sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id)) === chatPeer.id).length > 0 && (
                      <div style={{padding: '12px 16px', background: 'var(--ground-2)', borderTop: '1px solid var(--hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <strong style={{fontSize: '13px', display: 'block', color: '#EDE7DC'}}>Escrow Deal Actions</strong>
                          <span style={{fontSize: '12px', color: 'var(--ink-2)'}}>Manage meetup verification &amp; OTP handover</span>
                        </div>
                        <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                          {mySwaps.filter(sw => (sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id)) === chatPeer.id).map((sw, idx) => {
                            const statusLower = (sw.status || '').toLowerCase();
                            return (
                            <React.Fragment key={sw.id || idx}>
                              <div style={{ width: '100%' }}>
                                <EscrowProgressBar status={sw.status} />
                              </div>
                              {statusLower === 'pending' && sw.owner_id === user.user_id && (
                                <>
                                  <button className="submit-btn btn-outline" style={{padding: '7px 14px', width: 'auto'}} onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject Deal</button>
                                  <button className="submit-btn" style={{padding: '7px 16px', width: 'auto'}} onClick={() => openTermsModal(sw)}>Accept Deal</button>
                                </>
                              )}
                              {statusLower === 'pending' && sw.sender_id === user.user_id && (
                                <span style={{fontSize: '13px', color: '#E8913C', fontWeight: '500'}}>Waiting for seller (Person A) approval...</span>
                              )}

                              {statusLower.startsWith('accepted') && sw.sender_id === user.user_id && (
                                <button className="submit-btn" style={{padding: '7px 16px', width: 'auto'}} onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>View My 24h Meetup OTP</button>
                              )}

                              {statusLower.startsWith('accepted') && sw.owner_id === user.user_id && (
                                <button className="submit-btn" style={{padding: '7px 16px', width: 'auto'}} onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>Enter Buyer's OTP &amp; Complete</button>
                              )}

                              {statusLower.includes('completed') && (
                                <span style={{color: '#2E6B72', fontWeight: '600', fontSize: '13px'}}>Deal Completed &amp; Verified</span>
                              )}
                              {statusLower.includes('rejected') && (
                                <span style={{color: '#E8913C', fontWeight: '600', fontSize: '13px'}}>Deal Rejected</span>
                              )}
                              {statusLower.includes('expired') && (
                                <span style={{color: '#E8913C', fontWeight: '600', fontSize: '13px'}}>Deal Expired (24h passed)</span>
                              )}
                            </React.Fragment>
                          )})}
                        </div>
                      </div>
                    )}

                    <form onSubmit={sendMessage} style={{display: 'flex', padding: '14px 16px', background: 'var(--ground-2)', borderTop: '1px solid var(--hairline)', gap: '12px'}}>
                      <input type="text" placeholder="Type a message..." value={msgInput} onChange={(e) => setMsgInput(e.target.value)} className="text-input" style={{flex: 1}} />
                      <button type="submit" className="submit-btn" style={{width: 'auto'}}>Send</button>
                    </form>
                  </div>
                ) : (
                  <div style={{marginTop: '20px'}}>
                    <h3 style={{fontSize: '16px', marginBottom: '12px'}}>Conversations &amp; Deal Chats</h3>
                    {conversations.length === 0 ? (
                      <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">💬</div><h3>No Conversations Yet</h3><p>Go to the Marketplace and click the chat icon below any item to start a conversation.</p></div>
                    ) : (
                      <div style={{display: 'grid', gap: '8px'}}>
                        {conversations.map(conv => (
                          <div key={conv.id} onClick={() => openChat(conv.id, conv.name)} style={{padding: '16px', background: 'var(--ground)', border: '1px solid var(--hairline)', borderRadius: '10px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                              <div className="avatar" style={{width: '36px', height: '36px', fontSize: '13px'}}>{getInitials(conv.name)}</div>
                              <div>
                                <strong style={{fontSize: '15px'}}>{conv.name}</strong>
                                <p style={{fontSize: '12px', color: 'var(--ink-2)', margin: '2px 0 0 0'}}>Click to open chat thread &amp; deal negotiations</p>
                              </div>
                            </div>
                            <span className="text-[#E8913C]">➔</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ASK AI TAB */}
            {isLoggedIn && homeTab === 'askai' && (
              <AskAI user={user} />
            )}

            {/* MARKETPLACE TAB */}
            {isLoggedIn && homeTab === 'swap' && (
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[rgba(237,231,220,0.13)]">
                  <div>
                    <span className="label-caps text-[#E8913C] block mb-2">
                      {user.college} • CIRCULAR NETWORK
                    </span>
                    <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#EDE7DC] m-0">Marketplace</h2>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="live-metrics-pill">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
                      {filteredSwapFeed.length} Active Listings • ₹{filteredTotalValue}
                    </span>
                    <button
                      type="button"
                      className="submit-btn !w-auto"
                      onClick={() => switchTab('sell')}
                    >
                      List an Item
                    </button>
                  </div>
                </div>

                <div className="filter-bar">
                  <div className="filter-row">
                    {['All', 'On-Campus', 'Off-Campus'].map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setScopeFilter(scope)}
                        className={`filter-pill ${scopeFilter === scope ? 'active' : ''}`}
                      >
                        {scope === 'All' ? 'All Networks' : scope}
                      </button>
                    ))}
                  </div>
                  <div className="filter-row">
                    {['All', ...Object.keys(CATEGORY_DATA)].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`filter-pill ${categoryFilter === cat ? 'active' : ''}`}
                      >
                        {cat === 'All' ? 'All Categories' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {curriculumAlert && (
                  <div className="p-4 rounded-xl bg-[#101317] border border-[rgba(237,231,220,0.18)] flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#E8913C] shrink-0" />
                    <div>
                      <strong className="label-caps text-[#E8913C] block">Curriculum Verification</strong>
                      <p className="text-sm text-[#EDE7DC] mt-0.5 mb-0">{curriculumAlert}</p>
                    </div>
                  </div>
                )}

                <div className="swap-grid" style={{marginTop: 0}}>
                  {isFetching ? (<><SkeletonCard /><SkeletonCard /><SkeletonCard /></>) : filteredSwapFeed.length === 0 ? (
                    <div className="empty-state" style={{gridColumn: '1 / -1'}}><div className="empty-state-icon">📦</div><h3>No active listings match the selected filter</h3></div>
                  ) : (
                    filteredSwapFeed.map(item => (
                      <article key={item.id} className="item-card flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            <span className="badge-condition">{item.course_code || item.category}</span>
                            {item.listing_type.includes('Rent') && <span className="badge-condition rental-tag">For Rent</span>}
                            {item.listing_type.includes('Giveaway') && <span className="badge-condition giveaway-tag">Free / Giveaway</span>}
                            {item.listing_type.includes('Off-Campus') && <span className="badge-condition rental-tag">Off-Campus</span>}
                          </div>

                          <div>
                            <h3 className="font-display font-bold text-xl text-[#EDE7DC] leading-snug m-0">{item.title}</h3>
                            <p className="text-xs text-[#9EA5A8] mt-1 mb-0">{item.category} • {item.location || 'On-Campus'}</p>
                          </div>
                        </div>

                        <div className="space-y-3 pt-3 border-t border-[rgba(237,231,220,0.13)]">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="avatar">{getInitials(item.owner)}</div>
                              <div className="text-xs leading-tight">
                                <strong className="block text-[#EDE7DC] font-medium">{item.owner}</strong>
                                <span className="text-[#6C7378]">★ {item.owner_rating} • {item.owner_badge}</span>
                              </div>
                            </div>
                            <span className="font-display font-bold text-2xl text-[#EDE7DC]">
                              {item.listing_type.includes('Giveaway') ? 'FREE' : `₹${item.estimated_value}`}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            {item.user_id === user.user_id ? (
                              <div className="flex-1 text-center py-2.5 rounded-full bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] label-caps text-[#9EA5A8]">
                                Your Listing
                              </div>
                            ) : (
                              <>
                                <button type="button" onClick={() => openTradeModal(item)} className="submit-btn" style={{ flex: 4 }}>Secure Swap</button>
                                <button type="button" onClick={() => openChat(item.owner_id ?? item.user_id, item.owner)} className="submit-btn btn-outline" style={{ flex: 1, padding: '0', display: 'flex', justifyContent: 'center', alignItems: 'center' }} title="Message Owner">💬</button>
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            )}
            
            {!isLoggedIn && (
              <>
                {/* SECTION 2: PORTAL HERO (min-h-[250vh] + sticky h-screen stage) */}
                <section ref={heroRef} className="portal-hero-section">
                  <div className="portal-sticky-stage flex items-center justify-center">
                    {/* Layer 1: Full-bleed hero image starting overscaled */}
                    <img
                      src="/banner.jpeg"
                      alt="GNDEC Bidar EcoSwap Campus Exchange"
                      className="absolute inset-0 w-full h-full object-cover will-change-transform"
                      style={{
                        transform: `scale(${1.12 - portalProgress * 0.12})`,
                      }}
                    />

                    {/* Layer 2: Duotone amber + teal overlay wash */}
                    <div
                      className="portal-duotone absolute inset-0"
                      style={{
                        opacity: portalProgress * 0.28,
                      }}
                    />

                    {/* Layer 3: Radial edge veil */}
                    <div className="portal-veil absolute inset-0" />

                    {/* Layer 4: Two opaque #0A0C0E panels meeting in center when closed */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 left-0 bg-[#0A0C0E] will-change-transform"
                      style={{
                        width: '51vw',
                        transform: `translate3d(-${portalProgress * 112}%, 0, 0)`,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 right-0 bg-[#0A0C0E] will-change-transform"
                      style={{
                        width: '51vw',
                        transform: `translate3d(${portalProgress * 112}%, 0, 0)`,
                      }}
                    />

                    {/* Layer 5: Two small accent dots (amber & teal) */}
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full will-change-transform pointer-events-none"
                      style={{
                        position: 'absolute',
                        backgroundColor: '#E8913C',
                        transform: `translate3d(-${portalProgress * 38}vw, -${portalProgress * 34}vh, 0)`,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full will-change-transform pointer-events-none"
                      style={{
                        position: 'absolute',
                        backgroundColor: '#2E6B72',
                        transform: `translate3d(${portalProgress * 38}vw, ${portalProgress * 34}vh, 0)`,
                      }}
                    />

                    {/* Layer 6: Split wordmark on top on one line */}
                    <h1
                      className="relative z-10 m-0 flex items-center justify-center whitespace-nowrap font-display font-extrabold text-[#EDE7DC] select-none will-change-transform"
                      style={{
                        fontSize: 'clamp(3.25rem, 12vw, 9.5rem)',
                        lineHeight: 0.9,
                        letterSpacing: `${0.08 - portalProgress * 0.11}em`,
                        transform: `scale(${1 + portalProgress * 0.16})`,
                      }}
                    >
                      <span
                        className="inline-block will-change-transform"
                        style={{
                          transform: `translate3d(-${portalProgress * 48}%, 0, 0)`,
                        }}
                      >
                        ECO
                      </span>
                      <span
                        className="inline-block will-change-transform"
                        style={{
                          transform: `translate3d(${portalProgress * 48}%, 0, 0)`,
                        }}
                      >
                        SWAP
                      </span>
                    </h1>

                    {/* Corner Metadata Pinned to Top/Bottom Edges */}
                    <div className="absolute top-[74px] left-5 sm:left-8 right-5 sm:right-8 z-10 flex items-center justify-between gap-4 pointer-events-none">
                      <span className="label-caps text-[#9EA5A8]">GNDEC BIDAR • VTU 5TH SEM</span>
                      <span className="label-caps text-[#E8913C]">PEER-TO-PEER EXCHANGE</span>
                    </div>

                    <div className="absolute bottom-6 left-5 sm:left-8 right-5 sm:right-8 z-10 flex items-center justify-between gap-4 pointer-events-none">
                      <span className="label-caps text-[#6C7378]">TEXTBOOKS • LAB GEAR • ELECTRONICS</span>
                      <span className="label-caps text-[#9EA5A8]">
                        {portalProgress < 0.85 ? 'SCROLL TO OPEN PORTAL ↓' : 'PORTAL OPEN'}
                      </span>
                    </div>
                  </div>
                </section>

                {/* SECTION 3: STATEMENT FOLD (min-h-screen) */}
                <section
                  ref={statementRef}
                  className="relative min-h-screen bg-[#0A0C0E] border-t border-[rgba(237,231,220,0.13)] overflow-hidden flex items-center py-24 px-5 sm:px-8"
                >
                  <img
                    src="/community.jpeg"
                    alt=""
                    aria-hidden="true"
                    className="hidden sm:block pointer-events-none absolute -right-24 md:-right-16 top-1/2 w-[300px] md:w-[420px] h-[300px] md:h-[420px] rounded-full object-cover opacity-25 will-change-transform"
                    style={{
                      transform: `translate3d(0, calc(-50% + ${(statementProgress - 0.5) * 90}px), 0) rotate(${statementProgress * 28}deg)`,
                    }}
                  />

                  <div className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-end">
                    <div className="md:col-span-9 space-y-6 reveal-once">
                      <div className="flex items-center gap-2.5 label-caps text-[#2E6B72]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
                        <span>01 / CIRCULAR CAMPUS EXCHANGE</span>
                      </div>
                      <h2
                        className="font-display font-bold text-[#EDE7DC] m-0"
                        style={{
                          fontSize: 'clamp(24px, 3.6vw, 52px)',
                          lineHeight: 1.08,
                          letterSpacing: '-0.025em',
                          maxWidth: '22ch',
                        }}
                      >
                        Students should not discard working textbooks and lab gear when the{' '}
                        <span className="text-[#E8913C]">next semester needs them</span>.
                      </h2>
                      <p className="text-sm sm:text-base text-[#9EA5A8] max-w-xl leading-relaxed m-0">
                        Built for Guru Nanak Dev Engineering College, Bidar and local communities — pairing Scikit-learn fair-value appraisal with 24-hour OTP meetup escrow.
                      </p>
                    </div>

                    <div className="md:col-span-3 md:text-right reveal-once">
                      <span
                        className="statement-index block"
                        style={{ fontSize: 'clamp(5.5rem, 13vw, 11rem)' }}
                      >
                        01
                      </span>
                    </div>
                  </div>
                </section>

                {/* SECTION 4: RELEASES / FEATURED LISTINGS (2-Column Section + Throwable Deck) */}
                <section className="bg-[#0A0C0E] border-t border-[rgba(237,231,220,0.13)] py-24 sm:py-32 px-5 sm:px-8">
                  <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
                    <div className="lg:col-span-5 space-y-6 reveal-once">
                      <div className="flex items-center gap-2 label-caps text-[#E8913C]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
                        <span>02 / LIVE INVENTORY DECK</span>
                      </div>
                      <h2
                        className="font-display font-bold text-[#EDE7DC] m-0"
                        style={{ fontSize: 'clamp(30px, 4vw, 54px)', lineHeight: 1.02 }}
                      >
                        Featured Campus Listings
                      </h2>
                      <p className="text-sm sm:text-base text-[#9EA5A8] leading-relaxed m-0 max-w-md">
                        Fling through real items listed across GNDEC Bidar and city networks. Open the portal to propose bundled trades or start an escrow swap chat.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                            setCurrentPage('login');
                          }}
                          className="submit-btn !w-auto"
                        >
                          Browse Marketplace
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                            setCurrentPage('login');
                          }}
                          className="submit-btn btn-outline !w-auto"
                        >
                          List an Item
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-7 reveal-once">
                      <PhysicalDeck
                        cards={deckCards}
                        onCardAction={() => {
                          if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                          setCurrentPage('login');
                        }}
                      />
                    </div>
                  </div>
                </section>

                {/* SECTION 5: ROSTER & DATES (Categories & Campus Exchange Schedule) */}
                <section className="bg-[#101317] border-t border-[rgba(237,231,220,0.13)] py-24 sm:py-32 px-5 sm:px-8">
                  <div className="max-w-7xl mx-auto space-y-20">
                    <div className="reveal-once">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[rgba(237,231,220,0.13)]">
                        <div>
                          <span className="label-caps text-[#E8913C] block mb-2">03 / ACTIVE DIRECTORY</span>
                          <h2 className="font-display font-bold text-3xl sm:text-5xl text-[#EDE7DC] m-0">
                            Exchange Categories
                          </h2>
                        </div>
                        <span className="label-caps text-[#6C7378]">
                          LIVE DATABASE COUNTS • GNDEC BIDAR
                        </span>
                      </div>

                      <div className="divide-y divide-[rgba(237,231,220,0.13)] border-b border-[rgba(237,231,220,0.13)]">
                        {rosterRows.map((row) => (
                          <button
                            key={row.code}
                            type="button"
                            onClick={() => {
                              if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                              setCurrentPage('login');
                            }}
                            className="w-full py-6 sm:py-7 bg-transparent border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer group"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
                              <span className="label-caps shrink-0" style={{ color: row.accent }}>
                                {row.code}
                              </span>
                              <div>
                                <span className="font-display font-bold text-2xl sm:text-4xl text-[#EDE7DC] group-hover:text-[#E8913C] transition-colors block">
                                  {row.name}
                                </span>
                                <span className="text-xs sm:text-sm text-[#6C7378] block mt-1">
                                  {row.detail}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-baseline gap-2 sm:text-right">
                              <span className="font-display font-bold text-2xl sm:text-3xl text-[#EDE7DC]">
                                {row.count}
                              </span>
                              <span className="label-caps text-[#9EA5A8]">
                                {row.name === 'Lost & Found' ? 'Posts' : 'Active'}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="reveal-once">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
                        <div>
                          <span className="label-caps text-[#2E6B72] block mb-2">04 / CAMPUS EXCHANGE SCHEDULE</span>
                          <h3 className="font-display font-bold text-2xl sm:text-4xl text-[#EDE7DC] m-0">
                            VTU Tracks &amp; Meetup Dropzones
                          </h3>
                        </div>
                        <span className="label-caps text-[#6C7378]">24-HOUR OTP ESCROW</span>
                      </div>

                      <div className="border-t border-[rgba(237,231,220,0.13)]">
                        <div className="hidden md:grid grid-cols-12 gap-4 py-3.5 border-b border-[rgba(237,231,220,0.13)] label-caps text-[#6C7378]">
                          <div className="col-span-4">Track / Course</div>
                          <div className="col-span-3">Code</div>
                          <div className="col-span-3">Campus Dropzone</div>
                          <div className="col-span-2 text-right">Handover Window</div>
                        </div>

                        <div className="divide-y divide-[rgba(237,231,220,0.13)] border-b border-[rgba(237,231,220,0.13)]">
                          {vtuSubjects.map((sub, idx) => (
                            <div
                              key={sub.code}
                              className="grid grid-cols-2 md:grid-cols-12 gap-2 md:gap-4 py-4 items-center"
                            >
                              <div className="col-span-2 md:col-span-4 font-display font-semibold text-base sm:text-lg text-[#EDE7DC]">
                                {sub.name}
                              </div>
                              <div className="md:col-span-3 text-xs sm:text-sm text-[#9EA5A8]">
                                {sub.code}
                              </div>
                              <div className="md:col-span-3 text-xs sm:text-sm text-[#9EA5A8]">
                                {DROPZONES[idx % DROPZONES.length]}
                              </div>
                              <div className="col-span-2 md:col-span-2 text-xs sm:text-sm text-[#6C7378] md:text-right">
                                {TIME_SLOTS[idx % TIME_SLOTS.length]}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}
            </div>
          </div>
        )}

        {isLoggedIn && (
          <nav
            aria-label="Primary Mobile Navigation"
            className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#0A0C0E]/95 backdrop-blur-md border-t border-[rgba(237,231,220,0.13)]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="h-16 flex items-center justify-around px-1">
              <button
                type="button"
                onClick={() => switchTab('dashboard')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'dashboard' ? 'text-[#E8913C]' : 'text-[#9EA5A8] hover:text-[#EDE7DC]'
                }`}
              >
                <Home className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full">
                  Dashboard
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('swap')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'swap' ? 'text-[#E8913C]' : 'text-[#9EA5A8] hover:text-[#EDE7DC]'
                }`}
              >
                <ShoppingBag className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full">
                  Marketplace
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('sell')}
                className="flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full"
              >
                <span
                  className={`flex items-center justify-center w-10 h-8 rounded-full bg-[#EDE7DC] text-[#0A0C0E] transition-transform active:scale-95 ${
                    homeTab === 'sell' ? 'ring-1 ring-[#E8913C]' : ''
                  }`}
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </span>
                <span
                  className={`text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full ${
                    homeTab === 'sell' ? 'text-[#E8913C]' : 'text-[#EDE7DC]'
                  }`}
                >
                  List Item
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('messages')}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'messages' ? 'text-[#E8913C]' : 'text-[#9EA5A8] hover:text-[#EDE7DC]'
                }`}
              >
                <div className="relative">
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#EDE7DC] text-[#0A0C0E] text-[9px] font-semibold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full">
                  Chats
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('askai')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'askai' ? 'text-[#E8913C]' : 'text-[#9EA5A8] hover:text-[#EDE7DC]'
                }`}
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full">
                  Ask AI
                </span>
              </button>
            </div>
          </nav>
        )}

        {isLoggedIn && moreDrawerOpen && (
          <div
            className="fixed inset-0 z-[1100] md:hidden bg-[#0A0C0E]/80 backdrop-blur-sm flex items-end"
            onClick={() => setMoreDrawerOpen(false)}
          >
            <div
              className="w-full rounded-t-2xl border-t border-[rgba(237,231,220,0.18)] bg-[#101317] p-6 pb-8 space-y-4"
              style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,231,220,0.13)]">
                <h3 className="label-caps text-[#EDE7DC] m-0">Campus Utilities &amp; More</h3>
                <button
                  type="button"
                  onClick={() => setMoreDrawerOpen(false)}
                  className="p-2 rounded-full bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-[#EDE7DC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => switchTab('academics')}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <BookOpen className="w-4 h-4 text-[#E8913C] shrink-0" />
                  <span>Academics</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('bundles')}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <Package className="w-4 h-4 text-[#2E6B72] shrink-0" />
                  <span>Bundles</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('lostfound')}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <Search className="w-4 h-4 text-[#E8913C] shrink-0" />
                  <span>Lost &amp; Found</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setHistoryModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <History className="w-4 h-4 text-[#2E6B72] shrink-0" />
                  <span>History ({swapHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setProfileModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <Settings className="w-4 h-4 text-[#E8913C] shrink-0" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setCurrentPage('about'); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-lg bg-[#0A0C0E] border border-[rgba(237,231,220,0.13)] text-left text-xs font-medium uppercase tracking-[0.12em] text-[#EDE7DC]"
                >
                  <Info className="w-4 h-4 text-[#2E6B72] shrink-0" />
                  <span>About</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SWAP HISTORY MODAL */}
        {historyModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                <h2>Completed Swap History</h2>
                <button className="submit-btn btn-outline" style={{width: 'auto', padding: '6px 14px'}} onClick={() => setHistoryModalOpen(false)}>Close</button>
              </div>
              <p style={{color: 'var(--ink-2)', fontSize: '13px', marginBottom: '20px'}}>All verified successful trades and handovers completed on campus.</p>
              {swapHistory.length === 0 ? (
                <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">📦</div><h3>No Completed Swaps Yet</h3><p>Complete a verified escrow handover to build your swap history.</p></div>
              ) : (
                <div style={{display: 'grid', gap: '12px'}}>
                  {swapHistory.map((h, i) => (
                    <div key={i} style={{padding: '16px', background: 'var(--ground)', border: '1px solid var(--hairline)', borderRadius: '8px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '6px'}}>
                        <strong>{h.item}</strong>
                        <span style={{color: (h.status || '').toLowerCase().includes('completed') ? '#2E6B72' : '#E8913C', fontWeight: '600', fontSize: '12px'}}>{h.status || 'Verified'}</span>
                      </div>
                      <p style={{fontSize: '13px', color: 'var(--ink-2)', margin: '2px 0'}}>Partner: {h.peer} • Meetup: {h.meetup} ({h.meetup_time})</p>
                      <span style={{fontSize: '11px', color: 'var(--muted)'}}>{h.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE SEMESTER UPDATE MODAL */}
        {profileModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '440px', margin: 0 }}>
              <h2>Update Academic Profile</h2>
              <p style={{color: 'var(--ink-2)', fontSize: '13px', marginBottom: '20px'}}>Update your semester every 6 months to sync curriculum and book recommendations.</p>
              <form onSubmit={handleProfileUpdate} className="form-grid" style={{marginTop: 0}}>
                <div className="input-group">
                  <label>Current Branch / Course</label>
                  <select value={profileForm.course} onChange={(e) => setProfileForm({...profileForm, course: e.target.value})} className="select-input">
                    {SAMPLE_COURSES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Current Semester</label>
                  <select value={profileForm.semester} onChange={(e) => setProfileForm({...profileForm, semester: Number(e.target.value)})} className="select-input">
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <div className="input-group" style={{marginBottom: '24px'}}>
                  <label>Hostel / Area</label>
                  <input type="text" value={profileForm.hostel} onChange={(e) => setProfileForm({...profileForm, hostel: e.target.value})} className="text-input" placeholder="e.g. Boys Hostel A" />
                </div>
                <div style={{display: 'flex', gap: '12px'}}>
                  <button type="button" onClick={() => setProfileModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                  <button type="submit" className="submit-btn" style={{flex: 2}}>Save Profile Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen && targetItem && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <div style={{background: 'var(--ground)', color: '#E8913C', border: '1px solid var(--hairline)', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '12px', fontWeight: '500'}}>Escrow Protection: Verify at meetup.</div>
              <h2 style={{marginBottom: '8px'}}>Trade Equalizer &amp; Meetup Scheduler</h2>
              <p style={{color: 'var(--ink-2)', fontSize: '14px', marginBottom: '20px'}}>Target: <strong style={{color: '#EDE7DC'}}>{targetItem.title}</strong> (₹{targetItem.estimated_value})</p>
              
              <h4 style={{fontSize: '13px', marginBottom: '12px', color: '#EDE7DC'}}>1. Bundle Your Items</h4>
              <div style={{ display: 'grid', gap: '8px', marginBottom: '24px', maxHeight: '180px', overflowY: 'auto' }}>
                {myInventory.map(item => (
                  <label key={item.id} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', background: 'var(--ground)', border: '1px solid var(--hairline)', borderRadius: '8px' }}>
                    <input type="checkbox" style={{width: '18px', height: '18px'}} onChange={() => toggleMyItem(item)} checked={!!selectedMyItems.find(i => i.id === item.id)} />
                    <span style={{flex: 1, fontSize: '15px'}}>{item.title}</span>
                    <strong>₹{item.value}</strong>
                  </label>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                <div className="input-group"><label>Cash (₹)</label><input type="number" value={cashAdj} onChange={(e) => setCashAdj(e.target.value)} className="text-input" /></div>
                <div className="input-group"><label>Credits</label><input type="number" value={creditAdj} onChange={(e) => setCreditAdj(e.target.value)} className="text-input" /></div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '32px' }}>
                <div className="input-group"><label>Meetup Spot</label><select value={meetupSpot} onChange={(e) => setMeetupSpot(e.target.value)} className="select-input">{DROPZONES.map(spot => <option key={spot}>{spot}</option>)}</select></div>
                <div className="input-group"><label>Meetup Time Slot</label><select value={meetupTime} onChange={(e) => setMeetupTime(e.target.value)} className="select-input">{TIME_SLOTS.map(t => <option key={t}>{t}</option>)}</select></div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={submitSwapOffer} className="submit-btn" style={{flex: 2}}>Propose Escrow Swap</button>
              </div>
            </div>
          </div>
        )}

        {termsModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <h2 style={{marginBottom: '12px'}}>Campus Escrow Terms &amp; Conditions (24h Handover)</h2>
              <div style={{background: 'var(--ground)', padding: '16px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6', color: 'var(--ink-2)', marginBottom: '20px', maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--hairline)'}}>
                <p><strong style={{color: '#EDE7DC'}}>1. Final Sale / Final Swap:</strong> Once an escrow swap deal is accepted, verified via OTP within 24 hours, and completed at the meetup zone, items are <strong style={{color: '#EDE7DC'}}>non-returnable and non-refundable</strong>.</p>
                <p style={{marginTop: '8px'}}><strong style={{color: '#EDE7DC'}}>2. 24-Hour Expiry Window:</strong> The meetup and verification OTP must be completed within 24 hours of deal acceptance, or the deal automatically expires.</p>
                <p style={{marginTop: '8px'}}><strong style={{color: '#EDE7DC'}}>3. Zero Ghosting Policy:</strong> Failure to show up at the scheduled meetup results in an automatic campus rating penalty and Eco-Credit deduction.</p>
              </div>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer', fontSize: '14px'}}>
                <input type="checkbox" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)} style={{width: '18px', height: '18px'}} />
                <span>I agree to the strict Campus Terms &amp; Conditions</span>
              </label>
              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setTermsModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={handleAcceptTermsAndGenerateOTP} className="submit-btn" style={{flex: 2}} disabled={!agreedTerms}>Accept &amp; Send 24h OTP to Buyer</button>
              </div>
            </div>
          </div>
        )}

        {rejectModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', margin: 0 }}>
              <h2 style={{marginBottom: '12px', color: '#E8913C'}}>Reject Swap Offer</h2>
              <p style={{color: 'var(--ink-2)', fontSize: '13px', marginBottom: '16px'}}>Provide a note explaining why the offer was rejected.</p>
              <textarea value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className="text-input" style={{height: '100px', marginBottom: '20px'}} placeholder="e.g., I want to swap it for more money or item expectations were not met." />
              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setRejectModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={handleRejectSwapSubmit} className="submit-btn" style={{flex: 2}}>Confirm Rejection</button>
              </div>
            </div>
          </div>
        )}

        {otpModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 12, 14, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', textAlign: 'center', margin: 0 }}>
              <span style={{fontSize: '36px'}}>🔐</span>
              <h2 style={{margin: '12px 0 8px 0'}}>24-Hour Meetup Handover OTP</h2>
              <p style={{color: 'var(--ink-2)', fontSize: '14px', marginBottom: '20px'}}>
                {selectedSwapForTerms.sender_id === user.user_id 
                  ? "You (Buyer) received this secure OTP. Meet the seller at the scheduled time/spot, inspect the item, and give this code to the seller to complete the trade." 
                  : "Enter the 4-digit OTP provided by the buyer after physical inspection to complete and close the deal."}
              </p>
              
              {selectedSwapForTerms.sender_id === user.user_id && selectedSwapForTerms.otp && (
                <div style={{background: 'var(--ground)', border: '1px solid var(--hairline)', padding: '16px', borderRadius: '8px', fontSize: '28px', fontWeight: '700', letterSpacing: '6px', color: '#E8913C', marginBottom: '20px'}}>
                  {selectedSwapForTerms.otp}
                </div>
              )}

              {selectedSwapForTerms.owner_id === user.user_id && (
                <input type="text" placeholder="Enter Buyer's OTP" value={inputOtp} onChange={(e) => setInputOtp(e.target.value)} className="text-input" style={{textAlign: 'center', fontSize: '18px', letterSpacing: '4px', marginBottom: '20px'}} maxLength={4} />
              )}

              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setOtpModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Close</button>
                {selectedSwapForTerms.owner_id === user.user_id && (
                  <button onClick={verifyAndCompleteSwap} className="submit-btn" style={{flex: 2}}>Verify &amp; Close Deal</button>
                )}
              </div>
            </div>
          </div>
        )}

        {currentPage === 'about' && (
          <div className="card" style={{ textAlign: 'center', padding: '56px 32px', maxWidth: '800px', margin: '0 auto' }}>
            <h1 className="font-display" style={{fontSize: '32px', marginBottom: '16px', fontWeight: '800'}}>About EcoSwap</h1>
            <p style={{ fontSize: '16px', color: 'var(--ink-2)', lineHeight: '1.7', marginBottom: '24px' }}>
              Eco Swap is a multi-campus circular economy platform that connects students based on their specific college campus, 
              course, and semester curriculum, providing automated semester book bundling, ghost-listing 30-day expiration protection, and zero-cash peer exchanges.
            </p>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#E8913C' }}>System Architecture &amp; Stack</h3>
              <img src="/architecture.jpeg" alt="EcoSwap System Architecture" style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--hairline)' }} />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#2E6B72' }}>Student Community &amp; Peer Exchange</h3>
              <img src="/community.jpeg" alt="Students exchanging books" style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--hairline)' }} />
            </div>

            <div style={{ marginTop: '24px', padding: '24px', background: 'var(--ground)', borderRadius: '10px', border: '1px solid var(--hairline)', textAlign: 'left' }}>
              <h3 className="label-caps" style={{color: '#E8913C', marginBottom: '12px'}}>Project Details</h3>
              <p style={{marginBottom: '8px', fontSize: '14px'}}><strong>Developer:</strong> Vinaykumar</p>
              <p style={{marginBottom: '8px', fontSize: '14px'}}><strong>Institution:</strong> GNDEC Bidar</p>
              <p style={{fontSize: '14px'}}><strong>Tech Stack:</strong> React, FastAPI, SQLite, Google GenAI (Gemini)</p>
            </div>
          </div>
        )}

        {currentPage === 'notfound' && (
          <NotFound
            isLoggedIn={isLoggedIn}
            onNavigate={(page, tab, path) => {
              if (path && window.location.pathname !== path) {
                window.history.pushState({}, '', path);
              }
              setCurrentPage(page);
              if (tab) setHomeTab(tab);
            }}
          />
        )}

        {currentPage === 'login' && (
          <div className="card" style={{ maxWidth: '480px', margin: '0 auto' }}>
            <h1 style={{textAlign: 'center', marginBottom: '8px', fontSize: '24px', fontWeight: '800'}}>{authMode === 'login' ? 'EcoSwap Student Portal' : 'Register EcoSwap Account'}</h1>
            <p style={{textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px'}}>Multi-Campus Network</p>

            <form onSubmit={handleAuthSubmit} className="form-grid" style={{marginTop: 0}}>
              {authMode === 'register' && (
                <>
                  <div className="input-group">
                    <label>Full Name</label>
                    <input type="text" onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} className="text-input" required />
                  </div>
                  
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
                    <div className="input-group">
                      <label>State</label>
                      <select value={authForm.state} onChange={handleStateChange} className="select-input">
                        {INDIAN_STATES.map(st => <option key={st}>{st}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>City</label>
                      <select value={authForm.city} onChange={handleCityChange} className="select-input">
                        {(CITIES_BY_STATE[authForm.state] || ["Main Campus City"]).map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label>University Affiliation</label>
                    <select value={authForm.university} onChange={(e) => setAuthForm({ ...authForm, university: e.target.value })} className="select-input">
                      {UNIVERSITIES_LIST.map(u => <option key={u}>{u}</option>)}
                    </select>
                  </div>

                  <div className="input-group">
                    <label>Degree College / Campus</label>
                    <select value={authForm.college} onChange={(e) => setAuthForm({ ...authForm, college: e.target.value })} className="select-input">
                      {(COLLEGES_BY_CITY[authForm.city] || ["Campus College"]).map(col => <option key={col}>{col}</option>)}
                    </select>
                  </div>

                  <div className="input-group">
                    <label>Branch / Course</label>
                    <select value={authForm.course} onChange={(e) => setAuthForm({ ...authForm, course: e.target.value })} className="select-input">
                      {SAMPLE_COURSES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>

                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
                    <div className="input-group">
                      <label>Semester</label>
                      <select value={authForm.semester} onChange={(e) => setAuthForm({ ...authForm, semester: Number(e.target.value) })} className="select-input">
                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Hostel / Area</label>
                      <input type="text" placeholder="e.g. Boys Hostel A" value={authForm.hostel} onChange={(e) => setAuthForm({ ...authForm, hostel: e.target.value })} className="text-input" />
                    </div>
                  </div>
                </>
              )}

              <div className="input-group">
                <label>Student Email</label>
                <input 
                  type="email" 
                  placeholder="student@college.edu" 
                  value={authForm.email} 
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} 
                  className="text-input" 
                  required 
                />
              </div>

              <div className="input-group" style={{marginBottom: '16px'}}>
                <label>Password</label>
                <input 
                  type="password" 
                  value={authForm.password} 
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} 
                  className="text-input" 
                  required 
                />
              </div>
              
              <button type="submit" className="submit-btn">{authMode === 'login' ? 'Access Portal' : 'Register Account'}</button>
            </form>
            
            <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', cursor: 'pointer', color: '#E8913C', fontWeight: '500' }} onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? "New student? Register here." : "Already have an account? Log in."}
            </p>
          </div>
        )}
      </main>

      {/* SECTION 6: CLOSE / FOOTER */}
      <footer className="bg-[#0A0C0E] border-t border-[rgba(237,231,220,0.13)] pt-20 sm:pt-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <h2
                className="font-display font-bold text-[#EDE7DC] m-0"
                style={{ fontSize: 'clamp(28px, 4vw, 48px)', lineHeight: 1.05 }}
              >
                Ready to circulate your campus shelf?
              </h2>
              <p className="text-xs sm:text-sm text-[#6C7378] m-0 leading-relaxed">
                Peer-to-peer swap platform for textbooks, lab instruments, electronics, and daily essentials across GNDEC Bidar and local communities.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handlePrimaryNav(isLoggedIn ? 'swap' : 'login')}
                className="submit-btn !w-auto"
              >
                {isLoggedIn ? 'Open Marketplace' : 'Enter Student Portal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about');
                  setCurrentPage('about');
                }}
                className="submit-btn btn-outline !w-auto"
              >
                About EcoSwap
              </button>
            </div>
          </div>

          <div className="pt-6 pb-8 border-t border-[rgba(237,231,220,0.13)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 label-caps text-[#6C7378]">
            <p className="m-0">Copyright © 2026 Eco Swap Marketplace. Built by Vinaykumar | GNDEC Bidar</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handlePrimaryNav('swap')}
                className="bg-transparent border-0 p-0 label-caps text-[#9EA5A8] hover:text-[#E8913C] cursor-pointer"
              >
                Marketplace
              </button>
              <button
                type="button"
                onClick={() => handlePrimaryNav('academics')}
                className="bg-transparent border-0 p-0 label-caps text-[#9EA5A8] hover:text-[#E8913C] cursor-pointer"
              >
                Academics
              </button>
              <button
                type="button"
                onClick={() => handlePrimaryNav('lostfound')}
                className="bg-transparent border-0 p-0 label-caps text-[#9EA5A8] hover:text-[#E8913C] cursor-pointer"
              >
                Lost &amp; Found
              </button>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="w-full overflow-hidden select-none pt-2">
          <div
            className="font-display font-extrabold text-center text-[#EDE7DC]/10 whitespace-nowrap leading-[0.82]"
            style={{
              fontSize: 'clamp(4.5rem, 20vw, 19rem)',
              letterSpacing: '-0.04em',
              transform: 'translateY(22%)',
            }}
          >
            ECOSWAP
          </div>
        </div>
      </footer>

      <MiniProjectPosterModal
        isOpen={posterModalOpen}
        onClose={() => setPosterModalOpen(false)}
      />
    </div>
  );
}

export default App;