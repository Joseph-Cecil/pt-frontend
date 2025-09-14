import { Input } from "@/components/ui/input"; // Make sure to import the Input component
import { Check, Send, Wallet, X } from "lucide-react"; // Import the Send icon
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShoppingBag, MapPin, Smile, Download, Info } from "lucide-react";
import { motion } from "framer-motion";
import appDownloadImage from "../../src/assets/appDownload.png";
import TutorialTrigger from "@/components/TutorialTrigger";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import { useState } from "react";
import { DialogHeader } from "@/components/ui/dialog";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@radix-ui/react-dialog";

// --- Animation Variants (No changes needed here) ---
const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.2 } } };
const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } } };
const featureCardVariants = { hidden: { scale: 0.8, opacity: 0 }, visible: { scale: 1, opacity: 1, transition: { duration: 0.5 } } };

// --- Main Homepage Component ---
function Homepage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-800 font-sans">
      <TutorialTrigger page="homepage" />
      <PWAInstallPrompt />
      <main className="flex-grow">
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <AppDownloadSection />
      </main>
      <Footer />
    </div>
  );
}

// --- Ghanaian-Styled Sub-components ---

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
          From Amelia, Daavi or Maa Akos to your doorstep. For everything you need, <span className="font-semibold">we dey for you.</span>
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
           Find Your Favorite Shop<ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            className="bg-white text-orange-600 border border-orange-300 font-bold px-8 py-6 rounded-full shadow hover:shadow-md transition-all duration-300"
            onClick={handleInstantOrder}
          >
            Quick Order <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={handleRequestMobileMoney}
          >
            <Wallet style={{padding:2}}/>
            Request Mobile Money
          </Button>
        </div>
      </div>
    </section>
  );
};


