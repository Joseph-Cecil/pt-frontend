// pages/NotFoundPage.tsx

import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Layout from '@/layouts/layout';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full text-center"
        >
          {/* 404 Illustration */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-8"
          >
            <div className="relative">
              <h1 className="text-[150px] md:text-[200px] font-black text-orange-100 leading-none select-none">
                404
              </h1>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Compass className="w-24 h-24 md:w-32 md:h-32 text-orange-500 opacity-50" />
              </motion.div>
            </div>
          </motion.div>

          {/* Error Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Oops! Page Not Found
            </h2>
            <p className="text-lg text-gray-600 max-w-md mx-auto">
              The page you're looking for doesn't exist or has been moved. 
              Let's get you back on track!
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              onClick={() => navigate('/')}
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white w-full sm:w-auto group"
            >
              <Home className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              Go to Homepage
            </Button>

            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              size="lg"
              className="border-orange-300 text-orange-600 hover:bg-orange-50 w-full sm:w-auto"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>

            <Button
              onClick={() => navigate('/search/areaName')}
              variant="outline"
              size="lg"
              className="border-orange-300 text-orange-600 hover:bg-orange-50 w-full sm:w-auto"
            >
              <Search className="w-5 h-5 mr-2" />
              Browse Shops
            </Button>
          </motion.div>

          {/* Helpful Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 pt-8 border-t border-gray-200"
          >
            <p className="text-sm text-gray-500 mb-4">
              Popular pages:
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <button
                onClick={() => navigate('/search/areaName')}
                className="text-orange-600 hover:text-orange-700 hover:underline"
              >
                Find Shops
              </button>
              <span className="text-gray-300">•</span>
              <button
                onClick={() => navigate('/make-request')}
                className="text-orange-600 hover:text-orange-700 hover:underline"
              >
                Make Request
              </button>
              <span className="text-gray-300">•</span>
              <button
                onClick={() => navigate('/mobile-money/request')}
                className="text-orange-600 hover:text-orange-700 hover:underline"
              >
                Mobile Money
              </button>
              <span className="text-gray-300">•</span>
              <button
                onClick={() => navigate('/order-status')}
                className="text-orange-600 hover:text-orange-700 hover:underline"
              >
                Track Orders
              </button>
            </div>
          </motion.div>

          {/* Fun Fact */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 p-4 bg-orange-50 rounded-lg"
          >
            <p className="text-xs text-gray-600">
              💡 <span className="font-semibold">Did you know?</span> The 404 error 
              code comes from a room number at CERN where the first web server was located!
            </p>
          </motion.div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default NotFoundPage;