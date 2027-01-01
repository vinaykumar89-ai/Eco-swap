import React, { useState, useEffect, useRef } from 'react';
import { Home, ShoppingBag, Plus, MessageCircle, Sparkles, BookOpen, Package, Search, MoreHorizontal, X, History, Settings, Info, Eye, EyeOff, Trash2, CheckCircle2 } from 'lucide-react';
import './App.css';
import AskAI from "./pages/AskAI";
import NotFound from "./pages/NotFound";
import EscrowProgressBar from "./components/EscrowProgressBar";
import MiniProjectPosterModal from "./components/MiniProjectPosterModal";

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
  const [studioPreviewTab, setStudioPreviewTab] = useState('marketplace');
  const [showPassword, setShowPassword] = useState(false);
  const [listingActionId, setListingActionId] = useState(null);
  const [publicFeed, setPublicFeed] = useState([]);
  const [publicLfFeed, setPublicLfFeed] = useState([]);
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
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      document.documentElement.classList.add('js');
    }

    const revealTargets = Array.from(document.querySelectorAll('.reveal-up'));
    let observer = null;
    if (!prefersReduced && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealTargets.forEach((el) => observer.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }

    return () => {
      document.documentElement.classList.remove('js');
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

  const handleToggleListingStatus = async (item) => {
    if (!user?.user_id || listingActionId === item.id) return;
    const isSold = (item.status || 'active').toLowerCase() === 'sold';
    const nextStatus = isSold ? 'active' : 'sold';
    setListingActionId(item.id);
    try {
      const res = await fetch(`${API_URL}/listings/${item.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': String(user.user_id),
        },
        body: JSON.stringify({ user_id: Number(user.user_id), status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to update listing status');
      const updatedStatus = data.status || nextStatus;
      setSwapFeed((prev) => prev.map((it) => (it.id === item.id ? { ...it, status: updatedStatus } : it)));
      setPublicFeed((prev) => prev.map((it) => (it.id === item.id ? { ...it, status: updatedStatus } : it)));
    } catch (err) {
      alert(err.message);
    } finally {
      setListingActionId(null);
    }
  };

  const handleDeleteListing = async (item) => {
    if (!user?.user_id || listingActionId === item.id) return;
    if (!window.confirm(`Delete "${item.title}"? This action cannot be undone.`)) return;
    setListingActionId(item.id);
    try {
      const res = await fetch(`${API_URL}/listings/${item.id}?user_id=${encodeURIComponent(user.user_id)}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': String(user.user_id) },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to delete listing');
      setSwapFeed((prev) => prev.filter((it) => it.id !== item.id));
      setPublicFeed((prev) => prev.filter((it) => it.id !== item.id));
      fetchMySwaps();
    } catch (err) {
      alert(err.message);
    } finally {
      setListingActionId(null);
    }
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
  const vtuSubjects = VTU_CURRICULUM['Computer Science & Engineering (CSE)'][5];

  return (
    <div className="app-container">
      {/* 3-Layer Non-Blocking AI Studio Background */}
      <svg className="studio-noise-layer" aria-hidden="true">
        <filter id="studioNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#studioNoise)" />
      </svg>
      <div className="studio-grid-layer" aria-hidden="true" />
      <div className="studio-mesh-layer" aria-hidden="true">
        <div className="studio-mesh-violet" />
        <div className="studio-mesh-sky" />
      </div>

      <header className="studio-navbar">
        <div className="max-w-[1440px] w-full mx-auto h-full px-4 sm:px-6 md:px-10 flex items-center justify-between gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            className="flex items-center gap-2 sm:gap-3 bg-transparent border-0 p-0 cursor-pointer min-w-0 shrink-0 group"
            onClick={() => {
              if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
              setCurrentPage('home');
              setHomeTab('dashboard');
            }}
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#8B5CF6] flex items-center justify-center text-white font-display-cabinet text-sm shadow-[0_0_20px_rgba(14,165,233,0.35)]">
              ES
            </span>
            <span className="font-display-cabinet text-lg tracking-[-0.03em] text-white uppercase">
              EcoSwap
            </span>
            <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse" aria-hidden="true" />
          </button>

          <nav className="hidden lg:flex items-center gap-6 whitespace-nowrap" aria-label="Primary Navigation">
            {navTabs.map((tab) => {
              const isActive = currentPage === 'home' && isLoggedIn && homeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handlePrimaryNav(tab.id)}
                  className={`studio-nav-link ${isActive ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => switchTab('sell')}
                  className="studio-gradient-btn !py-2 !px-4 !text-xs hidden sm:inline-flex"
                >
                  List Item
                </button>
                <button
                  type="button"
                  className="account-btn"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                >
                  <div className="avatar">{getInitials(user.username)}</div>
                  <span className="hidden sm:inline">{user.eco_credits} CR</span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: accountMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about');
                    setCurrentPage('about');
                  }}
                  className="studio-nav-link hidden sm:inline-block"
                >
                  About
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                    setCurrentPage('login');
                  }}
                  className="studio-gradient-btn !py-2.5 !px-5 !text-xs"
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {isLoggedIn && accountMenuOpen && (
        <div ref={accountMenuRef} className="account-dropdown-menu">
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

      {tradeSuccessPopup && (
        <div className="max-w-[calc(100vw-24px)]" style={{position: 'fixed', top: '92px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(20, 20, 29, 0.94)', backdropFilter: 'blur(14px)', color: '#FFFFFF', padding: '12px 18px', borderRadius: '20px', zIndex: 3000, display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid rgba(14, 165, 233, 0.35)', boxShadow: '0 0 25px rgba(139, 92, 246, 0.25)'}}>
          <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" />
          <div className="min-w-0">
            <strong className="studio-mono-label text-[#0ea5e9]">Escrow Offer Proposed</strong>
            <p style={{fontSize: '12px', color: '#9CA3AF', margin: 0}}>Check your chat inbox to manage the meetup slot and deal approval.</p>
          </div>
        </div>
      )}

      {showScanner && (
        <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.9)', backdropFilter: 'blur(12px)', zIndex: 2000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: '300px', height: '200px', borderRadius: '1.5rem', border: '1px dashed rgba(14, 165, 233, 0.6)', position: 'relative', overflow: 'hidden', marginBottom: '24px', background: 'rgba(20, 20, 29, 0.6)'}}>
            <div style={{width: '100%', height: '2px', background: 'linear-gradient(90deg, #0ea5e9, #8B5CF6)', position: 'absolute', animation: 'scan 2s linear infinite'}}></div>
            <style>{`@keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }`}</style>
          </div>
          <p className="studio-mono-label text-[#0ea5e9]">Scanning Textbook Barcode...</p>
          <button type="button" className="studio-glass-btn" style={{marginTop: '20px'}} onClick={() => setShowScanner(false)}>Cancel</button>
        </div>
      )}

      <main
        className={isLoggedIn || currentPage !== 'home' ? 'relative z-10 content pt-28 md:pt-32 px-4 sm:px-6 md:px-10 pb-24 md:pb-16 min-w-0 max-w-full' : 'relative z-10 content pb-20 md:pb-0 min-w-0 max-w-full'}
        onTouchStart={handleContentTouchStart}
        onTouchMove={handleContentTouchMove}
        onTouchEnd={handleContentTouchEnd}
      >
        {currentPage === 'home' && (
          <div className={isLoggedIn ? 'home-layout min-w-0 max-w-full' : 'w-full min-w-0 max-w-full'}>
            {isLoggedIn && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10" data-no-swipe="true">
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
                            <span className="studio-mono-label text-[#0ea5e9]">Syllabus Match</span>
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
                        className="h-1 rounded-full transition-all"
                        style={{
                          width: homeTab === t ? '20px' : '6px',
                          background: homeTab === t ? 'linear-gradient(90deg, #0ea5e9, #8B5CF6)' : 'rgba(255, 255, 255, 0.22)',
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <div key={isLoggedIn ? homeTab : 'guest'} className={`transition-opacity duration-200 tab-panel-anim-${tabAnimDir}`}>
            
            {isLoggedIn && homeTab === 'dashboard' && (
              <div className="space-y-8 min-w-0 max-w-full">
                <section className="studio-feature-card !p-0 overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-w-0">
                    <div className="lg:col-span-7 p-5 sm:p-8 md:p-10 space-y-5 min-w-0 max-w-full">
                      <span className="studio-mono-label text-[#0ea5e9] inline-flex flex-wrap items-center gap-2 max-w-full">
                        <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" />
                        <span className="break-words">{user.college}</span>
                      </span>
                      <h1 className="font-display-cabinet text-2xl sm:text-4xl lg:text-5xl text-white m-0 leading-[0.95] uppercase break-words max-w-full">
                        End of Semester <span className="shimmer-headline">Campus Exchange</span>
                      </h1>
                      <p className="text-sm sm:text-base text-gray-300 max-w-xl m-0 leading-relaxed break-words">
                        List textbooks, lab instruments, electronics, or bundles directly to peers at <strong className="text-white font-bold">{user.college}</strong> with 24-hour OTP escrow verification.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button type="button" className="studio-gradient-btn" onClick={() => setHomeTab('sell')}>List Items Now</button>
                        <button type="button" className="studio-glass-btn" onClick={() => setHomeTab('swap')}>Browse Marketplace</button>
                      </div>
                    </div>
                    <div className="lg:col-span-5 h-56 lg:h-full border-t lg:border-t-0 lg:border-l border-white/10 min-w-0">
                      <img src="/banner.jpeg" alt="EcoSwap Overview Banner" className="w-full h-full object-cover block" />
                    </div>
                  </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-white/10 divide-y md:divide-y-0 md:divide-x divide-white/10 min-w-0">
                  <div className="py-6 md:pr-6 flex items-baseline justify-between gap-4 min-w-0">
                    <span className="studio-mono-label text-gray-400">CO2 Prevented</span>
                    <span className="font-display-cabinet text-2xl sm:text-3xl text-white tabular-nums shrink-0">{user.stats?.co2_saved || 12.5}kg</span>
                  </div>
                  <div className="py-6 md:px-6 flex items-baseline justify-between gap-4 min-w-0">
                    <span className="studio-mono-label text-gray-400">Wealth Circulated</span>
                    <span className="font-display-cabinet text-2xl sm:text-3xl text-white tabular-nums shrink-0">₹{user.stats?.total_value || 450}</span>
                  </div>
                  <div className="py-6 md:pl-6 flex items-baseline justify-between gap-4 min-w-0">
                    <span className="studio-mono-label text-[#0ea5e9]">Active Listings</span>
                    <span className="font-display-cabinet text-2xl sm:text-3xl text-white tabular-nums shrink-0">{swapFeed.length}</span>
                  </div>
                </section>

                {leaderboard.length > 0 && (
                  <section className="card">
                    <div className="pb-4 border-b border-white/10 flex items-center justify-between">
                      <h3 className="font-display-cabinet text-xl text-white m-0 uppercase">Campus Hostel Leaderboard</h3>
                      <span className="studio-mono-label text-[#0ea5e9]">Verified Totals</span>
                    </div>
                    <div className="divide-y divide-white/10">
                      {leaderboard.map((lb, idx) => (
                        <div key={idx} className="flex justify-between items-center py-4">
                          <strong className="text-sm font-bold text-white">{String(idx + 1).padStart(2, '0')} · {lb.hostel}</strong>
                          <span className="studio-mono-label text-gray-400">{lb.items} items recycled</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {mySwaps.length > 0 && (
                  <section className="card space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                      <h3 className="font-display-cabinet text-xl text-white m-0 uppercase">Active Escrow Swap Proposals</h3>
                      <span className="studio-mono-label text-[#0ea5e9]">{mySwaps.length} Active</span>
                    </div>
                    <div className="space-y-3">
                      {mySwaps.map((sw, i) => {
                        const peerId = sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id);
                        const isRecipient = sw.owner_id === user.user_id;
                        const isPending = (sw.status || '').toLowerCase() === 'pending';
                        return (
                          <div key={sw.id || i} className="flex flex-wrap justify-between items-center gap-4 p-4 rounded-2xl bg-[#0a0a0f]/75 border border-white/10">
                            <div>
                              <strong className="text-white font-bold">{sw.item}</strong>
                              <span className="ml-2.5 studio-mono-label" style={{ color: isRecipient ? '#0ea5e9' : '#9CA3AF' }}>
                                • {isRecipient ? 'Incoming Offer' : 'Sent Offer'}
                              </span>
                              <p className="text-xs text-gray-400 mt-1 mb-0">Peer: {sw.peer} • Meetup: {sw.meetup} ({sw.meetup_time})</p>
                              <EscrowProgressBar status={sw.status} />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="badge-condition">{sw.status}</span>
                              {isPending && isRecipient && (
                                <>
                                  <button type="button" className="studio-gradient-btn !py-2 !px-4 !text-xs" onClick={() => openTermsModal(sw)}>Accept</button>
                                  <button type="button" className="studio-glass-btn !py-2 !px-4 !text-xs" onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject</button>
                                </>
                              )}
                              <button type="button" className="studio-glass-btn !py-2 !px-4 !text-xs" onClick={() => openChat(peerId, sw.peer)}>Open in Chat</button>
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
                    <h2 className="font-display-cabinet text-2xl text-white uppercase">Official Academic Curriculum &amp; Syllabus</h2>
                    <p style={{color: '#9CA3AF', fontSize: '14px', marginTop: '4px'}}>Displaying subjects and reference textbooks for <strong style={{color: '#FFFFFF'}}>{user.course} - Semester {user.semester}</strong></p>
                  </div>
                  <button type="button" className="studio-gradient-btn" onClick={() => setProfileModalOpen(true)}>Update Semester / Branch</button>
                </div>

                <div style={{borderTop: '1px solid rgba(255, 255, 255, 0.1)'}}>
                  {VTU_CURRICULUM[user.course]?.[user.semester] ? (
                    VTU_CURRICULUM[user.course][user.semester].map((sub, i) => (
                      <div key={i} style={{padding: '18px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <span className="studio-mono-label text-[#0ea5e9]">{sub.code}</span>
                          <h3 style={{fontSize: '18px', margin: '6px 0 4px 0', color: '#FFFFFF', fontWeight: '700'}}>{sub.name}</h3>
                          <p style={{fontSize: '13px', color: '#9CA3AF', margin: 0}}><strong style={{color: '#E5E7EB'}}>Recommended Books:</strong> {sub.books.join(' • ')}</p>
                        </div>
                        <button type="button" className="studio-glass-btn" onClick={() => { setSearchQuery(sub.code); setHomeTab('swap'); }}>Find in Marketplace</button>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state" style={{padding: '40px'}}>
                      <h3>Curriculum details loading for Semester {user.semester}</h3>
                      <p style={{color: '#9CA3AF'}}>Use the search bar above or check back as university syllabi expand.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isLoggedIn && homeTab === 'sell' && (
              <div className="card">
                <h2 className="font-display-cabinet text-2xl text-white uppercase">Appraise &amp; List Campus Study Material</h2>
                <form onSubmit={handleAppraiseSubmit} className="form-grid">
                  <div className="input-group">
                    <label>Listing Strategy *</label>
                    <select value={listingType} onChange={(e) => setListingType(e.target.value)} className="select-input">{LISTING_TYPES.map(t => <option key={t}>{t}</option>)}</select>
                  </div>
                  <div className="input-group" style={{ background: 'rgba(10, 10, 15, 0.72)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <label style={{color: '#0ea5e9'}}>Direct ISBN Barcode Scanner</label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <input type="text" placeholder="Or type ISBN manually" value={isbn} onChange={(e) => setIsbn(e.target.value)} className="text-input" />
                      <button type="button" onClick={startScanner} className="studio-gradient-btn !py-2.5 !px-4 !text-xs">Scan Barcode</button>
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
                  <div style={{ marginTop: '28px', padding: '24px', borderRadius: '20px', background: 'rgba(10, 10, 15, 0.78)', border: '1px solid rgba(14, 165, 233, 0.35)' }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'}}>
                      <h3 className="studio-mono-label" style={{color: '#0ea5e9', marginBottom: '4px'}}>Appraisal Complete</h3>
                      <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                        <span className="badge-condition">{result.condition || strictCondition}</span>
                        {result.pricing_source && (
                          <span className="badge-condition rental-tag">
                            {result.pricing_source === 'gemini_vision' ? 'Gemini Vision' : result.pricing_source === 'sklearn_model' ? 'Scikit-learn ML' : 'Depreciation Model'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{fontSize: '18px', fontWeight: '700', marginTop: '6px', color: '#FFFFFF'}}>{result.make_and_model}</p>
                    <h4 className="font-display-cabinet shimmer-headline" style={{fontSize: '34px', margin: '12px 0 4px 0'}}>Fair Value: ₹{result.estimated_price}</h4>
                    {result.fair_range && (
                      <p style={{fontSize: '13px', color: '#9CA3AF', marginBottom: '6px'}}>
                        Swap Match Range: <strong style={{color: '#FFFFFF'}}>₹{result.fair_range.min} – ₹{result.fair_range.max}</strong>
                        {result.original_price > 0 && ` • Ref MRP: ₹${result.original_price}`}
                      </p>
                    )}
                    {result.pricing_justification && (
                      <p style={{fontSize: '12px', color: '#9CA3AF', marginBottom: '10px'}}>{result.pricing_justification}</p>
                    )}
                    <div className="valuation-meter">
                      <div className="valuation-meter-fill" style={{ width: `${Math.min(100, Math.max(15, result.original_price > 0 ? Math.round((Number(result.estimated_price) / Number(result.original_price)) * 100) : Math.round(Number(result.estimated_price) / 40)))}%` }} />
                    </div>
                    <div style={{borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '20px'}}>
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
                <h2 className="font-display-cabinet text-2xl text-white uppercase">Curriculum Syllabus Bundler</h2>
                <p style={{color: '#9CA3AF', marginBottom: '24px'}}>Enter your course code (e.g., BCS501, BEC301) to instantly bundle required books from senior students.</p>
                <div style={{display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap'}}>
                  <input type="text" placeholder="e.g. BCS501, BEC301" value={syllabusInput} onChange={(e) => setSyllabusInput(e.target.value)} className="text-input" style={{flex: 1, minWidth: '200px'}} />
                  <button className="submit-btn" style={{width: 'auto', whiteSpace: 'nowrap'}} onClick={() => setSearchQuery(syllabusInput)}>Generate Curriculum Bundle</button>
                </div>
                {searchQuery && swapFeed.length > 0 && (
                  <div className="bundle-card">
                    <h3 style={{marginBottom: '16px', color: '#FFFFFF'}}>📦 Official Course Bundle</h3>
                    <div className="swap-grid" style={{marginTop: 0}}>
                      {swapFeed.map(item => {
                        const isOwner = Number(item.owner_id ?? item.user_id) === Number(user.user_id);
                        const isSold = (item.status || 'active').toLowerCase() === 'sold';
                        const isBusy = listingActionId === item.id;
                        return (
                        <div key={item.id} className={`item-card ${isSold ? 'opacity-70' : ''}`}>
                          <div className="flex flex-wrap gap-2">
                            <span className="badge-condition">{item.course_code}</span>
                            {isSold && <span className="badge-condition !text-[#F472B6] !border-[#F472B6]/50 !bg-[#F472B6]/15">SOLD</span>}
                          </div>
                          <h3 style={{fontSize: '18px', marginTop: '10px', color: '#FFFFFF'}}>{item.title}</h3>
                          <h4 style={{ margin: '8px 0', fontSize: '20px', color: '#0ea5e9' }}>₹{item.estimated_value}</h4>
                          {isOwner ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleListingStatus(item)}
                                className="studio-glass-btn flex-1 !py-2 !px-3 !text-[11px]"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#0ea5e9] shrink-0" />
                                <span>{isSold ? 'Mark Active' : 'Mark as Sold'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteListing(item)}
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-45"
                              >
                                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Delete</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isSold}
                              onClick={() => openTradeModal(item)}
                              className="submit-btn btn-outline"
                              style={{padding: '8px'}}
                            >
                              {isSold ? 'Sold' : 'Add to Request'}
                            </button>
                          )}
                        </div>
                      );})}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* LOST & FOUND TAB */}
            {isLoggedIn && homeTab === 'lostfound' && (
              <div className="card">
                <h2 className="font-display-cabinet text-2xl text-white uppercase">Campus Lost &amp; Found Bulletin</h2>
                <form onSubmit={handleLfSubmit} className="form-grid" style={{background: 'rgba(10, 10, 15, 0.65)', padding: '20px', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '28px'}}>
                  <div style={{display: 'flex', gap: '16px', flexWrap: 'wrap'}}>
                    <select value={lfForm.type} onChange={(e) => setLfForm({...lfForm, type: e.target.value})} className="select-input" style={{flex: 1, minWidth: '120px'}}><option>Lost</option><option>Found</option></select>
                    <input type="text" placeholder="Item Name (e.g. Calculator, ID Card)" value={lfForm.item} onChange={(e) => setLfForm({...lfForm, item: e.target.value})} className="text-input" style={{flex: 3, minWidth: '200px'}} required />
                  </div>
                  <input type="text" placeholder="Campus location (e.g. Department Lab 3)" value={lfForm.loc} onChange={(e) => setLfForm({...lfForm, loc: e.target.value})} className="text-input" required />
                  <input type="text" placeholder="Short description..." value={lfForm.desc} onChange={(e) => setLfForm({...lfForm, desc: e.target.value})} className="text-input" required />
                  <button type="submit" className="studio-gradient-btn" style={{alignSelf: 'flex-start'}}>Pin to Bulletin</button>
                </form>
                <div style={{borderTop: '1px solid rgba(255, 255, 255, 0.1)'}}>
                  {lfFeed.length === 0 ? <p style={{color: '#9CA3AF', paddingTop: '16px'}}>No active lost &amp; found items.</p> : lfFeed.map(post => (
                    <div key={post.id} style={{padding: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', borderLeft: `3px solid ${(post.type || '').toLowerCase() === 'lost' ? '#0ea5e9' : '#8B5CF6'}`}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px'}}><h4 style={{fontSize: '15px', margin: 0, color: '#FFFFFF', fontWeight: '700'}}>[{(post.type || 'POST').toUpperCase()}] {post.item_name || post.item}</h4><span className="studio-mono-label" style={{color: '#9CA3AF'}}>{(post.time || '').split(' ')[0]}</span></div>
                      <p style={{fontSize: '14px', color: '#D1D5DB', margin: '6px 0'}}>{post.description || post.desc}</p>
                      <p style={{fontSize: '12px', color: '#9CA3AF', margin: 0}}>{post.location || post.loc} • Posted by {post.user}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {isLoggedIn && homeTab === 'messages' && (
              <div className="card">
                <h2 className="font-display-cabinet text-2xl text-white uppercase">Secure In-App Chat &amp; Deal Negotiations</h2>
                {chatPeer ? (
                  <div style={{marginTop: '24px', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.12)', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '520px', background: 'rgba(10, 10, 15, 0.8)'}}>
                    <div style={{padding: '14px 20px', background: 'rgba(20, 20, 29, 0.92)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#FFFFFF', fontWeight: '600', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span className="studio-mono-label text-[#0ea5e9]">Chatting with: {chatPeer.name}</span>
                      <button type="button" className="studio-glass-btn !py-1.5 !px-3.5 !text-xs" onClick={() => {setChatPeer(null);}}>Back to Inbox</button>
                    </div>
                    
                    <div style={{flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px'}}>
                      {chatMessages.length === 0 ? <p style={{textAlign: 'center', color: '#9CA3AF', margin: 'auto'}}>Send a message or check active proposal actions below.</p> : 
                        chatMessages.map((msg, i) => (
                          <div key={i} style={{maxWidth: '75%', padding: '11px 15px', borderRadius: '16px', fontSize: '14px', lineHeight: '1.5', background: msg.sender_id === user.user_id ? 'linear-gradient(120deg, #0ea5e9, #8B5CF6)' : 'rgba(255, 255, 255, 0.06)', color: '#FFFFFF', alignSelf: msg.sender_id === user.user_id ? 'flex-end' : 'flex-start', border: msg.sender_id !== user.user_id ? '1px solid rgba(255, 255, 255, 0.1)' : 'none'}}>
                            {msg.content}
                          </div>
                        ))
                      }
                    </div>

                    {mySwaps.filter(sw => (sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id)) === chatPeer.id).length > 0 && (
                      <div style={{padding: '12px 16px', background: 'rgba(20, 20, 29, 0.9)', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <strong style={{fontSize: '13px', display: 'block', color: '#FFFFFF'}}>Escrow Deal Actions</strong>
                          <span style={{fontSize: '12px', color: '#9CA3AF'}}>Manage meetup verification &amp; OTP handover</span>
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
                                  <button type="button" className="studio-glass-btn !py-1.5 !px-3.5 !text-xs" onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject Deal</button>
                                  <button type="button" className="studio-gradient-btn !py-1.5 !px-4 !text-xs" onClick={() => openTermsModal(sw)}>Accept Deal</button>
                                </>
                              )}
                              {statusLower === 'pending' && sw.sender_id === user.user_id && (
                                <span style={{fontSize: '13px', color: '#0ea5e9', fontWeight: '600'}}>Waiting for seller (Person A) approval...</span>
                              )}

                              {statusLower.startsWith('accepted') && sw.sender_id === user.user_id && (
                                <button type="button" className="studio-gradient-btn !py-1.5 !px-4 !text-xs" onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>View My 24h Meetup OTP</button>
                              )}

                              {statusLower.startsWith('accepted') && sw.owner_id === user.user_id && (
                                <button type="button" className="studio-gradient-btn !py-1.5 !px-4 !text-xs" onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>Enter Buyer's OTP &amp; Complete</button>
                              )}

                              {statusLower.includes('completed') && (
                                <span style={{color: '#10b981', fontWeight: '700', fontSize: '13px'}}>Deal Completed &amp; Verified</span>
                              )}
                              {statusLower.includes('rejected') && (
                                <span style={{color: '#f87171', fontWeight: '700', fontSize: '13px'}}>Deal Rejected</span>
                              )}
                              {statusLower.includes('expired') && (
                                <span style={{color: '#f59e0b', fontWeight: '700', fontSize: '13px'}}>Deal Expired (24h passed)</span>
                              )}
                            </React.Fragment>
                          )})}
                        </div>
                      </div>
                    )}

                    <form onSubmit={sendMessage} style={{display: 'flex', padding: '14px 16px', background: 'rgba(20, 20, 29, 0.92)', borderTop: '1px solid rgba(255, 255, 255, 0.1)', gap: '12px'}}>
                      <input type="text" placeholder="Type a message..." value={msgInput} onChange={(e) => setMsgInput(e.target.value)} className="text-input" style={{flex: 1}} />
                      <button type="submit" className="studio-gradient-btn !py-2.5 !px-5">Send</button>
                    </form>
                  </div>
                ) : (
                  <div style={{marginTop: '20px'}}>
                    <h3 style={{fontSize: '16px', marginBottom: '12px', color: '#FFFFFF'}}>Conversations &amp; Deal Chats</h3>
                    {conversations.length === 0 ? (
                      <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">💬</div><h3>No Conversations Yet</h3><p>Go to the Marketplace and click the chat icon below any item to start a conversation.</p></div>
                    ) : (
                      <div style={{borderTop: '1px solid rgba(255, 255, 255, 0.1)'}}>
                        {conversations.map(conv => (
                          <div key={conv.id} onClick={() => openChat(conv.id, conv.name)} style={{padding: '16px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                              <div className="avatar" style={{width: '36px', height: '36px', fontSize: '12px'}}>{getInitials(conv.name)}</div>
                              <div>
                                <strong style={{fontSize: '15px', color: '#FFFFFF'}}>{conv.name}</strong>
                                <p style={{fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0 0'}}>Click to open chat thread &amp; deal negotiations</p>
                              </div>
                            </div>
                            <span className="text-[#0ea5e9]">➔</span>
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
              <section className="space-y-6 min-w-0 max-w-full">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/10 min-w-0">
                  <div className="min-w-0 max-w-full">
                    <span className="studio-mono-label text-[#0ea5e9] block mb-2 break-words">
                      {user.college} • CIRCULAR NETWORK
                    </span>
                    <h2 className="font-display-cabinet text-3xl sm:text-5xl text-white m-0 uppercase break-words">Marketplace</h2>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap min-w-0 max-w-full">
                    <span className="live-metrics-pill max-w-full flex-wrap">
                      <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" />
                      <span>{filteredSwapFeed.length} Active Listings • ₹{filteredTotalValue}</span>
                    </span>
                    <button
                      type="button"
                      className="studio-gradient-btn"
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
                  <div className="p-4 rounded-2xl bg-[#14141d]/60 backdrop-blur-md border border-[#0ea5e9]/30 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" />
                    <div>
                      <strong className="studio-mono-label text-[#0ea5e9] block">Curriculum Verification</strong>
                      <p className="text-sm text-gray-200 mt-0.5 mb-0">{curriculumAlert}</p>
                    </div>
                  </div>
                )}

                <div className="swap-grid">
                  {isFetching ? (<><SkeletonCard /><SkeletonCard /><SkeletonCard /></>) : filteredSwapFeed.length === 0 ? (
                    <div className="empty-state" style={{gridColumn: '1 / -1'}}><div className="empty-state-icon">📦</div><h3>No active listings match the selected filter</h3></div>
                  ) : (
                    filteredSwapFeed.map(item => {
                      const isOwner = Number(item.owner_id ?? item.user_id) === Number(user.user_id);
                      const isSold = (item.status || 'active').toLowerCase() === 'sold';
                      const isBusy = listingActionId === item.id;
                      return (
                      <article key={item.id} className={`item-card flex flex-col justify-between gap-4 transition-opacity ${isSold ? 'opacity-70' : ''}`}>
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {isSold && <span className="badge-condition !text-[#F472B6] !border-[#F472B6]/50 !bg-[#F472B6]/15">SOLD</span>}
                            <span className="badge-condition">{item.course_code || item.category}</span>
                            {item.listing_type.includes('Rent') && <span className="badge-condition rental-tag">For Rent</span>}
                            {item.listing_type.includes('Giveaway') && <span className="badge-condition giveaway-tag">Free / Giveaway</span>}
                            {item.listing_type.includes('Off-Campus') && <span className="badge-condition rental-tag">Off-Campus</span>}
                          </div>

                          <div>
                            <h3 className="font-display-cabinet text-xl text-white leading-snug m-0 break-words">{item.title}</h3>
                            <p className="text-xs text-gray-400 mt-1 mb-0">{item.category} • {item.location || 'On-Campus'}</p>
                          </div>
                        </div>

                        <div className="space-y-3 pt-3 border-t border-white/10">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="avatar shrink-0">{getInitials(item.owner)}</div>
                              <div className="text-xs leading-tight min-w-0">
                                <strong className="block text-white font-bold truncate">{item.owner}</strong>
                                <span className="text-gray-400">★ {item.owner_rating} • {item.owner_badge}</span>
                              </div>
                            </div>
                            <span className="font-display-cabinet text-2xl text-white tabular-nums shrink-0">
                              {item.listing_type.includes('Giveaway') ? 'FREE' : `₹${item.estimated_value}`}
                            </span>
                          </div>

                          <div className="flex flex-wrap sm:flex-nowrap gap-2">
                            {isOwner ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleToggleListingStatus(item)}
                                  className="studio-glass-btn flex-1 !py-2.5 !px-3 !text-[11px]"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0ea5e9] shrink-0" />
                                  <span>{isSold ? 'Mark Active' : 'Mark as Sold'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteListing(item)}
                                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full border border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-45 shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>Delete</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={isSold}
                                  onClick={() => openTradeModal(item)}
                                  className="submit-btn"
                                  style={{ flex: 4 }}
                                >
                                  {isSold ? 'Sold Out' : 'Secure Swap'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isSold}
                                  onClick={() => openChat(item.owner_id ?? item.user_id, item.owner)}
                                  className="submit-btn btn-outline"
                                  style={{ flex: 1, padding: '0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                                  title={isSold ? 'Item is sold' : 'Message Owner'}
                                >
                                  💬
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    );})
                  )}
                </div>
              </section>
            )}
            
            {!isLoggedIn && (
              <div className="w-full max-w-full min-w-0">
                {/* 1. AI STUDIO OS HERO */}
                <section className="pt-32 sm:pt-36 md:pt-40 pb-16 sm:pb-20 px-4 sm:px-6 md:px-10 max-w-[1440px] w-full mx-auto text-center min-w-0">
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 max-w-full text-center px-3.5 sm:px-4 py-1.5 rounded-full bg-[#14141d]/60 backdrop-blur-md border border-white/10 mb-6 sm:mb-8">
                    <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" aria-hidden="true" />
                    <span className="studio-mono-label text-[#0ea5e9] text-center">GNDEC BIDAR • VTU EXCHANGE</span>
                  </div>

                  <h1 className="studio-hero-headline uppercase text-white m-0 max-w-full break-words">
                    ECOSWAP
                    <span className="block shimmer-headline mt-2 max-w-full break-words">CAMPUS EXCHANGE</span>
                  </h1>

                  <p className="studio-body-copy max-w-full sm:max-w-3xl mx-auto mt-6 sm:mt-8 mb-0 px-1 break-words">
                    Peer-to-peer student swap platform for VTU textbooks, lab equipment, electronics, batteries, and apparel — powered by Scikit-learn valuation, bargaining chat, and 24-hour OTP meetup escrow.
                  </p>

                  <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-1">
                    <button
                      type="button"
                      onClick={() => handlePrimaryNav('swap')}
                      className="studio-gradient-btn"
                    >
                      Browse Marketplace
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrimaryNav('academics')}
                      className="studio-glass-btn"
                    >
                      <BookOpen className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                      <span>Explore Academics</span>
                    </button>
                  </div>
                </section>

                {/* 2. 4-COLUMN STATS ROW */}
                <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 py-4 min-w-0">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 py-10 border-t border-b border-white/10 reveal-up min-w-0">
                    <div className="space-y-2 text-center sm:text-left min-w-0 max-w-full">
                      <div className="font-display-cabinet text-3xl sm:text-4xl lg:text-5xl text-white tabular-nums">
                        {liveListingsSource.length}
                      </div>
                      <span className="studio-mono-label text-[#0ea5e9] block">Active Swap Listings</span>
                    </div>
                    <div className="space-y-2 text-center sm:text-left min-w-0 max-w-full">
                      <div className="font-display-cabinet text-3xl sm:text-4xl lg:text-5xl text-white tabular-nums">
                        {liveLfSource.length}
                      </div>
                      <span className="studio-mono-label text-[#0ea5e9] block">Lost &amp; Found Posts</span>
                    </div>
                    <div className="space-y-2 text-center sm:text-left min-w-0 max-w-full">
                      <div className="font-display-cabinet text-3xl sm:text-4xl lg:text-5xl text-white tabular-nums">
                        {DROPZONES.length}
                      </div>
                      <span className="studio-mono-label text-[#0ea5e9] block">Campus Meetup Dropzones</span>
                    </div>
                    <div className="space-y-2 text-center sm:text-left min-w-0 max-w-full">
                      <div className="font-display-cabinet text-3xl sm:text-4xl lg:text-5xl text-white tabular-nums">
                        24H
                      </div>
                      <span className="studio-mono-label text-[#0ea5e9] block">OTP Escrow Handover</span>
                    </div>
                  </div>
                </section>

                {/* 3. 3D PERSPECTIVE STUDIO WORKSPACE PREVIEW */}
                <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 md:px-10 py-14 sm:py-20 min-w-0">
                  <div className="text-center mb-8 sm:mb-10 reveal-up min-w-0 max-w-full">
                    <span className="studio-mono-label text-[#0ea5e9] block mb-3">LIVE WORKSPACE OS</span>
                    <h2 className="studio-section-header text-white m-0 uppercase max-w-full break-words">
                      Swap Pipeline
                    </h2>
                  </div>

                  <div className="studio-perspective-wrap p-0.5 sm:p-1 reveal-up">
                    <div className="studio-tilt-panel overflow-hidden w-full max-w-full">
                      <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#0a0a0f]/60 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
                          <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
                          <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                          <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                        </div>
                        <span className="studio-mono-label text-gray-400 text-center min-w-0">ECOSWAP WORKSPACE • GNDEC BIDAR</span>
                        <span className="studio-mono-label text-[#0ea5e9] hidden sm:inline shrink-0">SYNC READY</span>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 min-w-0">
                        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 space-y-2 bg-[#0a0a0f]/40 min-w-0 max-w-full">
                          <span className="studio-mono-label text-gray-400 block px-3 pb-2">Modules</span>
                          {[
                            { id: 'marketplace', label: 'Swap Feed & Filter' },
                            { id: 'equalizer', label: 'Trade Equalizer' },
                            { id: 'escrow', label: '24H OTP Escrow' },
                            { id: 'academics', label: 'VTU CSE 5th Sem' },
                          ].map((mod) => {
                            const active = studioPreviewTab === mod.id;
                            return (
                              <button
                                key={mod.id}
                                type="button"
                                onClick={() => setStudioPreviewTab(mod.id)}
                                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all flex items-center justify-between gap-2 min-w-0 ${
                                  active
                                    ? 'bg-gradient-to-r from-[#0ea5e9]/20 to-[#8B5CF6]/20 text-white border border-[#0ea5e9]/40'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                                }`}
                              >
                                <span className="truncate">{mod.label}</span>
                                <span className={`w-2 h-2 rounded-full shrink-0 ${active ? 'bg-[#0ea5e9] animate-pulse' : 'bg-white/20'}`} />
                              </button>
                            );
                          })}
                        </aside>

                        <div className="lg:col-span-9 p-4 sm:p-6 md:p-8 space-y-6 min-w-0 max-w-full">
                          {studioPreviewTab === 'marketplace' && (
                            <div className="space-y-5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 min-w-0">
                                <div className="min-w-0 max-w-full">
                                  <span className="studio-mono-label text-[#0ea5e9]">LIVE EXCHANGE CATALOG</span>
                                  <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 mt-1 break-words">
                                    Campus &amp; City Listings
                                  </h3>
                                </div>
                                <button type="button" onClick={() => handlePrimaryNav('swap')} className="studio-gradient-btn !py-2 !px-4 !text-xs">
                                  Open Full Feed
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
                                {(liveListingsSource.length > 0
                                  ? liveListingsSource.slice(0, 3)
                                  : vtuSubjects.slice(0, 3).map((s, idx) => ({
                                      id: `vtu-${idx}`,
                                      title: s.books[0] || s.name,
                                      category: 'VTU Textbooks',
                                      course_code: s.code,
                                      estimated_value: 280 + idx * 60,
                                      location: 'On-Campus • GNDEC Bidar',
                                    }))
                                ).map((item) => (
                                  <div key={item.id} className="p-4 sm:p-5 rounded-3xl bg-[#0a0a0f]/75 border border-white/10 space-y-3 min-w-0 max-w-full">
                                    <span className="badge-condition max-w-full break-words">{item.course_code || item.category}</span>
                                    <h4 className="text-base font-bold text-white m-0 leading-snug break-words">{item.title}</h4>
                                    <p className="text-xs text-gray-400 m-0 break-words">{item.location || 'GNDEC Bidar'}</p>
                                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                                      <span className="studio-mono-label text-gray-400">Fair Value</span>
                                      <span className="font-display-cabinet text-xl text-[#0ea5e9] shrink-0">₹{item.estimated_value}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {studioPreviewTab === 'equalizer' && (
                            <div className="space-y-5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 min-w-0">
                                <div className="min-w-0 max-w-full">
                                  <span className="studio-mono-label text-[#8B5CF6]">FAIR-VALUE ENGINE</span>
                                  <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 mt-1 break-words">
                                    Scikit-Learn Valuation &amp; Add-On Bundles
                                  </h3>
                                </div>
                                <button type="button" onClick={() => handlePrimaryNav('sell')} className="studio-gradient-btn !py-2 !px-4 !text-xs">
                                  Appraise Item
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
                                <div className="p-4 sm:p-5 rounded-3xl bg-[#0a0a0f]/75 border border-white/10 space-y-2 min-w-0">
                                  <span className="studio-mono-label text-[#0ea5e9]">01 • MULTI-FACTOR DEPRECIATION</span>
                                  <p className="text-sm text-gray-300 m-0 leading-relaxed break-words">
                                    Combines category (Electronics, Batteries, Textbooks, Clothes), condition grade, usage months, and optional MRP instead of flat estimates.
                                  </p>
                                </div>
                                <div className="p-4 sm:p-5 rounded-3xl bg-[#0a0a0f]/75 border border-white/10 space-y-2 min-w-0">
                                  <span className="studio-mono-label text-[#8B5CF6]">02 • DELTA BALANCING</span>
                                  <p className="text-sm text-gray-300 m-0 leading-relaxed break-words">
                                    Combine one or more inventory items with optional cash (₹) or Eco-Credits inside a single atomic swap request.
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {studioPreviewTab === 'escrow' && (
                            <div className="space-y-5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 min-w-0">
                                <div className="min-w-0 max-w-full">
                                  <span className="studio-mono-label text-[#0ea5e9]">TRUSTED HANDOVER</span>
                                  <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 mt-1 break-words">
                                    24-Hour OTP Meetup Verification
                                  </h3>
                                </div>
                                <span className="badge-condition rental-tag shrink-0">{DROPZONES.length} Dropzones</span>
                              </div>
                              <div className="p-4 sm:p-5 rounded-3xl bg-[#0a0a0f]/75 border border-white/10 space-y-4 min-w-0">
                                <EscrowProgressBar status="Accepted (OTP Sent)" />
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 min-w-0">
                                  {DROPZONES.slice(0, 3).map((spot) => (
                                    <div key={spot} className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-gray-200 font-medium break-words">
                                      {spot}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {studioPreviewTab === 'academics' && (
                            <div className="space-y-5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 min-w-0">
                                <div className="min-w-0 max-w-full">
                                  <span className="studio-mono-label text-[#0ea5e9]">SYLLABUS ALIGNED</span>
                                  <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 mt-1 break-words">
                                    VTU CSE 5th Semester Tracks
                                  </h3>
                                </div>
                                <button type="button" onClick={() => handlePrimaryNav('academics')} className="studio-gradient-btn !py-2 !px-4 !text-xs">
                                  View Syllabus
                                </button>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
                                {vtuSubjects.slice(0, 4).map((sub) => (
                                  <div key={sub.code} className="p-4 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 flex flex-col gap-1 min-w-0">
                                    <span className="studio-mono-label text-[#0ea5e9]">{sub.code}</span>
                                    <strong className="text-sm text-white break-words">{sub.name}</strong>
                                    <span className="text-xs text-gray-400 break-words">{sub.books[0]}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4. 3-COLUMN GLOW-BORDER GLASS FEATURES GRID */}
                <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 py-14 sm:py-16 min-w-0">
                  <div className="mb-10 sm:mb-12 reveal-up min-w-0 max-w-full">
                    <span className="studio-mono-label text-[#8B5CF6] block mb-3">PLATFORM CAPABILITIES</span>
                    <h2 className="studio-section-header text-white m-0 uppercase max-w-full break-words">Built For Campus</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 min-w-0">
                    <article className="studio-feature-card reveal-up space-y-5">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-white/20 bg-white/5 flex items-center justify-center shrink-0">
                        <Package className="w-7 h-7 text-[#0ea5e9]" />
                      </div>
                      <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 break-words">
                        Peer-to-Peer Barter &amp; Add-Ons
                      </h3>
                      <p className="text-sm text-gray-300 leading-relaxed m-0 break-words">
                        Trade textbooks, calculators, electronics, batteries, and clothes across on-campus and off-campus listings with ML-estimated fair value and optional credit deltas.
                      </p>
                    </article>

                    <article className="studio-feature-card reveal-up space-y-5">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-white/20 bg-white/5 flex items-center justify-center shrink-0">
                        <MessageCircle className="w-7 h-7 text-[#8B5CF6]" />
                      </div>
                      <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 break-words">
                        24-Hour OTP Escrow &amp; Bargaining Chat
                      </h3>
                      <p className="text-sm text-gray-300 leading-relaxed m-0 break-words">
                        Negotiate directly in real-time WebSocket chat, lock campus dropzones, agree on escrow terms, and verify handover using a 24-hour 4-digit buyer OTP.
                      </p>
                    </article>

                    <article className="studio-feature-card reveal-up space-y-5">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-white/20 bg-white/5 flex items-center justify-center shrink-0">
                        <BookOpen className="w-7 h-7 text-[#0ea5e9]" />
                      </div>
                      <h3 className="font-display-cabinet text-xl sm:text-2xl text-white m-0 break-words">
                        VTU Syllabus, Lost &amp; Found &amp; EcoBot AI
                      </h3>
                      <p className="text-sm text-gray-300 leading-relaxed m-0 break-words">
                        Filter by VTU course codes like BCS501–BCS515D, bundle semester references, pin lost or found items, and ask EcoBot AI for instant swap guidance.
                      </p>
                    </article>
                  </div>
                </section>

                {/* 5. LARGE-SCALE CTA & FOOTER */}
                <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-10 pt-10 sm:pt-12 pb-16 min-w-0">
                  <div className="studio-feature-card text-center py-12 sm:py-16 px-4 sm:px-8 md:px-12 relative overflow-hidden reveal-up min-w-0 max-w-full">
                    <span className="studio-mono-label text-[#0ea5e9] inline-flex flex-wrap justify-center max-w-full mb-4 break-words">GNDEC BIDAR • VTU 5TH SEMESTER MINI-PROJECT</span>
                    <h2 className="studio-section-header text-white m-0 uppercase max-w-full break-words">
                      <span className="shimmer-headline">Start Swapping</span>
                    </h2>
                    <p className="studio-body-copy max-w-full sm:max-w-2xl mx-auto mt-6 mb-8 sm:mb-10 break-words">
                      Sign in with your campus account to publish listings, inspect real-time offers, and complete verified peer swaps with zero platform fees.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.location.pathname !== '/login') window.history.pushState({}, '', '/login');
                          setCurrentPage('login');
                        }}
                        className="studio-gradient-btn"
                      >
                        Enter Student Portal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about');
                          setCurrentPage('about');
                        }}
                        className="studio-glass-btn"
                      >
                        <Info className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                        <span>About EcoSwap</span>
                      </button>
                    </div>
                  </div>

                  <footer className="mt-12 sm:mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <p className="studio-mono-label text-gray-400 m-0 break-words max-w-full">
                      Copyright © 2026 Eco Swap Marketplace. Built by Vinaykumar | GNDEC Bidar
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
                      <button type="button" onClick={() => handlePrimaryNav('swap')} className="studio-nav-link">Marketplace</button>
                      <button type="button" onClick={() => handlePrimaryNav('academics')} className="studio-nav-link">Academics</button>
                      <button type="button" onClick={() => { if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about'); setCurrentPage('about'); }} className="studio-nav-link">About</button>
                    </div>
                  </footer>
                </section>
              </div>
            )}
            </div>
          </div>
        )}

        {isLoggedIn && (
          <nav
            aria-label="Primary Mobile Navigation"
            className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#0a0a0f]/95 backdrop-blur-xl border-t border-white/10"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="h-16 flex items-center justify-around px-1">
              <button
                type="button"
                onClick={() => switchTab('dashboard')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'dashboard' ? 'text-[#0ea5e9]' : 'text-gray-400 hover:text-white'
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
                  homeTab === 'swap' ? 'text-[#0ea5e9]' : 'text-gray-400 hover:text-white'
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
                  className={`flex items-center justify-center w-10 h-8 rounded-full bg-gradient-to-r from-[#0ea5e9] to-[#8B5CF6] text-white shadow-[0_0_16px_rgba(139,92,246,0.45)] transition-transform active:scale-95 ${
                    homeTab === 'sell' ? 'ring-2 ring-[#0ea5e9]/60' : ''
                  }`}
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </span>
                <span
                  className={`text-[11px] leading-tight font-medium truncate whitespace-nowrap max-w-full ${
                    homeTab === 'sell' ? 'text-[#0ea5e9]' : 'text-white'
                  }`}
                >
                  List Item
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('messages')}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'messages' ? 'text-[#0ea5e9]' : 'text-gray-400 hover:text-white'
                }`}
              >
                <div className="relative">
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-r from-[#0ea5e9] to-[#8B5CF6] text-white text-[9px] font-bold flex items-center justify-center">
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
                  homeTab === 'askai' ? 'text-[#0ea5e9]' : 'text-gray-400 hover:text-white'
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
            className="fixed inset-0 z-50 md:hidden bg-[#0a0a0f]/80 backdrop-blur-md flex items-end"
            onClick={() => setMoreDrawerOpen(false)}
          >
            <div
              className="w-full rounded-t-[2rem] border-t border-white/15 bg-[#14141d]/95 p-6 pb-8 space-y-4"
              style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="studio-mono-label text-[#0ea5e9] m-0">Campus Utilities &amp; More</h3>
                <button
                  type="button"
                  onClick={() => setMoreDrawerOpen(false)}
                  className="p-2 rounded-full border border-white/15 bg-white/5 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => switchTab('academics')}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <BookOpen className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                  <span>Academics</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('bundles')}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <Package className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                  <span>Bundles</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('lostfound')}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <Search className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                  <span>Lost &amp; Found</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setHistoryModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <History className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                  <span>History ({swapHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setProfileModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <Settings className="w-4 h-4 text-[#0ea5e9] shrink-0" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setCurrentPage('about'); }}
                  className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#0a0a0f]/75 border border-white/10 text-left studio-mono-label text-white"
                >
                  <Info className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                  <span>About</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SWAP HISTORY MODAL */}
        {historyModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                <h2 className="font-display-cabinet text-white uppercase">Completed Swap History</h2>
                <button type="button" className="studio-glass-btn !py-2 !px-4 !text-xs" onClick={() => setHistoryModalOpen(false)}>Close</button>
              </div>
              <p style={{color: '#9CA3AF', fontSize: '13px', marginBottom: '20px'}}>All verified successful trades and handovers completed on campus.</p>
              {swapHistory.length === 0 ? (
                <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">📦</div><h3>No Completed Swaps Yet</h3><p>Complete a verified escrow handover to build your swap history.</p></div>
              ) : (
                <div style={{borderTop: '1px solid rgba(255, 255, 255, 0.1)'}}>
                  {swapHistory.map((h, i) => (
                    <div key={i} style={{padding: '16px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.08)'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '6px'}}>
                        <strong style={{color: '#FFFFFF'}}>{h.item}</strong>
                        <span className="studio-mono-label" style={{color: (h.status || '').toLowerCase().includes('completed') ? '#10b981' : '#0ea5e9'}}>{h.status || 'Verified'}</span>
                      </div>
                      <p style={{fontSize: '13px', color: '#9CA3AF', margin: '2px 0'}}>Partner: {h.peer} • Meetup: {h.meetup} ({h.meetup_time})</p>
                      <span className="studio-mono-label" style={{color: '#6B7280'}}>{h.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE SEMESTER UPDATE MODAL */}
        {profileModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '440px', margin: 0 }}>
              <h2 className="font-display-cabinet text-white uppercase">Update Academic Profile</h2>
              <p style={{color: '#9CA3AF', fontSize: '13px', marginBottom: '20px'}}>Update your semester every 6 months to sync curriculum and book recommendations.</p>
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
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <div className="studio-mono-label" style={{background: 'rgba(14, 165, 233, 0.12)', color: '#0ea5e9', border: '1px solid rgba(14, 165, 233, 0.3)', borderRadius: '9999px', padding: '10px 14px', marginBottom: '16px'}}>Escrow Protection: Verify at meetup.</div>
              <h2 className="font-display-cabinet text-white uppercase" style={{marginBottom: '8px'}}>Trade Equalizer &amp; Meetup Scheduler</h2>
              <p style={{color: '#9CA3AF', fontSize: '14px', marginBottom: '20px'}}>Target: <strong style={{color: '#FFFFFF'}}>{targetItem.title}</strong> (₹{targetItem.estimated_value})</p>
              
              <h4 className="studio-mono-label" style={{marginBottom: '12px', color: '#0ea5e9'}}>1. Bundle Your Items</h4>
              <div style={{ display: 'grid', gap: '8px', marginBottom: '24px', maxHeight: '180px', overflowY: 'auto' }}>
                {myInventory.map(item => (
                  <label key={item.id} style={{ padding: '12px 16px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', background: 'rgba(10, 10, 15, 0.72)', border: '1px solid rgba(255, 255, 255, 0.08)', color: '#FFFFFF' }}>
                    <input type="checkbox" style={{width: '18px', height: '18px'}} onChange={() => toggleMyItem(item)} checked={!!selectedMyItems.find(i => i.id === item.id)} />
                    <span style={{flex: 1, fontSize: '15px'}}>{item.title}</span>
                    <strong style={{color: '#0ea5e9'}}>₹{item.value}</strong>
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
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', margin: 0 }}>
              <h2 className="font-display-cabinet text-white uppercase" style={{marginBottom: '12px'}}>Campus Escrow Terms &amp; Conditions (24h Handover)</h2>
              <div style={{background: 'rgba(10, 10, 15, 0.72)', padding: '16px', borderRadius: '16px', fontSize: '13px', lineHeight: '1.6', color: '#D1D5DB', marginBottom: '20px', maxHeight: '200px', overflowY: 'auto', border: '1px solid rgba(255, 255, 255, 0.08)'}}>
                <p><strong style={{color: '#FFFFFF'}}>1. Final Sale / Final Swap:</strong> Once an escrow swap deal is accepted, verified via OTP within 24 hours, and completed at the meetup zone, items are <strong style={{color: '#FFFFFF'}}>non-returnable and non-refundable</strong>.</p>
                <p style={{marginTop: '8px'}}><strong style={{color: '#FFFFFF'}}>2. 24-Hour Expiry Window:</strong> The meetup and verification OTP must be completed within 24 hours of deal acceptance, or the deal automatically expires.</p>
                <p style={{marginTop: '8px'}}><strong style={{color: '#FFFFFF'}}>3. Zero Ghosting Policy:</strong> Failure to show up at the scheduled meetup results in an automatic campus rating penalty and Eco-Credit deduction.</p>
              </div>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer', fontSize: '14px', color: '#E5E7EB'}}>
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
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', margin: 0 }}>
              <h2 className="font-display-cabinet uppercase" style={{marginBottom: '12px', color: '#f87171'}}>Reject Swap Offer</h2>
              <p style={{color: '#9CA3AF', fontSize: '13px', marginBottom: '16px'}}>Provide a note explaining why the offer was rejected.</p>
              <textarea value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className="text-input" style={{height: '100px', marginBottom: '20px'}} placeholder="e.g., I want to swap it for more money or item expectations were not met." />
              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setRejectModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={handleRejectSwapSubmit} className="submit-btn" style={{flex: 2}}>Confirm Rejection</button>
              </div>
            </div>
          </div>
        )}

        {otpModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', textAlign: 'center', margin: 0 }}>
              <span style={{fontSize: '36px'}}>🔐</span>
              <h2 className="font-display-cabinet text-white uppercase" style={{margin: '12px 0 8px 0'}}>24-Hour Meetup Handover OTP</h2>
              <p style={{color: '#9CA3AF', fontSize: '14px', marginBottom: '20px'}}>
                {selectedSwapForTerms.sender_id === user.user_id 
                  ? "You (Buyer) received this secure OTP. Meet the seller at the scheduled time/spot, inspect the item, and give this code to the seller to complete the trade." 
                  : "Enter the 4-digit OTP provided by the buyer after physical inspection to complete and close the deal."}
              </p>
              
              {selectedSwapForTerms.sender_id === user.user_id && selectedSwapForTerms.otp && (
                <div style={{background: 'rgba(10, 10, 15, 0.8)', border: '1px solid rgba(14, 165, 233, 0.4)', borderRadius: '16px', padding: '16px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '28px', fontWeight: '700', letterSpacing: '6px', color: '#0ea5e9', marginBottom: '20px'}}>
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
            <h1 className="font-display-cabinet shimmer-headline uppercase" style={{fontSize: '36px', marginBottom: '16px'}}>About EcoSwap</h1>
            <p style={{ fontSize: '16px', color: '#D1D5DB', lineHeight: '1.7', marginBottom: '24px' }}>
              Eco Swap is a multi-campus circular economy platform that connects students based on their specific college campus, 
              course, and semester curriculum, providing automated semester book bundling, ghost-listing 30-day expiration protection, and zero-cash peer exchanges.
            </p>

            <div style={{ marginBottom: '32px' }}>
              <h3 className="studio-mono-label" style={{ marginBottom: '12px', color: '#0ea5e9' }}>System Architecture &amp; Stack</h3>
              <img src="/architecture.jpeg" alt="EcoSwap System Architecture" style={{ width: '100%', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.1)' }} />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 className="studio-mono-label" style={{ marginBottom: '12px', color: '#8B5CF6' }}>Student Community &amp; Peer Exchange</h3>
              <img src="/community.jpeg" alt="Students exchanging books" style={{ width: '100%', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.1)' }} />
            </div>

            <div style={{ marginTop: '24px', padding: '24px', borderRadius: '20px', background: 'rgba(10, 10, 15, 0.72)', border: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left' }}>
              <h3 className="studio-mono-label" style={{color: '#0ea5e9', marginBottom: '12px'}}>Project Details</h3>
              <p style={{marginBottom: '8px', fontSize: '14px', color: '#E5E7EB'}}><strong>Developer:</strong> Vinaykumar</p>
              <p style={{marginBottom: '8px', fontSize: '14px', color: '#E5E7EB'}}><strong>Institution:</strong> GNDEC Bidar</p>
              <p style={{fontSize: '14px', color: '#E5E7EB'}}><strong>Tech Stack:</strong> React, FastAPI, SQLite, Google GenAI (Gemini)</p>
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
            <h1 className="font-display-cabinet text-white uppercase" style={{textAlign: 'center', marginBottom: '8px', fontSize: '26px'}}>{authMode === 'login' ? 'EcoSwap Student Portal' : 'Register EcoSwap Account'}</h1>
            <p className="studio-mono-label text-[#0ea5e9]" style={{textAlign: 'center', marginBottom: '24px'}}>Multi-Campus Network</p>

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
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={authForm.password} 
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} 
                    className="text-input !pr-11" 
                    required 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 hover:text-[#0ea5e9] bg-transparent border-0 cursor-pointer flex items-center justify-center transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              
              <button type="submit" className="submit-btn">{authMode === 'login' ? 'Access Portal' : 'Register Account'}</button>
            </form>
            
            <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', cursor: 'pointer', color: '#0ea5e9', fontWeight: '700' }} onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setShowPassword(false); }}>
              {authMode === 'login' ? "New student? Register here." : "Already have an account? Log in."}
            </p>
          </div>
        )}
      </main>

      {(isLoggedIn || currentPage !== 'home') && (
        <footer className="relative z-10 border-t border-white/10 py-10 px-5 sm:px-8">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="studio-mono-label text-gray-400 m-0">Copyright © 2026 Eco Swap Marketplace. Built by Vinaykumar | GNDEC Bidar</p>
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => handlePrimaryNav('swap')} className="studio-nav-link">Marketplace</button>
              <button type="button" onClick={() => handlePrimaryNav('academics')} className="studio-nav-link">Academics</button>
              <button type="button" onClick={() => { if (window.location.pathname !== '/about') window.history.pushState({}, '', '/about'); setCurrentPage('about'); }} className="studio-nav-link">About</button>
            </div>
          </div>
        </footer>
      )}

      <MiniProjectPosterModal
        isOpen={posterModalOpen}
        onClose={() => setPosterModalOpen(false)}
      />
    </div>
  );
}

export default App;