const HowItWorksSection = () => {
  const steps = [
    { icon: <ShoppingBag size={40} className="text-orange-600" />, title: "1. Tell Us Wetin You Want", description: "Just list the items you need and from which shop or market." },
    { icon: <Smile size={40} className="text-orange-600" />, title: "2. We Go Shop For You", description: "Our rider acts as your personal shopper, finding everything on your list." },
    { icon: <MapPin size={40} className="text-orange-600" />, title: "3. We Bring Am Quick!", description: "Relax and track your order as it comes straight to your gate. No long thing." },
  ];

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">How E Go Be</h2>
        <p className="text-gray-600 mb-16">Getting started is easy like Sunday morning.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <motion.div key={index} className="flex flex-col items-center gap-4 p-6" variants={featureCardVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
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



const AppDownloadSection = () => {
  const [showInstructions, setShowInstructions] = useState(false);
  const {
    isInstallable,
    isInstalled,
    platform,
    install,
    getInstallInstructions,
  } = usePWAInstall();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        // If install failed or was cancelled, show instructions
        setShowInstructions(true);
      }
    } else {
      // Show instructions inline
      setShowInstructions(true);
    }
  };

  const platformInfo = getInstallInstructions();

  return (
    <section className="py-20 px-6 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-12 md:gap-8">
        <motion.div
          className="text-center md:text-left"
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-4">
            <span className="animate-pulse">📱</span>
            {isInstalled ? 'App Installed' : 'Install Now Available'}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isInstalled ? 'Thanks for Installing!' : 'Install Our App Today!'}
          </h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto md:mx-0">
            {isInstalled 
              ? 'You now have the full AGO Deliver experience. Open the app from your home screen anytime!'
              : 'Get the full AGO Deliver experience with our Progressive Web App.'}
            <span className="block mt-2 text-orange-600 font-semibold">
              {isInstalled ? 'Enjoy faster access!' : 'Works on all devices!'}
            </span>
          </p>
          
          {/* PWA Benefits */}
          {!isInstalled && !showInstructions && (
            <div className="mb-6" data-tutorial="install-benefits">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Check className="w-4 h-4 text-orange-500" />
                  <span>Offline access</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Check className="w-4 h-4 text-orange-500" />
                  <span>Push notifications</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Check className="w-4 h-4 text-orange-500" />
                  <span>Home screen icon</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Check className="w-4 h-4 text-orange-500" />
                  <span>Faster loading</span>
                </div>
              </div>
            </div>
          )}

          {/* Installation Instructions - Inline */}
          {showInstructions && !isInstalled && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-orange-50 rounded-lg p-4 border border-orange-200"
            >
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <span className="text-lg">{platformInfo.icon}</span>
                  {platformInfo.platform} Installation Steps
                </h4>
                <button
                  onClick={() => setShowInstructions(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm">
                {platformInfo.steps.map((step, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="text-orange-600 font-semibold">{index + 1}.</span>
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
              {isInstallable && (
                <Button
                  size="sm"
                  className="mt-3 bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={install}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Try Install Again
                </Button>
              )}
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row justify-center md:justify-start items-center gap-4">
            {!isInstalled ? (
              <>
                <Button
                  size="lg"
                  className="bg-orange-600 hover:bg-orange-700 text-white w-full sm:w-auto group"
                  onClick={handleInstallClick}
                  data-tutorial="install-button"
                >
                  <Download className="mr-2 h-4 w-4 group-hover:animate-bounce" />
                  <span>{isInstallable ? 'Install App Now' : `Install on ${platformInfo.platform}`}</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                {!showInstructions && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-orange-300 text-orange-600 hover:bg-orange-50 w-full sm:w-auto"
                    onClick={() => setShowInstructions(true)}
                    data-tutorial="browser-instructions"
                  >
                    <Info className="mr-2 h-4 w-4" />
                    <span>How to Install</span>
                  </Button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-3 bg-green-50 px-6 py-3 rounded-lg border border-green-200">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-green-800">App Successfully Installed!</p>
                  <p className="text-sm text-green-600">Find it on your home screen</p>
                </div>
              </div>
            )}
          </div>

          {/* Platform-specific hints */}
          {!isInstalled && !showInstructions && (
            <div className="mt-4 text-xs text-gray-500 space-y-1">
              <p data-tutorial="ios-instructions">🍎 iPhone: Use Share button → Add to Home Screen</p>
              <p data-tutorial="android-instructions">🤖 Android: Use browser menu → Install app</p>
              <p data-tutorial="desktop-instructions">💻 Desktop: Look for install icon in address bar</p>
            </div>
          )}
        </motion.div>
        
        <motion.div
          className="flex justify-center relative"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <img
            src={appDownloadImage}
            alt="App on a smartphone"
            className="w-full max-w-[280px] md:max-w-sm rounded-lg opacity-90"
          />
          {/* Optional: Add floating elements around the image */}
          <div className="absolute -top-4 -right-4 bg-orange-100 rounded-full p-3 shadow-lg">
            <Download className="w-6 h-6 text-orange-600" />
          </div>
          <div className="absolute -bottom-4 -left-4 bg-green-100 rounded-full p-3 shadow-lg">
            <Check className="w-6 h-6 text-green-600" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};


const Footer = () => {
    return (
        <footer className="bg-gray-800 text-gray-300 py-8 px-6">
            <div className="max-w-6xl mx-auto text-center">
                <p>&copy; {new Date().getFullYear()} SwiftGH Deliveries. Medaase!</p>
                <div className="flex justify-center gap-6 mt-4">
                    <a href="#" className="hover:text-orange-400">About Us</a>
                    <a href="#" className="hover:text-orange-400">Contact</a>
                    <a href="#" className="hover:text-orange-400">Terms of Service</a>
                </div>
            </div>
        </footer>
    );
}

// --- Paste the Adinkra SVG components from Step 1 here ---
// Represents Wisdom, Ingenuity, and Creativity
const NyansapoIcon = ({ className }) => (  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-9h4v4h-4v-4zm0-5h4v4h-4V6z" fill="currentColor"/>
  <path d="M12 4.5c-4.14 0-7.5 3.36-7.5 7.5s3.36 7.5 7.5 7.5 7.5-3.36 7.5-7.5S16.14 4.5 12 4.5zm0 13c-3.03 0-5.5-2.47-5.5-5.5S8.97 6.5 12 6.5s5.5 2.47 5.5 5.5-2.47 5.5-5.5 5.5z" fill="currentColor" fillOpacity="0.3"/>
  <path d="M11 11h2v2h-2z M11 7h2v2h-2z M7 11h2v2H7z M15 11h2v2h-2z" fill="currentColor"/>
</svg> );
const BiNkaBiIcon = ({ className }) => (    <svg className={className} viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
  <path d="M50 10C27.9 10 10 27.9 10 50s17.9 40 40 40c11.5 0 22-4.9 29.4-12.9L50 50l29.4 27.1C86.5 67 90 59 90 50c0-22.1-17.9-40-40-40zm0 72c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32z"/>
  <circle cx="50" cy="50" r="15"/>
</svg>);
const DwennimmenIcon = ({ className }) => (    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm5 14h-2.5c-1.1 0-2-.9-2-2v-1.5c0-.8-.7-1.5-1.5-1.5S9.5 11.7 9.5 12.5V14c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h2.5c1.1 0 2 .9 2 2v1.5c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5V10c0-1.1.9-2 2-2H19c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2z"/>
</svg> );
const NsorommaIcon = ({ className }) => (     <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
</svg>);


export default Homepage;