import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { toyService } from '../services/toyService';
import DemoCheckout from '../components/DemoCheckout';
import ToyBoxDrawer from '../components/ToyBoxDrawer';
import PaymentHistoryModal from '../components/PaymentHistoryModal';
import ThemeToggle from '../components/ThemeToggle';
import StoreFooter from '../components/StoreFooter';
import PlayWonderMark, { PlayWonderWordmark } from '../components/PlayWonderLogo';
import './ToysHome.css';

// Currency Formatter for Indian Rupees
const formatINR = (val) => {
  if (val === undefined || val === null) return '₹0';
  return '₹' + Number(val).toLocaleString('en-IN');
};

// Fallback seed catalog if backend is loading
const DEFAULT_TOYS = [
  {
    id: 1,
    name: 'LEGO Star Wars Millennium Falcon Starship (7,541 Pcs)',
    brand: 'LEGO',
    category: 'BUILDING_BLOCKS',
    ageGroup: '12+ yrs',
    material: 'High-Grade ABS Plastic',
    safetyCertified: true,
    price: 14999,
    mrp: 16999,
    stockQuantity: 25,
    imageUrl: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=80',
    description: 'The ultimate LEGO Star Wars collector model. Features intricate exterior detailing, upper and lower quad laser cannons, and landing legs.',
    rating: 4.9,
    reviewCount: 340
  },
  {
    id: 2,
    name: 'Hot Wheels City Ultimate Garage with Robo T-Rex Attack',
    brand: 'Hot Wheels',
    category: 'RC_VEHICLES',
    ageGroup: '3-5 yrs',
    material: 'Durable Non-Toxic Plastic & Die-Cast',
    safetyCertified: true,
    price: 8499,
    mrp: 9999,
    stockQuantity: 40,
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    description: 'Enormous 3-foot tall multi-level parking garage holding 100+ cars with dual motorized elevator and thrilling T-Rex obstacle track.',
    rating: 4.8,
    reviewCount: 512
  },
  {
    id: 3,
    name: 'Fisher-Price Deluxe Kick & Play Piano Baby Gym',
    brand: 'Fisher-Price',
    category: 'EDUCATIONAL',
    ageGroup: '0-2 yrs',
    material: 'Ultra-Soft BPA-Free Fabric & Plastic',
    safetyCertified: true,
    price: 3299,
    mrp: 3999,
    stockQuantity: 60,
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    description: 'Award-winning multi-stage activity gym with musical light-up piano keys and 5 repositionable sensory discovery toys.',
    rating: 4.9,
    reviewCount: 820
  },
  {
    id: 4,
    name: 'Marvel Legends Avengers Iron Man Mark 85 Electronic Figure',
    brand: 'Hasbro',
    category: 'ACTION_FIGURES',
    ageGroup: '6-8 yrs',
    material: 'Premium Articulated PVC & LED',
    safetyCertified: true,
    price: 2499,
    mrp: 2999,
    stockQuantity: 85,
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
    description: 'Highly poseable 12-inch Iron Man action figure featuring glowing Arc Reactor and movie-accurate Nanotech armor detailing.',
    rating: 4.8,
    reviewCount: 410
  },
  {
    id: 5,
    name: 'Monopoly Deluxe Classic Family Board Game India Edition',
    brand: 'Hasbro Gaming',
    category: 'BOARD_GAMES',
    ageGroup: '6-8 yrs',
    material: 'Premium Cardstock & Golden Metal',
    safetyCertified: true,
    price: 1799,
    mrp: 2199,
    stockQuantity: 120,
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
    description: 'The worlds most popular fast-dealing property trading game. Buy, sell, and trade Indian landmarks with luxury foil banker tray.',
    rating: 4.7,
    reviewCount: 650
  },
  {
    id: 6,
    name: 'Melissa & Doug Deluxe Solid Wood Building Railway Express',
    brand: 'Melissa & Doug',
    category: 'EDUCATIONAL',
    ageGroup: '3-5 yrs',
    material: '100% Sustainable Natural Hardwood',
    safetyCertified: true,
    price: 5499,
    mrp: 6499,
    stockQuantity: 30,
    imageUrl: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80',
    description: '100-piece wooden train track set with curved tracks, suspension bridge, magnetic crane, and safety-certified rounded edges.',
    rating: 5.0,
    reviewCount: 230
  },
  {
    id: 7,
    name: 'Barbie Deluxe 3-Story Dreamhouse with Pool & Slide',
    brand: 'Mattel',
    category: 'PLUSH',
    ageGroup: '3-5 yrs',
    material: 'Shatterproof Engineered Plastic',
    safetyCertified: true,
    price: 12999,
    mrp: 14999,
    stockQuantity: 20,
    imageUrl: 'https://images.unsplash.com/photo-1581557991964-125469da3b8a?auto=format&fit=crop&w=800&q=80',
    description: 'Measures 43 inches tall with 10 play zones, 360-degree play, working elevator, DJ booth with party lights, and pet elevator.',
    rating: 4.9,
    reviewCount: 190
  },
  {
    id: 8,
    name: 'DJI Tello HD Camera Mini Stunt RC Quadcopter Drone',
    brand: 'Ryze Tech / DJI',
    category: 'RC_VEHICLES',
    ageGroup: '12+ yrs',
    material: 'Lightweight Carbon-Composite',
    safetyCertified: true,
    price: 9999,
    mrp: 11499,
    stockQuantity: 35,
    imageUrl: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80',
    description: 'Equipped with Intel processor, 720p HD electronic image stabilization camera, 8D aerial flips, and Scratch coding support.',
    rating: 4.7,
    reviewCount: 380
  },
  {
    id: 9,
    name: 'Nerf Ultra One High-Velocity Motorized Dart Blaster',
    brand: 'Nerf',
    category: 'ACTION_FIGURES',
    ageGroup: '9-12 yrs',
    material: 'Impact-Resistant Polymer',
    safetyCertified: true,
    price: 4199,
    mrp: 4999,
    stockQuantity: 50,
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    description: 'Motorized dart firing up to 120 feet (36 meters). Includes high-capacity 25-dart rotating drum and aerodynamic Ultra darts.',
    rating: 4.8,
    reviewCount: 290
  },
  {
    id: 10,
    name: 'Catan 5th Edition Strategy Trade & Settle Board Game',
    brand: 'Catan Studio',
    category: 'BOARD_GAMES',
    ageGroup: '12+ yrs',
    material: 'Heavyweight Linen Cardboard & Wood',
    safetyCertified: true,
    price: 3499,
    mrp: 3999,
    stockQuantity: 70,
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
    description: 'The legendary game of discovery and trading. Acquire resources to build roads, settlements, and cities across Catan island.',
    rating: 4.9,
    reviewCount: 940
  },
  {
    id: 11,
    name: 'Aurora World 4-Foot Giant Cuddle Soft Teddy Bear',
    brand: 'Aurora',
    category: 'PLUSH',
    ageGroup: '0-2 yrs',
    material: 'Hypoallergenic Velvet Microfiber',
    safetyCertified: true,
    price: 2999,
    mrp: 3499,
    stockQuantity: 45,
    imageUrl: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80',
    description: 'Enormous 48-inch soft huggable plush bear with lock-washer eyes for infant safety, super-squishy premium polyester stuffing.',
    rating: 5.0,
    reviewCount: 580
  },
  {
    id: 12,
    name: 'Ravensburger 3D Night Edition Eiffel Tower Puzzle (216 Pcs)',
    brand: 'Ravensburger',
    category: 'BUILDING_BLOCKS',
    ageGroup: '9-12 yrs',
    material: 'Curved Plastic with EasyClick',
    safetyCertified: true,
    price: 2299,
    mrp: 2799,
    stockQuantity: 55,
    imageUrl: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80',
    description: 'Stunning 18-inch tall 3D architectural model with built-in multi-color LED illumination. Interlocking pieces require zero glue.',
    rating: 4.8,
    reviewCount: 310
  },
  {
    id: 13,
    name: 'Play-Doh Kitchen Creations Ultimate Swirl Ice Cream Station',
    brand: 'Play-Doh',
    category: 'EDUCATIONAL',
    ageGroup: '3-5 yrs',
    material: 'Non-Toxic Modeling Compound',
    safetyCertified: true,
    price: 1499,
    mrp: 1999,
    stockQuantity: 80,
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    description: 'Create colourful pretend ice cream treats, sprinkles, and crazy swirls with 8 cans of dual-color compound and candy topping tools.',
    rating: 4.8,
    reviewCount: 375
  },
  {
    id: 14,
    name: 'Transformers Generations Legacy Leader Galvatron Action Figure',
    brand: 'Hasbro',
    category: 'ACTION_FIGURES',
    ageGroup: '9-12 yrs',
    material: 'Durable Die-Cast Metal & ABS',
    safetyCertified: true,
    price: 3999,
    mrp: 4799,
    stockQuantity: 35,
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
    description: 'Converts from galactic robot warrior into heavy particle beam cannon in 33 intricate transformation steps with weapon accessories.',
    rating: 4.9,
    reviewCount: 420
  },
  {
    id: 15,
    name: 'Scrabble Deluxe Crossword Wooden Rotating Turntable Edition',
    brand: 'Mattel',
    category: 'BOARD_GAMES',
    ageGroup: '9-12 yrs',
    material: 'Solid Wood & Linen Fabric',
    safetyCertified: true,
    price: 2499,
    mrp: 2999,
    stockQuantity: 65,
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
    description: 'Classic word duel with premium rotating wooden game board, raised letter grid, wooden tile racks, and embroidered storage pouch.',
    rating: 4.8,
    reviewCount: 510
  },
  {
    id: 16,
    name: 'LEGO Technic Bugatti Bolide Racing Hypercar (905 Pcs)',
    brand: 'LEGO',
    category: 'BUILDING_BLOCKS',
    ageGroup: '9-12 yrs',
    material: 'Precision-Engineered ABS Polymer',
    safetyCertified: true,
    price: 5499,
    mrp: 6499,
    stockQuantity: 40,
    imageUrl: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=80',
    description: 'Features realistic working W16 engine pistons, steerable front wheels, scissor doors opening upward, and authentic yellow-black livery.',
    rating: 4.9,
    reviewCount: 680
  },
  {
    id: 17,
    name: 'Squishmallows Kellytoy 16-Inch Wendy the Frog Ultra-Plush',
    brand: 'Squishmallows',
    category: 'PLUSH',
    ageGroup: '0-2 yrs',
    material: 'Ultra-Soft Marshmallow Velvet',
    safetyCertified: true,
    price: 1899,
    mrp: 2299,
    stockQuantity: 90,
    imageUrl: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80',
    description: 'World famous collectible sensory plush buddy with ultra-soft filling. Machine washable and safe for all ages from newborn up.',
    rating: 5.0,
    reviewCount: 1120
  },
  {
    id: 18,
    name: 'Hot Wheels Monster Trucks 1:24 Scale Mega Wrex Stunt Smasher',
    brand: 'Hot Wheels',
    category: 'RC_VEHICLES',
    ageGroup: '3-5 yrs',
    material: 'Heavyweight Die-Cast & Rubber',
    safetyCertified: true,
    price: 1299,
    mrp: 1599,
    stockQuantity: 75,
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    description: 'Giant-wheeled monster truck with radical dinosaur skeleton head, working suspension, and head-to-head smash crash action.',
    rating: 4.7,
    reviewCount: 245
  },
  {
    id: 19,
    name: 'VTech Touch & Learn Activity Wooden Desk Pro',
    brand: 'VTech',
    category: 'EDUCATIONAL',
    ageGroup: '3-5 yrs',
    material: 'FSC-Certified Hardwood & Tech',
    safetyCertified: true,
    price: 4999,
    mrp: 5999,
    stockQuantity: 30,
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    description: '3-in-1 desk featuring touch-sensitive activity cards, illuminated LED screen, stool, and transforms into a drawing easel & chalkboard.',
    rating: 4.9,
    reviewCount: 310
  },
  {
    id: 20,
    name: 'Funskool Giggles Stack a Boat Colorful Water Bath Toy',
    brand: 'Funskool',
    category: 'EDUCATIONAL',
    ageGroup: '0-2 yrs',
    material: '100% BPA-Free Food-Grade Plastic',
    safetyCertified: true,
    price: 499,
    mrp: 699,
    stockQuantity: 150,
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    description: 'Set of 5 nesting and stacking boats with water strainer holes. Develops hand-eye coordination, color recognition, and motor skills.',
    rating: 4.6,
    reviewCount: 480
  },
  {
    id: 21,
    name: 'Official Rubiks Connected Smart Bluetooth 3x3 Speed Cube',
    brand: "Rubik's",
    category: 'EDUCATIONAL',
    ageGroup: '6-8 yrs',
    material: 'Low-Friction ABS with Sensors',
    safetyCertified: true,
    price: 3799,
    mrp: 4499,
    stockQuantity: 45,
    imageUrl: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80',
    description: 'Bluetooth-enabled speed cube tracks moves in real time via mobile app. Teaches solving algorithms and enables global battles.',
    rating: 4.9,
    reviewCount: 540
  },
  {
    id: 22,
    name: 'Beyblade Burst QuadDrive Cosmic Vector Dual Battle Set',
    brand: 'Hasbro',
    category: 'ACTION_FIGURES',
    ageGroup: '6-8 yrs',
    material: 'Polycarbonate & Metal Tips',
    safetyCertified: true,
    price: 2999,
    mrp: 3599,
    stockQuantity: 60,
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
    description: 'Includes QuadDrive Beystadium, 2 battle launchers, and 2 spinning tops with 4-in-1 customizable armor tips.',
    rating: 4.8,
    reviewCount: 390
  },
  {
    id: 23,
    name: 'UNO All Wild! Fast-Paced Card Game Family Edition',
    brand: 'Mattel',
    category: 'BOARD_GAMES',
    ageGroup: '6-8 yrs',
    material: 'Laminated Smooth Slip Cardstock',
    safetyCertified: true,
    price: 349,
    mrp: 449,
    stockQuantity: 200,
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
    description: 'Every single card is Wild! Play without matching numbers or colors, but watch out for Wild Skip, Reverse, and Swap hands!',
    rating: 4.7,
    reviewCount: 890
  },
  {
    id: 24,
    name: 'Disney Frozen Musical Elsa Ice Palace with Lights & Sounds',
    brand: 'Disney',
    category: 'PLUSH',
    ageGroup: '3-5 yrs',
    material: 'Translucent Acrylic & Soft Fabric',
    safetyCertified: true,
    price: 6499,
    mrp: 7999,
    stockQuantity: 28,
    imageUrl: 'https://images.unsplash.com/photo-1581557991964-125469da3b8a?auto=format&fit=crop&w=800&q=80',
    description: 'Plays Let It Go with magical light show, expanding ice staircase, transforming vanity, and includes Elsa & Olaf miniature dolls.',
    rating: 4.9,
    reviewCount: 410
  },
  {
    id: 25,
    name: 'RC 4WD High-Speed Rock Crawler Climbing Monster Truck 2.4GHz',
    brand: 'Hot Wheels',
    category: 'RC_VEHICLES',
    ageGroup: '9-12 yrs',
    material: 'Alloy Frame & Off-Road Rubber',
    safetyCertified: true,
    price: 3199,
    mrp: 3999,
    stockQuantity: 50,
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    description: 'Independent shock absorbers, 4-wheel drive motor capable of climbing 45-degree slopes over rocks, sand, and indoor obstacles.',
    rating: 4.8,
    reviewCount: 320
  },
  {
    id: 26,
    name: 'LEGO Architecture Statue of Liberty Landmark Model (1,685 Pcs)',
    brand: 'LEGO',
    category: 'BUILDING_BLOCKS',
    ageGroup: '12+ yrs',
    material: 'High-Precision ABS Polymer',
    safetyCertified: true,
    price: 9999,
    mrp: 11999,
    stockQuantity: 22,
    imageUrl: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=80',
    description: 'Architectural masterpiece featuring sand-green flowing robes, 7-ray crown, iconic tablet, golden torch, and neoclassical pedestal.',
    rating: 5.0,
    reviewCount: 295
  }
];

