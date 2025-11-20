import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

type LoadingScreenProps = {
  message?: string;
  subtext?: string;
};

const LoadingScreen = ({
  message = "Preparing your AGO Deliver experience…",
  subtext = "This only takes a moment.",
}: LoadingScreenProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-white px-6 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm text-center space-y-4"
      >
        <div className="relative inline-flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-orange-200"></div>
          <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
        </div>

        <div>
          <p className="text-lg font-semibold text-gray-800">{message}</p>
          {subtext && <p className="mt-1 text-sm text-gray-500">{subtext}</p>}
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;

