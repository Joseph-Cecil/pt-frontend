import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  Flame, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  Truck, 
  Plus, 
  Minus, 
  AlertCircle,
  Copy
} from "lucide-react";
import { toast } from "sonner"; // Assuming you have sonner installed as per your main.tsx

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

// Mock Prices (In your real app, fetch these from config/backend)
const PRICES: Record<string, number> = {
  '3kg': 25,
  '6kg': 50,
  '12.5kg': 120,
  '25kg': 230,
  '50kg': 450,
};

const BRANDS = ["Any Brand", "Total", "Shell", "Oryx", "Local"];

const GasFillPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Form State
  const [selectedSize, setSelectedSize] = useState<string>("12.5kg");
  const [quantity, setQuantity] = useState(1);
  const [brand, setBrand] = useState("Any Brand");
  const [hasEmpty, setHasEmpty] = useState(true); // User has cylinder to swap
  
  // Delivery State
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const calculateTotal = () => {
    const basePrice = PRICES[selectedSize] || 0;
    const subtotal = basePrice * quantity;
    const deliveryFee = 10; // Flat fee example
    const cylinderCost = hasEmpty ? 0 : (basePrice * 0.8); // If no empty, add cost for shell
    return subtotal + deliveryFee + cylinderCost;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!address || !phone) {
      toast.error("Please fill in delivery details");
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload = {
      items: [{
        size: selectedSize,
        quantity,
        brandPreference: brand,
        exchangeCylinder: hasEmpty
      }],
      deliveryAddress: address,
      phoneNumber: phone,
      notes,
      paymentMethod: 'cash'
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/gas-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit gas order");
      }

      toast.success("Gas request submitted successfully!");
      setTrackingId(data.trackingId);
      setServerTotal(data.totalAmount);
      setAddress("");
      setPhone("");
      setNotes("");
    } catch (error: any) {
      console.error(error);
      const message = error.message || "Unable to submit gas order";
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
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-10">
      {/* Hero Header */}
      <div className="bg-white border-b border-orange-100 p-6 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="bg-orange-100 p-2 rounded-full">
            <Flame className="text-orange-600 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Request Gas Refill</h1>
            <p className="text-xs text-gray-500">Fast delivery to your doorstep</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6 mt-4">
        {trackingId && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-green-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div>
              <p className="text-sm text-gray-500 uppercase font-semibold">Tracking ID</p>
              <p className="text-lg font-bold text-gray-900">{trackingId}</p>
              <p className="text-xs text-gray-500">
                Keep this ID handy to check your delivery progress at any time.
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

        {/* 1. Select Size */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
        >
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            Select Cylinder Size
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.keys(PRICES).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`relative p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-2
                  ${selectedSize === size 
                    ? "border-orange-500 bg-orange-50" 
                    : "border-gray-200 hover:border-orange-200 bg-white"
                  }`}
              >
                {selectedSize === size && (
                  <div className="absolute top-2 right-2 text-orange-600">
                    <CheckCircle2 size={16} />
                  </div>
                )}
                <Flame className={`w-8 h-8 ${selectedSize === size ? 'text-orange-500' : 'text-gray-400'}`} />
                <span className="font-bold text-gray-800">{size}</span>
                <span className="text-sm text-gray-500 font-medium">₵{PRICES[size]}</span>
              </button>
            ))}
          </div>
        </motion.section>

        {/* 2. Configuration (Brand, Qty, Empty) */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
        >
           <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
            Preferences
          </h2>

          <div className="space-y-6">
            {/* Brand Selection */}
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Preferred Brand</label>
              <div className="flex flex-wrap gap-2">
                {BRANDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors
                      ${brand === b 
                        ? "bg-gray-800 text-white" 
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-4 border-gray-100">
              <div>
                <label className="text-sm font-medium text-gray-800 block">Quantity</label>
                <p className="text-xs text-gray-500">Number of cylinders</p>
              </div>
              <div className="flex items-center gap-4 bg-gray-50 p-1 rounded-lg border border-gray-200">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-white rounded-md shadow-sm transition-all text-gray-600"
                >
                  <Minus size={16} />
                </button>
                <span className="font-bold w-4 text-center">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 hover:bg-white rounded-md shadow-sm transition-all text-orange-600"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Swap Toggle */}
            <div className="flex items-center justify-between border-t pt-4 border-gray-100">
              <div>
                <label className="text-sm font-medium text-gray-800 block">Do you have an empty cylinder?</label>
                <p className="text-xs text-orange-600 flex items-center gap-1 mt-1">
                  {!hasEmpty && <AlertCircle size={12} />}
                  {!hasEmpty ? "Extra charge for new cylinder" : "Standard refill rate"}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={hasEmpty} 
                  onChange={(e) => setHasEmpty(e.target.checked)} 
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>
          </div>
        </motion.section>

        {/* 3. Delivery Details */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
        >
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
            Delivery Details
          </h2>

          <div className="space-y-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Delivery Address / Landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="tel"
                placeholder="Contact Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
              />
            </div>

            <textarea
              placeholder="Any specific instructions for the delivery guy? (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-4 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all text-sm"
              rows={3}
            />
          </div>
        </motion.section>

        {/* Summary & Checkout */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:static md:bg-transparent md:border-0 md:p-0">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 text-white rounded-xl p-4 shadow-xl">
              <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-4">
                <span className="text-gray-300 text-sm">Estimated Total</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-orange-400">₵{calculateTotal().toFixed(2)}</span>
                  {!hasEmpty && <span className="block text-xs text-gray-400">+ New Cylinder Cost</span>}
                </div>
              </div>
              
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Truck size={20} />
                    Confirm Order
                  </>
                )}
              </button>
              {submitError && (
                <p className="text-center text-sm text-red-200 mt-2">{submitError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GasFillPage;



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