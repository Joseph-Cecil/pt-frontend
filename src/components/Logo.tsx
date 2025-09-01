// src/components/Logo.jsx
import { Link } from "react-router-dom";

// SVG for the Akoma (Heart) Adinkra symbol
const AkomaIcon = ({ className }) => (
    <svg 
        className={className} 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
    </svg>
);


const Logo = () => {
  return (
    <Link
      to="/"
      className="inline-flex items-center text-3xl font-bold tracking-tight transition-transform hover:scale-105"
      aria-label="AgoDeliver Homepage"
    >
      <span className="text-gray-800">AgO</span>
      {/* The Adinkra symbol replaces the 'o'
      <AkomaIcon className="h-7 w-7 text-orange-500 mx-[-2px] transform translate-y-[-1px]" /> */}
      <span className="text-orange-500">Deliver</span>
    </Link>
  );
};

export default Logo;