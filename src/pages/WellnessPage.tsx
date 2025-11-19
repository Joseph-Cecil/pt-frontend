import React, { useState, useMemo } from "react";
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
  Search
} from "lucide-react";
import { toast } from "sonner";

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
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [isDiscrete, setIsDiscrete] = useState(true); // Default to true for privacy
  const [showCheckout, setShowCheckout] = useState(false);
  
  // Checkout Form
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Calculations
  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((total, [id, qty]) => {
      const product = PRODUCTS.find(p => p.id === id);
      return total + (product ? product.price * qty : 0);
    }, 0);
  }, [cart]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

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
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === activeCategory);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !phone) {
      toast.error("Please provide delivery details");
      return;
    }

    setLoading(true);

    // Prepare Payload
    const items = Object.entries(cart).map(([id, quantity]) => {
      const product = PRODUCTS.find(p => p.id === id);
      return {
        productId: id,
        name: product?.name || 'Unknown',
        quantity
      };
    });

    const payload = {
      items,
      deliveryAddress: address,
      phoneNumber: phone,
      isDiscretePackaging: isDiscrete,
      notes,
      totalAmount: cartTotal + 15 // + Delivery fee
    };

    console.log("Sending to Backend:", payload);

    setTimeout(() => {
      setLoading(false);
      toast.success("Order placed discreetly!");
      navigate('/order-status');
    }, 1500);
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

        {/* Product Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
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
                    >
                      Add <Plus size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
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
                        const p = PRODUCTS.find(i => i.id === id);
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
                        <span>₵15.00</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-lg text-orange-600 pt-2">
                        <span>Total</span>
                        <span>₵{(cartTotal + 15).toFixed(2)}</span>
                      </div>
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
                      {loading ? "Processing..." : `Confirm Order • ₵${(cartTotal + 15).toFixed(2)}`}
                    </button>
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
            <span className="font-bold text-lg">₵{(cartTotal + 15).toFixed(2)}</span>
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