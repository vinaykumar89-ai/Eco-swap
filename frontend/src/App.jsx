import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Home, ShoppingBag, Plus, MessageCircle, Sparkles, BookOpen, Package, Search, MoreHorizontal, X, History, Settings, Info } from 'lucide-react';
import './App.css';
import AskAI from "./pages/AskAI";
import NotFound from "./pages/NotFound";
import EscrowProgressBar from "./components/EscrowProgressBar";
import MiniProjectPosterModal from "./components/MiniProjectPosterModal";

const VantaRiftBackdrop = lazy(() => import("./components/VantaRiftBackdrop"));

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
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [tabAnimDir, setTabAnimDir] = useState('fade');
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

  return (
    <div className="app-container">
      <Suspense fallback={null}>
        <VantaRiftBackdrop />
      </Suspense>
      <header className="header">
        <div className="logo" onClick={() => { setCurrentPage('home'); setHomeTab('dashboard'); }}>EcoSwap <span style={{fontSize: '11px', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '12px', marginLeft: '6px'}}>Campus Network</span></div>
        
        {isLoggedIn && (
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              className="header-search" 
              placeholder="Search Course Codes (e.g., BCS501)..." 
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => { if(searchQuery) setShowSuggestions(true); }}
            />
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="autocomplete-dropdown">
                {filteredSuggestions.map((sug, idx) => (
                  <div key={idx} className="autocomplete-item" onClick={() => { setSearchQuery(sug); setShowSuggestions(false); setCurrentPage('home'); setHomeTab('swap'); }}>
                    <span>{sug}</span>
                    <span style={{fontSize: '11px', color: 'var(--text-light)'}}>Syllabus Match</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        <nav className="nav gap-2" style={{alignItems: 'center'}}>
          <button className="nav-link" onClick={() => setDarkMode(!darkMode)} title="Toggle Dark Mode">{darkMode ? '☀️' : '🌙'}</button>
          <button className="nav-link" onClick={() => setFinalsMode(!finalsMode)} title="Toggle Finals Mode">{finalsMode ? '🔥 Finals' : '📚 Normal'}</button>
          <button onClick={() => setCurrentPage('about')} className={`nav-link hidden sm:inline-flex ${currentPage === 'about' ? 'active' : ''}`}>About</button>
          
          {isLoggedIn ? (
            <>
              <span className="eco-badge hidden sm:inline-flex" onClick={() => switchTab('messages')} style={{cursor: 'pointer', position: 'relative'}}>
                💬 Chat {unreadCount > 0 && <span style={{position: 'absolute', top: '-6px', right: '-6px', background: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '10px'}}>{unreadCount}</span>}
              </span>
              <span className="eco-badge">🪙 {user.eco_credits}</span>
              
              <div className="account-dropdown-wrapper" ref={accountMenuRef}>
                <button className="account-btn" onClick={() => setAccountMenuOpen(!accountMenuOpen)}>
                  <div className="avatar">{getInitials(user.username)}</div>
                  <span className="hidden sm:inline" style={{fontWeight: 600, fontSize: '14px', margin: '0 4px'}}>Account</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{transform: accountMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', color: 'var(--text-muted)'}}><polyline points="6 9 12 15 18 9"></polyline></svg>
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
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('dashboard'); }}>
                        <span className="dropdown-icon">👤</span> <span>View Dashboard</span>
                      </button>
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); setProfileModalOpen(true); }}>
                        <span className="dropdown-icon">⚙️</span> <span>Update Profile</span>
                      </button>
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('academics'); }}>
                        <span className="dropdown-icon">📚</span> <span>Academics</span>
                      </button>
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('bundles'); }}>
                        <span className="dropdown-icon">📦</span> <span>Bundles</span>
                      </button>
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); switchTab('lostfound'); }}>
                        <span className="dropdown-icon">🔍</span> <span>Lost &amp; Found</span>
                      </button>
                      <button className="dropdown-item" onClick={() => { setAccountMenuOpen(false); setHistoryModalOpen(true); }}>
                        <span className="dropdown-icon">📜</span> <span>Swap History ({swapHistory.length})</span>
                      </button>
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-logout">
                      <button className="dropdown-item logout-item" onClick={handleLogout}>
                        <span className="dropdown-icon">🚪</span> <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button onClick={() => setCurrentPage('login')} className={`nav-link ${currentPage === 'login' ? 'active' : ''}`}>Log In</button>
          )}
        </nav>
      </header>

      {tradeSuccessPopup && (
        <div style={{position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)', background: '#10b981', color: 'white', padding: '16px 32px', borderRadius: '30px', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.3)', zIndex: 3000, display: 'flex', alignItems: 'center', gap: '12px'}} className="pop-anim">
          <span style={{fontSize: '24px'}}>🎉</span>
          <div>
            <strong>Escrow Offer Proposed!</strong>
            <p style={{fontSize: '13px', opacity: 0.9}}>Check your chat inbox to manage the meetup time slot and deal approval.</p>
          </div>
        </div>
      )}

      {showScanner && (
        <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', zIndex: 2000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: '300px', height: '200px', border: '2px dashed rgba(255,255,255,0.5)', borderRadius: '16px', position: 'relative', overflow: 'hidden', marginBottom: '24px'}}>
            <div style={{width: '100%', height: '2px', background: '#10b981', boxShadow: '0 0 15px #10b981', position: 'absolute', animation: 'scan 2s linear infinite'}}></div>
            <style>{`@keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }`}</style>
          </div>
          <p style={{color: 'white', fontSize: '18px', fontWeight: '500'}}>Scanning Textbook Barcode...</p>
          <button className="btn-outline" style={{marginTop: '24px', color: 'white', borderColor: 'white', padding: '10px 24px', borderRadius: '30px'}} onClick={() => setShowScanner(false)}>Cancel</button>
        </div>
      )}

      <main
        className="content pb-24 md:pb-8"
        onTouchStart={handleContentTouchStart}
        onTouchMove={handleContentTouchMove}
        onTouchEnd={handleContentTouchEnd}
      >
        {currentPage === 'home' && (
          <div className="home-layout">
            {isLoggedIn && (
              <>
                <div className="hidden md:flex items-center gap-2 p-1.5 rounded-full bg-[#0b1218]/80 backdrop-blur-xl border border-white/10 overflow-x-auto" data-no-swipe="true">
                  {[
                    { id: 'dashboard', label: '📊 Dashboard' },
                    { id: 'swap', label: '📦 Marketplace' },
                    { id: 'sell', label: '➕ List Item' },
                    { id: 'academics', label: '📚 Academics' },
                    { id: 'bundles', label: '📦 Bundles' },
                    { id: 'lostfound', label: '🔍 Lost & Found' },
                    { id: 'messages', label: `💬 Chats${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
                    { id: 'askai', label: '🤖 Ask AI' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                        homeTab === tab.id
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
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
                  <div className="flex md:hidden items-center justify-center gap-1.5 -mt-3">
                    {SWIPE_TABS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-label={`Switch to ${t}`}
                        onClick={() => switchTab(t)}
                        className={`h-1.5 rounded-full transition-all ${
                          homeTab === t ? 'w-5 bg-emerald-400' : 'w-1.5 bg-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <div key={isLoggedIn ? homeTab : 'guest'} className={`transition-opacity duration-200 tab-panel-anim-${tabAnimDir}`}>
            
            {isLoggedIn && homeTab === 'dashboard' && (
              <div className="bento-grid">
                
                <div className="bento-card bento-span-3" style={{padding: 0, overflow: 'hidden', background: 'var(--surface)'}}>
                  <img src="/banner.jpeg" alt="EcoSwap Overview Banner" style={{width: '100%', height: 'auto', maxHeight: '380px', objectFit: 'cover', display: 'block'}} />
                  <div className="buyback-banner" style={{margin: 0, borderRadius: 0}}>
                    <div>
                      <h1 style={{fontSize: '22px', fontWeight: '800', margin: '0 0 6px 0', color: '#ffffff'}}>🎓 EcoSwap — End of Semester Dorm Cleanout</h1>
                      <p>Done with your semester exams? Freshmen at <strong>{user.college}</strong> are looking for your exact subject guides. Clear out your room and earn Eco-Credits instantly.</p>
                    </div>
                    <div style={{display: 'flex', gap: '12px', flexWrap: 'wrap'}}>
                      <button className="buyback-btn" onClick={() => setHomeTab('sell')}>List Items Now</button>
                    </div>
                  </div>
                </div>

                <div className="bento-stat-card bento-span-1">
                  <div className="stat-icon-box">🌱</div>
                  <div className="stat-content">
                    <div className="stat-value">{user.stats?.co2_saved || 12.5}kg</div>
                    <p>CO2 Prevented</p>
                  </div>
                </div>

                <div className="bento-stat-card bento-span-1">
                  <div className="stat-icon-box" style={{background: 'var(--accent-light)'}}>💳</div>
                  <div className="stat-content">
                    <div className="stat-value">₹{user.stats?.total_value || 450}</div>
                    <p>Wealth Circulated</p>
                  </div>
                </div>

                <div className="bento-stat-card bento-span-1" style={{borderColor: 'rgba(245, 158, 11, 0.32)'}}>
                  <div className="stat-icon-box" style={{background: 'var(--accent-light)', borderColor: 'rgba(245, 158, 11, 0.3)', color: 'var(--accent)'}}>🔥</div>
                  <div className="stat-content">
                    <div className="stat-value" style={{color: 'var(--accent)'}}>4 Days</div>
                    <p style={{color: 'var(--accent)'}}>Sustainability Streak</p>
                  </div>
                </div>

                {leaderboard.length > 0 && (
                  <div className="bento-card bento-span-3" style={{padding: 0, overflow: 'hidden'}}>
                    <div style={{padding: '24px 32px', borderBottom: '1px solid var(--border-light)'}}>
                      <h3 style={{fontSize: '18px'}}>🏆 Campus Leaderboard (Top Hostels)</h3>
                    </div>
                    {leaderboard.map((lb, idx) => (
                      <div key={idx} style={{display: 'flex', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid var(--border-light)', background: idx === 0 ? 'rgba(217, 119, 6, 0.05)' : 'transparent'}}>
                        <strong style={{color: 'var(--text-charcoal)'}}>{idx + 1}. {lb.hostel}</strong>
                        <span style={{color: 'var(--text-muted)'}}>{lb.items} items recycled</span>
                      </div>
                    ))}
                  </div>
                )}

                {mySwaps.length > 0 && (
                  <div className="bento-card bento-span-3" style={{padding: '24px 32px', marginTop: '16px'}}>
                    <h3 style={{fontSize: '18px', marginBottom: '16px'}}>🤝 Active Escrow Swap Proposals (Dashboard Notification)</h3>
                    {mySwaps.map((sw, i) => {
                      const peerId = sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id);
                      const isRecipient = sw.owner_id === user.user_id;
                      const isPending = (sw.status || '').toLowerCase() === 'pending';
                      return (
                        <div key={sw.id || i} style={{display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'rgba(7, 11, 16, 0.72)', borderRadius: '12px', marginBottom: '12px', alignItems: 'center', border: '1px solid var(--border-med)', flexWrap: 'wrap', gap: '12px'}}>
                          <div>
                            <strong>{sw.item}</strong>
                            <span style={{marginLeft: '8px', fontSize: '11px', padding: '2px 8px', borderRadius: '9999px', background: isRecipient ? 'var(--accent-light)' : 'var(--border-light)', color: isRecipient ? 'var(--accent)' : 'var(--text-muted)', fontWeight: '600'}}>
                              {isRecipient ? 'Incoming Offer' : 'Sent Offer'}
                            </span>
                            <p style={{fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px'}}>Peer: {sw.peer} • Meetup: {sw.meetup} ({sw.meetup_time})</p>
                            <EscrowProgressBar status={sw.status} />
                          </div>
                          <div style={{display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap'}}>
                            <span style={{background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid rgba(16, 185, 129, 0.28)', padding: '6px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '6px'}}>
                              {isPending && <span className="pulse-dot" />}
                              {sw.status}
                            </span>
                            {isPending && isRecipient && (
                              <>
                                <button className="submit-btn" style={{width: 'auto', padding: '6px 12px', fontSize: '12px'}} onClick={() => openTermsModal(sw)}>Accept</button>
                                <button className="submit-btn" style={{width: 'auto', padding: '6px 12px', fontSize: '12px', background: '#ef4444'}} onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject</button>
                              </>
                            )}
                            <button className="submit-btn btn-outline" style={{width: 'auto', padding: '6px 16px', fontSize: '13px'}} onClick={() => openChat(peerId, sw.peer)}>Open in Chat 💬</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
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
                      <div key={i} style={{padding: '20px', background: 'var(--bg-main)', border: '1px solid var(--border-med)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <span style={{background: 'var(--primary-light)', color: 'var(--primary)', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '700'}}>{sub.code}</span>
                          <h3 style={{fontSize: '18px', margin: '8px 0 4px 0'}}>{sub.name}</h3>
                          <p style={{fontSize: '13px', color: 'var(--text-muted)'}}><strong>Recommended Books:</strong> {sub.books.join(' • ')}</p>
                        </div>
                        <button className="submit-btn btn-outline" style={{width: 'auto', padding: '8px 16px', fontSize: '13px'}} onClick={() => { setSearchQuery(sub.code); setHomeTab('swap'); }}>Find in Marketplace 📦</button>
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
                  <div className="input-group" style={{ background: 'var(--border-light)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-med)' }}>
                    <label style={{color: 'var(--primary)', fontWeight: '600'}}>📸 Direct ISBN Barcode Scanner</label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <input type="text" placeholder="Or type ISBN manually" value={isbn} onChange={(e) => setIsbn(e.target.value)} className="text-input" />
                      <button type="button" onClick={startScanner} className="submit-btn" style={{ width: 'auto', whiteSpace: 'nowrap', background: '#10b981' }}>Scan Barcode</button>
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
                  <div className="item-card" style={{ marginTop: '32px', borderColor: 'rgba(16, 185, 129, 0.35)' }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px'}}>
                      <h3 style={{color: 'var(--primary)', marginBottom: '4px'}}>Appraisal Complete</h3>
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
                    <h4 style={{fontSize: '26px', margin: '12px 0 4px 0', color: '#34d399'}}>Fair Value: ₹{result.estimated_price}</h4>
                    {result.fair_range && (
                      <p style={{fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px'}}>
                        Swap Match Range: <strong style={{color: 'var(--text-dark)'}}>₹{result.fair_range.min} – ₹{result.fair_range.max}</strong>
                        {result.original_price > 0 && ` • Ref MRP: ₹${result.original_price}`}
                      </p>
                    )}
                    {result.pricing_justification && (
                      <p style={{fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px'}}>{result.pricing_justification}</p>
                    )}
                    <div className="valuation-meter">
                      <div className="valuation-meter-fill" style={{ width: `${Math.min(100, Math.max(15, result.original_price > 0 ? Math.round((Number(result.estimated_price) / Number(result.original_price)) * 100) : Math.round(Number(result.estimated_price) / 40)))}%` }} />
                    </div>
                    <div style={{borderTop: '1px solid var(--border-light)', paddingTop: '24px'}}>
                      {!listingType.includes('Giveaway') && <input type="text" placeholder="Looking for in return? (e.g. Mouse, ₹500)" value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} className="text-input" style={{ marginBottom: '24px' }} />}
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
                        <div key={item.id} className="item-card" style={{background: 'var(--surface)'}}>
                          <span className="badge-condition">{item.course_code}</span><h3 style={{fontSize: '18px'}}>{item.title}</h3><h4 style={{ margin: '8px 0', fontSize: '20px' }}>₹{item.estimated_value}</h4>
                          {item.user_id === user.user_id ? (
                            <div style={{ textAlign: 'center', padding: '8px', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '600', border: '1px solid var(--border-med)' }}>
                              Your Listing 🏷️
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
                <form onSubmit={handleLfSubmit} className="form-grid" style={{background: 'var(--bg-main)', padding: '24px', borderRadius: '16px', marginBottom: '32px'}}>
                  <div style={{display: 'flex', gap: '16px', flexWrap: 'wrap'}}>
                    <select value={lfForm.type} onChange={(e) => setLfForm({...lfForm, type: e.target.value})} className="select-input" style={{flex: 1, minWidth: '120px'}}><option>Lost</option><option>Found</option></select>
                    <input type="text" placeholder="Item Name (e.g. Calculator, ID Card)" value={lfForm.item} onChange={(e) => setLfForm({...lfForm, item: e.target.value})} className="text-input" style={{flex: 3, minWidth: '200px'}} required />
                  </div>
                  <input type="text" placeholder="Campus location (e.g. Department Lab 3)" value={lfForm.loc} onChange={(e) => setLfForm({...lfForm, loc: e.target.value})} className="text-input" required />
                  <input type="text" placeholder="Short description..." value={lfForm.desc} onChange={(e) => setLfForm({...lfForm, desc: e.target.value})} className="text-input" required />
                  <button type="submit" className="submit-btn" style={{width: 'auto', alignSelf: 'flex-start'}}>Pin to Bulletin</button>
                </form>
                <div style={{display: 'grid', gap: '12px'}}>
                  {lfFeed.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No active lost & found items.</p> : lfFeed.map(post => (
                    <div key={post.id} style={{padding: '16px', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${(post.type || '').toLowerCase() === 'lost' ? '#ef4444' : '#10b981'}`, background: 'var(--surface)', boxShadow: 'var(--shadow-subtle)', marginBottom: '12px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px'}}><h4 style={{fontSize: '16px'}}>[{(post.type || 'POST').toUpperCase()}] {post.item_name || post.item}</h4><span style={{fontSize: '12px', color: 'var(--text-muted)'}}>{(post.time || '').split(' ')[0]}</span></div>
                      <p style={{fontSize: '14px', margin: '4px 0'}}>{post.description || post.desc}</p>
                      <p style={{fontSize: '13px', color: 'var(--text-muted)'}}>📍 {post.location || post.loc} • Posted by {post.user}</p>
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
                  <div style={{marginTop: '24px', border: '1px solid var(--border-med)', borderRadius: 'var(--radius-md)', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '520px', background: 'var(--bg-main)'}}>
                    <div style={{padding: '16px', background: 'var(--primary)', color: 'white', fontWeight: '600', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span style={{fontSize: '16px'}}>Chatting with: {chatPeer.name}</span>
                      <button style={{background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '6px 12px', borderRadius: '4px'}} onClick={() => {setChatPeer(null);}}>Back to Inbox</button>
                    </div>
                    
                    <div style={{flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px'}}>
                      {chatMessages.length === 0 ? <p style={{textAlign: 'center', color: 'var(--text-muted)', margin: 'auto'}}>Send a message or check active proposal actions below.</p> : 
                        chatMessages.map((msg, i) => (
                          <div key={i} style={{maxWidth: '75%', padding: '12px 16px', borderRadius: '16px', fontSize: '14px', lineHeight: '1.5', background: msg.sender_id === user.user_id ? 'var(--primary)' : 'var(--surface)', color: msg.sender_id === user.user_id ? 'white' : 'inherit', alignSelf: msg.sender_id === user.user_id ? 'flex-end' : 'flex-start', borderBottomRightRadius: msg.sender_id === user.user_id ? '4px' : '16px', borderBottomLeftRadius: msg.sender_id === user.user_id ? '16px' : '4px', border: msg.sender_id !== user.user_id ? '1px solid var(--border-med)' : 'none', boxShadow: 'var(--shadow-subtle)'}}>
                            {msg.content}
                          </div>
                        ))
                      }
                    </div>

                    {mySwaps.filter(sw => (sw.peer_id ?? (sw.owner_id === user.user_id ? sw.sender_id : sw.owner_id)) === chatPeer.id).length > 0 && (
                      <div style={{padding: '12px 16px', background: 'var(--surface)', borderTop: '1px solid var(--border-med)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
                        <div>
                          <strong style={{fontSize: '13px', display: 'block'}}>Escrow Deal Actions</strong>
                          <span style={{fontSize: '12px', color: 'var(--text-muted)'}}>Manage meetup verification & OTP handover</span>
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
                                  <button className="submit-btn" style={{padding: '6px 12px', fontSize: '12px', background: '#ef4444', width: 'auto'}} onClick={() => { setSelectedSwapForTerms(sw); setRejectNote('Want more cash / expectations not met.'); setRejectModalOpen(true); }}>Reject Deal</button>
                                  <button className="submit-btn" style={{padding: '6px 16px', fontSize: '12px', width: 'auto'}} onClick={() => openTermsModal(sw)}>Accept Deal</button>
                                </>
                              )}
                              {statusLower === 'pending' && sw.sender_id === user.user_id && (
                                <span style={{fontSize: '13px', color: 'var(--accent)', fontWeight: '600'}}>Waiting for seller (Person A) approval...</span>
                              )}

                              {statusLower.startsWith('accepted') && sw.sender_id === user.user_id && (
                                <button className="submit-btn" style={{padding: '6px 16px', fontSize: '12px', width: 'auto', background: '#10b981'}} onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>View My 24h Meetup OTP 🔐</button>
                              )}

                              {statusLower.startsWith('accepted') && sw.owner_id === user.user_id && (
                                <button className="submit-btn" style={{padding: '6px 16px', fontSize: '12px', width: 'auto', background: '#10b981'}} onClick={() => { setSelectedSwapForTerms(sw); setOtpModalOpen(true); }}>Enter Buyer's OTP & Complete ✅</button>
                              )}

                              {statusLower.includes('completed') && (
                                <span style={{color: '#10b981', fontWeight: '600', fontSize: '13px'}}>✅ Deal Completed & Verified</span>
                              )}
                              {statusLower.includes('rejected') && (
                                <span style={{color: '#ef4444', fontWeight: '600', fontSize: '13px'}}>❌ Deal Rejected</span>
                              )}
                              {statusLower.includes('expired') && (
                                <span style={{color: '#ef4444', fontWeight: '600', fontSize: '13px'}}>⏱️ Deal Expired (24h passed)</span>
                              )}
                            </React.Fragment>
                          )})}
                        </div>
                      </div>
                    )}

                    <form onSubmit={sendMessage} style={{display: 'flex', padding: '16px', background: 'var(--surface)', borderTop: '1px solid var(--border-med)', gap: '12px'}}>
                      <input type="text" placeholder="Type a message..." value={msgInput} onChange={(e) => setMsgInput(e.target.value)} className="text-input" style={{flex: 1}} />
                      <button type="submit" className="submit-btn" style={{width: 'auto'}}>Send</button>
                    </form>
                  </div>
                ) : (
                  <div style={{marginTop: '20px'}}>
                    <h3 style={{fontSize: '16px', marginBottom: '12px'}}>Conversations & Deal Chats</h3>
                    {conversations.length === 0 ? (
                      <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">💬</div><h3>No Conversations Yet</h3><p>Go to the Marketplace and click the chat icon below any item to start a conversation.</p></div>
                    ) : (
                      <div style={{display: 'grid', gap: '8px'}}>
                        {conversations.map(conv => (
                          <div key={conv.id} onClick={() => openChat(conv.id, conv.name)} style={{padding: '16px', background: 'var(--bg-main)', border: '1px solid var(--border-med)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                              <div className="avatar" style={{width: '36px', height: '36px', fontSize: '14px'}}>{getInitials(conv.name)}</div>
                              <div>
                                <strong style={{fontSize: '15px'}}>{conv.name}</strong>
                                <p style={{fontSize: '13px', color: 'var(--text-muted)'}}>Click to open chat thread & deal negotiations</p>
                              </div>
                            </div>
                            <span>➔</span>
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
              <>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px'}}>
                  <h2>Campus Marketplace ({user.college})</h2>
                  <span className="live-metrics-pill">
                    <span className="pulse-dot" />
                    {filteredSwapFeed.length} Active Listings • ₹{filteredTotalValue}
                  </span>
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
                  <div style={{background: 'var(--primary-light)', border: '1px solid var(--primary)', padding: '16px 20px', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <span style={{fontSize: '24px'}}>📚</span>
                    <div>
                      <strong style={{color: 'var(--primary)', display: 'block', fontSize: '15px'}}>Curriculum Verification</strong>
                      <p style={{fontSize: '14px', color: 'var(--text-charcoal)'}}>{curriculumAlert}</p>
                    </div>
                  </div>
                )}

                <div className="swap-grid" style={{marginTop: 0}}>
                  {isFetching ? (<><SkeletonCard /><SkeletonCard /><SkeletonCard /></>) : filteredSwapFeed.length === 0 ? (
                    <div className="empty-state" style={{gridColumn: '1 / -1'}}><div className="empty-state-icon">📦</div><h3>No active listings match the selected filter</h3></div>
                  ) : (
                    filteredSwapFeed.map(item => (
                      <div key={item.id} className="item-card">
                        {item.listing_type.includes('Rent') && <span className="badge-condition rental-tag">For Rent</span>}
                        {item.listing_type.includes('Giveaway') && <span className="badge-condition giveaway-tag">Free / Giveaway</span>}
                        {item.listing_type.includes('Off-Campus') && <span className="badge-condition rental-tag">Off-Campus</span>}
                        {item.course_code && <span className="badge-condition" style={{marginLeft: '8px'}}>{item.course_code}</span>}
                        
                        <h3 style={{fontSize: '18px', marginBottom: '4px', marginTop: '8px'}}>{item.title}</h3>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{item.category} • {item.location || 'On-Campus'}</p>
                        
                        <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', marginTop: '12px', padding: '10px', background: 'rgba(7, 11, 16, 0.65)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)'}}>
                          <div style={{width: '24px', height: '24px', background: 'linear-gradient(135deg, #10b981, #0d9488)', borderRadius: '50%'}}></div>
                          <div style={{fontSize: '12px', lineHeight: '1.2'}}>
                            <strong style={{display: 'block', color: 'var(--text-charcoal)'}}>{item.owner}</strong>
                            <span style={{color: 'var(--text-muted)'}}>⭐ {item.owner_rating} | {item.owner_badge}</span>
                          </div>
                        </div>
                        
                        <h4 style={{ margin: '12px 0', fontSize: '20px', color: 'var(--text-dark)' }}>{item.listing_type.includes('Giveaway') ? 'Free' : `₹${item.estimated_value}`}</h4>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                          {item.user_id === user.user_id ? (
                            <div style={{ flex: 1, textAlign: 'center', padding: '10px', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '600', border: '1px solid var(--border-med)' }}>
                              Your Listing 🏷️
                            </div>
                          ) : (
                            <>
                              <button onClick={() => openTradeModal(item)} className="submit-btn" style={{ flex: 4 }}>Secure Swap</button>
                              <button onClick={() => openChat(item.owner_id ?? item.user_id, item.owner)} className="submit-btn btn-outline" style={{ flex: 1, padding: '0', display: 'flex', justifyContent: 'center', alignItems: 'center' }} title="Message Owner"><span style={{fontSize: '18px'}}>💬</span></button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
            
            {!isLoggedIn && (
               <section className="hero-banner" style={{padding: '60px 0'}}>
                 <h1 style={{fontSize: '48px', fontWeight: '800'}}>EcoSwap — Multi-Campus &amp; Peer-to-Peer Marketplace</h1>
                 <p style={{fontSize: '18px', color: 'var(--text-muted)', marginTop: '12px'}}>Swap textbooks, lab gear, electronics, clothes, and everyday items across campus with Eco-Credits &amp; OTP verification.</p>
                 <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '36px' }}>
                   <button className="submit-btn" style={{width: 'auto', padding: '16px 36px', borderRadius: '9999px'}} onClick={() => setCurrentPage('login')}>Student Login</button>
                 </div>
               </section>
            )}
            </div>
          </div>
        )}

        {isLoggedIn && (
          <nav
            aria-label="Primary Mobile Navigation"
            className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#070b10]/92 backdrop-blur-2xl border-t border-white/10 shadow-[0_-10px_32px_rgba(0,0,0,0.65)]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="h-16 flex items-center justify-around px-1">
              <button
                type="button"
                onClick={() => switchTab('dashboard')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Home className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-semibold truncate whitespace-nowrap max-w-full">
                  Dashboard
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('swap')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'swap' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShoppingBag className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-semibold truncate whitespace-nowrap max-w-full">
                  Marketplace
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('sell')}
                className="flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full"
              >
                <span
                  className={`flex items-center justify-center w-10 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 transition-transform active:scale-95 ${
                    homeTab === 'sell' ? 'ring-2 ring-emerald-300/70' : ''
                  }`}
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </span>
                <span
                  className={`text-[11px] leading-tight font-semibold truncate whitespace-nowrap max-w-full ${
                    homeTab === 'sell' ? 'text-emerald-300' : 'text-slate-300'
                  }`}
                >
                  List Item
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('messages')}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'messages' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-tight font-semibold truncate whitespace-nowrap max-w-full">
                  Chats
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('askai')}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 h-full transition-colors ${
                  homeTab === 'askai' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <span className="text-[11px] leading-tight font-semibold truncate whitespace-nowrap max-w-full">
                  Ask AI
                </span>
              </button>
            </div>
          </nav>
        )}

        {isLoggedIn && moreDrawerOpen && (
          <div
            className="fixed inset-0 z-[1100] md:hidden bg-black/70 backdrop-blur-sm flex items-end"
            onClick={() => setMoreDrawerOpen(false)}
          >
            <div
              className="w-full rounded-t-3xl border-t border-white/15 bg-[#0b1218] p-5 pb-8 space-y-3 shadow-2xl"
              style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-base font-bold text-slate-100">Campus Utilities &amp; More</h3>
                <button
                  type="button"
                  onClick={() => setMoreDrawerOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 text-slate-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => switchTab('academics')}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Academics</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('bundles')}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <Package className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Bundles</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('lostfound')}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <Search className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Lost &amp; Found</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setHistoryModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <History className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>History ({swapHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setProfileModalOpen(true); }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <Settings className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMoreDrawerOpen(false); setCurrentPage('about'); }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-left text-sm font-semibold text-slate-200 hover:border-emerald-400/40"
                >
                  <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>About</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SWAP HISTORY MODAL */}
        {historyModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', margin: 0, background: 'var(--surface-elevated)' }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                <h2>📜 Completed Swap History</h2>
                <button className="submit-btn btn-outline" style={{width: 'auto', padding: '4px 10px'}} onClick={() => setHistoryModalOpen(false)}>Close</button>
              </div>
              <p style={{color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px'}}>All verified successful trades and handovers completed on campus.</p>
              {swapHistory.length === 0 ? (
                <div className="empty-state" style={{padding: '30px'}}><div className="empty-state-icon">📦</div><h3>No Completed Swaps Yet</h3><p>Complete a verified escrow handover to build your swap history.</p></div>
              ) : (
                <div style={{display: 'grid', gap: '12px'}}>
                  {swapHistory.map((h, i) => (
                    <div key={i} style={{padding: '16px', background: 'var(--bg-main)', border: '1px solid var(--border-med)', borderRadius: 'var(--radius-sm)'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '6px'}}>
                        <strong>{h.item}</strong>
                        <span style={{color: (h.status || '').toLowerCase().includes('completed') ? '#10b981' : (h.status || '').toLowerCase().includes('rejected') ? '#ef4444' : 'var(--primary)', fontWeight: '600', fontSize: '12px'}}>{h.status || 'Verified ✅'}</span>
                      </div>
                      <p style={{fontSize: '13px', color: 'var(--text-muted)', margin: '2px 0'}}>Partner: {h.peer} • Meetup: {h.meetup} ({h.meetup_time})</p>
                      <span style={{fontSize: '11px', color: 'var(--text-light)'}}>{h.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE SEMESTER UPDATE MODAL */}
        {profileModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '440px', margin: 0, background: 'var(--surface-elevated)' }}>
              <h2>⚙️ Update Academic Profile</h2>
              <p style={{color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px'}}>Update your semester every 6 months to sync curriculum and book recommendations.</p>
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
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', margin: 0, background: 'var(--surface-elevated)' }}>
              <div style={{background: 'var(--primary-light)', color: 'var(--primary)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', fontWeight: '600'}}>🔒 Escrow Protection: Verify at meetup.</div>
              <h2 style={{marginBottom: '8px'}}>Trade Equalizer & Meetup Scheduler</h2>
              <p style={{color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px'}}>Target: <strong>{targetItem.title}</strong> (₹{targetItem.estimated_value})</p>
              
              <h4 style={{fontSize: '14px', marginBottom: '12px'}}>1. Bundle Your Items</h4>
              <div style={{ display: 'grid', gap: '8px', marginBottom: '24px', maxHeight: '180px', overflowY: 'auto' }}>
                {myInventory.map(item => (
                  <label key={item.id} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', background: 'var(--bg-main)', border: '1px solid var(--border-med)', borderRadius: 'var(--radius-sm)' }}>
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
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', margin: 0, background: 'var(--surface-elevated)' }}>
              <h2 style={{marginBottom: '12px'}}>📜 Campus Escrow Terms & Conditions (24h Handover)</h2>
              <div style={{background: 'var(--bg-main)', padding: '16px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6', color: 'var(--text-charcoal)', marginBottom: '20px', maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-med)'}}>
                <p><strong>1. Final Sale / Final Swap:</strong> Once an escrow swap deal is accepted, verified via OTP within 24 hours, and completed at the meetup zone, items are <strong>non-returnable and non-refundable</strong>.</p>
                <p style={{marginTop: '8px'}}><strong>2. 24-Hour Expiry Window:</strong> The meetup and verification OTP must be completed within 24 hours of deal acceptance, or the deal automatically expires.</p>
                <p style={{marginTop: '8px'}}><strong>3. Zero Ghosting Policy:</strong> Failure to show up at the scheduled meetup results in an automatic campus rating penalty and Eco-Credit deduction.</p>
              </div>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer', fontSize: '14px'}}>
                <input type="checkbox" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)} style={{width: '18px', height: '18px'}} />
                <span>I agree to the strict Campus Terms & Conditions</span>
              </label>
              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setTermsModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={handleAcceptTermsAndGenerateOTP} className="submit-btn" style={{flex: 2}} disabled={!agreedTerms}>Accept & Send 24h OTP to Buyer</button>
              </div>
            </div>
          </div>
        )}

        {rejectModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', margin: 0, background: 'var(--surface-elevated)' }}>
              <h2 style={{marginBottom: '12px', color: '#ef4444'}}>❌ Reject Swap Offer</h2>
              <p style={{color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px'}}>Provide a note explaining why the offer was rejected.</p>
              <textarea value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className="text-input" style={{height: '100px', marginBottom: '20px'}} placeholder="e.g., I want to swap it for more money or item expectations were not met." />
              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setRejectModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Cancel</button>
                <button onClick={handleRejectSwapSubmit} className="submit-btn" style={{flex: 2, background: '#ef4444'}}>Confirm Rejection</button>
              </div>
            </div>
          </div>
        )}

        {otpModalOpen && selectedSwapForTerms && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(2, 6, 12, 0.78)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '90%', maxWidth: '420px', textAlign: 'center', margin: 0, background: 'var(--surface-elevated)' }}>
              <span style={{fontSize: '40px'}}>🔐</span>
              <h2 style={{margin: '12px 0 8px 0'}}>24-Hour Meetup Handover OTP</h2>
              <p style={{color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px'}}>
                {selectedSwapForTerms.sender_id === user.user_id 
                  ? "You (Buyer) received this secure OTP. Meet the seller at the scheduled time/spot, inspect the item, and give this code to the seller to complete the trade." 
                  : "Enter the 4-digit OTP provided by the buyer after physical inspection to complete and close the deal."}
              </p>
              
              {selectedSwapForTerms.sender_id === user.user_id && selectedSwapForTerms.otp && (
                <div style={{background: 'var(--primary-light)', padding: '16px', borderRadius: '12px', fontSize: '28px', fontWeight: '800', letterSpacing: '6px', color: 'var(--primary)', marginBottom: '20px'}}>
                  {selectedSwapForTerms.otp}
                </div>
              )}

              {selectedSwapForTerms.owner_id === user.user_id && (
                <input type="text" placeholder="Enter Buyer's OTP" value={inputOtp} onChange={(e) => setInputOtp(e.target.value)} className="text-input" style={{textAlign: 'center', fontSize: '18px', letterSpacing: '4px', marginBottom: '20px'}} maxLength={4} />
              )}

              <div style={{display: 'flex', gap: '12px'}}>
                <button onClick={() => setOtpModalOpen(false)} className="submit-btn btn-outline" style={{flex: 1}}>Close</button>
                {selectedSwapForTerms.owner_id === user.user_id && (
                  <button onClick={verifyAndCompleteSwap} className="submit-btn" style={{flex: 2}}>Verify & Close Deal</button>
                )}
              </div>
            </div>
          </div>
        )}

        {currentPage === 'about' && (
          <div className="card" style={{ textAlign: 'center', padding: '64px 32px', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{fontSize: '32px', marginBottom: '16px', fontWeight: '800'}}>About EcoSwap</h1>
            <p style={{ fontSize: '16px', color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '24px' }}>
              Eco Swap is a multi-campus circular economy platform that connects students based on their specific college campus, 
              course, and semester curriculum, providing automated semester book bundling, ghost-listing 30-day expiration protection, and zero-cash peer exchanges.
            </p>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--primary)' }}>⚙️ System Architecture & Stack</h3>
              <img src="/architecture.jpeg" alt="EcoSwap System Architecture" style={{ width: '100%', borderRadius: '12px', border: '1px solid var(--border-med)', boxShadow: 'var(--shadow-subtle)' }} />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--primary)' }}>🤝 Student Community & Peer Exchange</h3>
              <img src="/community.jpeg" alt="Students exchanging books" style={{ width: '100%', borderRadius: '12px', border: '1px solid var(--border-med)', boxShadow: 'var(--shadow-subtle)' }} />
            </div>

            <div style={{ marginTop: '24px', padding: '24px', background: 'var(--bg-main)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-med)', textAlign: 'left' }}>
              <h3 style={{fontSize: '14px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '1px'}}>Project Details</h3>
              <p style={{marginBottom: '8px', fontSize: '14px'}}><strong>Developer:</strong> Vinaykumar</p>
              <p style={{marginBottom: '8px', fontSize: '14px'}}><strong>Institution:</strong> GNDEC Bidar</p>
              <p style={{fontSize: '14px', marginBottom: '16px'}}><strong>Tech Stack:</strong> React, FastAPI, SQLite, Google GenAI (Gemini)</p>
              <button
                type="button"
                onClick={() => setPosterModalOpen(true)}
                className="submit-btn btn-outline"
                style={{ width: 'auto', padding: '8px 18px', fontSize: '13px' }}
              >
                🖼️ Project Poster
              </button>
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
            
            <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', cursor: 'pointer', color: 'var(--primary)', fontWeight: '600' }} onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? "New student? Register here." : "Already have an account? Log in."}
            </p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Copyright © 2026 Eco Swap Marketplace. All rights reserved.</p>
        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: '600', color: 'var(--text-charcoal)' }}>Built by Vinaykumar | GNDEC Bidar</span>
          <button
            type="button"
            onClick={() => setPosterModalOpen(true)}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 bg-transparent border-0 cursor-pointer"
          >
            Project Poster
          </button>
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