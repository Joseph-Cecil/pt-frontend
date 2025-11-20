import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  Heart, 
  Shield, 
  MapPin, 
  Phone, 
  Package, 
  Plus, 
  Minus, 
  ShoppingCart,
  Lock,
  X,
  Search,
  Copy
} from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const DELIVERY_FEE = 15;

// ==========================================
// MOCK DATA
// ==========================================
const PRODUCTS = [
  { id: 'c1', name: 'Rough Rider (3pk)', brand: 'Durex', price: 15, category: 'condoms' },
  { id: 'c2', name: 'Featherlite (3pk)', brand: 'Durex', price: 20, category: 'condoms' },
  { id: 'c3', name: 'Kiss Condom (3pk)', brand: 'Kiss', price: 5, category: 'condoms' },
  { id: 'p1', name: 'Postinor-2', brand: 'Generic', price: 25, category: 'contraceptives' },
  { id: 'p2', name: 'Lydia Contraceptive', brand: 'Lydia', price: 30, category: 'contraceptives' },
  { id: 't1', name: 'Pregnancy Test Strip', brand: 'Care', price: 10, category: 'tests' },
  { id: 't2', name: 'HIV Self Test Kit', brand: 'OraQuick', price: 45, category: 'tests' },
  { id: 'l1', name: 'KY Jelly (50g)', brand: 'Johnson & Johnson', price: 35, category: 'lubricants' },
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'condoms', label: 'Condoms' },
  { id: 'contraceptives', label: 'Pills' },
  { id: 'tests', label: 'Tests' },
  { id: 'lubricants', label: 'Lubes' },
];

const WellnessPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // State
  const [products, setProducts] = useState(PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [isDiscrete, setIsDiscrete] = useState(true); // Default to true for privacy
  const [showCheckout, setShowCheckout] = useState(false);
  const [customRequest, setCustomRequest] = useState("");
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Checkout Form
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Calculations
  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((total, [id, qty]) => {
      const product = products.find(p => p.id === id);
      return total + (product ? product.price * qty : 0);
    }, 0);
  }, [cart, products]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/products`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }
      if (Array.isArray(data.products) && data.products.length > 0) {
        const normalized = data.products.map((product: any) => ({
          id: product._id || product.id,
          name: product.name,
          brand: product.brand || "Generic",
          price: Number(product.price) || 0,
          category:
            typeof product.category === "string"
              ? product.category.toLowerCase()
              : "all",
        }));
        setProducts(normalized);
      }
    } catch (error: any) {
      console.error(error);
      const message = error.message || "Unable to load products";
      setProductsError(message);
      toast.error(message);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Handlers
  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => {
      const newQty = (prev[id] || 0) + delta;
      if (newQty <= 0) {
        const { [id]: removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: newQty };
    });
  };

  const filteredProducts = activeCategory === 'all' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !phone) {
      toast.error("Please provide delivery details");
      return;
    }

    if (cartCount === 0 && !customRequest.trim()) {
      const message = "Add a product or describe what you need.";
      setSubmitError(message);
      toast.error(message);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    // Prepare Payload
    const items = Object.entries(cart).map(([id, quantity]) => ({
      productId: id,
      quantity
    }));

    const payload = {
      items,
      deliveryAddress: address,
      phoneNumber: phone,
      isDiscretePackaging: isDiscrete,
      notes,
      customRequest: customRequest.trim() || undefined
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/wellness-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit wellness order");
      }

      toast.success("Order placed discreetly!");
      setTrackingId(data.trackingId);
      setServerTotal(data.totalAmount);
      setCart({});
      setCustomRequest("");
      setNotes("");
      setAddress("");
      setPhone("");
      setShowCheckout(false);
    } catch (error: any) {
      console.error(error);
      const message = error.message || "Unable to submit order";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTrackingId = async () => {
    if (!trackingId) return;
    try {
      await navigator.clipboard.writeText(trackingId);
      toast.success("Tracking ID copied");
    } catch {
      toast.error("Unable to copy ID");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-orange-100 p-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-full">
              <Heart className="text-orange-600 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Wellness & Care</h1>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Lock size={10} /> 100% Private & Discrete
              </p>
            </div>
          </div>
          
          {/* Mobile Cart Trigger */}
          <button 
            onClick={() => setShowCheckout(true)}
            className="relative p-2 bg-gray-100 rounded-full hover:bg-orange-50 transition-colors"
          >
            <ShoppingCart className="text-gray-700" size={24} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 mt-4">

        {trackingId && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-green-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4"
          >
            <div>
              <p className="text-sm text-gray-500 uppercase font-semibold">Tracking ID</p>
              <p className="text-lg font-bold text-gray-900">{trackingId}</p>
              <p className="text-xs text-gray-500">
                Reference this ID any time you want to follow your discreet delivery.
              </p>
              {serverTotal !== null && (
                <p className="text-sm text-gray-600 mt-2">
                  Confirmed total: <span className="font-semibold text-orange-600">₵{serverTotal.toFixed(2)}</span>
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <button
                onClick={handleCopyTrackingId}
                className="flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2 px-3 text-sm font-medium hover:bg-gray-50"
              >
                <Copy size={16} /> Copy ID
              </button>
              <button
                onClick={() => navigate(`/order-status?trackingId=${trackingId}`)}
                className="flex items-center justify-center gap-2 bg-gray-900 text-white rounded-lg py-2 px-3 text-sm font-semibold hover:bg-gray-800"
              >
                Track Order
              </button>
            </div>
          </motion.div>
        )}
        
        {/* Categories */}
        <div className="flex overflow-x-auto pb-4 gap-2 no-scrollbar mb-4">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all
                ${activeCategory === cat.id 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-200'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 mb-4 space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Search size={14} className="text-orange-500" />
            Can't find what you need?
          </label>
          <p className="text-xs text-gray-500 -mt-2 mb-2">Tell us what to pick up and we'll source it for you discreetly.</p>
          <textarea
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            placeholder="E.g., Specific prenatal vitamins, ointments, etc."
            className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
            rows={2}
          />
        </div>

        {/* Product Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {productsError && (
            <div className="col-span-full bg-red-50 border border-red-200 p-4 rounded-lg text-sm text-red-700 flex items-center justify-between">
              <span>{productsError}</span>
              <button
                onClick={loadProducts}
                className="text-red-800 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}
          <AnimatePresence>
            {filteredProducts.map((product) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={product.id}
                className={`bg-white p-4 rounded-xl border transition-all duration-200
                  ${cart[product.id] ? 'border-orange-500 shadow-orange-100 ring-1 ring-orange-500' : 'border-gray-100 shadow-sm'}
                `}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-gray-800">{product.name}</h3>
                    <p className="text-xs text-gray-500">{product.brand}</p>
                  </div>
                  <span className="font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded text-sm">
                    ₵{product.price}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs text-gray-400 flex items-center gap-1">
                    <Shield size={12} /> Genuine Product
                  </div>
                  
                  {cart[product.id] ? (
                    <div className="flex items-center gap-3 bg-gray-900 text-white rounded-lg px-2 py-1">
                      <button onClick={() => updateQuantity(product.id, -1)} className="p-1 hover:text-orange-400"><Minus size={16} /></button>
                      <span className="text-sm font-bold w-4 text-center">{cart[product.id]}</span>
                      <button onClick={() => updateQuantity(product.id, 1)} className="p-1 hover:text-orange-400"><Plus size={16} /></button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => updateQuantity(product.id, 1)}
                      className="flex items-center gap-2 bg-gray-100 hover:bg-orange-100 hover:text-orange-700 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                      disabled={productsLoading}
                    >
                      Add <Plus size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {productsLoading && (
          <p className="text-center text-xs text-gray-400 mt-2">Refreshing catalog…</p>
        )}
      </div>

      {/* Checkout Modal / Bottom Sheet */}
      <AnimatePresence>
        {showCheckout && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCheckout(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="p-6 max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <ShoppingCart className="text-orange-600" /> Your Privacy Pack
                  </h2>
                  <button onClick={() => setShowCheckout(false)} className="p-2 bg-gray-100 rounded-full">
                    <X size={20} />
                  </button>
                </div>

                {cartCount === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <p>Your cart is empty.</p>
                    <button 
                      onClick={() => setShowCheckout(false)}
                      className="mt-4 text-orange-600 font-semibold hover:underline"
                    >
                      Browse Products
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Cart Summary List */}
                    <div className="bg-gray-50 p-4 rounded-xl space-y-2">
                      {Object.entries(cart).map(([id, qty]) => {
                        const p = products.find(i => i.id === id);
                        if(!p) return null;
                        return (
                          <div key={id} className="flex justify-between text-sm">
                            <span>{qty}x {p.name}</span>
                            <span className="font-mono">₵{(p.price * qty).toFixed(2)}</span>
                          </div>
                        );
                      })}
                      <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-800 mt-2">
                        <span>Subtotal</span>
                        <span>₵{cartTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Discrete Delivery Fee</span>
                        <span>₵{DELIVERY_FEE.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-lg text-orange-600 pt-2">
                        <span>Total</span>
                        <span>₵{(cartTotal + DELIVERY_FEE).toFixed(2)}</span>
                      </div>
                      {customRequest && (
                        <div className="pt-2 text-xs text-gray-500 border-t border-gray-200 mt-2">
                          Custom Request: <span className="font-medium text-gray-700">{customRequest}</span>
                        </div>
                      )}
                    </div>

                    {/* Discrete Toggle */}
                    <div className="flex items-center justify-between bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <div>
                        <label className="font-bold text-gray-800 flex items-center gap-2">
                          <Package size={18} className="text-orange-600" />
                          Discrete Packaging
                        </label>
                        <p className="text-xs text-gray-600 mt-1">
                          Wrapped in opaque black plastic. No labels.
                        </p>
                      </div>
                      <div className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={isDiscrete}
                          onChange={(e) => setIsDiscrete(e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-3">
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                          required
                          type="text"
                          placeholder="Delivery Address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                        />
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                          required
                          type="tel"
                          placeholder="Phone Number"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                        />
                      </div>
                      <textarea
                        placeholder="Delivery instructions (e.g., Drop at front door, don't ring bell)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full p-4 rounded-lg border border-gray-200 focus:border-orange-500 outline-none text-sm"
                        rows={2}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-70"
                    >
                      {loading ? "Processing..." : `Confirm Order • ₵${(cartTotal + DELIVERY_FEE).toFixed(2)}`}
                    </button>
                    {submitError && (
                      <p className="text-center text-sm text-red-500">{submitError}</p>
                    )}
                  </form>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Floating Action Button for checkout if closed */}
      {!showCheckout && cartCount > 0 && (
        <motion.div 
          initial={{ y: 100 }} animate={{ y: 0 }}
          className="fixed bottom-6 left-6 right-6 z-30 max-w-4xl mx-auto"
        >
          <button 
            onClick={() => setShowCheckout(true)}
            className="w-full bg-gray-900 text-white p-4 rounded-xl shadow-xl flex justify-between items-center"
          >
            <div className="flex items-center gap-2">
              <div className="bg-orange-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </div>
              <span className="font-medium">View Cart</span>
            </div>
            <span className="font-bold text-lg">₵{(cartTotal + DELIVERY_FEE).toFixed(2)}</span>
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default WellnessPage;


// {
//     "items": [
//       {
//         "productId": "c1",
//         "name": "Rough Rider (3pk)",
//         "quantity": 2
//       },
//       {
//         "productId": "t1",
//         "name": "Pregnancy Test Strip",
//         "quantity": 1
//       }
//     ],
//     "deliveryAddress": "Apartment 4B, Sunset Road",
//     "phoneNumber": "0244000000",
//     "isDiscretePackaging": true,
//     "notes": "Leave at reception, do not call.",
//     "totalAmount": 55.00
//   }