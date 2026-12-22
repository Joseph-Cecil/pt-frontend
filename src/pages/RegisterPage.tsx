// pages/RegisterPage.tsx

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Loader2, 
  Mail, 
  Lock, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Eye,
  EyeOff,
  ShoppingCart,
  Sparkles
} from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// Types
// ============================================

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  general?: string;
}

type PasswordStrength = 'weak' | 'medium' | 'strong';

// ============================================
// Utilities
// ============================================

const trackEvent = (event: string, data?: Record<string, any>) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', event, {
      event_category: 'Authentication',
      ...data,
    });
  }
  console.log('[Register Analytics]', event, data);
};

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  if (password.length < 8) {
    return { valid: true, message: 'Consider using a longer password for better security' };
  }
  return { valid: true };
};

const getPasswordStrength = (password: string): PasswordStrength | null => {
  if (!password) return null;
  
  let strength = 0;
  
  // Length
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  
  // Contains lowercase and uppercase
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
  
  // Contains numbers
  if (/\d/.test(password)) strength++;
  
  // Contains special characters
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
  
  if (strength <= 2) return 'weak';
  if (strength <= 4) return 'medium';
  return 'strong';
};

// ============================================
// Main Component
// ============================================

const RegisterPage = () => {
  const { register, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // URL parameters
  const [returnTo, setReturnTo] = useState("/");
  const [isCheckout, setIsCheckout] = useState(false);
  
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  // ============================================
  // Initialize from URL params
  // ============================================

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const returnPath = searchParams.get("returnTo");
    
    if (returnPath) {
      setReturnTo(returnPath);
      setIsCheckout(
        returnPath.includes("checkout") || 
        returnPath.includes("order") ||
        returnPath.includes("detail")
      );
    }

    // Track page view
    trackEvent('register_page_viewed', {
      isCheckout,
      returnTo: returnPath || '/',
    });
  }, [location]);

  // ============================================
  // Validation
  // ============================================

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    const passwordCheck = validatePassword(password);
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!passwordCheck.valid) {
      newErrors.password = passwordCheck.message;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [name, email, password]);

  // Field-level validation
  const validateField = useCallback((field: string, value: string) => {
    const newErrors = { ...errors };

    switch (field) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Name is required';
        } else if (value.trim().length < 2) {
          newErrors.name = 'Name must be at least 2 characters';
        } else {
          delete newErrors.name;
        }
        break;

      case 'email':
        if (!value.trim()) {
          newErrors.email = 'Email is required';
        } else if (!validateEmail(value)) {
          newErrors.email = 'Please enter a valid email';
        } else {
          delete newErrors.email;
        }
        break;

      case 'password':
        const passwordCheck = validatePassword(value);
        if (!value) {
          newErrors.password = 'Password is required';
        } else if (!passwordCheck.valid) {
          newErrors.password = passwordCheck.message;
        } else {
          delete newErrors.password;
        }
        break;
    }

    setErrors(newErrors);
  }, [errors]);

  // ============================================
  // Event Handlers
  // ============================================

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    if (touched.name) {
      validateField('name', value);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (touched.email) {
      validateField('email', value);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (touched.password) {
      validateField('password', value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({ name: true, email: true, password: true });

    // Validate
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      trackEvent('register_validation_failed');
      return;
    }

    if (!acceptTerms) {
      toast.error("Please accept the Terms of Service and Privacy Policy");
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      trackEvent('register_attempt', {
        hasReturnTo: returnTo !== '/',
        isCheckout,
      });

      await register(email, password, { name: name.trim() });
      
      setIsSuccess(true);
      
      toast.success("Account created successfully!", {
        description: isCheckout ? "Continuing to checkout..." : "Welcome to AGO Deliver!",
        icon: <CheckCircle2 className="w-5 h-5" />,
      });

      trackEvent('register_success', {
        returnTo,
        isCheckout,
      });

      // Delay navigation to show success animation
      setTimeout(() => {
        navigate(returnTo);
      }, isCheckout ? 500 : 1000);

    } catch (e: any) {
      const errorMessage = e?.message || "Registration failed. Please try again.";
      
      setErrors({ general: errorMessage });
      
      toast.error("Registration failed", {
        description: errorMessage,
      });

      trackEvent('register_failed', {
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Computed Values
  // ============================================

  const passwordStrength = getPasswordStrength(password);
  const isFormValid = name.trim() && validateEmail(email) && password.length >= 6 && acceptTerms;

  // ============================================
  // Render
  // ============================================

  return (
    <div className="flex min-h-screen-safe items-center justify-center bg-ago-sand px-4 py-12 text-ago-ink selection:bg-ago-sun-tint selection:text-ago-ink">
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <m.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          >
            <h1 className="mb-2 text-balance font-display text-[34px] font-extrabold tracking-[-0.03em] text-ago-ink sm:text-[40px]">
              Create your account
            </h1>
            <p className="text-pretty text-ago-muted">
              Join AGO Deliver for neighborhood delivery
            </p>
          </m.div>
        </div>

        {/* Registration Form */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="rounded-[28px] bg-white p-6 sm:p-8 shadow-sm ring-1 ring-ago-line"
        >
          {/* Checkout Notice */}
          <AnimatePresence>
            {isCheckout && (
              <m.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <Alert className="bg-ago-sun-tint border-ago-sun-tint text-ago-green-deep">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-ago-green-deep" />
                    <AlertDescription className="text-sm font-medium">
                      Create an account to complete your checkout
                    </AlertDescription>
                  </div>
                </Alert>
              </m.div>
            )}
          </AnimatePresence>

          {/* Success Animation */}
          <AnimatePresence>
            {isSuccess && (
              <m.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-white/90 rounded-2xl z-10"
              >
                <div className="text-center">
                  <m.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <CheckCircle2 className="w-20 h-20 text-ago-green mx-auto mb-4" />
                  </m.div>
                  <p className="text-xl font-bold text-ago-ink">
                    Account Created!
                  </p>
                  <p className="text-ago-muted">
                    Redirecting...
                  </p>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field */}
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4 text-ago-muted" />
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={handleNameChange}
                onBlur={() => handleBlur('name')}
                required
                autoComplete="name"
                className={cn(
                  "w-full transition-colors",
                  touched.name && errors.name && "border-ago-red focus:border-ago-red"
                )}
              />
              {touched.name && errors.name && (
                <m.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-ago-red flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </m.p>
              )}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-ago-muted" />
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur('email')}
                required
                autoComplete="email"
                className={cn(
                  "w-full transition-colors",
                  touched.email && errors.email && "border-ago-red focus:border-ago-red"
                )}
              />
              {touched.email && errors.email && (
                <m.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-ago-red flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.email}
                </m.p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-ago-muted" />
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={handlePasswordChange}
                  onBlur={() => handleBlur('password')}
                  required
                  autoComplete="new-password"
                  className={cn(
                    "w-full pr-10 transition-colors",
                    touched.password && errors.password && "border-ago-red focus:border-ago-red"
                  )}
                />
                <button aria-label={showPassword ? 'Hide password' : 'Show password'}
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ago-muted hover:text-ago-ink"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="w-4 h-4" />
                  ) : (
                    <Eye aria-hidden="true" className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              {touched.password && errors.password && (
                <m.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-ago-red flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.password}
                </m.p>
              )}

              {/* Password Strength Indicator */}
              {password && !errors.password && (
                <m.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <div className="flex gap-1">
                    <div className={cn(
                      "h-1.5 flex-1 rounded-full transition-all duration-300",
                      passwordStrength === 'weak' ? 'bg-ago-red' :
                      passwordStrength === 'medium' ? 'bg-ago-sun' :
                      'bg-ago-green'
                    )} />
                    <div className={cn(
                      "h-1.5 flex-1 rounded-full transition-all duration-300",
                      passwordStrength === 'medium' ? 'bg-ago-sun' :
                      passwordStrength === 'strong' ? 'bg-ago-green' :
                      'bg-ago-line'
                    )} />
                    <div className={cn(
                      "h-1.5 flex-1 rounded-full transition-all duration-300",
                      passwordStrength === 'strong' ? 'bg-ago-green' :
                      'bg-ago-line'
                    )} />
                  </div>
                  <p className={cn(
                    "text-xs font-medium",
                    passwordStrength === 'weak' && 'text-ago-red',
                    passwordStrength === 'medium' && 'text-ago-sun-deep',
                    passwordStrength === 'strong' && 'text-ago-green'
                  )}>
                    {passwordStrength === 'weak' && '⚠️ Weak password'}
                    {passwordStrength === 'medium' && '👍 Medium strength'}
                    {passwordStrength === 'strong' && '🔒 Strong password'}
                  </p>
                </m.div>
              )}
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-3 p-3 bg-ago-sand rounded-lg">
              <Checkbox
                id="terms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                className="mt-0.5"
              />
              <Label htmlFor="terms" className="text-sm text-ago-muted cursor-pointer">
                I agree to the{" "}
                <Link to="/terms" className="text-ago-green-deep hover:underline" target="_blank">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-ago-green-deep hover:underline" target="_blank">
                  Privacy Policy
                </Link>
              </Label>
            </div>

            {/* Benefits */}
            <div className="bg-ago-sun-tint rounded-lg p-4 space-y-2 border border-ago-sun-tint">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-ago-green-deep" />
                <p className="text-sm font-semibold text-ago-ink">
                  Member Benefits
                </p>
              </div>
              <ul className="space-y-1.5 text-sm text-ago-muted">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-ago-green flex-shrink-0" />
                  Fast checkout and order tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-ago-green flex-shrink-0" />
                  Exclusive deals and discounts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-ago-green flex-shrink-0" />
                  Save and reuse delivery addresses
                </li>
              </ul>
            </div>

            {/* General Error Message */}
            <AnimatePresence>
              {errors.general && (
                <m.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.general}</AlertDescription>
                  </Alert>
                </m.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading || !isFormValid}
              className={cn(
                "h-11 w-full rounded-xl bg-ago-red font-bold text-white transition-colors hover:bg-ago-red-deep",
                (!isFormValid && !loading) && "opacity-50 cursor-not-allowed"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  {isCheckout ? (
                    <>
                      Create account & checkout
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Create account
                      <Sparkles className="ml-2 h-4 w-4" />
                    </>
                  )}
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ago-line"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-ago-muted">
                Already have an account?
              </span>
            </div>
          </div>

          {/* Sign In Link */}
          <div className="text-center">
            <Link
              to={`/login${returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ago-green-deep hover:text-ago-green-deep transition-colors"
            >
              Sign in instead
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </m.div>

        {/* Footer */}
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-xs text-ago-muted mt-6"
        >
          By creating an account, you agree to our{" "}
          <Link to="/terms" className="underline hover:text-ago-ink">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="underline hover:text-ago-ink">
            Privacy Policy
          </Link>
        </m.p>
      </m.div>
    </div>
  );
};

export default RegisterPage;