export default function Home() {
  const { user, logout } = useAuth();
  const { cart, addToCart, clearCart, setIsCartOpen } = useCart();

  // Catalog State
  const [toys, setToys] = useState(DEFAULT_TOYS);
  const [featuredToys, setFeaturedToys] = useState(DEFAULT_TOYS.slice(0, 8));
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(DEFAULT_TOYS.length);
  const [usingFallback, setUsingFallback] = useState(false);

  // Interactive Hero, Collapsible Filters, Wishlist & Featured Strip Refs
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem('playwonder_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [recentToys, setRecentToys] = useState(() => {
    try {
      const saved = localStorage.getItem('playwonder_recent_toys');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const catalogSectionRef = useRef(null);
  const featuredStripRef = useRef(null);

  // Filter States
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeAgeGroup, setActiveAgeGroup] = useState('all');
  const [activePriceBracket, setActivePriceBracket] = useState('all');
  const [activeBrand, setActiveBrand] = useState('all');
  const [activeMaterial, setActiveMaterial] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [safetyOnly, setSafetyOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [alertIds, setAlertIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  // Modals & Quick Buy Guard
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutOrderData, setCheckoutOrderData] = useState(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [buyingToyId, setBuyingToyId] = useState(null);

  // Load standout featured toys & sync user's MySQL wishlist on mount
  useEffect(() => {
    let isMounted = true;
    const fetchFeatured = async () => {
      try {
        const res = await toyService.getToysPaged({
          sortBy: 'rating',
          page: 0,
          size: 10,
        });
        if (isMounted && res.success && res.data && Array.isArray(res.data.content) && res.data.content.length > 0) {
          setFeaturedToys(res.data.content);
        }
      } catch {
        // Fallback keeps DEFAULT_TOYS slice
      }
    };

    const loadWishlistFromDb = async () => {
      try {
        let localIds = [];
        try {
          const saved = localStorage.getItem('playwonder_wishlist');
          if (saved) localIds = JSON.parse(saved);
        } catch {
          localIds = [];
        }

        const res =
          Array.isArray(localIds) && localIds.length > 0
            ? await toyService.syncWishlist(localIds)
            : await toyService.getWishlist();

        if (isMounted && res.success && Array.isArray(res.data)) {
          setWishlistItems(res.data);
          setWishlistIds(res.data.map((item) => item.id));
          try {
            localStorage.removeItem('playwonder_wishlist');
          } catch {
            // ignore
          }
        }
      } catch {
        // Keep current client state if API unreachable
      }
    };

    const loadAlertsFromDb = async () => {
      try {
        const res = await toyService.getMyStockAlertIds();
        if (isMounted && res.success && Array.isArray(res.data)) {
          setAlertIds(res.data);
        }
      } catch {
        // ignore if unauthenticated or offline
      }
    };

    fetchFeatured();
    loadWishlistFromDb();
    loadAlertsFromDb();

    const handleChatFilter = (ev) => {
      const d = ev.detail || {};
      if (d.category) setActiveCategory(d.category);
      if (d.ageGroup) setActiveAgeGroup(d.ageGroup);
      if (d.priceBracket) setActivePriceBracket(d.priceBracket);
      if (typeof d.search === 'string') setSearchQuery(d.search);
      if (d.sortBy) setSortBy(d.sortBy);
      setWishlistOnly(false);
      setTimeout(() => {
        if (catalogSectionRef.current) {
          catalogSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    };

    const handleWishlistSync = () => {
      loadWishlistFromDb();
    };

    window.addEventListener('playwonder-chat-filter', handleChatFilter);
    window.addEventListener('playwonder-wishlist-sync', handleWishlistSync);

    return () => {
      isMounted = false;
      window.removeEventListener('playwonder-chat-filter', handleChatFilter);
      window.removeEventListener('playwonder-wishlist-sync', handleWishlistSync);
    };
  }, []);

  const toggleStockAlert = async (e, toy) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await toyService.toggleStockAlert(toy.id);
      if (res.success && res.data) {
        if (Array.isArray(res.data.alertIds)) {
          setAlertIds(res.data.alertIds);
        }
        toast.success(
          res.data.subscribed
            ? `Restock alert active for ${toy.name} 🔔`
            : `Restock alert removed for ${toy.name}`
        );
      }
    } catch {
      toast.error('Please sign in to set restock alerts');
    }
  };

  // Build 3-slide Hero Spotlight dataset
  const heroSlides = useMemo(() => {
    const pool = featuredToys.length > 0 ? featuredToys : DEFAULT_TOYS;
    const stemPick = pool.find((t) => t.category === 'STEM_ROBOTICS' || t.category === 'BUILDING_BLOCKS') || pool[1] || pool[0];
    const ratedPick = pool[2] || pool[0];
    return [
      {
        badge: '🔥 Trending This Week',
        tag: 'Bestseller Spotlight',
        accent: 'indigo',
        toy: pool[0],
      },
      {
        badge: '🤖 STEM & Robotics Pick',
        tag: 'Future Builders',
        accent: 'teal',
        toy: stemPick,
      },
      {
        badge: '⭐ Top Verified Rated',
        tag: 'Parent Favorite',
        accent: 'amber',
        toy: ratedPick,
      },
    ];
  }, [featuredToys]);

  // Auto-rotate Hero Spotlight Carousel
  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const toggleWishlist = async (e, toy) => {
    e.preventDefault();
    e.stopPropagation();

    const wasLiked = wishlistIds.includes(toy.id);
    const prevIds = wishlistIds;
    const prevItems = wishlistItems;

    // Optimistic UI update
    const nextIds = wasLiked ? prevIds.filter((id) => id !== toy.id) : [toy.id, ...prevIds];
    const nextItems = wasLiked
      ? prevItems.filter((item) => item.id !== toy.id)
      : [toy, ...prevItems.filter((item) => item.id !== toy.id)];
    setWishlistIds(nextIds);
    setWishlistItems(nextItems);

    try {
      const res = await toyService.toggleWishlistItem(toy.id);
      if (res.success && res.data) {
        if (Array.isArray(res.data.wishlistIds)) {
          setWishlistIds(res.data.wishlistIds);
        }
        toast.success(res.data.wishlisted ? `Saved ${toy.name} to MySQL wishlist ❤️` : `Removed ${toy.name} from wishlist`);
        // Refresh full list so metadata stays authoritative
        const listRes = await toyService.getWishlist();
        if (listRes.success && Array.isArray(listRes.data)) {
          setWishlistItems(listRes.data);
          setWishlistIds(listRes.data.map((i) => i.id));
        }
      }
    } catch (err) {
      // Roll back optimistic state on server failure
      setWishlistIds(prevIds);
      setWishlistItems(prevItems);
      toast.error(err?.response?.data?.message || 'Could not update wishlist');
    }
  };

  const trackRecentlyViewed = (toy) => {
    if (!toy || !toy.id) return;
    setRecentToys((prev) => {
      const compact = {
        id: toy.id,
        name: toy.name,
        brand: toy.brand,
        price: toy.price,
        imageUrl: toy.imageUrl,
      };
      const next = [compact, ...prev.filter((item) => item.id !== toy.id)].slice(0, 4);
      try {
        localStorage.setItem('playwonder_recent_toys', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const flashDealToys = useMemo(() => {
    const pool = [...featuredToys, ...toys];
    const seen = new Set();
    return pool
      .filter((t) => {
        if (!t || !t.id || seen.has(t.id)) return false;
        seen.add(t.id);
        return t.mrp && t.mrp > t.price;
      })
      .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
      .slice(0, 3);
  }, [featuredToys, toys]);

  const scrollToCatalog = () => {
    if (catalogSectionRef.current) {
      catalogSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollFeaturedStrip = (direction) => {
    if (!featuredStripRef.current) return;
    const offset = direction === 'left' ? -340 : 340;
    featuredStripRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  // Secondary filter count badge for collapsible Filters drawer
  const activeSecondaryFiltersCount = useMemo(() => {
    let count = 0;
    if (activeAgeGroup !== 'all') count++;
    if (activePriceBracket !== 'all') count++;
    if (activeBrand !== 'all') count++;
    if (activeMaterial !== 'all') count++;
    if (minRating > 0) count++;
    if (safetyOnly) count++;
    if (inStockOnly) count++;
    return count;
  }, [activeAgeGroup, activePriceBracket, activeBrand, activeMaterial, minRating, safetyOnly, inStockOnly]);

  // Reset pagination when any filter or sort option changes
  useEffect(() => {
    setPage(0);
  }, [
    activeCategory,
    activeAgeGroup,
    activePriceBracket,
    activeBrand,
    activeMaterial,
    minRating,
    safetyOnly,
    inStockOnly,
    searchQuery,
    sortBy,
  ]);

  // Fetch paginated catalog from Spring Boot /api/toys/paged endpoint
  useEffect(() => {
    let isMounted = true;
    const fetchToys = async () => {
      try {
        setLoading(true);

        let minPrice = undefined;
        let maxPrice = undefined;
        if (activePriceBracket === 'under-1000') {
          maxPrice = 1000;
        } else if (activePriceBracket === '1000-3000') {
          minPrice = 1000;
          maxPrice = 3000;
        } else if (activePriceBracket === '3000-6000') {
          minPrice = 3000;
          maxPrice = 6000;
        } else if (activePriceBracket === 'above-6000') {
          minPrice = 6000;
        }

        const res = await toyService.getToysPaged({
          category: activeCategory !== 'all' ? activeCategory : undefined,
          ageGroup: activeAgeGroup !== 'all' ? activeAgeGroup : undefined,
          brand: activeBrand !== 'all' ? activeBrand : undefined,
          material: activeMaterial !== 'all' ? activeMaterial : undefined,
          minRating: minRating > 0 ? minRating : undefined,
          safetyOnly: safetyOnly ? true : undefined,
          inStockOnly: inStockOnly ? true : undefined,
          minPrice,
          maxPrice,
          search: searchQuery.trim() || undefined,
          sortBy,
          page,
          size: 24,
        });

        if (isMounted && res.success && res.data && Array.isArray(res.data.content)) {
          setToys(res.data.content);
          setTotalPages(res.data.totalPages || 0);
          setTotalElements(res.data.totalElements ?? res.data.content.length);
          setUsingFallback(false);
        }
      } catch (err) {
        // Fallback to local catalog if backend is unreachable
        console.warn('API error, using local toy catalog fallback', err);
        if (isMounted) {
          setUsingFallback(true);
          setToys(DEFAULT_TOYS);
          setTotalPages(1);
          setTotalElements(DEFAULT_TOYS.length);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchToys();

    return () => {
      isMounted = false;
    };
  }, [
    activeCategory,
    activeAgeGroup,
    activePriceBracket,
    activeBrand,
    activeMaterial,
    minRating,
    safetyOnly,
    inStockOnly,
    searchQuery,
    sortBy,
    page,
  ]);

  // Client-side filtering & sorting only when using local offline fallback (or Liked Only view)
  const filteredToys = useMemo(() => {
    if (wishlistOnly) {
      return wishlistItems;
    }
    if (!usingFallback) {
      return toys;
    }

    let list = toys;

    if (activeCategory !== 'all') {
      list = list.filter((t) => t.category === activeCategory);
    }

    if (activeAgeGroup !== 'all') {
      list = list.filter((t) => t.ageGroup === activeAgeGroup);
    }

    if (activePriceBracket === 'under-1000') {
      list = list.filter((t) => t.price < 1000);
    } else if (activePriceBracket === '1000-3000') {
      list = list.filter((t) => t.price >= 1000 && t.price <= 3000);
    } else if (activePriceBracket === '3000-6000') {
      list = list.filter((t) => t.price >= 3000 && t.price <= 6000);
    } else if (activePriceBracket === 'above-6000') {
      list = list.filter((t) => t.price > 6000);
    }

    if (activeBrand !== 'all') {
      list = list.filter((t) => t.brand.toLowerCase().includes(activeBrand.toLowerCase()));
    }

    if (activeMaterial !== 'all') {
      list = list.filter((t) => t.material.toLowerCase().includes(activeMaterial.toLowerCase()));
    }

    if (minRating > 0) {
      list = list.filter((t) => t.rating >= minRating);
    }

    if (safetyOnly) {
      list = list.filter((t) => t.safetyCertified === true);
    }

    if (inStockOnly) {
      list = list.filter((t) => t.stockQuantity > 0);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.brand.toLowerCase().includes(q) ||
          (t.material && t.material.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-low') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'discount') {
      list = [...list].sort((a, b) => {
        const discA = a.mrp && a.mrp > a.price ? (a.mrp - a.price) / a.mrp : 0;
        const discB = b.mrp && b.mrp > b.price ? (b.mrp - b.price) / b.mrp : 0;
        return discB - discA;
      });
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [
    usingFallback,
    toys,
    activeCategory,
    activeAgeGroup,
    activePriceBracket,
    activeBrand,
    activeMaterial,
    minRating,
    safetyOnly,
    inStockOnly,
    searchQuery,
    sortBy
  ]);

  // Active Filters Array for Pills
  const activeFilters = useMemo(() => {
    const list = [];
    if (activeCategory !== 'all') {
      list.push({
        id: 'category',
        label: `Category: ${activeCategory.replace('_', ' ')}`,
        clear: () => setActiveCategory('all')
      });
    }
    if (activeAgeGroup !== 'all') {
      list.push({
        id: 'age',
        label: `Age: ${activeAgeGroup}`,
        clear: () => setActiveAgeGroup('all')
      });
    }
    if (activePriceBracket !== 'all') {
      const labels = {
        'under-1000': 'Under ₹1,000',
        '1000-3000': '₹1,000 - ₹3,000',
        '3000-6000': '₹3,000 - ₹6,000',
        'above-6000': 'Above ₹6,000'
      };
      list.push({
        id: 'price',
        label: `Price: ${labels[activePriceBracket]}`,
        clear: () => setActivePriceBracket('all')
      });
    }
    if (activeBrand !== 'all') {
      list.push({
        id: 'brand',
        label: `Brand: ${activeBrand}`,
        clear: () => setActiveBrand('all')
      });
    }
    if (activeMaterial !== 'all') {
      list.push({
        id: 'material',
        label: `Material: ${activeMaterial}`,
        clear: () => setActiveMaterial('all')
      });
    }
    if (minRating > 0) {
      list.push({
        id: 'rating',
        label: `Rating: ${minRating}★+`,
        clear: () => setMinRating(0)
      });
    }
    if (safetyOnly) {
      list.push({
        id: 'safety',
        label: '🛡️ BIS Certified Only',
        clear: () => setSafetyOnly(false)
      });
    }
    if (inStockOnly) {
      list.push({
        id: 'inStock',
        label: '📦 In Stock Only',
        clear: () => setInStockOnly(false)
      });
    }
    if (searchQuery.trim()) {
      list.push({
        id: 'search',
        label: `Search: "${searchQuery}"`,
        clear: () => setSearchQuery('')
      });
    }
    return list;
  }, [
    activeCategory,
    activeAgeGroup,
    activePriceBracket,
    activeBrand,
    activeMaterial,
    minRating,
    safetyOnly,
    inStockOnly,
    searchQuery
  ]);

  const clearAllFilters = () => {
    setActiveCategory('all');
    setActiveAgeGroup('all');
    setActivePriceBracket('all');
    setActiveBrand('all');
    setActiveMaterial('all');
    setMinRating(0);
    setSafetyOnly(false);
    setInStockOnly(false);
    setWishlistOnly(false);
    setSearchQuery('');
  };

  const handleQuickBuy = async (toy) => {
    if (buyingToyId === toy.id) return;
    const orderId = `ORD-${Date.now()}`;
    try {
      setBuyingToyId(toy.id);
      await toyService.createOrder({
        orderNumber: orderId,
        paymentMethod: 'CARD',
        items: [{ toyId: toy.id, quantity: 1 }],
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Out of stock');
      setBuyingToyId(null);
      return;
    } finally {
      setBuyingToyId(null);
    }

    setCheckoutOrderData({
      orderId,
      amount: toy.price,
      currency: 'INR',
      toyName: toy.name,
      itemDescription: `Instant Purchase: ${toy.name} (${toy.brand})`,
    });
    setCheckoutModalOpen(true);
  };

  return (
    <div className="toys-page">
      {/* ── Top Navbar ── */}
      <header className="toys-nav">
        <div className="nav-brand-group">
          <PlayWonderMark size={40} />
          <div>
            <span className="brand-title-main"><PlayWonderWordmark /></span>
            <span className="brand-title-sub">Curated Toys • STEM • Joyful Play</span>
          </div>
        </div>

        {/* Search Input */}
        <div className="toys-search-wrap">
          <span className="toys-search-icon">🔍</span>
          <input
            type="text"
            className="toys-search-input"
            placeholder="Search LEGO, Hot Wheels, Barbie, Nerf, Board Games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="toys-search-clear" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="toys-nav-actions">
          {/* My Orders & Verified Reviews */}
          <Link
            to="/orders"
            className="btn-toy-history"
            style={{ textDecoration: 'none' }}
            title="View Orders & Leave Verified Reviews"
          >
            <span>📦</span>
            <span style={{ fontSize: '13px' }}>My Orders &amp; Reviews</span>
          </Link>

          {/* Payment History */}
          <button
            className="btn-toy-history"
            onClick={() => setHistoryModalOpen(true)}
            title="View Payment Ledger"
          >
            <span>📜</span>
            <span style={{ fontSize: '13px' }}>Payments</span>
          </button>

          {/* Wishlist Drawer Trigger */}
          <button
            className="btn-toy-wishlist-nav"
            onClick={() => setIsWishlistOpen(true)}
            title="View Saved Wishlist"
          >
            <span>❤️</span>
            <span>Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="wishlist-count-badge">{wishlistIds.length}</span>
            )}
          </button>

          {/* Cart / Toy Box */}
          <button
            className="btn-toy-cart"
            onClick={() => setIsCartOpen(true)}
            title="Open Toy Box"
          >
            <span>🎁</span>
            <span>Toy Box</span>
            {cart.length > 0 && <span className="cart-count-badge">{cart.length}</span>}
          </button>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Profile Link */}
          <Link to="/profile" className="toy-user-pill" style={{ textDecoration: 'none' }} title="My Profile & Stock Alerts">
            <span className="user-avatar-dot">
              {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
            </span>
            <span>{user?.fullName || 'Toy Explorer'}</span>
          </Link>

          {/* Logout */}
          <button className="btn-toy-logout" onClick={logout} title="Sign Out">
            Logout
          </button>
        </div>
      </header>

      {/* ── Vibrant Hero Section & Spotlight Carousel ── */}
      <section className="toys-hero-banner">
        <div className="toys-hero-inner">
          {/* Left Column: Playful Headline, Subtitle, CTAs & Minimal Trust Strip */}
          <div className="hero-left-col">
            <div className="hero-pill-badge">
              <span>✨</span>
              <span>INDIA&apos;S CURATED TOY WONDERLAND • 850+ TOYS</span>
            </div>

            <h1 className="hero-title-toys">
              Spark Imagination. Build Worlds.{' '}
              <span className="text-gradient-sparkle">Play Beyond Limits.</span>
            </h1>

            <p className="hero-sub-toys">
              Explore handpicked STEM robotics kits, iconic building sets, cuddly plushies, and
              board games designed for every stage of childhood curiosity.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="hero-btn-primary"
                onClick={() => {
                  setActiveCategory('all');
                  setSortBy('rating');
                  scrollToCatalog();
                }}
              >
                <span>🔥 Explore Bestsellers</span>
                <span>→</span>
              </button>
              <button
                type="button"
                className="hero-btn-secondary"
                onClick={() => {
                  setActiveCategory('STEM_ROBOTICS');
                  scrollToCatalog();
                }}
              >
                <span>🤖 Shop STEM &amp; Robotics</span>
              </button>
            </div>

            <div className="hero-trust-badges">
              <div className="trust-item">
                <span>🛡️</span>
                <span>BIS Safety Certified</span>
              </div>
              <div className="trust-item">
                <span>🚚</span>
                <span>Free Express Delivery over ₹999</span>
              </div>
              <div className="trust-item">
                <span>🎁</span>
                <span>Gift Wrap Available</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 3-Slide Promotional Spotlight */}
          {heroSlides[heroSlide]?.toy && (() => {
            const currentSlide = heroSlides[heroSlide];
            const spotToy = currentSlide.toy;
            const spotDiscount =
              spotToy.mrp && spotToy.mrp > spotToy.price
                ? Math.round(((spotToy.mrp - spotToy.price) / spotToy.mrp) * 100)
                : null;
            return (
              <div
                className={`hero-spotlight-shell accent-${currentSlide.accent}`}
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
              >
                <div className="hero-spotlight-glow" />
                <div className="hero-spotlight-card">
                  <div className="spotlight-top-bar">
                    <span className="spotlight-trending-pill">{currentSlide.badge}</span>
                    <div className="spotlight-nav-arrows">
                      <button
                        type="button"
                        className="spotlight-arrow-btn"
                        aria-label="Previous spotlight"
                        onClick={() =>
                          setHeroSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                        }
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="spotlight-arrow-btn"
                        aria-label="Next spotlight"
                        onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlides.length)}
                      >
                        ›
                      </button>
                    </div>
                  </div>

                  <Link to={`/products/${spotToy.id}`} className="spotlight-img-stage">
                    <img
                      src={spotToy.imageUrl}
                      alt={spotToy.name}
                      className="spotlight-toy-img"
                    />
                    {spotDiscount && (
                      <span className="spotlight-discount-tag">{spotDiscount}% OFF</span>
                    )}
                  </Link>

                  <div className="spotlight-body">
                    <div className="spotlight-meta-row">
                      <span className="spotlight-brand">{spotToy.brand}</span>
                      <span className="spotlight-rating">⭐ {spotToy.rating} ({spotToy.reviewCount})</span>
                    </div>
                    <Link to={`/products/${spotToy.id}`} className="toy-card-link">
                      <h3 className="spotlight-toy-title">{spotToy.name}</h3>
                    </Link>

                    <div className="spotlight-footer-row">
                      <div className="spotlight-price-wrap">
                        <span className="spotlight-price">{formatINR(spotToy.price)}</span>
                        {spotToy.mrp && spotToy.mrp > spotToy.price && (
                          <span className="spotlight-mrp">{formatINR(spotToy.mrp)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="spotlight-add-btn"
                        disabled={spotToy.stockQuantity <= 0}
                        onClick={() => addToCart(spotToy)}
                      >
                        + Add to Toy Box
                      </button>
                    </div>
                  </div>

                  <div className="spotlight-dots-row">
                    {heroSlides.map((s, idx) => (
                      <button
                        key={s.badge}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        className={`spotlight-dot ${idx === heroSlide ? 'active' : ''}`}
                        onClick={() => setHeroSlide(idx)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── Visual "Shop by Age" Interactive Full-Bleed Band ── */}
      <div className="fullbleed-band band-age-surface">
        <section className="shop-age-section">
          <div className="section-head-row">
            <div>
              <h2 className="section-title-lg">🎯 Shop by Age Stage</h2>
              <p className="section-sub-sm">Pick an age milestone to tailor the catalog to your child</p>
            </div>
            {activeAgeGroup !== 'all' && (
              <button
                type="button"
                className="btn-clear-age-chip"
                onClick={() => setActiveAgeGroup('all')}
              >
                Show All Ages ✕
              </button>
            )}
          </div>

          <div className="shop-age-grid">
            {[
              { value: '0-2 Years', title: '0–2 Years', sub: 'Tiny Explorers', icon: '👶', tone: 'sky' },
              { value: '3-5 Years', title: '3–5 Years', sub: 'Little Builders', icon: '🧒', tone: 'amber' },
              { value: '6-8 Years', title: '6–8 Years', sub: 'Junior Creators', icon: '🧩', tone: 'indigo' },
              { value: '9-12 Years', title: '9–12 Years', sub: 'Young Innovators', icon: '🤖', tone: 'violet' },
              { value: '12+ Years', title: '12+ Years', sub: 'Master Builders & Collectors', icon: '🚀', tone: 'emerald' },
            ].map((ageCard) => {
              const isSelected = activeAgeGroup === ageCard.value;
              return (
                <button
                  key={ageCard.value}
                  type="button"
                  className={`age-stage-card tone-${ageCard.tone} ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setActiveAgeGroup(isSelected ? 'all' : ageCard.value);
                    scrollToCatalog();
                  }}
                >
                  <span className="age-stage-icon">{ageCard.icon}</span>
                  <div className="age-stage-text">
                    <span className="age-stage-title">{ageCard.title}</span>
                    <span className="age-stage-sub">{ageCard.sub}</span>
                  </div>
                  {isSelected && <span className="age-stage-check">✓</span>}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── Featured Collections Horizontal Full-Bleed Band ── */}
      {featuredToys.length > 0 && (
        <div className="fullbleed-band band-featured-surface">
          <section className="featured-strip-section">
            <div className="section-head-row">
              <div>
                <h2 className="section-title-lg">⭐ Top Rated &amp; Featured Picks</h2>
                <p className="section-sub-sm">Standout favorites loved by verified parents and kids</p>
              </div>
              <div className="strip-scroll-controls">
                <button
                  type="button"
                  className="strip-arrow-btn"
                  aria-label="Scroll featured left"
                  onClick={() => scrollFeaturedStrip('left')}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="strip-arrow-btn"
                  aria-label="Scroll featured right"
                  onClick={() => scrollFeaturedStrip('right')}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="featured-scroll-track" ref={featuredStripRef}>
              {featuredToys.slice(0, 10).map((ft) => {
                const ftDiscount =
                  ft.mrp && ft.mrp > ft.price
                    ? Math.round(((ft.mrp - ft.price) / ft.mrp) * 100)
                    : null;
                return (
                  <article key={`feat-${ft.id}`} className="featured-mini-card">
                    <Link
                      to={`/products/${ft.id}`}
                      className="featured-mini-img-box"
                      onClick={() => trackRecentlyViewed(ft)}
                    >
                      <img src={ft.imageUrl} alt={ft.name} className="toy-img" loading="lazy" />
                      <span className="badge-img-dark-left">⭐ {ft.rating}</span>
                      {ftDiscount && <span className="badge-img-dark-right">{ftDiscount}% OFF</span>}
                    </Link>
                    <div className="featured-mini-body">
                      <span className="toy-brand-name">{ft.brand}</span>
                      <Link
                        to={`/products/${ft.id}`}
                        className="toy-card-link"
                        onClick={() => trackRecentlyViewed(ft)}
                      >
                        <h4 className="featured-mini-title" title={ft.name}>{ft.name}</h4>
                      </Link>
                      <div className="featured-mini-footer">
                        <span className="featured-mini-price">{formatINR(ft.price)}</span>
                        <button
                          type="button"
                          className="featured-mini-add"
                          disabled={ft.stockQuantity <= 0}
                          onClick={() => addToCart(ft)}
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ── Wide Catalog Shell: Balanced Desktop Left Rail + Center Catalog + Right Rail ── */}
      <div id="catalog-grid-section" ref={catalogSectionRef} className="catalog-wide-shell">
        {/* Desktop Left Rail: Quick Category Jump & Age Shortcuts (visible >= 1280px) */}
        <aside className="desktop-side-rail rail-left" aria-label="Quick category navigation">
          <div className="rail-card">
            <div className="rail-card-header">
              <span className="rail-card-title">🧭 Quick Jump</span>
              <span className="rail-count-pill">{totalElements || 850}</span>
            </div>
            <div className="rail-link-list">
              {[
                { key: 'all', label: 'All Toys', icon: '🧸' },
                { key: 'STEM_ROBOTICS', label: 'STEM & Robotics', icon: '🤖' },
                { key: 'BUILDING_BLOCKS', label: 'Building Blocks', icon: '🧱' },
                { key: 'ACTION_FIGURES', label: 'Action Figures', icon: '🦸' },
                { key: 'PLUSH', label: 'Plush & Soft Toys', icon: '🐻' },
                { key: 'BOARD_GAMES', label: 'Board Games', icon: '🎲' },
                { key: 'RC_VEHICLES', label: 'RC & Die-Cast', icon: '🏎️' },
                { key: 'ARTS_CRAFTS', label: 'Arts & Crafts', icon: '🎨' },
              ].map((cat) => (
                <button
                  key={`rail-${cat.key}`}
                  type="button"
                  className={`rail-nav-btn ${activeCategory === cat.key ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.key)}
                >
                  <span>{cat.icon} {cat.label}</span>
                  <span className="rail-nav-arrow">›</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rail-card">
            <div className="rail-card-header">
              <span className="rail-card-title">🎯 Age Shortcuts</span>
            </div>
            <div className="rail-chip-wrap">
              {['0-2 Years', '3-5 Years', '6-8 Years', '9-12 Years', '12+ Years'].map((age) => (
                <button
                  key={`rail-age-${age}`}
                  type="button"
                  className={`rail-mini-chip ${activeAgeGroup === age ? 'active' : ''}`}
                  onClick={() => setActiveAgeGroup(activeAgeGroup === age ? 'all' : age)}
                >
                  {age}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Primary Catalog Column */}
        <div className="catalog-center-column">
          {/* Clean Category Pills & Collapsible Filter Toolbar */}
          <div className="toys-filter-container">
        {/* Categories Scroll Bar */}
        <div className="category-scroll-bar">
          <button
            className={`toy-cat-pill ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            🧸 All Toys ({totalElements || toys.length})
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'STEM_ROBOTICS' ? 'active' : ''}`}
            onClick={() => setActiveCategory('STEM_ROBOTICS')}
          >
            🤖 STEM &amp; Robotics
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'ACTION_FIGURES' ? 'active' : ''}`}
            onClick={() => setActiveCategory('ACTION_FIGURES')}
          >
            🦸 Action Figures
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'PLUSH' ? 'active' : ''}`}
            onClick={() => setActiveCategory('PLUSH')}
          >
            🧸 Plush &amp; Soft Toys
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'BUILDING_BLOCKS' ? 'active' : ''}`}
            onClick={() => setActiveCategory('BUILDING_BLOCKS')}
          >
            🧱 Building Blocks
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'BOARD_GAMES' ? 'active' : ''}`}
            onClick={() => setActiveCategory('BOARD_GAMES')}
          >
            🎲 Board Games
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'RC_VEHICLES' ? 'active' : ''}`}
            onClick={() => setActiveCategory('RC_VEHICLES')}
          >
            🏎️ RC &amp; Die-Cast
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'ARTS_CRAFTS' ? 'active' : ''}`}
            onClick={() => setActiveCategory('ARTS_CRAFTS')}
          >
            🎨 Arts &amp; Crafts
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'DOLLS_PRETEND' ? 'active' : ''}`}
            onClick={() => setActiveCategory('DOLLS_PRETEND')}
          >
            🏠 Dolls &amp; Pretend
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'OUTDOOR_SPORTS' ? 'active' : ''}`}
            onClick={() => setActiveCategory('OUTDOOR_SPORTS')}
          >
            ⚽ Outdoor &amp; Sports
          </button>
          <button
            className={`toy-cat-pill ${activeCategory === 'BABY_SENSORY' ? 'active' : ''}`}
            onClick={() => setActiveCategory('BABY_SENSORY')}
          >
            👶 Baby &amp; Sensory
          </button>
        </div>

        {/* Single Consolidated Toolbar Row: Filters Toggle + Active Chips + Count + Sort */}
        <div className="toys-compact-toolbar">
          <div className="compact-toolbar-left">
            <button
              type="button"
              className={`btn-filters-drawer-toggle ${filtersOpen || activeSecondaryFiltersCount > 0 ? 'active' : ''}`}
              onClick={() => setFiltersOpen((prev) => !prev)}
            >
              <span>🎛️ Filters</span>
              {activeSecondaryFiltersCount > 0 && (
                <span className="filters-badge-count">{activeSecondaryFiltersCount}</span>
              )}
              <span className={`drawer-chevron ${filtersOpen ? 'open' : ''}`}>▾</span>
            </button>

            <button
              type="button"
              className={`btn-liked-filter ${wishlistOnly ? 'active' : ''}`}
              onClick={() => setWishlistOnly((prev) => !prev)}
            >
              <span>❤️ Liked Only</span>
              {wishlistIds.length > 0 && <span className="liked-pill-num">{wishlistIds.length}</span>}
            </button>

            <span className="results-count-badge">
              Showing <strong>{filteredToys.length}</strong> of {wishlistOnly ? wishlistItems.length : (totalElements || filteredToys.length)} toys
              {!wishlistOnly && totalPages > 1 ? ` (Page ${page + 1} of ${totalPages})` : ''}
            </span>

            <div className="active-filter-tags">
              {activeFilters.map((f) => (
                <span key={f.id} className="active-filter-tag">
                  {f.label}
                  <button
                    type="button"
                    className="tag-close-btn"
                    onClick={f.clear}
                    title="Remove filter"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>

            {activeFilters.length > 0 && (
              <button
                type="button"
                className="btn-clear-filters"
                onClick={clearAllFilters}
              >
                Clear All ({activeFilters.length})
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="filter-dropdown-wrapper sort-wrapper">
            <label htmlFor="filter-sort" className="control-lbl">Sort By:</label>
            <select
              id="filter-sort"
              className="toy-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured Favorites</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
              <option value="discount">Highest % Discount</option>
              <option value="name">Product Name (A to Z)</option>
            </select>
          </div>
        </div>

        {/* Collapsible Secondary Filter Drawer Panel */}
        {filtersOpen && (
          <div className="collapsible-filters-panel">
            <div className="drawer-filter-field">
              <label htmlFor="filter-age-select" className="drawer-field-lbl">Age Group</label>
              <select
                id="filter-age-select"
                className="toy-filter-select"
                value={activeAgeGroup}
                onChange={(e) => setActiveAgeGroup(e.target.value)}
              >
                <option value="all">All Ages</option>
                <option value="0-2 Years">👶 0-2 Years (Tiny Explorers)</option>
                <option value="3-5 Years">🧒 3-5 Years (Little Builders)</option>
                <option value="6-8 Years">👦 6-8 Years (Junior Creators)</option>
                <option value="9-12 Years">🧑 9-12 Years (Young Innovators)</option>
                <option value="12+ Years">🚀 12+ Years (Master Builders)</option>
              </select>
            </div>

            <div className="drawer-filter-field">
              <label htmlFor="filter-price-select" className="drawer-field-lbl">Price Range</label>
              <select
                id="filter-price-select"
                className="toy-filter-select"
                value={activePriceBracket}
                onChange={(e) => setActivePriceBracket(e.target.value)}
              >
                <option value="all">All Prices</option>
                <option value="under-1000">Under ₹1,000</option>
                <option value="1000-3000">₹1,000 – ₹3,000</option>
                <option value="3000-6000">₹3,000 – ₹6,000</option>
                <option value="above-6000">Above ₹6,000</option>
              </select>
            </div>

            <div className="drawer-filter-field">
              <label htmlFor="filter-brand" className="drawer-field-lbl">Brand</label>
              <select
                id="filter-brand"
                className="toy-filter-select"
                value={activeBrand}
                onChange={(e) => setActiveBrand(e.target.value)}
              >
                <option value="all">All Brands</option>
                <option value="LEGO">LEGO</option>
                <option value="Hot Wheels">Hot Wheels</option>
                <option value="Hasbro">Hasbro</option>
                <option value="Mattel">Mattel</option>
                <option value="Fisher-Price">Fisher-Price</option>
                <option value="Melissa & Doug">Melissa &amp; Doug</option>
                <option value="Funskool">Funskool</option>
                <option value="Disney">Disney</option>
                <option value="Play-Doh">Play-Doh</option>
                <option value="Squishmallows">Squishmallows</option>
                <option value="VTech">VTech</option>
                <option value="Rubik's">Rubik&apos;s</option>
                <option value="Nerf">Nerf</option>
                <option value="Ravensburger">Ravensburger</option>
                <option value="Aurora">Aurora</option>
              </select>
            </div>

            <div className="drawer-filter-field">
              <label htmlFor="filter-material" className="drawer-field-lbl">Material</label>
              <select
                id="filter-material"
                className="toy-filter-select"
                value={activeMaterial}
                onChange={(e) => setActiveMaterial(e.target.value)}
              >
                <option value="all">All Materials</option>
                <option value="Wood">Natural Hardwood</option>
                <option value="Plastic">ABS / Food-Grade Plastic</option>
                <option value="Plush">Plush / Microfiber</option>
                <option value="Die-Cast">Die-Cast Metal / Alloy</option>
                <option value="Compound">Modeling Compound / Dough</option>
              </select>
            </div>

            <div className="drawer-filter-field">
              <label htmlFor="filter-rating" className="drawer-field-lbl">Minimum Rating</label>
              <select
                id="filter-rating"
                className="toy-filter-select"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
              >
                <option value="0">All Ratings</option>
                <option value="4.8">★ 4.8 &amp; Above</option>
                <option value="4.5">★ 4.5 &amp; Above</option>
                <option value="4.0">★ 4.0 &amp; Above</option>
              </select>
            </div>

            <div className="drawer-filter-toggles">
              <button
                type="button"
                className={`filter-toggle-btn ${safetyOnly ? 'active' : ''}`}
                onClick={() => setSafetyOnly((prev) => !prev)}
              >
                <span>🛡️</span> BIS Certified Only
              </button>

              <button
                type="button"
                className={`filter-toggle-btn ${inStockOnly ? 'active' : ''}`}
                onClick={() => setInStockOnly((prev) => !prev)}
              >
                <span>📦</span> In Stock Only
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Product Grid ── */}
      <main className="toys-grid-wrapper">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
            <div>Loading latest toys from database...</div>
          </div>
        ) : filteredToys.length === 0 ? (
          <div className="toys-empty-box">
            <div style={{ fontSize: '48px', marginBottom: '14px' }}>🔍</div>
            <h3 style={{ margin: '0 0 8px', fontSize: '20px' }}>No Toys Found</h3>
            <p style={{ color: '#94a3b8', margin: '0 0 16px' }}>
              We could not find any toys matching your current filters.
            </p>
            <button
              className="age-btn active"
              style={{ padding: '8px 18px', fontSize: '13px' }}
              onClick={clearAllFilters}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
          <div className="toys-grid">
            {filteredToys.map((toy) => {
              const discount =
                toy.mrp && toy.mrp > toy.price
                  ? Math.round(((toy.mrp - toy.price) / toy.mrp) * 100)
                  : null;
              const isWishlisted = wishlistIds.includes(toy.id);
              const isLowStock = toy.stockQuantity > 0 && toy.stockQuantity < 10;
              const isOutOfStock = toy.stockQuantity <= 0;

              return (
                <article key={toy.id} className="toy-card">
                  {/* Image container with dark-backdrop readable badges & Wishlist heart */}
                  <div className="toy-img-box">
                    <Link
                      to={`/products/${toy.id}`}
                      className="toy-img-link"
                      onClick={() => trackRecentlyViewed(toy)}
                    >
                      <img src={toy.imageUrl} alt={toy.name} className="toy-img" loading="lazy" />
                    </Link>

                    <span className="badge-img-dark-left">🎯 {toy.ageGroup}</span>
                    {toy.safetyCertified && (
                      <span className="badge-img-dark-right">
                        🛡️ {toy.safetyCertification || 'BIS Certified'}
                      </span>
                    )}

                    <button
                      type="button"
                      className={`btn-wishlist-heart ${isWishlisted ? 'wishlisted' : ''}`}
                      onClick={(e) => toggleWishlist(e, toy)}
                      title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                      aria-label="Toggle wishlist"
                    >
                      {isWishlisted ? '❤️' : '🤍'}
                    </button>
                  </div>

                  {/* Clean Card Body */}
                  <div className="toy-card-body">
                    <div className="toy-brand-row">
                      <span className="toy-brand-name">{toy.brand}</span>
                      <Link to={`/products/${toy.id}#reviews`} className="toy-rating-stars toy-card-link">
                        ★ {toy.rating} ({toy.reviewCount})
                      </Link>
                    </div>

                    <Link
                      to={`/products/${toy.id}`}
                      className="toy-card-link"
                      onClick={() => trackRecentlyViewed(toy)}
                    >
                      <h3 className="toy-name-title" title={toy.name}>
                        {toy.name}
                      </h3>
                    </Link>
                    <p className="toy-desc-text toy-desc-single">{toy.description}</p>

                    {/* Subtle Low-Stock / Out-of-Stock Polish */}
                    {(isOutOfStock || isLowStock) && (
                      <div className="toy-stock-alert-row">
                        {isOutOfStock ? (
                          <span className="stock-pill-out">Out of Stock</span>
                        ) : (
                          <span className="stock-pill-low">🔥 Only {toy.stockQuantity} left!</span>
                        )}
                      </div>
                    )}

                    {/* Crisp Bottom Price & Quick Action Bar */}
                    <div className="toy-pricing-row">
                      <span className="toy-price-val">{formatINR(toy.price)}</span>
                      {toy.mrp && toy.mrp > toy.price && (
                        <span className="toy-mrp-val">{formatINR(toy.mrp)}</span>
                      )}
                      {discount && (
                        <span className="toy-discount-badge">{discount}% OFF</span>
                      )}
                    </div>

                    <div className="toy-card-actions">
                      {isOutOfStock ? (
                        <button
                          type="button"
                          className={`btn-notify-me ${alertIds.includes(toy.id) ? 'active' : ''}`}
                          onClick={(e) => toggleStockAlert(e, toy)}
                        >
                          <span>{alertIds.includes(toy.id) ? '🔔 Alert Set' : '🔔 Notify Me When Restocked'}</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn-buy-toy-instant"
                            onClick={() => addToCart(toy)}
                          >
                            <span>+ Add to Toy Box</span>
                          </button>
                          <button
                            type="button"
                            className="btn-add-toy-cart"
                            disabled={buyingToyId === toy.id}
                            onClick={() => handleQuickBuy(toy)}
                            title="Instant Buy Now"
                          >
                            {buyingToyId === toy.id ? '⏳' : '⚡ Buy'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {!wishlistOnly && totalPages > 1 && (
            <div className="store-pagination">
              <button
                type="button"
                className="store-page-btn"
                disabled={page === 0}
                onClick={() => {
                  setPage((p) => Math.max(0, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                ← Previous
              </button>
              <span className="store-page-info">
                Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong> ({totalElements} toys)
              </span>
              <button
                type="button"
                className="store-page-btn"
                disabled={page >= totalPages - 1}
                onClick={() => {
                  setPage((p) => Math.min(totalPages - 1, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Next →
              </button>
            </div>
          )}
          </>
        )}
      </main>
        </div>

        {/* Desktop Right Rail: Flash Deals, Safety Promise & Recently Viewed (visible >= 1280px) */}
        <aside className="desktop-side-rail rail-right" aria-label="Trending deals and safety highlights">
          {flashDealToys.length > 0 && (
            <div className="rail-card">
              <div className="rail-card-header">
                <span className="rail-card-title">⚡ Flash Deals</span>
                <span className="rail-deal-tag">Save Big</span>
              </div>
              <div className="rail-deals-list">
                {flashDealToys.map((deal) => {
                  const pct = Math.round(((deal.mrp - deal.price) / deal.mrp) * 100);
                  return (
                    <div key={`deal-${deal.id}`} className="rail-deal-item">
                      <Link
                        to={`/products/${deal.id}`}
                        className="rail-deal-thumb-link"
                        onClick={() => trackRecentlyViewed(deal)}
                      >
                        <img src={deal.imageUrl} alt={deal.name} className="rail-deal-thumb" />
                      </Link>
                      <div className="rail-deal-info">
                        <Link
                          to={`/products/${deal.id}`}
                          className="rail-deal-name"
                          onClick={() => trackRecentlyViewed(deal)}
                        >
                          {deal.name}
                        </Link>
                        <div className="rail-deal-meta">
                          <span className="rail-deal-price">{formatINR(deal.price)}</span>
                          <span className="rail-deal-pct">-{pct}%</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="rail-deal-add-btn"
                        disabled={deal.stockQuantity <= 0}
                        onClick={() => addToCart(deal)}
                        title="Add to Toy Box"
                      >
                        +
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {wishlistItems.length > 0 && (
            <div className="rail-card">
              <div className="rail-card-header">
                <span className="rail-card-title">❤️ Saved Wishlist</span>
                <button
                  type="button"
                  className="rail-view-all-btn"
                  onClick={() => setIsWishlistOpen(true)}
                >
                  Open ({wishlistItems.length})
                </button>
              </div>
              <div className="rail-deals-list">
                {wishlistItems.slice(0, 3).map((wItem) => (
                  <div key={`rail-wish-${wItem.id}`} className="rail-deal-item">
                    <Link
                      to={`/products/${wItem.id}`}
                      className="rail-deal-thumb-link"
                      onClick={() => trackRecentlyViewed(wItem)}
                    >
                      <img src={wItem.imageUrl} alt={wItem.name} className="rail-deal-thumb" />
                    </Link>
                    <div className="rail-deal-info">
                      <Link
                        to={`/products/${wItem.id}`}
                        className="rail-deal-name"
                        onClick={() => trackRecentlyViewed(wItem)}
                      >
                        {wItem.name}
                      </Link>
                      <span className="rail-deal-price">{formatINR(wItem.price)}</span>
                    </div>
                    <button
                      type="button"
                      className="rail-deal-add-btn"
                      disabled={wItem.stockQuantity <= 0}
                      onClick={() => addToCart(wItem)}
                      title="Add to Toy Box"
                    >
                      +
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentToys.length > 0 && (
            <div className="rail-card">
              <div className="rail-card-header">
                <span className="rail-card-title">🕒 Recently Viewed</span>
              </div>
              <div className="rail-deals-list">
                {recentToys.map((item) => (
                  <Link
                    key={`recent-${item.id}`}
                    to={`/products/${item.id}`}
                    className="rail-deal-item rail-recent-link"
                  >
                    <img src={item.imageUrl} alt={item.name} className="rail-deal-thumb" />
                    <div className="rail-deal-info">
                      <span className="rail-deal-name">{item.name}</span>
                      <span className="rail-deal-price">{formatINR(item.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rail-card rail-promise-card">
            <div className="rail-card-header">
              <span className="rail-card-title">🛡️ Safety Promise</span>
            </div>
            <ul className="rail-promise-list">
              <li>✓ BIS &amp; ASTM Non-Toxic Certified</li>
              <li>✓ Express Shipping free over ₹999</li>
              <li>✓ 100% Verified Buyer Reviews</li>
              <li>✓ Promo Code: <strong>PLAY10</strong></li>
            </ul>
          </div>
        </aside>
      </div>

      {/* ── Shared Toy Box Drawer (with Delivery Address & Gift Wrap) ── */}
      <ToyBoxDrawer
        onStartCheckout={(orderPayload) => {
          setCheckoutOrderData(orderPayload);
          setCheckoutModalOpen(true);
        }}
      />

      {/* ── Wishlist Slide Drawer (MySQL Persisted) ── */}
      {isWishlistOpen && (
        <div className="toy-cart-backdrop" onClick={() => setIsWishlistOpen(false)}>
          <aside className="toy-cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="toy-cart-header">
              <h3>
                <span>❤️</span>
                <span>My Wishlist ({wishlistItems.length})</span>
              </h3>
              <button
                className="btn-close-toy-cart"
                onClick={() => setIsWishlistOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="toy-cart-list">
              {wishlistItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '42px', marginBottom: '10px' }}>🤍</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '15px' }}>
                    Your Wishlist is Empty
                  </div>
                  <div style={{ fontSize: '13px', marginTop: '4px' }}>
                    Tap the heart on any toy to save it permanently to your account!
                  </div>
                </div>
              ) : (
                wishlistItems.map((item) => (
                  <div key={`wish-drawer-${item.id}`} className="toy-cart-item">
                    <Link
                      to={`/products/${item.id}`}
                      onClick={() => {
                        trackRecentlyViewed(item);
                        setIsWishlistOpen(false);
                      }}
                    >
                      <img src={item.imageUrl} alt={item.name} className="cart-toy-thumb" />
                    </Link>
                    <div className="cart-toy-details">
                      <Link
                        to={`/products/${item.id}`}
                        className="toy-card-link"
                        onClick={() => {
                          trackRecentlyViewed(item);
                          setIsWishlistOpen(false);
                        }}
                      >
                        <div className="cart-toy-title">{item.name}</div>
                      </Link>
                      <div className="cart-toy-age">🎯 {item.ageGroup} • {item.brand}</div>
                      <div className="cart-toy-price">{formatINR(item.price)}</div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                        <button
                          type="button"
                          className="age-btn active"
                          disabled={item.stockQuantity <= 0}
                          onClick={() => addToCart(item)}
                        >
                          {item.stockQuantity > 0 ? '+ Move to Toy Box' : 'Out of Stock'}
                        </button>
                        <button
                          type="button"
                          className="age-btn"
                          style={{ color: 'var(--error)' }}
                          onClick={(e) => toggleWishlist(e, item)}
                        >
                          ✕ Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ── Demo Payment Gateway Modal ── */}
      <DemoCheckout
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        orderData={checkoutOrderData}
        onPaymentSuccess={() => {
          clearCart();
        }}
      />

      {/* ── Payment History Ledger Modal ── */}
      <PaymentHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
      />

      <StoreFooter />
    </div>
  );
}
