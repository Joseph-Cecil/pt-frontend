// src/pages/Homepage.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, MapPin, Smile, Wallet, Flame, Heart, Search, Zap, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import TutorialTrigger from '@/components/TutorialTrigger';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import AppDownloadSection from '@/components/AppDownloaderSection';
import AdvertCarousel from '@/components/AdvertCarousel';
import { usePublicBannerConfig } from '@/api/BannerApi';

// ============================================
// Animation Variants
// ============================================

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } }
};

const featureCardVariants = { 
  hidden: { scale: 0.8, opacity: 0 }, 
  visible: { scale: 1, opacity: 1, transition: { duration: 0.5 } } 
};

// ============================================
// Main Homepage Component
// ============================================

function Homepage() {
  const { data: bannerConfig } = usePublicBannerConfig();
  const showBanner =
    bannerConfig?.isBannerEnabled && (bannerConfig.adverts?.length ?? 0) > 0;

  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-800 font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* <TutorialTrigger page="homepage" />
      <PWAInstallPrompt /> */}
      
      <main className="flex-grow">
        {showBanner && (
          <div className="px-4 sm:px-6 pt-6">
            <AdvertCarousel adverts={bannerConfig!.adverts} />
          </div>
        )}
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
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
  
  // Navigation Handlers
  const handleInstantOrder = () => navigate("/make-request");
  const handleFindShopOrder = () => navigate("/search/areaName");
  const handleRequestMobileMoney = () => navigate("/mobile-money/request");
  // These handlers are kept for when the features go live
  const handleGasRefill = () => navigate("/gas-fill");
  const handleWellness = () => navigate("/wellness");

  return (
    // pt-6 ensures text is high up on mobile
    <section className="relative text-center pt-6 pb-16 md:pt-32 md:pb-24 px-4 sm:px-6 bg-orange-50/50 overflow-hidden">
      
      {/* Background Patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-orange-50/50 to-white pointer-events-none"></div>

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center gap-4 md:gap-8">
        
        {/* Text Content */}
        <div className="space-y-2 md:space-y-4 max-w-3xl">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-gray-900 leading-tight">
            Your Neighborhood, <br className="hidden sm:block" />
            <span className="text-orange-600 inline-block decoration-orange-200 underline decoration-4 underline-offset-4 ml-1 sm:ml-0">
              Delivered.
            </span>
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-gray-600 max-w-xl mx-auto px-2">
            From local shops to your doorstep. For everything you need, 
            <span className="font-semibold text-gray-900"> we dey for you.</span>
          </p>
        </div>
        
        {/* Service Tiles Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 w-full max-w-5xl mt-2 md:mt-6"
          data-tutorial="cta-buttons"
        >
          {/* 1. Find Shop - Active */}
          <ServiceTile 
            icon={<Search className="w-5 h-5 sm:w-6 sm:h-6" />}
            title="Find Shop"
            desc="Order from a specific shop"
            onClick={handleFindShopOrder}
          />

          {/* 2. Quick Order - Active */}
          <ServiceTile 
            icon={<Zap className="w-5 h-5 sm:w-6 sm:h-6" />}
            title="Quick Order"
            desc="Order without an account"
            onClick={handleInstantOrder}
          />

          {/* 3. MoMo - Active */}
          <ServiceTile 
            icon={<Wallet className="w-5 h-5 sm:w-6 sm:h-6" />}
            title="Order Mobile Money Services"
            desc="Services your doorstep"
            onClick={handleRequestMobileMoney}
          />

          {/* 4. Gas - COMING SOON */}
          <ServiceTile 
            icon={<Flame className="w-5 h-5 sm:w-6 sm:h-6" />}
            title="Gas Refill"
            desc="Order for your gas to be refilled"
            onClick={handleGasRefill}
            comingSoon={false}
          />

          {/* 5. Sexual Health - COMING SOON - Explicit but formal wording */}
          <ServiceTile 
            icon={<Heart className="w-5 h-5 sm:w-6 sm:h-6" />}
            title="Sexual Health"
            desc="Order Protection & Care"
            onClick={handleWellness}
            variant="dark"
            comingSoon={false}
          />
        </motion.div>
      </div>
    </section>
  );
};

// ============================================
// Helper: Service Tile Component
// ============================================

interface ServiceTileProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  variant?: 'light' | 'dark';
  comingSoon?: boolean;
}

