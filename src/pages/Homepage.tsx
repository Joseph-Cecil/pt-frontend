// sections/AppDownloadSection.tsx (or keep in Homepage.tsx)

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  Download, 
  Check, 
  X, 
  Info, 
  ArrowRight, 
  Smartphone,
  Zap,
  Bell,
  Wifi,
  ChevronRight
} from 'lucide-react';
import appDownloadImage from '@/assets/appDownload.png';
import { usePWA } from '@/contexts/PWAcontext';

const AppDownloadSection = () => {
  const [showInstructions, setShowInstructions] = useState(false);
  
  const {
    isInstallable,
    isInstalled,
    isStandalone,
    platform,
    engagementScore,
    install,
    showPrompt, // For manual trigger
    getInstallInstructions,
  } = usePWA();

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
    <section className="py-20 px-6 bg-gradient-to-b from-white to-orange-50 overflow-hidden">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-16">
        
        {/* Left Content */}
        <motion.div
          className="text-center lg:text-left order-2 lg:order-1"
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Status Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 rounded-full text-sm font-semibold mb-6 shadow-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              {isInstalled ? '✅' : '📱'}
            </motion.span>
            {isInstalled 
              ? (isStandalone ? 'App Installed & Running' : 'App Installed')
              : 'Install Available'
            }
          </motion.div>

          {/* Heading */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-900 via-orange-800 to-orange-600 bg-clip-text text-transparent">
            {isInstalled 
              ? '🎉 You\'re All Set!' 
              : 'Install Our App Today!'}
          </h2>

          {/* Description */}
          <p className="text-gray-600 mb-8 max-w-md mx-auto lg:mx-0 text-lg">
            {isInstalled 
              ? 'Thanks for installing! You now have the full AGO Deliver experience right from your home screen.'
              : 'Get the full AGO Deliver experience with our Progressive Web App. Works on all devices, no app store needed!'}
          </p>
          
          {/* Benefits Grid - Only show if not installed */}
          {!isInstalled && (
            <motion.div 
              className="mb-8 grid grid-cols-2 gap-3 max-w-md mx-auto lg:mx-0"
              data-tutorial="install-benefits"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 bg-white rounded-lg p-3 shadow-sm border border-orange-100">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Wifi className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Offline Mode</span>
              </div>
              
              <div className="flex items-center gap-2 bg-white rounded-lg p-3 shadow-sm border border-orange-100">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Push Alerts</span>
              </div>
              
              <div className="flex items-center gap-2 bg-white rounded-lg p-3 shadow-sm border border-orange-100">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Home Icon</span>
              </div>
              
              <div className="flex items-center gap-2 bg-white rounded-lg p-3 shadow-sm border border-orange-100">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Zap className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Super Fast</span>
              </div>
            </motion.div>
          )}

          {/* Installation Instructions - Inline (Expandable) */}
          <AnimatePresence>
            {showInstructions && !isInstalled && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 32 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border-2 border-orange-200 shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold text-gray-800 flex items-center gap-2">
                      <span className="text-2xl">{platformInfo.icon}</span>
                      <span>How to Install on {platformInfo.platform}</span>
                    </h4>
                    <button
                      onClick={() => setShowInstructions(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      aria-label="Close instructions"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <ol className="space-y-3">
                    {platformInfo.steps.map((step, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex gap-3"
                      >
                        <span className="flex-shrink-0 w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-sm shadow">
                          {index + 1}
                        </span>
                        <span className="text-gray-700 pt-1">{step}</span>
                      </motion.li>
                    ))}
                  </ol>
                  
                  {isInstallable && (
                    <Button
                      size="sm"
                      className="mt-4 bg-orange-600 hover:bg-orange-700 text-white w-full group"
                      onClick={install}
                    >
                      <Download className="mr-2 h-4 w-4 group-hover:animate-bounce" />
                      Or Try One-Click Install
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-4">
            {!isInstalled ? (
              <>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white w-full sm:w-auto shadow-lg hover:shadow-xl transition-all duration-200 group"
                  onClick={handleInstallClick}
                  data-tutorial="install-button"
                >
                  <Download className="mr-2 h-5 w-5 group-hover:animate-bounce" />
                  <span className="font-semibold">
                    {isInstallable ? 'Install App Now' : `Install on ${platformInfo.platform}`}
                  </span>
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                {!showInstructions && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-2 border-orange-300 text-orange-600 hover:bg-orange-50 w-full sm:w-auto group"
                    onClick={() => setShowInstructions(true)}
                    data-tutorial="show-instructions"
                  >
                    <Info className="mr-2 h-4 w-4" />
                    <span className="font-medium">How to Install</span>
                  </Button>
                )}
              </>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-4 bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 rounded-xl border-2 border-green-200 shadow-lg w-full sm:w-auto"
              >
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-green-800">Successfully Installed!</p>
                  <p className="text-sm text-green-600">Find it on your home screen</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Platform-specific hints (collapsed by default) */}
          {!isInstalled && !showInstructions && (
            <div className="mt-6 space-y-2">
              <button
                onClick={() => setShowInstructions(true)}
                className="text-xs text-gray-500 hover:text-orange-600 transition-colors flex items-center gap-1 mx-auto lg:mx-0 group"
              >
                <span>Need help installing?</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}

          {/* Dev Info */}
          {import.meta.env.DEV && !isInstalled && (
            <div className="mt-4 p-3 bg-gray-100 rounded-lg text-xs text-gray-600 font-mono">
              <div>Platform: {platform}</div>
              <div>Installable: {isInstallable ? 'Yes' : 'No'}</div>
              <div>Engagement: {engagementScore}%</div>
            </div>
          )}
        </motion.div>
        
        {/* Right Image */}
        <motion.div
          className="flex justify-center relative order-1 lg:order-2"
          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="relative">
            {/* Main Image */}
            <motion.img
              src={appDownloadImage}
              alt="AGO Deliver app on smartphone"
              className="w-full max-w-[280px] md:max-w-sm rounded-2xl shadow-2xl relative z-10"
              whileHover={{ scale: 1.05, rotate: 2 }}
              transition={{ type: "spring", stiffness: 300 }}
            />
            
            {/* Floating Icons */}
            <motion.div
              className="absolute -top-6 -right-6 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl p-4 shadow-xl z-20"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              <Download className="w-8 h-8 text-orange-600" />
            </motion.div>
            
            <motion.div
              className="absolute -bottom-6 -left-6 bg-gradient-to-br from-green-100 to-emerald-200 rounded-2xl p-4 shadow-xl z-20"
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut", delay: 1.5 }}
            >
              <Check className="w-8 h-8 text-green-600" />
            </motion.div>

            {/* Background Gradient Blob */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-200 to-pink-200 rounded-full blur-3xl opacity-20 -z-10 scale-150"></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AppDownloadSection;