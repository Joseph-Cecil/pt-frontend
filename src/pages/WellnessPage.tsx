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
  Copy,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const DELIVERY_FEE = 15;

// ==========================================
// TYPES
// ==========================================
interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  imageUrl?: string | null;
  description?: string;
}

interface CartItem {
  [productId: string]: number;
}

// ==========================================
// CONSTANTS
// ==========================================
const CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'condoms', label: 'Condoms' },
  { id: 'contraceptives', label: 'Contraceptives' },
  { id: 'tests', label: 'Test Kits' },
  { id: 'lubricants', label: 'Lubricants' },
];

// ==========================================
// MAIN COMPONENT
// ==========================================
const WellnessPage = () => {
  const navigate = useNavigate();

  // Product State
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  // Cart State
  const [cart, setCart] = useState<CartItem>({});
  const [activeCategory, setActiveCategory] = useState('all');

  // Checkout State
  const [showCheckout, setShowCheckout] = useState(false);
  const [isDiscrete, setIsDiscrete] = useState(true);
  const [customRequest, setCustomRequest] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Order Submission State
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);

  // ==========================================
  // COMPUTED VALUES
  // ==========================================
  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((total, [id, qty]) => {
      const product = products.find(p => p.id === id);
      return total + (product ? product.price * qty : 0);
    }, 0);
  }, [cart, products]);

  const cartCount = useMemo(() => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  }, [cart]);

  const filteredProducts = useMemo(() => {
    return activeCategory === 'all' 
      ? products 
      : products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  // ==========================================
  // API CALLS
  // ==========================================
  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/products`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      if (Array.isArray(data.products)) {
        const normalized = data.products.map((product: any) => ({
          id: product._id || product.id,
          name: product.name,
          brand: product.brand || "Generic",
          price: Number(product.price) || 0,
          category: typeof product.category === "string" 
            ? product.category.toLowerCase() 
            : "all",
          imageUrl: product.imageUrl || null,
          description: product.description || null,
        }));
        setProducts(normalized);
      } else {
        setProducts([]);
      }
    } catch (error: any) {
      console.error("Failed to load products:", error);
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

  // ==========================================
  // HANDLERS
  // ==========================================
  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => {
      const newQty = (prev[id] || 0) + delta;
      if (newQty <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: newQty };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!address.trim() || !phone.trim()) {
      toast.error("Please provide delivery details");
      return;
    }

    if (cartCount === 0 && !customRequest.trim()) {
      const message = "Add a product or describe what you need";
      setSubmitError(message);
      toast.error(message);
      return;
    }

    setSubmitLoading(true);
    setSubmitError(null);

    const items = Object.entries(cart).map(([productId, quantity]) => ({
      productId,
      quantity
    }));

    const payload = {
      items,
      deliveryAddress: address.trim(),
      phoneNumber: phone.trim(),
      isDiscretePackaging: isDiscrete,
      notes: notes.trim() || undefined,
      customRequest: customRequest.trim() || undefined
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/wellness-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit order");
      }

      toast.success("Order placed discreetly!");
      setTrackingId(data.trackingId);
      setServerTotal(data.totalAmount);
      
      // Reset form
      setCart({});
      setCustomRequest("");
      setNotes("");
      setAddress("");
      setPhone("");
      setShowCheckout(false);
      
      // Scroll to tracking info
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: any) {
      console.error("Order submission failed:", error);
      const message = error.message || "Unable to submit order";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitLoading(false);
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

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-orange-100 p-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-full">
              <Heart className="text-orange-600 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Wellness & Care</h1>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Lock size={10} /> 100% Private & Discreet
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setShowCheckout(true)}
            className="relative p-2 bg-gray-100 rounded-full hover:bg-orange-50 transition-colors"
            aria-label="View cart"
          >
            <ShoppingCart className="text-gray-700" size={24} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-4">
        {/* Tracking Info */}
        {trackingId && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-green-200 rounded-xl p-4 shadow-sm mb-6"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500 uppercase font-semibold">Tracking ID</p>
                <p className="text-lg font-bold text-gray-900">{trackingId}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Reference this ID to track your discreet delivery
                </p>
                {serverTotal !== null && (
                  <p className="text-sm text-gray-600 mt-2">
                    Total: <span className="font-semibold text-orange-600">₵{serverTotal.toFixed(2)}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2 w-full md:w-auto">
                <button
                  onClick={handleCopyTrackingId}
                  className="flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2 px-3 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  <Copy size={16} /> Copy ID
                </button>
                <button
                  onClick={() => navigate(`/order-status?trackingId=${trackingId}`)}
                  className="flex items-center justify-center gap-2 bg-gray-900 text-white rounded-lg py-2 px-3 text-sm font-semibold hover:bg-gray-800 transition-colors"
                >
                  Track Order
                </button>
              </div>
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

        {/* Custom Request */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 mb-6 space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Search size={16} className="text-orange-500" />
            Can't find what you need?
          </label>
          <p className="text-xs text-gray-500">
            Tell us what to pick up and we'll source it for you discreetly
          </p>
          <textarea
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            placeholder="E.g., Specific prenatal vitamins, emergency contraceptives, etc."
            className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
            rows={2}
          />
        </div>

        {/* Loading State */}
        {productsLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-600 animate-spin mb-4" />
            <p className="text-gray-500 text-sm">Loading products...</p>
          </div>
        )}

        {/* Error State */}
        {productsError && !productsLoading && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-xl text-center">
            <p className="text-red-700 mb-4">{productsError}</p>
            <button
              onClick={loadProducts}
              className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!productsLoading && !productsError && products.length === 0 && (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No products available</p>
            <p className="text-gray-400 text-sm mt-2">Check back later or use custom request</p>
          </div>
        )}

        {/* No Filtered Products */}
        {!productsLoading && !productsError && products.length > 0 && filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No products in this category</p>
            <button 
              onClick={() => setActiveCategory('all')}
              className="mt-4 text-orange-600 font-semibold hover:underline"
            >
              View All Products
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!productsLoading && filteredProducts.length > 0 && (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredProducts.map((product) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={product.id}
                  className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden
                    ${cart[product.id] 
                      ? 'border-orange-500 shadow-lg ring-2 ring-orange-200' 
                      : 'border-gray-200 shadow-sm hover:shadow-md'
                    }`}
                >
                  {/* Product Image */}
                  {product.imageUrl ? (
                    <div className="w-full h-48 bg-gray-100 overflow-hidden">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/400x300/f3f4f6/9ca3af?text=No+Image';
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Product Info */}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-base leading-tight">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">{product.brand}</p>
                      </div>
                      <span className="font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-lg text-base ml-2">
                        ₵{product.price.toFixed(2)}
                      </span>
                    </div>

                    {product.description && (
                      <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <Shield size={12} /> Genuine
                      </div>
                      
                      {cart[product.id] ? (
                        <div className="flex items-center gap-3 bg-gray-900 text-white rounded-lg px-3 py-2">
                          <button 
                            onClick={() => updateQuantity(product.id, -1)} 
                            className="p-1 hover:text-orange-400 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="text-sm font-bold w-6 text-center">
                            {cart[product.id]}
                          </span>
                          <button 
                            onClick={() => updateQuantity(product.id, 1)} 
                            className="p-1 hover:text-orange-400 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => updateQuantity(product.id, 1)}
                          className="flex items-center gap-2 bg-gray-100 hover:bg-orange-100 hover:text-orange-700 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          Add <Plus size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Checkout Modal */}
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
                    <ShoppingCart className="text-orange-600" size={20} /> 
                    Your Privacy Pack
                  </h2>
                  <button 
                    onClick={() => setShowCheckout(false)} 
                    className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                    aria-label="Close checkout"
                  >
                    <X size={20} />
                  </button>
                </div>

                {cartCount === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-lg font-medium mb-2">Your cart is empty</p>
                    <button 
                      onClick={() => setShowCheckout(false)}
                      className="mt-4 text-orange-600 font-semibold hover:underline"
                    >
                      Browse Products
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Cart Summary */}
                    <div className="bg-gray-50 p-4 rounded-xl space-y-2">
                      <h3 className="font-semibold text-gray-700 mb-3">Order Summary</h3>
                      {Object.entries(cart).map(([id, qty]) => {
                        const p = products.find(item => item.id === id);
                        if (!p) return null;
                        return (
                          <div key={id} className="flex justify-between items-center text-sm py-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-orange-600">{qty}×</span>
                              <span className="text-gray-700">{p.name}</span>
                            </div>
                            <span className="font-mono font-medium">₵{(p.price * qty).toFixed(2)}</span>
                          </div>
                        );
                      })}
                      
                      <div className="border-t border-gray-300 pt-3 mt-3 space-y-2">
                        <div className="flex justify-between font-semibold text-gray-800">
                          <span>Subtotal</span>
                          <span>₵{cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Discreet Delivery</span>
                          <span>₵{DELIVERY_FEE.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-extrabold text-lg text-orange-600 pt-2 border-t">
                          <span>Total</span>
                          <span>₵{(cartTotal + DELIVERY_FEE).toFixed(2)}</span>
                        </div>
                      </div>

                      {customRequest && (
                        <div className="pt-3 text-xs text-gray-600 border-t border-gray-200 mt-3">
                          <span className="font-semibold">Custom Request:</span>
                          <p className="mt-1 text-gray-700">{customRequest}</p>
                        </div>
                      )}
                    </div>

                    {/* Discreet Packaging Toggle */}
                    <div className="flex items-center justify-between bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <div className="flex-1">
                        <label className="font-bold text-gray-800 flex items-center gap-2 cursor-pointer">
                          <Package size={18} className="text-orange-600" />
                          Discreet Packaging
                        </label>
                        <p className="text-xs text-gray-600 mt-1">
                          Wrapped in opaque packaging with no labels
                        </p>
                      </div>
                      <div className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={isDiscrete}
                          onChange={(e) => setIsDiscrete(e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                      </div>
                    </div>

                    {/* Delivery Details */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-700">Delivery Details</h3>
                      
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                          required
                          type="text"
                          placeholder="Delivery Address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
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
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                        />
                      </div>
                      
                      <textarea
                        placeholder="Delivery instructions (optional)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full p-4 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm transition-all"
                        rows={3}
                      />
                    </div>

                    {submitError && (
                      <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                        <p className="text-sm text-red-700">{submitError}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {submitLoading ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Processing...
                        </>
                      ) : (
                        `Confirm Order • ₵${(cartTotal + DELIVERY_FEE).toFixed(2)}`
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Floating Cart Button */}
      {!showCheckout && cartCount > 0 && (
        <motion.div 
          initial={{ y: 100 }} 
          animate={{ y: 0 }}
          className="fixed bottom-6 left-6 right-6 z-30 max-w-4xl mx-auto"
        >
          <button 
            onClick={() => setShowCheckout(true)}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white p-4 rounded-xl shadow-2xl flex justify-between items-center transition-all"
          >
            <div className="flex items-center gap-3">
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