const ServiceTile = ({ icon, title, desc, onClick, variant = 'light', comingSoon = false }: ServiceTileProps) => {
  const isDark = variant === 'dark';
  
  // Container Styles
  let containerClasses = isDark
    ? "bg-gray-900 border-gray-900 text-white"
    : "bg-white border-gray-100 text-gray-800";

  // Interaction Styles (Hover vs Disabled)
  if (comingSoon) {
    containerClasses += " opacity-80 cursor-not-allowed grayscale-[0.2]";
  } else {
    containerClasses += isDark 
      ? " hover:bg-gray-800 shadow-md cursor-pointer" 
      : " hover:border-orange-200 shadow-sm hover:shadow-md cursor-pointer";
  }

  // Icon Background
  const iconBgClasses = isDark
    ? "bg-white/10 text-orange-400"
    : "bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white";

  const descClasses = isDark ? "text-gray-400" : "text-gray-400 group-hover:text-gray-500";

  return (
    <motion.button
      variants={itemVariants}
      onClick={comingSoon ? undefined : onClick}
      whileHover={comingSoon ? {} : { y: -4 }}
      whileTap={comingSoon ? {} : { scale: 0.96 }}
      className={`
        ${containerClasses}
        relative flex flex-col items-center justify-center 
        p-4 sm:p-5 rounded-2xl border transition-all duration-300 
        group w-full text-center min-h-[110px] sm:min-h-[130px] overflow-hidden
      `}
    >
      {/* Coming Soon Badge */}
      {comingSoon && (
        <div className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg z-10 uppercase tracking-wide">
          Soon
        </div>
      )}

      <div className={`mb-2 sm:mb-3 p-2 sm:p-3 rounded-full transition-colors duration-300 ${iconBgClasses}`}>
        {icon}
      </div>
      <h3 className="font-bold text-sm sm:text-base leading-tight mb-0.5">{title}</h3>
      
      {/* Special Lock Icon for Privacy (Wellness) */}
      {isDark ? (
         <div className="flex items-center justify-center gap-1">
           <Lock size={10} className="text-gray-500" />
           <p className={`text-[10px] sm:text-xs font-medium ${descClasses}`}>{desc}</p>
         </div>
      ) : (
        <p className={`text-[10px] sm:text-xs font-medium ${descClasses}`}>{desc}</p>
      )}
    </motion.button>
  );
};

// ============================================
// How It Works Section
// ============================================

const HowItWorksSection = () => {
  const steps = [
    { 
      icon: <ShoppingBag size={32} className="text-orange-600 sm:w-10 sm:h-10" />, 
      title: "1. Tell Us What You Want", 
      description: "Just list the items you need and from which shop or market." 
    },
    { 
      icon: <Smile size={32} className="text-orange-600 sm:w-10 sm:h-10" />, 
      title: "2. We Go Shop For You", 
      description: "Our rider acts as your personal shopper, finding everything on your list." 
    },
    { 
      icon: <MapPin size={32} className="text-orange-600 sm:w-10 sm:h-10" />, 
      title: "3. We Bring Am Quick!", 
      description: "Relax and track your order as it comes straight to your gate. No long thing." 
    },
  ];

  return (
    <section className="py-16 sm:py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">How E Go Be</h2>
        <p className="text-gray-600 mb-12">Getting started is easy like Sunday morning.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
          {steps.map((step, index) => (
            <motion.div 
              key={index} 
              className="flex flex-col items-center gap-3 p-4" 
              variants={featureCardVariants} 
              initial="hidden" 
              whileInView="visible" 
              viewport={{ once: true }}
            >
              <div className="bg-orange-100 p-4 sm:p-5 rounded-full mb-2">{step.icon}</div>
              <h3 className="text-lg sm:text-xl font-semibold">{step.title}</h3>
              <p className="text-sm sm:text-base text-gray-500">{step.description}</p>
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
    { icon: <NyansapoIcon className="h-8 w-8 sm:h-10 sm:w-10" />, name: "Smart & Fast", description: "Our network ensures the quickest route." },
    { icon: <BiNkaBiIcon className="h-8 w-8 sm:h-10 sm:w-10" />, name: "Support Local", description: "Empower vendors in your community." },
    { icon: <DwennimmenIcon className="h-8 w-8 sm:h-10 sm:w-10" />, name: "Any & Everything", description: "From waakye to electronics, we get it." },
    { icon: <NsorommaIcon className="h-8 w-8 sm:h-10 sm:w-10" />, name: "Live Tracking", description: "Watch your delivery every step of the way." },
  ];

  return (
    <section className="py-16 sm:py-20 px-6 bg-orange-50">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">What Makes Us Special</h2>
        <p className="text-gray-600 mb-12">We're more than just delivery. We're your connection to the Area.</p>
        <div 
          className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8"
          data-tutorial="hero-features"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="flex flex-col items-center justify-start text-center gap-3 p-6 bg-white rounded-2xl shadow-lg hover:shadow-orange-200 transition-all duration-300 border-t-4 border-transparent hover:border-orange-500 transform hover:-translate-y-2"
              variants={featureCardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <div className="text-orange-600">{feature.icon}</div>
              <h3 className="font-bold text-base sm:text-lg">{feature.name}</h3>
              <p className="text-xs sm:text-sm text-gray-500">{feature.description}</p>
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
        <div className="flex justify-center gap-6 mt-4 text-sm">
          <a href="#" className="hover:text-orange-400">About Us</a>
          <a href="#" className="hover:text-orange-400">Contact</a>
          <a href="#" className="hover:text-orange-400">Terms</a>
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