// pages/Homepage.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShoppingBag, MapPin, Smile, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import TutorialTrigger from '@/components/TutorialTrigger';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import AppDownloadSection from '@/components/AppDownloaderSection';

// Animation variants
const containerVariants = { 
  hidden: { opacity: 0 }, 
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } } 
};

const itemVariants = { 
  hidden: { y: 20, opacity: 0 }, 
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } } 
};

const featureCardVariants = { 
  hidden: { scale: 0.8, opacity: 0 }, 
  visible: { scale: 1, opacity: 1, transition: { duration: 0.5 } } 
};

// ============================================
// Main Homepage Component
// ============================================

function Homepage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-800 font-sans">
      <TutorialTrigger page="homepage" />
      {/* ✅ PWAInstallPrompt now uses context, which is provided in main.tsx */}
      <PWAInstallPrompt />
      
      <main className="flex-grow">
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        {/* ✅ AppDownloadSection now uses context, which is provided in main.tsx */}
        <AppDownloadSection />
      </main>
      
      <Footer />
    </div>
  );
}

// ============================================
// Hero Section
// ============================================

const HeroSection = () => {
  const navigate = useNavigate();
  
  const handleInstantOrder = () => navigate("/make-request");
  const handleFindShopOrder = () => navigate("/search/areaName");
  const handleRequestMobileMoney = () => navigate("/mobile-money/request");

  return (
    <section className="relative text-center py-24 md:py-32 px-6 bg-orange-50 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-orange-50/70 to-white"></div>
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-6">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter">
          Your Neighborhood,
          <br />
          <span className="text-orange-600">Delivered Sharp Sharp!</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-700 max-w-2xl">
          From Amelia, Daavi or Maa Akos to your doorstep. For everything you need, 
          <span className="font-semibold"> we dey for you.</span>
        </p>
        <div 
          className="flex flex-col sm:flex-row gap-4 mt-6"
          data-tutorial="cta-buttons"
        >
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={handleFindShopOrder}
          >
            Find Your Favorite Shop
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            className="bg-white text-orange-600 border border-orange-300 font-bold px-8 py-6 rounded-full shadow hover:shadow-md transition-all duration-300"
            onClick={handleInstantOrder}
          >
            Quick Order 
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={handleRequestMobileMoney}
          >
            <Wallet className="mr-2 h-5 w-5" />
            Request Mobile Money
          </Button>
        </div>
      </div>
    </section>
  );
};

// ============================================
// How It Works Section
// ============================================

const HowItWorksSection = () => {
  const steps = [
    { 
      icon: <ShoppingBag size={40} className="text-orange-600" />, 
      title: "1. Tell Us What You Want", 
      description: "Just list the items you need and from which shop or market." 
    },
    { 
      icon: <Smile size={40} className="text-orange-600" />, 
      title: "2. We Go Shop For You", 
      description: "Our rider acts as your personal shopper, finding everything on your list." 
    },
    { 
      icon: <MapPin size={40} className="text-orange-600" />, 
      title: "3. We Bring Am Quick!", 
      description: "Relax and track your order as it comes straight to your gate. No long thing." 
    },
  ];

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">How E Go Be</h2>
        <p className="text-gray-600 mb-16">Getting started is easy like Sunday morning.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <motion.div 
              key={index} 
              className="flex flex-col items-center gap-4 p-6" 
              variants={featureCardVariants} 
              initial="hidden" 
              whileInView="visible" 
              viewport={{ once: true }}
            >
              <div className="bg-orange-100 p-5 rounded-full mb-4">{step.icon}</div>
              <h3 className="text-xl font-semibold">{step.title}</h3>
              <p className="text-gray-500">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================
// Features Section
// ============================================

const FeaturesSection = () => {
  const features = [
    { icon: <NyansapoIcon className="h-10 w-10" />, name: "Smart & Fast", description: "Our network ensures the quickest route." },
    { icon: <BiNkaBiIcon className="h-10 w-10" />, name: "Support Local", description: "Empower vendors in your community." },
    { icon: <DwennimmenIcon className="h-10 w-10" />, name: "Any & Everything", description: "From waakye to electronics, we get it." },
    { icon: <NsorommaIcon className="h-10 w-10" />, name: "Live Tracking", description: "Watch your delivery every step of the way." },
  ];

  return (
    <section className="py-20 px-6 bg-orange-50">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">What Makes Us Special</h2>
        <p className="text-gray-600 mb-16">We're more than just delivery. We're your connection to the Area.</p>
        <div 
          className="grid grid-cols-1 md:grid-cols-4 gap-8"
          data-tutorial="hero-features"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="flex flex-col items-center justify-start text-center gap-4 p-6 bg-white rounded-2xl shadow-lg hover:shadow-orange-200 transition-all duration-300 border-t-4 border-transparent hover:border-orange-500 transform hover:-translate-y-2"
              variants={featureCardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <div className="text-orange-600">{feature.icon}</div>
              <h3 className="font-bold text-lg">{feature.name}</h3>
              <p className="text-sm text-gray-500">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================
// Footer
// ============================================

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-gray-300 py-8 px-6">
      <div className="max-w-6xl mx-auto text-center">
        <p>&copy; {new Date().getFullYear()} AGO Deliver. Medaase!</p>
        <div className="flex justify-center gap-6 mt-4">
          <a href="#" className="hover:text-orange-400">About Us</a>
          <a href="#" className="hover:text-orange-400">Contact</a>
          <a href="#" className="hover:text-orange-400">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

// ============================================
// Adinkra Icons
// ============================================

const NyansapoIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-9h4v4h-4v-4zm0-5h4v4h-4V6z" fill="currentColor"/>
    <path d="M12 4.5c-4.14 0-7.5 3.36-7.5 7.5s3.36 7.5 7.5 7.5 7.5-3.36 7.5-7.5S16.14 4.5 12 4.5zm0 13c-3.03 0-5.5-2.47-5.5-5.5S8.97 6.5 12 6.5s5.5 2.47 5.5 5.5-2.47 5.5-5.5 5.5z" fill="currentColor" fillOpacity="0.3"/>
    <path d="M11 11h2v2h-2z M11 7h2v2h-2z M7 11h2v2H7z M15 11h2v2h-2z" fill="currentColor"/>
  </svg>
);

const BiNkaBiIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 10C27.9 10 10 27.9 10 50s17.9 40 40 40c11.5 0 22-4.9 29.4-12.9L50 50l29.4 27.1C86.5 67 90 59 90 50c0-22.1-17.9-40-40-40zm0 72c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32z"/>
    <circle cx="50" cy="50" r="15"/>
  </svg>
);

const DwennimmenIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm5 14h-2.5c-1.1 0-2-.9-2-2v-1.5c0-.8-.7-1.5-1.5-1.5S9.5 11.7 9.5 12.5V14c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h2.5c1.1 0 2 .9 2 2v1.5c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5V10c0-1.1.9-2 2-2H19c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2z"/>
  </svg>
);

const NsorommaIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
  </svg>
);

export default Homepage;