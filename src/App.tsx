import { useState, useEffect } from 'react';
import { 
  Search, 
  Moon, 
  Sun, 
  User, 
  ShoppingCart, 
  LogOut, 
  Heart, 
  X, 
  Check, 
  Truck, 
  Percent, 
  Star, 
  CheckCircle2, 
  CreditCard, 
  Wallet, 
  Calendar, 
  Copy, 
  ArrowLeft,
  ChevronRight,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, PaymentMethod } from './types';

export default function App() {
  // Authentication state
  const [currentUser, setCurrentUser] = useState<{ email: string; displayName: string } | null>(null);
  const [authStep, setAuthStep] = useState<'email' | 'otp' | 'authenticated'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [authStatus, setAuthStatus] = useState<{ text: string; type: 'success' | 'error' | 'info' | '' }>({ text: '', type: '' });
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // Shop & Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [darkMode, setDarkMode] = useState(false);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  // Modals
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', surname: '', phone: '' });
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [orderSuccessModalOpen, setOrderSuccessModalOpen] = useState(false);
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  const VALID_PROMO = 'SAVDO50';
  const DISCOUNT_PERCENT = 50;

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load products
  useEffect(() => {
    setLoading(true);
    fetch('https://dummyjson.com/products')
      .then((res) => {
        if (!res.ok) throw new Error('API request failed');
        return res.json();
      })
      .then((data) => {
        setProducts(data.products || []);
        setError(null);
      })
      .catch((err) => {
        console.error('Products fetch error:', err);
        // Fallback mock products for reliable offline demo
        const mockProducts: Product[] = [
          {
            id: 1,
            title: "Essence Mascara Lash Princess",
            description: "Uzun va hajmli kirpiklar uchun professional maskara.",
            price: 9.99,
            rating: 4.94,
            category: "beauty",
            thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png"
          },
          {
            id: 2,
            title: "Eyeshadow Palette with 12 Colors",
            description: "Yorqin va pastel ranglardagi sifatli ko'z bo'yoqlari palitrasi.",
            price: 19.99,
            rating: 4.5,
            category: "beauty",
            thumbnail: "https://cdn.dummyjson.com/products/images/beauty/Eyeshadow%20Palette%20with%2012%20Colors/thumbnail.png"
          },
          {
            id: 10,
            title: "Gucci Bloom Eau de Parfum",
            description: "Gullar iforiga boy, ayollar uchun premium atir.",
            price: 149.99,
            rating: 4.85,
            category: "beauty",
            thumbnail: "https://cdn.dummyjson.com/products/images/fragrances/Gucci%20Bloom%20Eau%20de%20Parfum/thumbnail.png"
          },
          {
            id: 15,
            title: "Wooden Cushion Chair",
            description: "Yumshoq yostiqli va mustahkam yog'och oyoqli zamonaviy stul.",
            price: 29.99,
            rating: 4.2,
            category: "home-decoration",
            thumbnail: "https://cdn.dummyjson.com/products/images/furniture/Wooden%20Cushion%20Chair/thumbnail.png"
          },
          {
            id: 20,
            title: "Decorative Flower Vase",
            description: "Uyingiz interyerini bezatuvchi nafis keramik guldon.",
            price: 12.49,
            rating: 4.1,
            category: "home-decoration",
            thumbnail: "https://cdn.dummyjson.com/products/images/furniture/Annibale%20Colombo%20Sofa/thumbnail.png"
          },
          {
            id: 25,
            title: "Sports Gym Dumbbells",
            description: "Sog'lom hayot tarzi va mashg'ulotlar uchun universal gantellar.",
            price: 34.99,
            rating: 4.78,
            category: "sports",
            thumbnail: "https://cdn.dummyjson.com/products/images/groceries/Apple/thumbnail.png" // placeholder-ish
          }
        ];
        setProducts(mockProducts);
        setError('Tashqi API ulanishida uzilish, zaxira mahsulotlar yuklandi.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Helper calculation functions
  const convertToSom = (usdPrice: number) => {
    return Math.round(usdPrice * 12600);
  };

  const getProductPrice = (p: Product) => {
    const baseSom = convertToSom(p.price);
    return promoApplied ? Math.round(baseSom * (100 - DISCOUNT_PERCENT) / 100) : baseSom;
  };

  const getProductOldPrice = (p: Product) => {
    return Math.round(convertToSom(p.price) * 1.3);
  };

  // Auth Operations
  const handleSendOtp = () => {
    if (!email || !email.includes('@')) {
      setAuthStatus({ text: "Iltimos, to'g'ri email kiriting!", type: 'error' });
      return;
    }

    setIsSendingOtp(true);
    setAuthStatus({ text: "Tasdiqlash kodi yuborilmoqda...", type: 'info' });

    // Generate 4 digit OTP code
    const generated = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(generated);

    // Simulate sending OTP
    setTimeout(() => {
      setIsSendingOtp(false);
      setAuthStep('otp');
      setAuthStatus({ 
        text: `Kodni yubordik! Demo uchun tasdiqlash kodi: ${generated}`, 
        type: 'success' 
      });
    }, 1200);
  };

  const handleVerifyOtp = () => {
    const enteredOtp = otp.join('');
    if (enteredOtp === generatedOtp) {
      setAuthStatus({ text: "Muvaffaqiyatli tasdiqlandi!", type: 'success' });
      setTimeout(() => {
        const username = email.split('@')[0];
        const userObj = { email, displayName: username };
        setCurrentUser(userObj);
        setAuthStep('authenticated');
      }, 800);
    } else {
      setAuthStatus({ text: "Tasdiqlash kodi noto'g'ri! Qayta urinib ko'ring.", type: 'error' });
      setOtp(['', '', '', '']);
      // Focus first input
      const firstInput = document.getElementById('otp-0');
      if (firstInput) firstInput.focus();
    }
  };

  const handleGoogleSignIn = () => {
    setAuthStatus({ text: "Google orqali kirish simulyatsiya qilinmoqda...", type: 'info' });
    setTimeout(() => {
      const demoEmail = 'google.user@gmail.com';
      const userObj = { email: demoEmail, displayName: 'Google Foydalanuvchisi' };
      setCurrentUser(userObj);
      setAuthStep('authenticated');
      setAuthStatus({ text: '', type: '' });
    }, 1000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthStep('email');
    setEmail('');
    setOtp(['', '', '', '']);
    setCart([]);
    setPromoApplied(false);
    setAuthStatus({ text: "Siz profilingizdan chiqdingiz.", type: 'info' });
  };

  // Cart Operations
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    ));
  };

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === VALID_PROMO) {
      promoApplied ? setPromoApplied(false) : setPromoApplied(true);
      setPromoInput('');
    } else {
      alert("Noto'g'ri promo kod! To'g'ri kod: SAVDO50");
    }
  };

  const toggleLike = (id: number) => {
    if (likedIds.includes(id)) {
      setLikedIds(likedIds.filter(item => item !== id));
    } else {
      setLikedIds([...likedIds, id]);
    }
  };

  // Order submission
  const handleCheckoutSubmit = () => {
    if (!checkoutForm.name || !checkoutForm.surname || !checkoutForm.phone) {
      alert("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }
    if (!selectedPaymentMethod) {
      alert("To'lov usulini tanlang!");
      return;
    }

    setOrderSubmitting(true);

    // Simulate sending order to Apps Script or Firestore
    setTimeout(() => {
      setOrderSubmitting(false);
      setCheckoutModalOpen(false);
      setOrderSuccessModalOpen(true);
      setCart([]);
      setSelectedPaymentMethod(null);
      setCheckoutForm({ name: '', surname: '', phone: '' });
    }, 1500);
  };

  // Calculate totals
  const totalOriginalPrice = cart.reduce((acc, item) => acc + convertToSom(item.product.price) * item.quantity, 0);
  const totalDiscountedPrice = cart.reduce((acc, item) => acc + getProductPrice(item.product) * item.quantity, 0);
  const totalSaving = totalOriginalPrice - totalDiscountedPrice;

  // Filtered products list
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? p.category.toLowerCase().includes(selectedCategory.toLowerCase()) : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* ==================== AUTH SCREEN ==================== */}
      {authStep !== 'authenticated' && (
        <div className="flex items-center justify-center min-h-screen p-4 bg-zinc-900/10 dark:bg-zinc-950">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-zinc-800 transition-all">
            <div className="text-center mb-8">
              <span className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider mb-3">
                Uzum Market Clone
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400">
                Kirish / Ro'yxatdan o'tish
              </h2>
              <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2">
                Buyurtmalaringizni boshqarish uchun tizimga kiring
              </p>
            </div>

            {authStep === 'email' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    Elektron pochta manzili
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>

                <button
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                  className="w-full py-3.5 px-4 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-semibold rounded-xl shadow-lg shadow-violet-500/20 active:scale-[0.98] transition flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Tasdiqlash kodini olish"
                  )}
                </button>

                <div className="relative flex items-center justify-center py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200 dark:border-zinc-800" />
                  </div>
                  <span className="relative px-3 bg-white dark:bg-zinc-900 text-xs text-gray-400 dark:text-zinc-500 uppercase">
                    yoki
                  </span>
                </div>

                <button
                  onClick={handleGoogleSignIn}
                  className="w-full py-3 px-4 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-950 text-gray-700 dark:text-zinc-300 font-semibold rounded-xl transition flex items-center justify-center gap-3"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.13-5.136 4.13A5.785 5.785 0 018.2 12.75a5.785 5.785 0 015.79-5.785c1.49 0 2.859.57 3.9 1.495l3.14-3.14A9.94 9.94 0 0013.99 2 10 10 0 003.985 11.99 10 10 0 0014 22c5.525 0 10-4.475 10-10 0-.645-.075-1.27-.205-1.875H12.24z"
                    />
                  </svg>
                  Google orqali tezkor kirish
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-center text-gray-600 dark:text-zinc-400 mb-4">
                    Kodni ushbu elektron pochtaga yubordik: <br />
                    <strong className="text-gray-900 dark:text-white">{email}</strong>
                  </p>
                  <div className="flex justify-center gap-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          const newOtp = [...otp];
                          newOtp[index] = val;
                          setOtp(newOtp);

                          // Auto-focus next input
                          if (val && index < 3) {
                            const nextInput = document.getElementById(`otp-${index + 1}`);
                            if (nextInput) nextInput.focus();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace' && !digit && index > 0) {
                            const prevInput = document.getElementById(`otp-${index - 1}`);
                            if (prevInput) prevInput.focus();
                          }
                        }}
                        className="w-14 h-14 text-center text-2xl font-bold bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={handleVerifyOtp}
                    className="w-full py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-lg active:scale-[0.98] transition"
                  >
                    Tasdiqlash va kirish
                  </button>
                  <button
                    onClick={() => {
                      setAuthStep('email');
                      setAuthStatus({ text: '', type: '' });
                    }}
                    className="w-full py-3 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 font-semibold rounded-xl transition"
                  >
                    Orqaga qaytish
                  </button>
                </div>
              </div>
            )}

            {/* Live feedback alert */}
            {authStatus.text && (
              <div className={`mt-6 p-4 rounded-xl border text-sm font-medium ${
                authStatus.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                authStatus.type === 'error' ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400' :
                'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/30 text-blue-700 dark:text-blue-400'
              }`}>
                {authStatus.text}
              </div>
            )}

            <div className="text-center mt-8 text-xs text-gray-400 dark:text-zinc-500">
              Tizimga kirish orqali siz <a href="#" className="text-violet-600 dark:text-violet-400 hover:underline">Foydalanish shartlari</a>ga rozilik bildirasiz.
            </div>
          </div>
        </div>
      )}

      {/* ==================== MAIN MARKET SCREEN ==================== */}
      {authStep === 'authenticated' && (
        <div className="pb-16">
          
          {/* Header */}
          <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 dark:bg-zinc-900/90 border-b border-gray-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              
              <div className="flex items-center justify-between">
                <a href="#" className="flex items-center gap-2 group">
                  <span className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center font-black text-white text-xl shadow-md shadow-violet-500/20 group-hover:scale-105 transition-transform">
                    U
                  </span>
                  <span className="font-extrabold text-2xl tracking-tight text-gray-900 dark:text-white">
                    uzum <span className="text-violet-600 dark:text-violet-400">market</span>
                  </span>
                </a>
                
                <div className="flex items-center gap-2 md:hidden">
                  <button 
                    onClick={() => setDarkMode(!darkMode)} 
                    className="p-2.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300"
                  >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                  <button 
                    onClick={() => setIsCartOpen(true)}
                    className="p-2.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 relative"
                  >
                    <ShoppingCart size={20} />
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-violet-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                        {cart.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Real-time responsive search */}
              <div className="relative flex-1 max-w-xl mx-auto w-full">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500">
                  <Search size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Mahsulotlar bo'yicha tezkor qidirish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:bg-white transition-all text-sm"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Header actions (Desktop) */}
              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-3 rounded-xl bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                  title="Mavzuni o'zgartirish"
                >
                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-sm">
                    {currentUser?.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-gray-400 dark:text-zinc-500 uppercase tracking-wider font-semibold">Profil</div>
                    <div className="text-sm font-semibold text-gray-950 dark:text-white max-w-[120px] truncate">
                      {currentUser?.displayName}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl flex items-center gap-2.5 shadow-md shadow-violet-500/10 transition active:scale-[0.98]"
                >
                  <ShoppingCart size={18} />
                  <span>Savat</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded-md text-xs font-bold">
                    {cart.reduce((total, item) => total + item.quantity, 0)}
                  </span>
                </button>

                <button
                  onClick={handleLogout}
                  className="p-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-xl transition"
                  title="Tizimdan chiqish"
                >
                  <LogOut size={18} />
                </button>
              </div>

            </div>
          </header>

          {/* Promo Strip */}
          <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 text-white font-medium text-sm py-3 px-4 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.15)_50%,transparent_75%)] bg-[length:250px_250px] animate-[shimmer_3s_infinite_linear]" />
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10 text-center">
              <span className="flex items-center gap-1.5 font-semibold">
                <Sparkles size={16} className="text-amber-300 animate-pulse" />
                Barcha mahsulotlarda maxsus chegirma! Promo kodni ishlating:
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(VALID_PROMO);
                    alert("SAVDO50 promo kodi ko'chirib olindi!");
                  }}
                  className="px-3 py-1 bg-white/25 hover:bg-white/35 active:scale-95 transition border border-white/25 font-mono font-extrabold tracking-wider rounded-lg flex items-center gap-1 text-xs"
                >
                  {VALID_PROMO}
                  <Copy size={12} />
                </button>
                <span className="text-xs text-white/80 font-bold bg-zinc-950/20 px-2 py-0.5 rounded-full uppercase">
                  50% Chegirma
                </span>
              </div>
            </div>
          </div>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-12">
            
            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white p-8 md:p-12 shadow-xl border border-violet-800/20">
              <div className="absolute inset-0 bg-radial-gradient opacity-30" />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                <div className="lg:col-span-7 space-y-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/30 text-violet-300 text-xs font-bold tracking-wider uppercase">
                    <Sparkles size={12} className="text-violet-400" />
                    Hafta Mahsuloti
                  </span>
                  
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
                    Essence Mascara <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-amber-300">
                      Lash Princess
                    </span>
                  </h1>
                  
                  <p className="text-lg text-indigo-100/80 font-medium max-w-xl leading-relaxed">
                    Uzun va har doimgidan ham hajmli kirpiklar uchun eng yaxshi professional maskara. Kun davomida qoraymaydi va uzoq saqlanadi.
                  </p>

                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <span className="block text-xs text-indigo-300 uppercase tracking-widest font-semibold">Eski narx</span>
                      <span className="text-xl text-indigo-200/60 line-through font-bold">189 000 so'm</span>
                    </div>
                    <div className="text-left">
                      <span className="block text-xs text-amber-300 uppercase tracking-widest font-semibold">Aksiya narxi</span>
                      <span className="text-3xl font-extrabold text-white">94 500 so'm</span>
                    </div>
                    <span className="px-3 py-1.5 bg-rose-500 text-white font-extrabold rounded-lg text-sm shadow-md animate-pulse">
                      -50%
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 max-w-md bg-white/5 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <div className="flex-1 text-left">
                      <div className="text-xs text-indigo-200">Promo kodni nusxalash:</div>
                      <div className="text-xl font-black text-amber-300 tracking-wider">SAVDO50</div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(VALID_PROMO);
                        alert("SAVDO50 ko'chirildi!");
                      }}
                      className="px-5 py-2.5 bg-white text-violet-950 hover:bg-indigo-50 font-bold rounded-xl text-sm transition"
                    >
                      Nusxalash
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedCategory('beauty');
                      document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-8 py-4 bg-white text-violet-900 hover:bg-violet-50 font-extrabold rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <ShoppingBag size={20} />
                    Hozir xarid qilish
                  </button>
                </div>

                <div className="lg:col-span-5 flex justify-center">
                  <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
                    <div className="absolute inset-0 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
                    <img 
                      src="https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png" 
                      alt="Mascara"
                      className="max-w-full max-h-full object-contain relative z-10 filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-[bounce_5s_infinite_ease-in-out]"
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* Quick Categories filter */}
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Percent size={20} className="text-violet-600 dark:text-violet-400" />
                Mashhur kategoriyalar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <button
                  onClick={() => {
                    setSelectedCategory(selectedCategory === 'beauty' ? '' : 'beauty');
                  }}
                  className={`p-6 rounded-2xl text-left relative overflow-hidden transition group border ${
                    selectedCategory === 'beauty' 
                      ? 'border-violet-600 dark:border-violet-400 bg-violet-50 dark:bg-violet-950/20' 
                      : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-300 dark:hover:border-violet-800'
                  }`}
                >
                  <div className="relative z-10 space-y-2">
                    <span className="text-3xl">💄</span>
                    <h4 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">Kosmetika</h4>
                    <p className="text-xs text-gray-400 dark:text-zinc-500">Go'zallik va parvarish vositalari</p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 text-gray-100 dark:text-zinc-800/10 text-8xl font-black select-none pointer-events-none group-hover:scale-110 transition-transform">
                    GLAM
                  </div>
                </button>

                <button
                  onClick={() => {
                    setSelectedCategory(selectedCategory === 'home-decoration' ? '' : 'home-decoration');
                  }}
                  className={`p-6 rounded-2xl text-left relative overflow-hidden transition group border ${
                    selectedCategory === 'home-decoration' 
                      ? 'border-violet-600 dark:border-violet-400 bg-violet-50 dark:bg-violet-950/20' 
                      : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-300 dark:hover:border-violet-800'
                  }`}
                >
                  <div className="relative z-10 space-y-2">
                    <span className="text-3xl">🏠</span>
                    <h4 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">Uy jihozlari</h4>
                    <p className="text-xs text-gray-400 dark:text-zinc-500">Mebel va dekor mahsulotlari</p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 text-gray-100 dark:text-zinc-800/10 text-8xl font-black select-none pointer-events-none group-hover:scale-110 transition-transform">
                    HOME
                  </div>
                </button>

                <button
                  onClick={() => {
                    setSelectedCategory(selectedCategory === 'sports' ? '' : 'sports');
                  }}
                  className={`p-6 rounded-2xl text-left relative overflow-hidden transition group border ${
                    selectedCategory === 'sports' 
                      ? 'border-violet-600 dark:border-violet-400 bg-violet-50 dark:bg-violet-950/20' 
                      : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-violet-300 dark:hover:border-violet-800'
                  }`}
                >
                  <div className="relative z-10 space-y-2">
                    <span className="text-3xl">⚽</span>
                    <h4 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">Sport jihozlari</h4>
                    <p className="text-xs text-gray-400 dark:text-zinc-500">SAVDO50 chegirmasi amal qiladi</p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 text-gray-100 dark:text-zinc-800/10 text-8xl font-black select-none pointer-events-none group-hover:scale-110 transition-transform">
                    FIT
                  </div>
                </button>

              </div>
            </section>

            {/* Products grid Section */}
            <section id="products-section" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                    {selectedCategory ? `${selectedCategory.toUpperCase()} mahsulotlari` : "Hafta aksiyalari va chegirmalar"}
                  </h2>
                  <p className="text-sm text-gray-400 dark:text-zinc-500">
                    Siz uchun maxsus tanlangan sifatli va hamyonbop mahsulotlar
                  </p>
                </div>
                
                {selectedCategory && (
                  <button 
                    onClick={() => setSelectedCategory('')}
                    className="self-start sm:self-auto text-xs font-semibold px-3 py-1.5 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 rounded-lg flex items-center gap-1"
                  >
                    Kategoriyani tozalash <X size={14} />
                  </button>
                )}
              </div>

              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl p-4 space-y-4 animate-pulse">
                      <div className="w-full h-44 bg-gray-200 dark:bg-zinc-800 rounded-xl" />
                      <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-2/3" />
                      <div className="h-3 bg-gray-200 dark:bg-zinc-800 rounded w-1/2" />
                      <div className="flex items-center justify-between pt-2">
                        <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-1/3" />
                        <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-zinc-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800">
                  <div className="text-4xl mb-3">🔍</div>
                  <h3 className="text-lg font-bold">Mahsulot topilmadi</h3>
                  <p className="text-sm text-gray-400 dark:text-zinc-500 mt-1">
                    Boshqa kalit so'z bilan qidirib ko'ring yoki kategoriyani o'zgartiring.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredProducts.map((p) => {
                    const price = getProductPrice(p);
                    const oldPrice = getProductOldPrice(p);
                    const isLiked = likedIds.includes(p.id);

                    return (
                      <div 
                        key={p.id}
                        onClick={() => setSelectedProductDetail(p)}
                        className="group bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-zinc-800 hover:border-violet-300 dark:hover:border-violet-900 hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-none transition-all duration-300 cursor-pointer flex flex-col justify-between"
                      >
                        <div className="p-4 bg-gray-50 dark:bg-zinc-950 flex items-center justify-center h-48 relative overflow-hidden">
                          {promoApplied && (
                            <span className="absolute top-3 left-3 px-2 py-0.5 bg-rose-500 text-white font-black rounded-lg text-xs tracking-wider z-10 animate-pulse">
                              -50%
                            </span>
                          )}
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(p.id);
                            }}
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-white dark:bg-zinc-800 flex items-center justify-center shadow-md border border-gray-100 dark:border-zinc-700 hover:scale-110 active:scale-95 transition-transform z-10 ${
                              isLiked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-500 dark:text-zinc-400'
                            }`}
                          >
                            <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
                          </button>

                          <img 
                            src={p.thumbnail} 
                            alt={p.title}
                            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div className="space-y-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-2 text-sm group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                              {p.title}
                            </h4>
                            <div className="flex items-center gap-1">
                              <Star size={13} className="fill-amber-400 text-amber-400" />
                              <span className="text-xs font-bold text-amber-500">{p.rating}</span>
                            </div>
                          </div>

                          <div className="flex items-end justify-between pt-2 border-t border-gray-50 dark:border-zinc-800">
                            <div>
                              <span className="block text-[10px] text-gray-400 dark:text-zinc-500 line-through">
                                {oldPrice.toLocaleString()} so'm
                              </span>
                              <span className={`text-base font-extrabold ${promoApplied ? 'text-rose-500 dark:text-rose-400' : 'text-gray-900 dark:text-white'}`}>
                                {price.toLocaleString()} so'm
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(p);
                                alert("Mahsulot savatga qo'shildi!");
                              }}
                              className="w-10 h-10 bg-gray-50 dark:bg-zinc-800 border border-gray-100 dark:border-zinc-700 rounded-xl flex items-center justify-center text-gray-700 dark:text-zinc-300 hover:bg-violet-600 dark:hover:bg-violet-600 hover:text-white dark:hover:text-white hover:border-violet-600 transition duration-200"
                              title="Savatga qo'shish"
                            >
                              <ShoppingCart size={16} />
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </section>

          </main>

          {/* Footer branding */}
          <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 pt-8 border-t border-gray-200 dark:border-zinc-800 text-center text-xs text-gray-400 dark:text-zinc-500 space-y-2">
            <div>&copy; 2026 Uzum Market Clone. Barcha huquqlar himoyalangan.</div>
            <div>Dasturchi: mavlonovfahriddin991@gmail.com</div>
          </footer>

        </div>
      )}

      {/* ==================== CART DRAWER / SIDEBAR ==================== */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50"
            />
            
            {/* Sidebar content */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-zinc-900 shadow-2xl z-50 flex flex-col border-l border-gray-100 dark:border-zinc-800"
            >
              
              <div className="p-5 border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={20} className="text-violet-600" />
                  <h3 className="font-extrabold text-lg">Xarid Savatchasi</h3>
                  <span className="bg-gray-100 dark:bg-zinc-800 text-xs text-gray-500 px-2 py-0.5 rounded-full font-bold">
                    {cart.reduce((total, item) => total + item.quantity, 0)} ta
                  </span>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Items scroll list */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20 text-gray-400">
                    <ShoppingCart size={48} className="mx-auto mb-3 text-gray-300" />
                    <p className="font-medium text-gray-500">Savatchangiz bo'sh</p>
                    <p className="text-xs text-gray-400 mt-1">Siz xarid qiladigan mahsulotlar shu yerda ko'rinadi.</p>
                  </div>
                ) : (
                  cart.map((item) => {
                    const price = getProductPrice(item.product);
                    const oldPrice = getProductOldPrice(item.product);

                    return (
                      <div 
                        key={item.product.id}
                        className="flex gap-4 p-3 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-xl"
                      >
                        <div className="w-16 h-16 bg-white dark:bg-zinc-900 rounded-lg p-2 border border-gray-200/50 dark:border-zinc-800 flex items-center justify-center shrink-0">
                          <img 
                            src={item.product.thumbnail} 
                            alt={item.product.title} 
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        
                        <div className="flex-1 space-y-1 min-w-0">
                          <h4 className="font-semibold text-xs text-gray-900 dark:text-white truncate">
                            {item.product.title}
                          </h4>
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-extrabold text-violet-600 dark:text-violet-400">
                              {price.toLocaleString()} so'm
                            </span>
                            {promoApplied && (
                              <span className="text-[10px] text-gray-400 line-through">
                                {oldPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                          
                          {/* Quantity selector */}
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="w-6 h-6 border border-gray-200 dark:border-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded flex items-center justify-center font-bold text-xs"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-gray-800 dark:text-zinc-200">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="w-6 h-6 border border-gray-200 dark:border-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded flex items-center justify-center font-bold text-xs"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <button 
                          onClick={() => removeFromCart(item.product.id)}
                          className="self-start text-gray-400 hover:text-rose-500 p-1 transition"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Cart Drawer Footer */}
              <div className="p-5 border-t border-gray-200 dark:border-zinc-800 space-y-4 bg-gray-50/50 dark:bg-zinc-950/20">
                
                {/* Promo application block */}
                {cart.length > 0 && (
                  <div className="space-y-2">
                    {promoApplied ? (
                      <div className="flex items-center justify-between p-2.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-xl">
                        <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-bold">
                          <Percent size={14} />
                          <span>Promo kod (SAVDO50): -50%</span>
                        </div>
                        <button 
                          onClick={() => setPromoApplied(false)}
                          className="text-xs font-extrabold text-rose-600 hover:underline"
                        >
                          Bekor qilish
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Promo kod (SAVDO50)"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 font-mono text-sm uppercase tracking-wider"
                        />
                        <button
                          onClick={handleApplyPromo}
                          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-xl font-bold text-xs transition"
                        >
                          Qo'llash
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Receipt Details */}
                <div className="space-y-2.5 text-sm font-medium">
                  <div className="flex justify-between text-gray-500 dark:text-zinc-400">
                    <span>Asl narxi:</span>
                    <span>{totalOriginalPrice.toLocaleString()} so'm</span>
                  </div>
                  {promoApplied && totalSaving > 0 && (
                    <div className="flex justify-between text-rose-600 dark:text-rose-400">
                      <span>Promo kod chegirmasi:</span>
                      <span>-{totalSaving.toLocaleString()} so'm</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-gray-200 dark:border-zinc-800">
                    <span className="font-extrabold text-gray-900 dark:text-white">Jami to'lash:</span>
                    <span className="text-xl font-black text-violet-600 dark:text-violet-400">
                      {totalDiscountedPrice.toLocaleString()} so'm
                    </span>
                  </div>
                </div>

                <button
                  disabled={cart.length === 0}
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutModalOpen(true);
                  }}
                  className="w-full py-3.5 px-4 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 dark:disabled:bg-zinc-800 text-white font-extrabold rounded-xl text-center shadow-lg active:scale-[0.98] transition"
                >
                  Rasmiylashtirishga o'tish
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ==================== PRODUCT DETAIL MODAL ==================== */}
      <AnimatePresence>
        {selectedProductDetail && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProductDetail(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-zinc-800 flex flex-col md:flex-row relative"
              >
                <button 
                  onClick={() => setSelectedProductDetail(null)}
                  className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-zinc-200 z-10"
                >
                  <X size={20} />
                </button>

                {/* Left media */}
                <div className="p-6 bg-gray-50 dark:bg-zinc-950 md:w-1/2 flex items-center justify-center border-b md:border-b-0 md:border-r border-gray-100 dark:border-zinc-800">
                  <img 
                    src={selectedProductDetail.thumbnail} 
                    alt={selectedProductDetail.title} 
                    className="max-w-xs max-h-64 object-contain filter drop-shadow-md"
                  />
                </div>

                {/* Right info */}
                <div className="p-8 md:w-1/2 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="px-2.5 py-1 rounded-md bg-gray-100 dark:bg-zinc-800 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
                      {selectedProductDetail.category}
                    </span>
                    <h3 className="text-2xl font-black tracking-tight text-gray-950 dark:text-white">
                      {selectedProductDetail.title}
                    </h3>
                    
                    <div className="flex items-center gap-1.5">
                      <Star size={16} className="fill-amber-400 text-amber-400" />
                      <span className="font-bold text-sm text-amber-600">{selectedProductDetail.rating} (Reyting)</span>
                    </div>

                    <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
                      {selectedProductDetail.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-violet-600 dark:text-violet-400">
                        {getProductPrice(selectedProductDetail).toLocaleString()} so'm
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        {getProductOldPrice(selectedProductDetail).toLocaleString()} so'm
                      </span>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          addToCart(selectedProductDetail);
                          alert("Mahsulot savatga qo'shildi!");
                        }}
                        className="flex-1 py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-xl shadow-lg transition text-center"
                      >
                        Savatga qo'shish
                      </button>
                      <button
                        onClick={() => toggleLike(selectedProductDetail.id)}
                        className={`p-3.5 rounded-xl border flex items-center justify-center transition ${
                          likedIds.includes(selectedProductDetail.id) 
                            ? 'bg-rose-50 border-rose-200 text-rose-500' 
                            : 'border-gray-200 dark:border-zinc-800 text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        <Heart size={18} fill={likedIds.includes(selectedProductDetail.id) ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>
                </div>

              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ==================== CHECKOUT MODAL ==================== */}
      <AnimatePresence>
        {checkoutModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-zinc-800 p-8 relative flex flex-col max-h-[90vh]"
            >
              <button 
                onClick={() => setCheckoutModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-zinc-200 z-10"
              >
                <X size={20} />
              </button>

              <div className="mb-6 text-center">
                <h3 className="text-2xl font-black text-gray-950 dark:text-white">Buyurtma Rasmiylashtirish</h3>
                <p className="text-xs text-gray-400 mt-1">Yetkazib berish va shaxsiy ma'lumotlaringizni to'ldiring</p>
              </div>

              {/* Scrollable form inside */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-5">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">Ism</label>
                    <input 
                      type="text" 
                      placeholder="Masalan, Fahriddin"
                      value={checkoutForm.name}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">Familiya</label>
                    <input 
                      type="text" 
                      placeholder="Mavlonov"
                      value={checkoutForm.surname}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, surname: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">Telefon raqam</label>
                  <input 
                    type="tel" 
                    placeholder="+998 90 123 45 67"
                    value={checkoutForm.phone}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>

                {/* Custom Payment Radio Grid */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wide mb-1">To'lov usuli</label>
                  <div className="grid grid-cols-1 gap-2">
                    
                    <button
                      onClick={() => setSelectedPaymentMethod('Naqt pul')}
                      className={`flex items-center gap-4 p-4 rounded-xl border text-left transition ${
                        selectedPaymentMethod === 'Naqt pul' 
                          ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20' 
                          : 'border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-950'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedPaymentMethod === 'Naqt pul' ? 'border-violet-600 bg-violet-600' : 'border-gray-300'
                      }`}>
                        {selectedPaymentMethod === 'Naqt pul' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                        <Wallet size={18} />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-sm text-gray-900 dark:text-white">Naqt pul orqali</div>
                        <div className="text-xs text-gray-400 dark:text-zinc-500">Kuryerga yetkazib berish vaqtida to'lash</div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedPaymentMethod('Karta orqali')}
                      className={`flex items-center gap-4 p-4 rounded-xl border text-left transition ${
                        selectedPaymentMethod === 'Karta orqali' 
                          ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20' 
                          : 'border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-950'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedPaymentMethod === 'Karta orqali' ? 'border-violet-600 bg-violet-600' : 'border-gray-300'
                      }`}>
                        {selectedPaymentMethod === 'Karta orqali' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                        <CreditCard size={18} />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-sm text-gray-900 dark:text-white">Karta orqali</div>
                        <div className="text-xs text-gray-400 dark:text-zinc-500">Humo, Uzcard, Visa onlayn to'lov</div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedPaymentMethod("Muddatli to'lov")}
                      className={`flex items-center gap-4 p-4 rounded-xl border text-left transition ${
                        selectedPaymentMethod === "Muddatli to'lov" 
                          ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20' 
                          : 'border-gray-100 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-950'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedPaymentMethod === "Muddatli to'lov" ? 'border-violet-600 bg-violet-600' : 'border-gray-300'
                      }`}>
                        {selectedPaymentMethod === "Muddatli to'lov" && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400">
                        <Calendar size={18} />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-sm text-gray-900 dark:text-white">Nasiya / Muddatli to'lov</div>
                        <div className="text-xs text-gray-400 dark:text-zinc-500">3, 6 yoki 12 oyga foizsiz bo'lib to'lash</div>
                      </div>
                    </button>

                  </div>
                </div>

                {/* Sub-summary card */}
                <div className="p-4 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-2xl space-y-2 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Mahsulotlar soni:</span>
                    <span className="font-bold text-gray-800 dark:text-zinc-300">
                      {cart.reduce((total, item) => total + item.quantity, 0)} ta
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-rose-500">
                      <span>Promo kod (50%):</span>
                      <span>-{totalSaving.toLocaleString()} so'm</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-gray-200 dark:border-zinc-800">
                    <span className="font-extrabold text-gray-900 dark:text-white">Jami summa:</span>
                    <span className="text-lg font-black text-violet-600">
                      {totalDiscountedPrice.toLocaleString()} so'm
                    </span>
                  </div>
                </div>

              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800 flex gap-3">
                <button
                  onClick={() => setCheckoutModalOpen(false)}
                  className="flex-1 py-3 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-950 font-bold rounded-xl text-sm text-gray-600 dark:text-zinc-400 transition"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={handleCheckoutSubmit}
                  disabled={orderSubmitting}
                  className="flex-2 py-3 bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-xl text-sm shadow-lg shadow-violet-500/10 transition active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {orderSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Yuborilmoqda...
                    </>
                  ) : (
                    "Buyurtmani tasdiqlash"
                  )}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== SUCCESS CELEBRATION MODAL ==================== */}
      <AnimatePresence>
        {orderSuccessModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-8 text-center shadow-2xl border border-gray-100 dark:border-zinc-800 flex flex-col items-center space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner animate-[bounce_1.5s_infinite_ease-in-out]">
                <CheckCircle2 size={36} />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">Buyurtmangiz qabul qilindi!</h3>
                <p className="text-sm text-gray-500 dark:text-zinc-400">
                  Xaridingiz muvaffaqiyatli rasmiylashtirildi. Tez orada siz bilan bog'lanamiz!
                </p>
              </div>

              <div className="w-full p-4 bg-gray-50 dark:bg-zinc-950 rounded-2xl border border-gray-100 dark:border-zinc-800 flex items-center gap-3.5 text-left text-sm font-semibold text-gray-800 dark:text-zinc-200">
                <div className="p-2 bg-violet-100 dark:bg-violet-900/30 text-violet-600 rounded-lg">
                  <Truck size={18} />
                </div>
                <div>
                  <div>Tezkor va xavfsiz yetkazib berish</div>
                  <div className="text-xs text-gray-400 font-medium mt-0.5">3-4 kun ichida uyingizgacha olib boramiz</div>
                </div>
              </div>

              <button
                onClick={() => setOrderSuccessModalOpen(false)}
                className="w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white font-extrabold rounded-xl shadow-lg transition active:scale-[0.98]"
              >
                Tushunarli, xaridni davom ettirish
              </button>

              <p className="text-xs text-gray-400 dark:text-zinc-500 font-medium">Uzum Market bilan oson va tez xarid qiling! 🛍️</p>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
