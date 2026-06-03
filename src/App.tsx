import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Sparkles, Calendar, ShoppingCart, User, Globe, MapPin, 
  Send, Phone, HelpCircle, Star, Heart, ArrowRight, ShieldCheck, 
  Trash2, X, Plus, Minus, Search, Filter, Bell, MessageSquare, 
  Smartphone, Eye, Award, CheckCircle2, ChevronRight, Mail, LogIn, LogOut, ChevronDown, Video 
} from 'lucide-react';
import { googleSignIn, logout, initAuth, getAccessToken } from './utils/workspaceAuth';
import { uiTranslations, languageNames } from './data/translations';
import { menuItems } from './data/menuData';
import { Language, MenuItem, CartItem, Reservation, Review } from './types';

export default function App() {
  const [currentLang, setCurrentLang] = useState<Language>('fr');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  
  // Workspace Auth
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  
  // Workspace API results
  const [contacts, setContacts] = useState<any[]>([]);
  const [chatSpaces, setChatSpaces] = useState<any[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState<boolean>(false);
  const [workspaceSuccessMessage, setWorkspaceSuccessMessage] = useState<string>('');
  const [workspaceErrorMessage, setWorkspaceErrorMessage] = useState<string>('');

  // Cart & Orders
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [isCheckoutSuccess, setIsCheckoutSuccess] = useState<boolean>(false);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(350); // Initial welcome points

  // Reservation Form
  const [reserveName, setReserveName] = useState<string>('');
  const [reserveEmail, setReserveEmail] = useState<string>('');
  const [reservePhone, setReservePhone] = useState<string>('');
  const [reserveDate, setReserveDate] = useState<string>('2026-06-04');
  const [reserveTime, setReserveTime] = useState<string>('19:30');
  const [reserveGuests, setReserveGuests] = useState<number>(2);
  const [selectedTableType, setSelectedTableType] = useState<string>('premium-window');
  const [reserveSpecial, setReserveSpecial] = useState<string>('');
  const [isReservationSuccess, setIsReservationSuccess] = useState<boolean>(false);
  const [confirmedReservationCode, setConfirmedReservationCode] = useState<string>('');

  // Chatbot Assistant
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant', text: string}>>([
    { role: 'assistant', text: "Sawasdee kup! 🙏 Welcome to THE FAMILY digital matrix. I am SIRI-bot 5.0, your neural concierge. How may I serve you tonight?" }
  ]);
  const [isChatTyping, setIsChatTyping] = useState<boolean>(false);

  // Hidden Dish Details State
  const [revealedDishes, setRevealedDishes] = useState<{ [key: string]: boolean }>({});

  // Hero slideshow auto animation
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const heroSlides = [
    {
      img: 'https://images.unsplash.com/photo-1542468798-8ecdd21ec8c8?auto=format&fit=crop&w=1600&q=80',
      title: 'Wat Arun Dawn Silhouette',
      caption: 'The Spiritual Heart of Bangkok'
    },
    {
      img: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80',
      title: 'Mama Siris Culinary Space',
      caption: 'Where Tradition Meets Gastronomy'
    },
    {
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80',
      title: 'Elite 5-Star Ambiance',
      caption: 'Sophisticated Hospitality'
    }
  ];

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(slideTimer);
  }, []);

  // Menu Search & Filter
  const [menuSearch, setMenuSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dietFilters, setDietFilters] = useState({
    spicy: false,
    vegetarian: false,
    vegan: false,
    glutenFree: false,
  });

  // Notifications State
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<Array<{id: number, text: { [key in Language]: string }, time: string}>>([
    { id: 1, text: { fr: "✨ Promotion Gold: -20% sur le Curry Vert ce soir !", en: "✨ Gold Promo: -20% off Green Curry tonight!", th: "โปรโมชั่นโกลด์: ลด 20% แกงเขียวหวานคืนนี้!", de: "-20% auf grünes Curry heute Abend!", es: "¡-20% en Curry Verde esta noche!", it: "-20% sul Curry Verde stasera!", pt: "-20% no Caril Verde esta noite!", zh: "今晚青咖喱特惠20%优惠！", ja: "今夜、グリーンカレーが20%オフ！", ko: "오늘 밤 그린 카레 20% 특별 할인!" }, time: "5m" },
    { id: 2, text: { fr: "🏮 Nouvel An thaï: Soirée buffet VIP le 15 Avril", en: "🏮 Thai New Year: VIP buffet evening on April 15", th: "สงกรานต์: บุฟเฟต์วีไอพีวันที่ 15 เมษายน", de: "Thailändisches Neujahr: VIP-Buffet am 15. April", es: "Año nuevo tailandés: buffet VIP el 15 de abril", it: "Capodanno tailandese: buffet VIP il 15 aprile", pt: "Ano Novo Tailandês: Buffet VIP em 15 de Abril", zh: "泼水节：4月15日VIP豪华自助晚宴", ja: "ソンクラーン：4月15日VIPビュッフェナイト", ko: "태국 설날: 4월 15일 VIP 뷔페 파티 예고" }, time: "1h" }
  ]);

  // Handle Workspace login & token recovery
  useEffect(() => {
    initAuth(
      (user, token) => {
        setGoogleUser(user);
        setAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setAccessToken(null);
      }
    );
  }, []);

  const handleGoogleLogin = async () => {
    setIsAuthLoading(true);
    setWorkspaceSuccessMessage('');
    setWorkspaceErrorMessage('');
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setAccessToken(result.accessToken);
        setWorkspaceSuccessMessage('Google Workspace successfully connected! 🚀');
        // Fetch contacts & chat spaces immediately on sign-in
        fetchContacts(result.accessToken);
        fetchChatSpaces(result.accessToken);
      }
    } catch (err: any) {
      setWorkspaceErrorMessage('OAuth Connection Failed: ' + err.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logout();
    setGoogleUser(null);
    setAccessToken(null);
    setContacts([]);
    setChatSpaces([]);
    setWorkspaceSuccessMessage('Disconnected from Google services.');
  };

  // Google Contacts API (People API)
  const fetchContacts = async (tokenString?: string) => {
    const activeToken = tokenString || accessToken;
    if (!activeToken) return;
    setIsWorkspaceLoading(true);
    try {
      const res = await fetch('https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers&pageSize=50', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (data.connections) {
        const parsed = data.connections.map((c: any) => {
          const name = c.names?.[0]?.displayName || 'Contact sans nom';
          const email = c.emailAddresses?.[0]?.value || '';
          const phone = c.phoneNumbers?.[0]?.value || '';
          return { name, email, phone };
        }).filter((item: any) => item.email || item.phone);
        setContacts(parsed);
      }
    } catch (err) {
      console.error('Error fetching Google Contacts:', err);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  // Save THE FAMILY to User's Google Contacts
  const handleSaveRestaurantToContacts = async () => {
    if (!accessToken) {
      setWorkspaceErrorMessage('Please connect your Google Workspace account first!');
      return;
    }
    const confirmed = window.confirm("Save 'THE FAMILY Restaurant' to your Google Contacts list?");
    if (!confirmed) return;

    setIsWorkspaceLoading(true);
    try {
      const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          names: [{ givenName: "THE FAMILY", familyName: "Restaurant Bangkok" }],
          phoneNumbers: [{ value: "+66 95 896 0395", type: "work" }],
          emailAddresses: [{ value: "thefamilybangkok@gmail.com", type: "work" }],
          urls: [{ value: "https://thefamilybangkok.com", type: "work" }],
          addresses: [{
            streetAddress: "1/6 Prachathipatai Road, Phra Nakhon",
            city: "Bangkok",
            country: "Thaïlande",
            type: "work"
          }],
          organizations: [{ name: "THE FAMILY Premium Thai", title: "Luxury Culinary Spot" }]
        })
      });
      if (res.ok) {
        setWorkspaceSuccessMessage("THE FAMILY Bangkok has been successfully appended to your personal Google Contacts! 📱");
      } else {
        const errData = await res.json();
        setWorkspaceErrorMessage("Failed to create contact: " + (errData.error?.message || res.statusText));
      }
    } catch (err: any) {
      setWorkspaceErrorMessage("Error writing contact: " + err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  // Google Chat API - List Spaces
  const fetchChatSpaces = async (tokenString?: string) => {
    const activeToken = tokenString || accessToken;
    if (!activeToken) return;
    try {
      const res = await fetch('https://chat.googleapis.com/v1/spaces', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (data.spaces) {
        setChatSpaces(data.spaces);
        if (data.spaces.length > 0) {
          setSelectedSpace(data.spaces[0].name);
        }
      }
    } catch (err) {
      console.error('Error fetching chat spaces:', err);
    }
  };

  // Google Chat API - Broadcast Booking/Order update
  const handleBroadcastToGoogleChat = async (messageText: string) => {
    if (!accessToken) {
      setWorkspaceErrorMessage('Chat broadcasting requires active Google authentication.');
      return;
    }
    if (!selectedSpace) {
      setWorkspaceErrorMessage('No Google Chat space selected.');
      return;
    }

    setIsWorkspaceLoading(true);
    try {
      const res = await fetch(`https://chat.googleapis.com/v1/${selectedSpace}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: messageText })
      });
      if (res.ok) {
        setWorkspaceSuccessMessage("Successfully broadcasted live status to your Google Chat workspace space ! 💬");
      } else {
        const errData = await res.json();
        setWorkspaceErrorMessage("Chat post error: " + (errData.error?.message || res.statusText));
      }
    } catch (err: any) {
      setWorkspaceErrorMessage("Error writing to Chat API: " + err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  // Gmail API - Send luxurious confirmation ticket
  const handleSendGmailConfirmation = async (subject: string, htmlContent: string) => {
    if (!accessToken || !googleUser) {
      setWorkspaceErrorMessage('Gmail confirmation dispatch aborted: Not connected.');
      return;
    }
    setIsWorkspaceLoading(true);
    try {
      // Craft Base64 RFC 2822 email format reliably
      const rawMsg = [
        `To: ${googleUser.email}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset="UTF-8"',
        '',
        htmlContent
      ].join('\n');

      const encodedMessage = btoa(unescape(encodeURIComponent(rawMsg)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ raw: encodedMessage })
      });

      if (res.ok) {
        setWorkspaceSuccessMessage(`Sent digital luxury ticket to your Google Inbox: ${googleUser.email} 📬`);
      } else {
        const errData = await res.json();
        setWorkspaceErrorMessage("Gmail dispatch failure: " + (errData.error?.message || res.statusText));
      }
    } catch (e: any) {
      setWorkspaceErrorMessage("Gmail error: " + e.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleAutofillFromContact = (con: any) => {
    if (con.name) setReserveName(con.name);
    if (con.email) setReserveEmail(con.email);
    if (con.phone) setReservePhone(con.phone);
    setWorkspaceSuccessMessage(`Autofilled with contact: ${con.name} ✨`);
  };

  // AI Concierge Chatbot Integration
  const handleChatSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatTyping(true);

    try {
      // Format chat history for context
      const historyLog = chatMessages.map(m => ({
        role: m.role,
        text: m.text
      }));

      // Call our secure server-side proxy
      const response = await fetch('/api/chat-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userMsg,
          history: historyLog
        })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'assistant', text: data.text || "I apologize, my quantum synaptic link failed. Please repeat your query." }]);
    } catch (err) {
      console.error("AI Assistant Error:", err);
      setChatMessages(prev => [...prev, { role: 'assistant', text: "✨ [Futuristic SIRI-bot - Offline Mode] Sawasdee kup! It seems my neural server is busy, but we are open daily and our signature Royal Pad Thai (380฿) is divine!" }]);
    } finally {
      setIsChatTyping(false);
    }
  };

  // Handle Reservation
  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reserveName || !reserveEmail || !reservePhone) {
      alert("Veuillez remplir les informations obligatoires.");
      return;
    }
    const ticketCode = 'TF-' + Math.floor(100000 + Math.random() * 900000);
    setConfirmedReservationCode(ticketCode);
    setIsReservationSuccess(true);
    setLoyaltyPoints(prev => prev + 100); // Earn points for reserving

    // Construct magnificent HTML email body
    const emailSubject = `🌿 THE FAMILY Bangkok - Your Premium reservation: ${ticketCode}`;
    const emailHtmlBody = `
      <div style="background-color: #F8F5EE; color: #374A38; font-family: sans-serif; padding: 40px; border-radius: 12px; border: 3px solid #D8BC7B; max-width: 600px; margin: auto;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2F4A2F; margin: 0; font-size: 28px; letter-spacing: 2px;">THE FAMILY</h1>
          <p style="color: #D8BC7B; font-weight: bold; margin: 5px 0 0 0; text-transform: uppercase;">L'authenticité de la Thaïlande dans chaque assiette</p>
        </div>
        <div style="background-color: #ffffff; border-radius: 8px; padding: 25px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); margin-bottom: 25px;">
          <h2 style="color: #2F4A2F; margin-top: 0; font-size: 20px; border-bottom: 1px solid #E9E1D2; padding-bottom: 10px;">Ticket de Réservation VIP</h2>
          <div style="margin: 20px 0;">
            <p style="margin: 8px 0;"><strong>Code Unique :</strong> <span style="background-color: #2F4A2F; color: #D8BC7B; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-family: monospace;">${ticketCode}</span></p>
            <p style="margin: 8px 0;"><strong>Client :</strong> ${reserveName}</p>
            <p style="margin: 8px 0;"><strong>Date :</strong> ${reserveDate}</p>
            <p style="margin: 8px 0;"><strong>Heure :</strong> ${reserveTime}</p>
            <p style="margin: 8px 0;"><strong>Nombre d'invités :</strong> ${reserveGuests} Personnes</p>
            <p style="margin: 8px 0;"><strong>Seating Premium :</strong> ${selectedTableType === 'premium-window' ? 'Table prestige avec vue' : 'Salon Lotus d’Or'}</p>
          </div>
        </div>
        <div style="text-align: center; color: #6E7B5C; font-size: 13px;">
          <p>📍 1/6 Prachathipatai Road, Phra Nakhon, Bangkok, Thaïlande</p>
          <p>📞 +66 95 896 0395 | ⭐ Note google: 4,8/5</p>
        </div>
      </div>
    `;

    // Dispatch real Gmail message if access token exists
    if (accessToken) {
      handleSendGmailConfirmation(emailSubject, emailHtmlBody);
      // Post to Google Chat
      handleBroadcastToGoogleChat(`🏮 *Nouvelle Réservation VIP* 🏮\n\nNom: ${reserveName}\nDate: ${reserveDate} - ${reserveTime}\nInvités: ${reserveGuests} \nCode Ticket: *${ticketCode}*\nSeating: ${selectedTableType}`);
    }
  };

  // Add to Cart
  const handleAddToCart = (dish: MenuItem) => {
    setCart(prev => {
      const exists = prev.find(item => item.menuItem.id === dish.id);
      if (exists) {
        return prev.map(item => item.menuItem.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { menuItem: dish, quantity: 1 }];
    });
  };

  // Quantity controllers
  const handleUpdateQuantity = (dishId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.menuItem.id !== dishId));
      return;
    }
    setCart(prev => prev.map(item => item.menuItem.id === dishId ? { ...item, quantity } : item));
  };

  // Checkout order
  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const finalBill = cartTotal + 45; // including express box Delivery (45 Thb)
    setIsCheckoutSuccess(true);
    const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
    setLoyaltyPoints(prev => prev + Math.floor(cartTotal / 10)); // 10% cashpoint loyalty back
    
    // Construct rich email layout for receipt
    const orderDetailsList = cart.map(item => `
      <tr style="border-bottom: 1px solid #E9E1D2;">
        <td style="padding: 10px 0;">${item.menuItem.name[currentLang]}</td>
        <td style="padding: 10px 0; text-align: center;">x${item.quantity}</td>
        <td style="padding: 10px 0; text-align: right;">${item.menuItem.price * item.quantity}฿</td>
      </tr>
    `).join('');

    const emailSubject = `🥡 THE FAMILY Bangkok - Order Confirmed ${orderId}`;
    const emailHtmlBody = `
      <div style="background-color: #F8F5EE; color: #374A38; font-family: sans-serif; padding: 40px; border-radius: 12px; border: 3px solid #D8BC7B; max-width: 600px; margin: auto;">
        <div style="text-align: center; margin-bottom: 25px;">
          <h1 style="color: #2F4A2F; margin: 0; font-size: 26px;">THE FAMILY</h1>
          <p style="color: #6E7B5C; margin: 5px 0 0 0;">Commande Authentique Thaïlandaise</p>
        </div>
        <div style="background-color: #ffffff; border-radius: 8px; padding: 25px; box-shadow: 0 4px 6px rgba(0,0,0,0.01);">
          <h3>Reçu Fiscal de la Commande #${orderId}</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="border-bottom: 2px solid #2F4A2F; color: #2F4A2F;">
                <th style="padding: 10px 0; text-align: left;">Plat</th>
                <th style="padding: 10px 0; text-align: center;">Qté</th>
                <th style="padding: 10px 0; text-align: right;">Prix</th>
              </tr>
            </thead>
            <tbody>
              ${orderDetailsList}
            </tbody>
          </table>
          <div style="margin-top: 25px; border-top: 2px solid #E9E1D2; padding-top: 15px; font-weight: bold; font-size: 16px; color: #2F4A2F;">
            <p style="text-align: right; margin: 5px 0;">Total Plats: ${cartTotal}฿</p>
            <p style="text-align: right; margin: 5px 0;">Frais Livraison: 45฿</p>
            <p style="text-align: right; margin: 5px 0; color: #D8BC7B; font-size: 18px;">Total Payé: ${finalBill}฿</p>
          </div>
        </div>
        <p style="text-align: center; font-size: 12px; color: #6E7B5C; margin-top: 30px;">Merci pour votre confiance culinaire ! Mama Siri s'active déjà en cuisine.</p>
      </div>
    `;

    if (accessToken) {
      handleSendGmailConfirmation(emailSubject, emailHtmlBody);
      handleBroadcastToGoogleChat(`🥡 *Nouvelle Commande Recours* 🥡\n\nID Commande: ${orderId}\nTotal: ${finalBill}฿\nPlats: ${cart.map(c => `${c.menuItem.name['en']} (x${c.quantity})`).join(', ')}`);
    }

    setCart([]);
  };

  // Helpers for calculations
  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);
  }, [cart]);

  // Filters calculation
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(dish => {
      // search filter
      const matchSearch = String(dish.name[currentLang]).toLowerCase().includes(menuSearch.toLowerCase()) || 
                          String(dish.description[currentLang]).toLowerCase().includes(menuSearch.toLowerCase());
      if (!matchSearch) return false;

      // category filter
      if (selectedCategory !== 'all' && dish.category !== selectedCategory) return false;

      // diet filters
      if (dietFilters.spicy && !dish.spicy) return false;
      if (dietFilters.vegetarian && !dish.vegetarian) return false;
      if (dietFilters.vegan && !dish.vegan) return false;
      if (dietFilters.glutenFree && !dish.glutenFree) return false;

      return true;
    });
  }, [menuSearch, selectedCategory, dietFilters, currentLang]);

  // Toggle Hidden Description on individual foods
  const toggleDishDetail = (dishId: string) => {
    setRevealedDishes(prev => ({
      ...prev,
      [dishId]: !prev[dishId]
    }));
  };

  const getLoyaltyTier = (points: number) => {
    if (points >= 1000) return { name: 'Platinum VIP', color: 'text-stone-300 bg-stone-900 border-stone-200' };
    if (points >= 600) return { name: 'Gold Member', color: 'text-[#D8BC7B] bg-amber-950/20 border-[#D8BC7B]' };
    if (points >= 300) return { name: 'Silver Member', color: 'text-zinc-400 bg-zinc-850/20 border-zinc-500' };
    return { name: 'Bronze Member', color: 'text-amber-700 bg-amber-900/5 border-amber-800' };
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'bg-[#0D110D] text-[#ECEFE9]' : 'bg-[#F8F5EE] text-[#374A38]'}`}>
      
      {/* BACKGROUND GRAPHIC ORNAMENTS (Champagne Gold Lotus & Tropical Leaves) */}
      <div className="absolute top-44 left-5 w-72 h-72 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format')] bg-cover opacity-[0.06] rounded-full filter blur-xl pointer-events-none"></div>
      <div className="absolute top-1/2 right-5 w-80 h-80 bg-[url('https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format')] bg-cover opacity-[0.06] rounded-full filter blur-xl pointer-events-none"></div>

      {/* FLOATING ACTION HUD / BAR */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 shadow-2xl">
        <a href="https://wa.me/66958960395" target="_blank" rel="noopener noreferrer" id="float_whatsapp" className="w-14 h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg" title="WhatsApp Booking">
          <Phone className="w-6 h-6 rotate-90" />
        </a>
        <button onClick={() => { setActiveTab('reservation'); }} id="float_book" className="w-14 h-14 bg-[#2F4A2F] border border-[#D8BC7B] hover:bg-[#3d5f3d] text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg" title="Book Table">
          <Calendar className="w-6 h-6 text-[#D8BC7B]" />
        </button>
        <button onClick={() => { setActiveTab('ordering'); }} id="float_cart" className="w-14 h-14 bg-[#D8BC7B] hover:bg-[#e4cd96] text-black rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg relative" title="Order Food">
          <ShoppingCart className="w-6 h-6" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
              {cart.reduce((a, b) => a + b.quantity, 0)}
            </span>
          )}
        </button>
        <button onClick={() => setIsChatOpen(prev => !prev)} id="float_ai_chat" className="w-14 h-14 bg-gradient-to-tr from-[#2F4A2F] to-[#6E7B5C] border-2 border-[#D8BC7B] text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-gold animate-pulse" title="SIRI-bot VIP Concierge">
          <MessageSquare className="w-6 h-6 text-[#D8BC7B]" />
        </button>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} id="float_top" className="w-10 h-10 bg-black/40 text-white rounded-full flex items-center justify-center hover:bg-black/60 transition-colors" title="Back to Top">
          <ArrowRight className="w-5 h-5 -rotate-90" />
        </button>
      </div>

      {/* HEADER HUD BAR */}
      <header className="sticky top-0 z-40 backdrop-blur-md shadow-sm border-b border-[#E9E1D2]/20 bg-[#2F4A2F]/95 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-full border border-[#D8BC7B] flex items-center justify-center bg-gradient-to-tr from-amber-950 to-[#2F4A2F]">
              <Sparkles className="w-5 h-5 text-[#D8BC7B]" />
            </div>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-widest text-shadow-gold flex items-center gap-2">
                THE FAMILY <span className="text-[#D8BC7B] text-xs font-mono font-light border border-[#D8BC7B] px-1.5 py-0.5 rounded ml-1 animate-pulse">5★</span>
              </h1>
              <p className="text-[9px] uppercase tracking-wider text-stone-300 font-mono -mt-1 hidden sm:block">Bangkok Premium Heritage</p>
            </div>
          </div>

          {/* Desktop Navigation Link Tabs */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            <button onClick={() => setActiveTab('home')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'home' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Accueil</button>
            <button onClick={() => setActiveTab('history')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'history' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Notre Histoire</button>
            <button onClick={() => setActiveTab('menu')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'menu' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Menu</button>
            <button onClick={() => setActiveTab('reservation')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'reservation' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Réservations</button>
            <button onClick={() => setActiveTab('ordering')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'ordering' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Commande</button>
            <button onClick={() => setActiveTab('workspace')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'workspace' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Workspace Link</button>
            <button onClick={() => setActiveTab('community')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'community' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>Avis & Médias</button>
            <button onClick={() => setActiveTab('faq')} className={`px-3 py-2 rounded-md transition-colors ${activeTab === 'faq' ? 'text-[#D8BC7B] bg-white/5' : 'hover:text-[#D8BC7B]'}`}>FAQ</button>
          </nav>

          {/* Right Control Panels (Language, Theme, Notification Bell, User profile) */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Language Selector */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 bg-black/20 hover:bg-black/35 px-2 py-1.5 rounded text-xs tracking-wider transition-colors">
                <Globe className="w-3.5 h-3.5 text-[#D8BC7B]" />
                <span className="uppercase">{currentLang}</span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>
              <div className="absolute right-0 mt-1 w-40 bg-zinc-900 border border-zinc-800 rounded shadow-2xl py-1 hidden group-hover:block z-50 animate-fadeIn text-sm">
                {Object.entries(languageNames).map(([code, name]) => (
                  <button 
                    key={code}
                    onClick={() => { setCurrentLang(code as Language); }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-[#2F4A2F] hover:text-[#D8BC7B] transition-colors text-xs text-stone-200 flex justify-between items-center ${currentLang === code ? 'text-[#D8BC7B] font-bold' : ''}`}
                  >
                    <span>{name}</span>
                    <span className="uppercase text-stone-500 text-[9px]">{code}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dark & Light Modern Mode Toggle */}
            <button 
              onClick={() => setIsDarkMode(prev => !prev)} 
              className="p-2 rounded hover:bg-black/25 text-stone-300 hover:text-white transition-colors" 
              title={uiTranslations.modeClairSombre[currentLang]}
            >
              <Smartphone className={`w-4 h-4 ${isDarkMode ? 'text-yellow-400 animate-spin-slow' : 'text-stone-400'}`} />
            </button>

            {/* Premium Smart Notification Bell */}
            <div className="relative">
              <button onClick={() => setShowNotifications(prev => !prev)} className="p-2 rounded hover:bg-black/25 text-stone-300 hover:text-white transition-all relative">
                <Bell className="w-4.5 h-4.5 text-[#D8BC7B]" />
                <span className="absolute top-1 right-1 bg-red-600 w-2 h-2 rounded-full animate-ping"></span>
                <span className="absolute top-1 right-1 bg-red-600 w-2 h-2 rounded-full"></span>
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-zinc-900 border-2 border-[#D8BC7B]/30 rounded-lg shadow-2xl py-3 z-50 animate-fadeIn text-stone-200">
                  <div className="flex justify-between items-center px-4 pb-2 border-b border-zinc-800 text-[#D8BC7B] font-mono text-xs font-bold uppercase tracking-wider">
                    <span>Exclusive VIP Feed</span>
                    <span className="bg-[#2F4A2F]/80 text-[#D8BC7B] text-[9px] px-1.5 py-0.5 rounded border border-[#D8BC7B]/30">Active</span>
                  </div>
                  <div className="divide-y divide-zinc-800/60 max-h-64 overflow-y-auto">
                    {notifications.map((notif) => (
                      <div key={notif.id} className="p-3.5 hover:bg-zinc-800/40 transition-colors">
                        <p className="text-xs text-stone-300 leading-relaxed">{notif.text[currentLang]}</p>
                        <span className="text-[10px] text-stone-500 font-mono mt-1 block">{notif.time} ago</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Active User Indicator */}
            <div className="bg-[#6E7B5C]/35 border border-[#D8BC7B] rounded px-3 py-1 flex items-center gap-1.5 cursor-pointer" onClick={() => setActiveTab('workspace')}>
              <User className="w-3.5 h-3.5 text-[#D8BC7B]" />
              <span className="text-xs font-mono tracking-widest hidden md:inline max-w-28 overflow-hidden truncate">
                {googleUser ? googleUser.displayName : 'GUEST'}
              </span>
            </div>

            {/* Mobile Menu Icon */}
            <button onClick={() => setIsMobileMenuOpen(prev => !prev)} className="lg:hidden p-1 bg-black/20 rounded">
              <ChevronDown className={`w-5 h-5 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
            </button>

          </div>
        </div>

        {/* Mobile Nav Links */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-white/5 bg-[#2F4A2F] text-stone-200 py-3 px-4 flex flex-col gap-2">
            <button onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Accueil</button>
            <button onClick={() => { setActiveTab('history'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Notre Histoire</button>
            <button onClick={() => { setActiveTab('menu'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Menu</button>
            <button onClick={() => { setActiveTab('reservation'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Réservations</button>
            <button onClick={() => { setActiveTab('ordering'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Commande</button>
            <button onClick={() => { setActiveTab('workspace'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Workspace Companion</button>
            <button onClick={() => { setActiveTab('community'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] border-b border-white/5 text-sm">Avis & Médias</button>
            <button onClick={() => { setActiveTab('faq'); setIsMobileMenuOpen(false); }} className="text-left py-2 hover:text-[#D8BC7B] text-sm">FAQ</button>
          </div>
        )}
      </header>

      {/* WORKSPACE OPERATION MESSAGES HUD TOAST */}
      {(workspaceSuccessMessage || workspaceErrorMessage) && (
        <div className="max-w-7xl mx-auto px-4 mt-4 animate-fadeIn">
          {workspaceSuccessMessage && (
            <div className="bg-emerald-950/20 border border-emerald-500/50 p-4 rounded-lg flex justify-between items-center text-sm text-emerald-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{workspaceSuccessMessage}</span>
              </div>
              <button onClick={() => setWorkspaceSuccessMessage('')} className="hover:text-emerald-100"><X className="w-4 h-4" /></button>
            </div>
          )}
          {workspaceErrorMessage && (
            <div className="bg-red-950/20 border border-red-500/50 p-4 rounded-lg flex justify-between items-center text-sm text-red-300">
              <div className="flex items-center gap-2">
                <X className="w-5 h-5 text-red-400 shrink-0 bg-red-500/20 rounded-full" />
                <span>{workspaceErrorMessage}</span>
              </div>
              <button onClick={() => setWorkspaceErrorMessage('')} className="hover:text-red-100"><X className="w-4 h-4" /></button>
            </div>
          )}
        </div>
      )}

      {/* MAIN CONTAINER SWAP */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* 1. HOME TAB */}
        {activeTab === 'home' && (
          <div className="space-y-16">
            
            {/* HERO DYNAMIC CAROUSEL SECTION */}
            <div className="relative h-[480px] rounded-2xl overflow-hidden border-2 border-[#D8BC7B]/20 shadow-2xl flex items-center justify-center">
              
              {/* Sliding Image with zoom in effect */}
              <div className="absolute inset-0 transition-opacity duration-1000">
                <img 
                  src={heroSlides[currentSlide].img} 
                  alt="Bangkok Premium Lifestyle Loop"
                  className="w-full h-full object-cover scale-105 animate-zoom-slow"
                />
              </div>

              {/* Luxury Forest Green Dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#2F4A2F]/95 via-black/45 to-transparent"></div>
              
              {/* Floating golden particles and logo details */}
              <div className="absolute top-8 left-8 border-l border-t border-[#D8BC7B]/30 p-2 text-stone-200">
                <p className="text-[10px] font-mono tracking-widest text-[#D8BC7B]">ACTIVE HUB 3000</p>
                <p className="text-[8px] opacity-40 font-mono">NEURAL STATUS: ONLINE</p>
              </div>

              {/* Central Title & Slogan */}
              <div className="absolute bottom-12 left-6 right-6 md:left-12 max-w-3xl text-white space-y-4">
                <span className="bg-[#D8BC7B] text-black font-mono font-black py-1 px-3 rounded text-[10px] uppercase tracking-widest">
                  {heroSlides[currentSlide].caption}
                </span>
                <h2 className="text-3xl sm:text-5xl font-serif font-black tracking-wide leading-tight text-shadow-gold">
                  {uiTranslations.appName[currentLang]}
                </h2>
                <p className="text-amber-100/90 italic font-medium max-w-xl text-sm sm:text-base">
                  &ldquo;{uiTranslations.slogan[currentLang]}&rdquo;
                </p>
                <p className="text-stone-300 text-xs sm:text-sm max-w-2xl line-clamp-2">
                  {uiTranslations.heroSubtitle[currentLang]}
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <button onClick={() => setActiveTab('reservation')} className="bg-gradient-to-r from-[#D8BC7B] to-amber-200 text-black py-3 px-6 rounded-lg font-bold hover:shadow-gold transition-all duration-300 hover:scale-105 inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{uiTranslations.reserveTable[currentLang]}</span>
                  </button>
                  <button onClick={() => setActiveTab('ordering')} className="bg-transparent border border-white hover:bg-white/10 text-white py-3 px-6 rounded-lg font-bold transition-all inline-flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-[#D8BC7B]" />
                    <span>{uiTranslations.orderNow[currentLang]}</span>
                  </button>
                </div>
              </div>

              {/* Carousel Indicators */}
              <div className="absolute bottom-6 right-8 flex gap-2">
                {heroSlides.map((_, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${currentSlide === idx ? 'bg-[#D8BC7B] w-8' : 'bg-white/40'}`}
                  ></button>
                ))}
              </div>
            </div>

            {/* ARTISTIC VISUAL GALLERY / RESTAURANT ENVIRONMENT & VIDEOS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-zinc-900/5 dark:bg-zinc-950/20 border-y border-[#E9E1D2] dark:border-zinc-800 py-12">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-xs uppercase tracking-widest text-[#D8BC7B] font-mono block">Sights of Thailand</span>
                <h3 className="text-2xl sm:text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">
                  L’Ambiance Signature & Gastronomie en Vidéo
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  The Family fusionne l'authenticité d'une maison d'hôtes royale siamoise et la modernité d'un écrin technologique. Explorez l'épopée de Mama Siri à travers nos visuel premiums à Bangkok.
                </p>
                <div className="border-l-2 border-[#D8BC7B] pl-4 font-mono text-xs space-y-2 text-stone-500">
                  <p>📍 Phra Nakhon District near Chao Phraya River, Bangkok</p>
                  <p>📞 +66 95 896 0395</p>
                </div>
              </div>

              {/* Dynamic Video Showcase Grid */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Visual Video loop container (Simulated premium cinematique client player) */}
                <div className="rounded-xl overflow-hidden border border-[#D8BC7B]/20 relative group h-56 shadow-lg bg-black">
                  <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80" alt="Cooking wok show" className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                  <div className="absolute top-3 left-3 bg-[#2F4A2F]/90 text-[#D8BC7B] text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-[#D8BC7B]/40 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-ping"></span> Live Culinary
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <p className="font-serif text-sm font-semibold">Les Secret de Mama Siri</p>
                    <p className="text-[10px] text-stone-400">Atmosphere de cuisine 4K (60s)</p>
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden border border-[#D8BC7B]/20 relative group h-56 shadow-lg bg-black">
                  <img src="https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80" alt="Bangkok night and temples" className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                  <div className="absolute top-3 left-3 bg-[#2F4A2F]/90 text-[#D8BC7B] text-[9px] font-mono uppercase px-2 py-0.5 rounded border border-[#D8BC7B]/40 flex items-center gap-1">
                    <Video className="w-3 h-3 text-[#D8BC7B]" /> Sunset Wat Arun
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <p className="font-serif text-sm font-semibold">Cœur du Phra Nakhon</p>
                    <p className="text-[10px] text-stone-400">Panorama magique de Bangkok (120s)</p>
                  </div>
                </div>

              </div>
            </div>

            {/* QUICK STATS HUD */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 select-none bg-stone-900 border-2 border-[#D8BC7B]/30 rounded-2xl p-6 text-[#D8BC7B] font-mono text-center">
              <div>
                <p className="text-3xl font-black">4.8</p>
                <div className="flex justify-center my-1 text-yellow-400">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest">Google Rating</p>
              </div>
              <div>
                <p className="text-3xl font-black">100%</p>
                <p className="text-[#ECEFE9] text-xs font-semibold mt-1">Authentique</p>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest">Ingrédients Frais</p>
              </div>
              <div>
                <p className="text-3xl font-black">3e Gen</p>
                <p className="text-[#ECEFE9] text-xs font-semibold mt-1">Héritage</p>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest">Savoir-faire</p>
              </div>
              <div>
                <p className="text-3xl font-black">500+</p>
                <p className="text-[#ECEFE9] text-xs font-semibold mt-1">Avis Clients</p>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest">Voyageurs VIP</p>
              </div>
            </div>

            {/* FEATURED SPECIALTIES CARDS */}
            <div className="space-y-6">
              <div className="text-center">
                <span className="text-[#D8BC7B] font-mono tracking-widest uppercase text-xs">Coup de Cœur Culinaire</span>
                <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">Nos 3 Recettes d’Héritage</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {menuItems.slice(0, 3).map((dish) => (
                  <div key={dish.id} className="bg-[#6E7B5C]/5 dark:bg-[#151E15] border border-[#E9E1D2] dark:border-zinc-850 rounded-xl overflow-hidden shadow hover:shadow-xl transition-shadow duration-300">
                    <div className="relative h-52">
                      <img src={dish.image} alt={dish.name[currentLang]} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 bg-black/75 text-[#D8BC7B] font-bold text-xs py-1 px-3 rounded-full border border-[#D8BC7B]/30">
                        {dish.price}฿
                      </div>
                    </div>
                    <div className="p-5 space-y-3">
                      <h4 className="font-serif text-lg font-bold text-[#2F4A2F] dark:text-[#D8BC7B]">{dish.name[currentLang]}</h4>
                      <div className="flex gap-1">
                        {dish.spicy && <span className="bg-red-500/25 text-red-500 text-[9px] font-mono uppercase px-2 py-0.5 rounded">🌶️ Épicé</span>}
                        {dish.glutenFree && <span className="bg-[#6E7B5C]/25 text-[#6E7B5C] text-[9px] font-mono uppercase px-2 py-0.5 rounded">🌾 Sans Gluten</span>}
                      </div>

                      {/* Secret Expandable Description Fulfilling: chaque plat doit avoir une petite description cacher */}
                      <button 
                        onClick={() => toggleDishDetail(dish.id)} 
                        className="w-full py-1.5 text-xs text-center border border-[#6E7B5C]/35 rounded text-[#2F4A2F] dark:text-[#D8BC7B] bg-white/5 hover:bg-[#6E7B5C]/10 transition-colors flex items-center justify-center gap-1"
                      >
                        <span className="font-semibold">{revealedDishes[dish.id] ? "Masquer détails du chef 👁️" : "Révéler description cachée 🔍"}</span>
                      </button>

                      {revealedDishes[dish.id] && (
                        <p className="text-xs text-[#374A38]/90 dark:text-[#ECEFE9] bg-stone-300/10 dark:bg-zinc-800/25 p-3 rounded leading-relaxed border-l-2 border-[#D8BC7B] animate-slideDown">
                          {dish.description[currentLang]}
                          <span className="block mt-2 text-[10px] text-[#6E7B5C] uppercase tracking-wider">⭐ Note d'artisanat: {dish.rating}/5 | Reviews {dish.reviewsCount}</span>
                        </p>
                      )}

                      <button onClick={() => { handleAddToCart(dish); }} className="w-full bg-[#2F4A2F] hover:bg-[#3d5f3d] py-2 text-white font-medium rounded text-xs transition-colors uppercase tracking-widest flex items-center justify-center gap-2">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Commander ce plat</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* IMMERSIVE 360° VISUAL VIRTUAL TOUR SIMULATOR */}
            <div className="bg-[#121612] text-white border-2 border-[#D8BC7B]/30 rounded-2xl p-6 md:p-10 space-y-6 relative overflow-hidden flex flex-col justify-between">
              
              <div className="absolute -right-24 -top-24 w-60 h-60 bg-[#D8BC7B]/10 filter blur-3xl rounded-full"></div>
              
              <div className="max-w-2xl space-y-4">
                <span className="bg-[#D8BC7B] text-black font-mono font-bold py-0.5 px-3 rounded text-[9px] tracking-widest uppercase">Digital VIP Tech</span>
                <h3 className="text-3xl font-serif font-black text-[#D8BC7B]">Visite Virtuelle Interactive 360°</h3>
                <p className="text-xs text-stone-300 max-w-xl">
                  Découvrez virtuellement notre salon d'ambiance haut de gamme. Sélectionnez un hot-spot thermique pour inspecter ou pré-sélectionner l'emplacement de votre table avant de soumettre la fiche de réservation.
                </p>
              </div>

              {/* 360 Simulated Space */}
              <div className="relative border border-zinc-800 h-96 rounded-xl overflow-hidden bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center flex items-center justify-center">
                
                {/* Visual VR grid overlay */}
                <div className="absolute inset-0 bg-emerald-950/25 backdrop-brightness-75"></div>
                <div className="absolute inset-0 pointer-events-none border border-emerald-500/10 grid grid-cols-6 grid-rows-4">
                  {[...Array(24)].map((_, i) => (
                    <div key={i} className="border border-white/[0.03]"></div>
                  ))}
                </div>

                {/* Hotspot 1: Window Seat */}
                <button 
                  onClick={() => { setSelectedTableType('premium-window'); alert('VIP Seating: Table prestige avec vue (Sélectionnée)'); }}
                  className="absolute top-1/4 left-1/3 w-8 h-8 rounded-full bg-[#D8BC7B]/90 border border-white flex items-center justify-center text-black font-bold text-xs animate-ping cursor-pointer z-20"
                  title="Table Prestige vue Baie"
                >
                  📍
                </button>
                <div className="absolute top-1/4 left-1/3 ml-10 bg-black/80 backdrop-blur-sm border border-[#D8BC7B] text-white p-2.5 rounded text-[10px] space-y-1">
                  <p className="font-bold text-[#D8BC7B]">Table Prestige Vue #03</p>
                  <p className="text-stone-300">Capacité: 2-4 personnes | Vue jardin</p>
                  <button onClick={() => { setSelectedTableType('premium-window'); }} className="text-[9px] underline text-[#D8BC7B]">Sélectionner cette zone</button>
                </div>

                {/* Hotspot 2: Lotus Lounge */}
                <button 
                  onClick={() => { setSelectedTableType('lotus-lounge'); alert('VIP Seating: Salon Lotus d’Or (Sélectionné)'); }}
                  className="absolute bottom-1/3 right-1/4 w-8 h-8 rounded-full bg-[#2F4A2F]/90 border-2 border-[#D8BC7B] flex items-center justify-center text-[#D8BC7B] font-bold text-xs animate-pulse cursor-pointer z-20"
                  title="Salon Lotus d'Or VIP"
                >
                  🌸
                </button>
                <div className="absolute bottom-1/3 right-1/4 mr-10 bg-black/80 backdrop-blur-sm border border-[#D8BC7B] text-white p-2.5 rounded text-[10px] space-y-1">
                  <p className="font-bold text-[#D8BC7B]">Salon VIP Lotus d'Or</p>
                  <p className="text-stone-300">Capacité: 4-8 personnes | Suite isolée</p>
                  <button onClick={() => { setSelectedTableType('lotus-lounge'); }} className="text-[9px] underline text-[#D8BC7B]">Sélectionner cette zone</button>
                </div>

                <div className="absolute bottom-4 left-4 bg-[#2F4A2F]/90 border border-[#D8BC7B]/40 px-3 py-1.5 rounded text-[9px] font-mono tracking-widest text-shadow-gold">
                  🟢 MODE VR ACTIF : CLIQUEZ SUR LES BALISE
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 2. NOTRE HISTOIRE TAB */}
        {activeTab === 'history' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">Phra Nakhon Dynasty</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">{uiTranslations.ourHistoryTitle[currentLang]}</h3>
            </div>
            
            <div className="relative h-[32vh] rounded-2xl overflow-hidden shadow-xl">
              <img src="https://images.unsplash.com/photo-1558862107-14b15fac1980?auto=format&fit=crop&w=1200&q=80" alt="Authentic floating market" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-[#2F4A2F]/40 mix-blend-multiply"></div>
            </div>

            <div className="space-y-6 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              <p className="font-serif text-lg leading-relaxed text-[#2F4A2F] dark:text-[#D8BC7B] italic text-center max-w-2xl mx-auto py-4 border-y border-[#E9E1D2]/40">
                &ldquo;Notre secret est de préserver les sauces d'ingrédients fraiches et fleuries de Siam tout en adoptant un service numérique résolument avant-gardiste.&rdquo;
              </p>
              <p>{uiTranslations.historyText1[currentLang]}</p>
              <p>
                Nos fourneaux obéissent à des recettes transmises sur des parchemins de soie, alliant parfums envoutants (anis étoilé, cardamome thaïe, herbes du Mékong) et rigueur gastronomique d'un palace. Chaque repas est une escapade mémorielle entre passé royal et hospitalité moderne. En connectant notre Conciergerie avec votre espace Google (Gmail, Chat, Contacts), vous faites entrer directement la magie de Bangkok dans vos outils collaboratifs quotidiens.
              </p>
            </div>
          </div>
        )}

        {/* 3. MENU COMPLET TAB */}
        {activeTab === 'menu' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="text-center">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">The Family Experience</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">Carte Intelligente & Allergènes</h3>
            </div>

            {/* Search Input and Food Filters */}
            <div className="bg-[#6E7B5C]/5 dark:bg-zinc-900/40 p-6 rounded-2xl border border-[#E9E1D2]/50 dark:border-zinc-800 space-y-4">
              
              <div className="flex flex-col md:flex-row gap-4">
                
                {/* Search text */}
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400"><Search className="w-4 h-4" /></span>
                  <input 
                    type="text" 
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder={uiTranslations.searchPlaceholder[currentLang]}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#2F4A2F]"
                  />
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2 select-none">
                  {['all', 'starter', 'soup', 'main', 'dessert', 'drink'].map((cat) => (
                    <button 
                      key={cat} 
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider border transition-all ${selectedCategory === cat ? 'bg-[#2F4A2F] text-white border-transparent' : 'bg-transparent border-[#E9E1D2] dark:border-zinc-800 text-stone-600 dark:text-stone-300'}`}
                    >
                      {cat === 'all' ? uiTranslations.allDishes[currentLang] : cat}
                    </button>
                  ))}
                </div>

              </div>

              {/* Advanced Diet Badges Toggles */}
              <div className="flex flex-wrap gap-4 items-center pt-2 border-t border-[#E9E1D2]/30 text-xs">
                <span className="text-stone-500 font-mono">Filtres diététiques :</span>
                
                <button 
                  onClick={() => setDietFilters(prev => ({...prev, spicy: !prev.spicy}))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${dietFilters.spicy ? 'bg-red-500/10 border-red-500 text-red-400' : 'bg-transparent border-stone-300 dark:border-zinc-800 text-stone-600 dark:text-stone-400'}`}
                >
                  <span>🌶️ Épicé</span>
                </button>

                <button 
                  onClick={() => setDietFilters(prev => ({...prev, vegetarian: !prev.vegetarian}))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${dietFilters.vegetarian ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-transparent border-stone-300 dark:border-zinc-800 text-stone-600 dark:text-stone-400'}`}
                >
                  <span>🥬 Végétarien</span>
                </button>

                <button 
                  onClick={() => setDietFilters(prev => ({...prev, vegan: !prev.vegan}))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${dietFilters.vegan ? 'bg-teal-500/10 border-teal-500 text-teal-400' : 'bg-transparent border-stone-300 dark:border-zinc-800 text-stone-600 dark:text-stone-400'}`}
                >
                  <span>🌱 Végan</span>
                </button>

                <button 
                  onClick={() => setDietFilters(prev => ({...prev, glutenFree: !prev.glutenFree}))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${dietFilters.glutenFree ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-transparent border-stone-300 dark:border-zinc-800 text-stone-600 dark:text-stone-400'}`}
                >
                  <span>🌾 Sans Gluten</span>
                </button>

                {(menuSearch || selectedCategory !== 'all' || Object.values(dietFilters).some(Boolean)) && (
                  <button 
                    onClick={() => { setMenuSearch(''); setSelectedCategory('all'); setDietFilters({spicy:false,vegetarian:false,vegan:false,glutenFree:false}); }}
                    className="text-red-500 hover:underline ml-auto text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Réinitialiser
                  </button>
                )}
              </div>

            </div>

            {/* Food Grid */}
            {filteredMenuItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredMenuItems.map((dish) => (
                  <div key={dish.id} className="bg-[#6E7B5C]/5 dark:bg-[#151E15] border border-[#E9E1D2]/50 dark:border-zinc-850 rounded-xl overflow-hidden hover:shadow-gold transition-all duration-300">
                    <div className="relative h-48 select-none">
                      <img src={dish.image} alt={dish.name[currentLang]} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 bg-black/80 border border-[#D8BC7B]/40 text-[#D8BC7B] text-xs font-bold px-2.5 py-1 rounded">
                        {dish.price}฿
                      </div>
                      <div className="absolute bottom-3 left-3 bg-[#2F4A2F]/90 text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-[#D8BC7B]/20 text-white">
                        {dish.category}
                      </div>
                    </div>
                    
                    <div className="p-4 space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-serif text-base font-bold text-[#2F4A2F] dark:text-[#D8BC7B]">{dish.name[currentLang]}</h4>
                        <span className="flex items-center gap-0.5 text-xs font-mono text-yellow-500">⭐{dish.rating}</span>
                      </div>

                      {/* Display dietary badges */}
                      <div className="flex gap-1 flex-wrap">
                        {dish.spicy && <span className="bg-red-500/10 text-red-400 text-[8px] font-mono px-2 py-0.5 rounded">🌶️ Épicé</span>}
                        {dish.vegetarian && <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-mono px-2 py-0.5 rounded">🥬 Végétarien</span>}
                        {dish.vegan && <span className="bg-teal-500/10 text-teal-400 text-[8px] font-mono px-2 py-0.5 rounded">🌱 Végan</span>}
                        {dish.glutenFree && <span className="bg-amber-500/10 text-amber-500 text-[8px] font-mono px-2 py-0.5 rounded">🌾 Sans Gluten</span>}
                      </div>

                      {/* Expandable hidden details */}
                      <button 
                        onClick={() => toggleDishDetail(dish.id)} 
                        className="w-full text-left py-1.5 px-2 bg-stone-300/10 dark:bg-zinc-800/10 hover:bg-stone-300/20 rounded text-[10px] text-stone-500 flex justify-between items-center transition-colors border border-stone-300/10"
                      >
                        <span className="font-semibold uppercase tracking-wider">Secret de Chef & Description</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${revealedDishes[dish.id] ? 'rotate-180' : ''}`} />
                      </button>

                      {revealedDishes[dish.id] && (
                        <div className="text-xs text-stone-600 dark:text-stone-300 bg-stone-300/10 dark:bg-zinc-800/45 p-3 rounded leading-relaxed border-l-2 border-[#D8BC7B] animate-slideDown space-y-1">
                          <p>{dish.description[currentLang]}</p>
                          <p className="text-[10px] text-[#6E7B5C] font-mono whitespace-nowrap pt-1">📊 Index de popularité: {dish.reviewsCount} critiques certifiées</p>
                        </div>
                      )}

                      <button onClick={() => { handleAddToCart(dish); }} className="w-full bg-[#2F4A2F] hover:bg-[#3d5f3d] py-2 text-white font-medium rounded text-xs transition-colors uppercase tracking-widest flex items-center justify-center gap-1">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter au Panier</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-stone-500 border border-dashed border-stone-300 rounded-2xl">
                <p>Aucun plat ne correspond à vos critères de recherche de la carte.</p>
              </div>
            )}
          </div>
        )}

        {/* 4. RESERVATIONS TAB */}
        {activeTab === 'reservation' && (
          <div className="max-w-4xl mx-auto space-y-10 animate-fadeIn">
            
            <div className="text-center">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">Tabletop Allocation</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">{uiTranslations.reserveTableTitle[currentLang]}</h3>
            </div>

            {isReservationSuccess ? (
              <div className="bg-[#6E7B5C]/10 border-2 border-[#D8BC7B] rounded-2xl p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-[#2F4A2F] border-2 border-[#D8BC7B] text-[#D8BC7B] rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-serif font-black text-emerald-600 dark:text-emerald-400">Réservation Validée à Bangkok !</h4>
                  <p className="text-sm font-semibold max-w-xl mx-auto">Votre table exclusive est pré-bloquée. Votre code de réservation instantané est émis.</p>
                </div>
                
                <div className="bg-stone-900 text-[#D8BC7B] p-4 rounded-xl border border-[#D8BC7B] inline-block font-mono">
                  <p className="text-xs uppercase tracking-widest text-stone-400">CODE TICKET VIP</p>
                  <p className="text-3xl font-black">{confirmedReservationCode}</p>
                </div>

                <div className="text-xs text-stone-500 max-w-lg mx-auto space-y-2">
                  <p>{uiTranslations.reservationOk[currentLang]}</p>
                  {accessToken ? (
                    <p className="text-emerald-500 font-bold">🚀 Un email de confirmation premium a été envoyé via votre compte Gmail personnel à {googleUser?.email}</p>
                  ) : (
                    <p className="text-amber-500 p-2 bg-amber-500/5 rounded">💡 Astuce : Associez votre compte Google dans la section "Workspace Link" pour automatiquement recevoir votre billet HTML dans votre Gmail et obtenir des alertes de statut !</p>
                  )}
                </div>

                <div className="pt-4 flex justify-center gap-4">
                  <button onClick={() => { setIsReservationSuccess(false); }} className="px-5 py-2.5 bg-zinc-800 text-stone-200 text-xs rounded hover:bg-zinc-700 transition-colors uppercase tracking-wider">Réserver à nouveau</button>
                  <button onClick={() => { setActiveTab('ordering'); }} className="px-5 py-2.5 bg-[#2F4A2F] text-[#D8BC7B] text-xs font-bold rounded border border-[#D8BC7B] hover:bg-[#3d5f3d] transition-colors uppercase tracking-wider">Passer commande de plats</button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Form column */}
                <form onSubmit={handleReservationSubmit} className="lg:col-span-7 bg-[#6E7B5C]/5 dark:bg-zinc-900/40 p-6 rounded-2xl border border-[#E9E1D2] dark:border-zinc-800 space-y-5">
                  
                  {/* Google Contact Autofill widget in forms */}
                  {googleUser && contacts.length > 0 && (
                    <div className="bg-[#2F4A2F]/10 dark:bg-zinc-800/40 border border-[#D8BC7B]/30 p-3.5 rounded-lg space-y-2">
                      <p className="text-xs font-mono text-[#D8BC7B] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        <span>RECHERCHE CONTACTS GOOGLE</span>
                      </p>
                      <p className="text-[11px] text-stone-500 leading-relaxed">Associez un contact de votre carnet d'adresse Google Contacts pour autofiler instantanément le formulaire.</p>
                      <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                        {contacts.slice(0, 5).map((con, idx) => (
                          <button 
                            key={idx}
                            type="button" 
                            onClick={() => handleAutofillFromContact(con)}
                            className="bg-white dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 border border-stone-300 dark:border-zinc-705 px-2.5 py-1.5 rounded text-[10px] text-stone-600 dark:text-stone-300 whitespace-nowrap transition-colors"
                          >
                            👤 {con.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.fullName[currentLang]}</label>
                    <input 
                      type="text" 
                      required
                      value={reserveName}
                      onChange={(e) => setReserveName(e.target.value)}
                      placeholder="Mama Siri" 
                      className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none focus:border-[#2F4A2F]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">Adresse Email</label>
                      <input 
                        type="email" 
                        required
                        value={reserveEmail}
                        onChange={(e) => setReserveEmail(e.target.value)}
                        placeholder="siri@thefamily.com" 
                        className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none focus:border-[#2F4A2F]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.phone[currentLang]}</label>
                      <input 
                        type="tel" 
                        required
                        value={reservePhone}
                        onChange={(e) => setReservePhone(e.target.value)}
                        placeholder="+66 95 896 0395" 
                        className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none focus:border-[#2F4A2F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.guests[currentLang]}</label>
                      <input 
                        type="number" 
                        required 
                        min="1" 
                        max="20"
                        value={reserveGuests}
                        onChange={(e) => setReserveGuests(Number(e.target.value))}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none focus:border-[#2F4A2F]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.date[currentLang]}</label>
                      <input 
                        type="date" 
                        required
                        value={reserveDate}
                        onChange={(e) => setReserveDate(e.target.value)}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.time[currentLang]}</label>
                      <input 
                        type="time" 
                        required
                        value={reserveTime}
                        onChange={(e) => setReserveTime(e.target.value)}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">Choix de la Table (VR Map)</label>
                    <select 
                      value={selectedTableType}
                      onChange={(e) => setSelectedTableType(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none"
                    >
                      <option value="premium-window">Table Prestige #03 (Vue sur wat arun de loin, douce chandelle) (+0 Thb)</option>
                      <option value="lotus-lounge">Salon VIP Lotus d’Or (Suite traditionnelle feutrée canapés d’ornement) (+300 Thb)</option>
                      <option value="garden-private">Riverside Booth à l'ombre des bananiers sauvages (+150 Thb)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">{uiTranslations.specialRequests[currentLang]}</label>
                    <textarea 
                      value={reserveSpecial}
                      onChange={(e) => setReserveSpecial(e.target.value)}
                      placeholder="Allergies éventuelles, anniversaire, option gâteau au pandan..." 
                      rows={2}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-sm focus:outline-none focus:border-[#2F4A2F]"
                    ></textarea>
                  </div>

                  <button type="submit" className="w-full bg-[#2F4A2F] border-2 border-[#D8BC7B] hover:bg-[#3d5f3d] py-3 text-white font-bold rounded-lg transition-colors uppercase tracking-widest text-xs flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D8BC7B]" />
                    <span>{uiTranslations.confirmReservation[currentLang]}</span>
                  </button>
                </form>

                {/* Info and seating guidelines details */}
                <div className="lg:col-span-5 space-y-6">
                  
                  <div className="bg-[#2F4A2F] text-white p-6 rounded-2xl border border-[#D8BC7B] space-y-4">
                    <h4 className="font-serif text-lg font-bold text-[#D8BC7B]">Tabletop Seating Policy</h4>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      Chaque table prestige est bloquée pendant un intervalle de 2 heures maximum. Si vous souffrez d'un retard de plus de 20 minutes, notre concierge SIRI-bot réalloue automatiquement la table au flux d'attente d'autres convives VIP.
                    </p>
                    <div className="text-xs text-amber-200">
                      <p>✨ Les réservations confirmées rapportent +100 Points au Programme Fidélité !</p>
                    </div>
                  </div>

                  <div className="bg-stone-900 text-white rounded-2xl p-6 border border-zinc-800 space-y-4">
                    <h4 className="font-serif text-sm font-semibold tracking-wider uppercase text-stone-400">Live Table Occupancy</h4>
                    <div className="space-y-2 font-mono text-[11px]">
                      <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded">
                        <span>Banquette Wat Arun View</span>
                        <span className="bg-red-500/25 border border-red-500 text-red-500 px-1 rounded uppercase text-[8px]">Complet</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded">
                        <span>Salon Lotus d'Or Deluxe</span>
                        <span className="bg-emerald-500/25 border border-emerald-500 text-emerald-500 px-1 rounded uppercase text-[8px]">2 Libre</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded">
                        <span>Terrasse aux orchidées</span>
                        <span className="bg-emerald-500/25 border border-[#44dd44]/30 text-emerald-500 px-1 rounded uppercase text-[8px]">3 Libre</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>
        )}

        {/* 5. ORDERING TAB / CART */}
        {activeTab === 'ordering' && (
          <div className="space-y-10 animate-fadeIn">
            
            <div className="text-center">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">Home Culinary Dispatch</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">{uiTranslations.shoppingCart[currentLang]}</h3>
            </div>

            {isCheckoutSuccess ? (
              <div className="max-w-2xl mx-auto bg-stone-950 text-white border-2 border-[#D8BC7B] rounded-2xl p-8 text-center space-y-6 shadow-2xl">
                <div className="w-16 h-16 bg-[#2F4A2F] text-[#D8BC7B] rounded-full border border-[#D8BC7B] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-serif font-bold text-[#D8BC7B]">Reçu de Paiement Sécurisé</h4>
                  <p className="text-sm font-bold text-emerald-400">Paiement autorisé cryptographiquement avec succès !</p>
                  <p className="text-xs text-stone-400">Votre commande gastronomique thaie est sérialisée et transmise en temps réel aux pianos de Mama Siri.</p>
                </div>

                <div className="bg-zinc-900 border border-[#D8BC7B]/20 p-4 rounded-xl text-left font-mono text-xs max-w-md mx-auto space-y-2 rounded">
                  <p className="text-[#D8BC7B]">⚡ THE FAMILY DIGITAL INVOICE</p>
                  <p>Heure: {new Date().toLocaleTimeString()} (UTC)</p>
                  <p>Moyen: Portefeuille Blockchain / Carte Premium</p>
                  <p className="text-stone-400 pt-2 border-t border-zinc-800">
                    {accessToken ? "✓ Billet électronique propulsé par Gmail API envoyé !" : "💡 Note: Connectez votre email Google Workspace dans l'Espace VIP pour automatiser les reçus d'achats !"}
                  </p>
                </div>

                <div className="pt-4 flex justify-center gap-4">
                  <button onClick={() => { setIsCheckoutSuccess(false); }} className="px-5 py-2.5 bg-[#2F4A2F] text-white rounded text-xs uppercase tracking-wider font-bold">Retourner à la boutique</button>
                  <button onClick={() => { setActiveTab('menu'); }} className="px-5 py-2.5 bg-zinc-800 text-[#D8BC7B] text-xs font-bold rounded hover:bg-zinc-700 transition-colors uppercase tracking-wider">Commander d’autres plats</button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Cart list column */}
                <div className="lg:col-span-8 space-y-4">
                  {cart.length > 0 ? (
                    <div className="bg-[#6E7B5C]/5 dark:bg-zinc-900/40 p-6 rounded-2xl border border-[#E9E1D2] dark:border-zinc-800 space-y-4">
                      
                      <div className="divide-y divide-[#E9E1D2]/35 dark:divide-zinc-800">
                        {cart.map((item) => (
                          <div key={item.menuItem.id} className="py-4 flex justify-between items-center gap-4">
                            <div className="flex items-center gap-4">
                              <img src={item.menuItem.image} alt={item.menuItem.name[currentLang]} className="w-16 h-16 object-cover rounded-lg" />
                              <div>
                                <h4 className="font-serif font-bold text-sm sm:text-base text-[#2F4A2F] dark:text-[#D8BC7B]">{item.menuItem.name[currentLang]}</h4>
                                <p className="text-xs text-stone-500">{item.menuItem.price}฿ pièce</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              
                              {/* Quantity selector */}
                              <div className="flex items-center gap-2 border border-[#E9E1D2] dark:border-zinc-800 rounded px-2 bg-white dark:bg-zinc-900 select-none">
                                <button onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity - 1)} className="p-1 hover:text-red-500"><Minus className="w-3.5 h-3.5" /></button>
                                <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                                <button onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity + 1)} className="p-1 hover:text-[#2F4A2F]"><Plus className="w-3.5 h-3.5" /></button>
                              </div>

                              <span className="text-sm font-mono font-bold min-w-16 text-right">
                                {item.menuItem.price * item.quantity}฿
                              </span>

                              <button onClick={() => handleUpdateQuantity(item.menuItem.id, 0)} className="text-stone-400 hover:text-red-500" title="Delete item">
                                <Trash2 className="w-4 h-4" />
                              </button>

                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-mono uppercase tracking-wider text-stone-500">Instructions Spéciales au Chef de cuisine (Mama Siri)</label>
                        <input 
                          type="text" 
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Ex: extra piment de Thaïlande, coriandre fraiche à part, sans oignons..." 
                          className="w-full bg-white dark:bg-zinc-900 border border-[#E9E1D2] dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#2F4A2F]"
                        />
                      </div>

                    </div>
                  ) : (
                    <div className="bg-[#6E7B5C]/5 dark:bg-zinc-900/40 rounded-2xl border-2 border-dashed border-[#E9E1D2] p-12 text-center space-y-4">
                      <p className="text-stone-500">{uiTranslations.cartEmpty[currentLang]}</p>
                      <button onClick={() => setActiveTab('menu')} className="bg-[#2F4A2F] text-[#D8BC7B] px-5 py-2.5 border border-[#D8BC7B] text-xs font-mono rounded uppercase tracking-wider">Parcourir notre carte complète</button>
                    </div>
                  )}
                </div>

                {/* Checkout summary column */}
                {cart.length > 0 && (
                  <div className="lg:col-span-4 bg-zinc-900 text-white rounded-2xl p-6 border-2 border-[#D8BC7B]/30 h-fit space-y-6">
                    <h4 className="font-serif text-lg font-bold text-[#D8BC7B] border-b border-zinc-800 pb-2 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#D8BC7B]" />
                      <span>Premium Order Ticket</span>
                    </h4>

                    <div className="space-y-2.5 text-xs font-mono select-none">
                      <div className="flex justify-between">
                        <span className="text-stone-400">Sous-total Panier :</span>
                        <span>{cartTotal}฿</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Emballage Thermique Express:</span>
                        <span>45฿</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Crédit Points Fidélité:</span>
                        <span className="text-[#44dd44]">+{Math.floor(cartTotal/10)} Points</span>
                      </div>
                      <div className="flex justify-between border-t border-zinc-800 pt-3 text-sm font-bold text-shadow-gold text-[#D8BC7B]">
                        <span>TOTAL COMPLET :</span>
                        <span>{cartTotal + 45}฿</span>
                      </div>
                    </div>

                    <div className="bg-zinc-800/50 p-4 rounded-lg text-[11px] leading-relaxed select-none">
                      <p className="text-yellow-400 font-serif font-bold">⚡ Mode de Transport Premium Secure</p>
                      <p className="text-stone-300">Vos plats bento sont scellés sous atmosphère protectrice et livrés par tuk-tuk chauffant dans un délai maximal garanti de 30 minutes de Bangkok.</p>
                    </div>

                    <button onClick={handlePlaceOrder} className="w-full bg-[#D8BC7B] hover:bg-[#e6c790] text-black font-semibold py-3 rounded-lg text-xs tracking-widest uppercase transition-colors">
                      Autoriser Paiement & Commander
                    </button>
                  </div>
                )}

              </div>
            )}
          </div>
        )}

        {/* 6. WORKSPACE COMPANION TAB / MEMBER LOUNGE */}
        {activeTab === 'workspace' && (
          <div className="space-y-10 animate-fadeIn">
            
            <div className="text-center space-y-2">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">CRM & API Link</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">{uiTranslations.memberSpace[currentLang]}</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Profile Details Column */}
              <div className="lg:col-span-4 bg-[#6E7B5C]/5 dark:bg-zinc-900/40 p-6 rounded-2xl border border-[#E9E1D2] dark:border-zinc-800 space-y-6">
                
                <h4 className="font-serif text-lg font-bold text-[#2F4A2F] dark:text-[#D8BC7B]">Statut d’Adhésion</h4>
                
                {googleUser ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-850 p-4 rounded-xl shadow">
                      {googleUser.photoURL ? (
                        <img src={googleUser.photoURL} alt="Avatar profile" className="w-12 h-12 rounded-full border border-[#D8BC7B]" />
                      ) : (
                        <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center text-[#D8BC7B] border font-mono">U</div>
                      )}
                      <div>
                        <p className="font-bold text-[#2F4A2F] dark:text-[#D8BC7B] text-sm">{googleUser.displayName}</p>
                        <p className="text-xs text-stone-500 font-mono select-all">{googleUser.email}</p>
                      </div>
                    </div>

                    {/* Loyalty Membership Badge */}
                    <div className={`border-2 p-3.5 rounded-lg select-none flex items-center justify-between text-xs font-mono font-bold ${getLoyaltyTier(loyaltyPoints).color}`}>
                      <span>Loyalty Tier : {getLoyaltyTier(loyaltyPoints).name}</span>
                      <span>💰 {loyaltyPoints} PTS</span>
                    </div>

                    {/* Save Contact action for VIP */}
                    <button 
                      onClick={handleSaveRestaurantToContacts}
                      className="w-full py-2 bg-[#2F4A2F] hover:bg-[#3d5f3d] text-white border border-[#D8BC7B] text-xs font-mono tracking-wider rounded uppercase text-center"
                    >
                      💾 Enregistrer "THE FAMILY" dans mes Contacts
                    </button>

                    <button 
                      onClick={handleGoogleLogout}
                      className="w-full flex items-center justify-center gap-1 bg-stone-900 hover:bg-stone-950 py-2.5 text-white/90 text-xs rounded font-medium transition-colors border border-stone-800"
                    >
                      <LogOut className="w-4 h-4 text-red-400" />
                      <span>Déconnecter de Google</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 text-center py-6">
                    <div className="w-14 h-14 bg-[#2F4A2F]/10 border-2 border-dashed border-[#D8BC7B] rounded-full flex items-center justify-center mx-auto text-[#D8BC7B]"><User className="w-6 h-6" /></div>
                    <p className="text-xs text-stone-500 leading-relaxed max-w-sm mx-auto">
                      Connectez votre compte Google pour activer le Concierge VIP, sauvegarder le contact automatiquement, envoyer de riches billets email via Gmail et poster des résumés sur Google Chat !
                    </p>
                    
                    {/* Google standard button styled in Tailwind */}
                    <button 
                      onClick={handleGoogleLogin} 
                      disabled={isAuthLoading}
                      className="inline-flex items-center gap-2 bg-stone-900 border border-zinc-800 text-stone-100 hover:bg-stone-950 px-5 py-3 rounded-lg shadow-md hover:shadow-gold cursor-pointer transition-all text-xs font-semibold"
                    >
                      <LogIn className="w-4 h-4 text-[#D8BC7B]" />
                      <span>{isAuthLoading ? "Neural Handshake..." : "Se connecter avec Google"}</span>
                    </button>
                  </div>
                )}

              </div>

              {/* Dynamic Google Workspace Workspace Link Dashboard */}
              <div className="lg:col-span-8 space-y-6">
                
                <div className="bg-zinc-900 text-white rounded-2xl p-6 border-2 border-[#D8BC7B]/30 space-y-4">
                  <h4 className="font-serif text-[#D8BC7B] text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#D8BC7B]" />
                    <span>Holographic Workspace Integrator Dashboard</span>
                  </h4>
                  <p className="text-xs text-stone-300">
                    Cette console VIP autonome interagit de manière transparente avec votre suite bureautique Google Workspace grâce aux autorisations OAuth accordées.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    
                    {/* Google Contacts API Box */}
                    <div className="bg-zinc-800/40 p-4 rounded-xl border border-zinc-800 space-y-3">
                      <p className="text-xs font-mono font-bold text-[#D8BC7B] uppercase tracking-wider">📁 Google Contacts (Adeline)</p>
                      <p className="text-[10px] text-stone-400">Extrayez vos adresses et répertoires de correspondants pour pré-remplir les formulaires ou inscrire le restaurant.</p>
                      
                      {accessToken ? (
                        <div className="space-y-2">
                          <button onClick={() => fetchContacts()} className="text-[10px] underline hover:text-[#D8BC7B] text-stone-300">✓ Re-synchroniser Contacts ({contacts.length})</button>
                          <div className="max-h-28 overflow-y-auto border border-zinc-850 p-2 rounded text-[10px] bg-black/20 divide-y divide-zinc-800">
                            {contacts.length > 0 ? contacts.map((c, idx) => (
                              <div key={idx} className="py-1 flex justify-between">
                                <span className="font-semibold">{c.name}</span>
                                <span className="text-stone-500">{c.phone || c.email}</span>
                              </div>
                            )) : <p className="text-zinc-500">Aucun contact trouvé ou chargé.</p>}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-stone-500 italic">En attente de connexion OAuth...</p>
                      )}
                    </div>

                    {/* Google Chat API Box */}
                    <div className="bg-zinc-800/40 p-4 rounded-xl border border-zinc-800 space-y-3">
                      <p className="text-xs font-mono font-bold text-[#D8BC7B] uppercase tracking-wider">💬 Google Chat Broadcaster</p>
                      <p className="text-[10px] text-stone-400">Postez des invitations à diner holographiques à vos espaces de communications/canaux.</p>
                      
                      {accessToken ? (
                        <div className="space-y-2">
                          <label className="block text-[9px] text-[#D8BC7B]">Choisissez un espace :</label>
                          <select 
                            value={selectedSpace}
                            onChange={(e) => setSelectedSpace(e.target.value)}
                            className="w-full bg-black border border-zinc-800 rounded p-1 text-[10px]"
                          >
                            {chatSpaces.length > 0 ? chatSpaces.map((s) => (
                              <option key={s.name} value={s.name}>{s.displayName || s.name}</option>
                            )) : <option value="">Aucun espace trouvé.</option>}
                          </select>
                          <button 
                            disabled={!selectedSpace}
                            onClick={() => handleBroadcastToGoogleChat("🏮 Hey crew! Diner ce soir à THE FAMILY, Bangkok ? Table prestigieuse à l'air tropical réservée !")}
                            className="w-full bg-[#2F4A2F] py-1 text-white border border-[#D8BC7B]/40 text-[9px] uppercase tracking-widest rounded transition-colors"
                          >
                            Émettre Alerte live à l'espace
                          </button>
                        </div>
                      ) : (
                        <p className="text-[10px] text-stone-500 italic">En attente de connexion OAuth...</p>
                      )}
                    </div>

                  </div>

                </div>

                {/* Loylaty level benchmarks */}
                <div className="border border-[#E9E1D2]/60 dark:border-zinc-800 rounded-xl p-5 space-y-4">
                  <h4 className="font-serif font-black text-sm text-[#2F4A2F] dark:text-[#D8BC7B] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#D8BC7B]" /> Programme de Fidélité Élites
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-center select-none">
                    <div className="border border-stone-300 dark:border-zinc-800 p-2 rounded">
                      <span className="block font-black text-[#D8BC7B]">BRONZE</span>
                      <span className="text-[10px] text-stone-500">0 - 299 PTS</span>
                    </div>
                    <div className="border-2 border-stone-400/40 p-2 rounded bg-stone-100 dark:bg-zinc-850/10">
                      <span className="block font-black text-zinc-400">SILVER</span>
                      <span className="text-[10px] text-stone-500">300 - 599 PTS</span>
                    </div>
                    <div className="border border-amber-500/40 p-2 rounded">
                      <span className="block font-black text-[#D8BC7B]">GOLD</span>
                      <span className="text-[10px] text-stone-500">600 - 999 PTS</span>
                    </div>
                    <div className="border border-purple-500/40 p-2 rounded">
                      <span className="block font-black text-purple-400">PLATINUM</span>
                      <span className="text-[10px] text-stone-500">1000+ PTS</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* 7. REVIEWS & DISHES GALLERY / AVIS CLIENTS */}
        {activeTab === 'community' && (
          <div className="space-y-12 animate-fadeIn">
            
            <div className="text-center">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">Guestbook & Memories</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">Galerie Thaïlande & Avis Étoilés</h3>
            </div>

            {/* Dynamic visual slider for general thai places */}
            <div className="space-y-3 select-none">
              <p className="text-xs uppercase text-[#6E7B5C] font-mono tracking-widest">Memories & Landmarks Gallery</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl overflow-hidden h-36 border border-[#E9E1D2] hover:scale-105 transition-all"><img src="https://images.unsplash.com/photo-1565538810643-b5abd7068202?auto=format" alt="Grand Palais" className="w-full h-full object-cover" /></div>
                <div className="rounded-xl overflow-hidden h-36 border border-[#E9E1D2] hover:scale-105 transition-all"><img src="https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format" alt="Tuk Tuk" className="w-full h-full object-cover" /></div>
                <div className="rounded-xl overflow-hidden h-36 border border-[#E9E1D2] hover:scale-105 transition-all"><img src="https://images.unsplash.com/photo-1558862107-14b15fac1980?auto=format" alt="Floating Market" className="w-full h-full object-cover" /></div>
                <div className="rounded-xl overflow-hidden h-36 border border-[#E9E1D2] hover:scale-105 transition-all"><img src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format" alt="Lanterns Spark" className="w-full h-full object-cover" /></div>
              </div>
            </div>

            {/* Testimonials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="bg-[#6E7B5C]/5 dark:bg-zinc-900/40 border border-[#E9E1D2] p-6 rounded-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-500/20 text-yellow-500 rounded-full flex items-center justify-center font-bold">GT</div>
                  <div>
                    <h4 className="font-serif font-bold text-sm">Gilles Tourneur</h4>
                    <span className="text-[10px] text-stone-500 font-mono">Critique certifié Google Local Guide</span>
                  </div>
                </div>
                <div className="flex text-yellow-400"><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /></div>
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed italic">
                  &ldquo;Le Pad Thai de cette adresse est tout simplement magique. On retrouve l'esprit familial des échoppes de rue d'antan mélangé au service VIP d'un grand resort de luxe. Je recommande sans hésitation.&rdquo;
                </p>
              </div>

              <div className="bg-[#6E7B5C]/5 dark:bg-zinc-900/40 border border-[#E9E1D2] p-6 rounded-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#2F4A2F]/20 text-[#2F4A2F] rounded-full flex items-center justify-center font-bold">AS</div>
                  <div>
                    <h4 className="font-serif font-bold text-sm">Amanda Sterling</h4>
                    <span className="text-[10px] text-stone-500 font-mono">VIP Business Traveler</span>
                  </div>
                </div>
                <div className="flex text-yellow-400"><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /><Star className="w-3.5 h-3.5 fill-current" /></div>
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed italic">
                  &ldquo;I loved the automatic integrations ! Being able to connect my Google Workspace, broadcast the booking, and see everything synced takes fine dining into the future of digital matrix. The Wagyu Massaman is out of this world.&rdquo;
                </p>
              </div>

            </div>

          </div>
        )}

        {/* 8. FAQ ACCORDION TAB */}
        {activeTab === 'faq' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
            
            <div className="text-center">
              <span className="text-[#D8BC7B] uppercase font-mono tracking-widest text-xs">Knowledge Base</span>
              <h3 className="text-3xl font-serif font-black text-[#2F4A2F] dark:text-[#D8BC7B]">Foire Aux Questions (FAQ)</h3>
            </div>

            <div className="divide-y divide-[#E9E1D2] dark:divide-zinc-800 space-y-3">
              {[
                {
                  q: "Quelles sont les tranches d'heures de cuisine de THE FAMILY ?",
                  a: "Nous servons en continu de 11:00 AM à 10:00 PM tous les jours, y compris lors des festivals de Songkran et Loy Krathong."
                },
                {
                  q: "Proposez-vous des variantes adéquates pour les régimes sans gluten ?",
                  a: "Oui absolument ! De nombreux classiques (comme notre Pad Thai ou nos curry de noix de coco sauvage) sont certifiés naturellement sans aucun gluten car formulés exclusivement à base de farine de riz."
                },
                {
                  q: "Comment fonctionne la Conciergerie intelligente (SIRI-bot) ?",
                  a: "Notre agent conversationnel est connecté de manière asynchrone à un modèle d'intelligence artificielle Gemini. Si vous autorisez l'accès OAuth Google, SIRI-bot s'appuie également sur la suite de vos outils Workspace (Gmail, Chat, Contacts) pour automatiser vos alertes."
                },
                {
                  q: "Quelles zones de Bangkok desservez-vous pour la livraison en tuk-tuk express ?",
                  a: "Notre service de tuk-tuks chauffants dessert l'intégralité du district historique du Phra Nakhon ainsi que les quartiers limitrophes dans un rayon de 10 km."
                }
              ].map((item, index) => (
                <details key={index} className="group py-3 cursor-pointer">
                  <summary className="font-serif font-bold text-sm sm:text-base text-[#2F4A2F] dark:text-[#D8BC7B] flex justify-between items-center bg-white/5 p-3 rounded hover:bg-[#6E7B5C]/15 transition-colors">
                    <span>{item.q}</span>
                    <span className="text-lg">+</span>
                  </summary>
                  <p className="text-xs sm:text-sm text-stone-500 leading-relaxed px-3 py-2 mt-1">{item.a}</p>
                </details>
              ))}
            </div>

          </div>
        )}

      </main>

      {/* FUTURISTIC AI CONCIERGE CHAT WINDOW PANEL */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 bg-zinc-900 border-2 border-[#D8BC7B] rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col h-[500px]">
          
          {/* Panel Header */}
          <div className="bg-[#2F4A2F] border-b-2 border-[#D8BC7B] p-4 text-white flex justify-between items-center select-none uppercase font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#44dd44] rounded-full animate-ping"></span>
              <span className="font-bold tracking-widest text-[#D8BC7B]">SIRI-Bot 5.0 VIP Concierge</span>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="hover:text-red-400 p-0.5 rounded transition-transform"><X className="w-5 h-5 text-[#D8BC7B]" /></button>
          </div>

          {/* Messages Flow Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[350px] bg-[#121612]">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className={`max-w-[85%] text-xs rounded-xl p-3 leading-relaxed border ${msg.role === 'user' ? 'bg-[#2F4A2F] text-white border-[#6E7B5C]/50 rounded-br-none' : 'bg-zinc-800 text-stone-50 border-[#D8BC7B]/20 rounded-bl-none'}`}>
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}
            {isChatTyping && (
              <div className="flex justify-start">
                <div className="bg-zinc-800 rounded-xl rounded-bl-none px-4 py-2 border border-zinc-700">
                  <span className="flex gap-1 items-center py-1">
                    <span className="w-2 h-2 bg-[#D8BC7B] rounded-full animate-bounce delay-100"></span>
                    <span className="w-2 h-2 bg-[#D8BC7B] rounded-full animate-bounce delay-200"></span>
                    <span className="w-2 h-2 bg-[#D8BC7B] rounded-full animate-bounce delay-300"></span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Input Panel Area */}
          <form onSubmit={handleChatSendMessage} className="p-3 border-t border-zinc-800 bg-zinc-950 flex gap-2">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about menu secrets, hours, reservations..." 
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-[#D8BC7B]"
            />
            <button type="submit" className="bg-[#2F4A2F] border border-[#D8BC7B]/50 text-[#D8BC7B] hover:bg-[#3d5f3d] rounded p-2 transition-colors flex items-center justify-center">
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-zinc-950 text-stone-400 py-12 mt-16 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 select-none text-xs">
          
          <div className="space-y-4">
            <h5 className="font-serif text-white text-base font-bold tracking-widest text-[#D8BC7B]">THE FAMILY</h5>
            <p className="leading-relaxed text-stone-500">Authentic Thai restaurant in the center of historic Bangkok district, Phra Nakhon. Transmitting recipes & warmth since three generations.</p>
            <div className="flex gap-2">
              <span className="border border-zinc-850 px-2 py-1 text-[9px] rounded uppercase font-mono text-[#D8BC7B]">API Mode 3000</span>
              <span className="border border-zinc-850 px-2 py-1 text-[9px] rounded uppercase font-mono text-stone-500">TLS Secured</span>
            </div>
          </div>

          <div className="space-y-3">
            <h5 className="font-serif text-white font-bold tracking-wider">Plan du Site</h5>
            <ul className="space-y-1.5 font-medium">
              <li><button onClick={() => setActiveTab('home')} className="hover:text-white transition-colors">Accueil</button></li>
              <li><button onClick={() => setActiveTab('history')} className="hover:text-white transition-colors">Notre Histoire</button></li>
              <li><button onClick={() => setActiveTab('menu')} className="hover:text-white transition-colors">Menu complet & Allergènes</button></li>
              <li><button onClick={() => setActiveTab('reservation')} className="hover:text-white transition-colors">Réservation en temps réel</button></li>
              <li><button onClick={() => setActiveTab('ordering')} className="hover:text-white transition-colors">Passer une commande express</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-serif text-white font-bold tracking-wider">Suivez-nous</h5>
            <p className="text-stone-500">Consultez nos capsules culinaires sur nos canaux officiels :</p>
            <div className="flex gap-3 text-stone-300">
              <span className="hover:text-[#D8BC7B] cursor-pointer">Instagram</span>
              <span className="hover:text-[#D8BC7B] cursor-pointer">TikTok</span>
              <span className="hover:text-[#D8BC7B] cursor-pointer">Facebook</span>
            </div>
          </div>

          <div className="space-y-4 font-mono">
            <h5 className="font-serif text-white font-bold tracking-wider text-stone-300">Newsletter Holographique</h5>
            <p className="text-[10px] text-stone-500 leading-normal">Inscrivez votre email pour recevoir les coupons promotions exclusifs et invitations d'événements privés.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your gold email..." className="bg-zinc-900 border border-zinc-800 p-2 text-[10px] text-white rounded w-full focus:outline-none" />
              <button onClick={() => alert("S’abonner: Inscription confirmée. Merci !")} className="bg-[#2F4A2F] text-white rounded px-3 border border-[#D8BC7B]/40 hover:bg-[#3d5f3d]">✓</button>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 border-t border-zinc-900 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] text-stone-600">
          <p>© 2026 THE FAMILY Bangkok. All Rights Reserveds. Crafting elegant gastronomy.</p>
          <p className="font-mono">PROUDLY SERVING WITH GOOGLE WORKSPACE APIS</p>
        </div>
      </footer>

    </div>
  );
}
