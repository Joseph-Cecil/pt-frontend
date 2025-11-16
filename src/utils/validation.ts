export interface ValidationResult {
    valid: boolean;
    message?: string;
  }
  
  export const validatePhoneNumber = (phone: string): ValidationResult => {
    if (!phone) {
      return { valid: false, message: "Phone number is required" };
    }
  
    const cleaned = phone.trim().replace(/[\s\-\(\)]/g, '');
    
    if (!cleaned) {
      return { valid: false, message: "Phone number is required" };
    }
    
    if (!/^\d+$/.test(cleaned)) {
      return { valid: false, message: "Phone number should contain only digits" };
    }
    
    if (cleaned.length < 10 || cleaned.length > 15) {
      return { valid: false, message: "Phone number should be between 10-15 digits" };
    }
    
    return { valid: true };
  };
  
  export const sanitizePhoneNumber = (phone: string): string => {
    return phone.trim().replace(/[\s\-\(\)]/g, '');
  };
  
  export const isValidReturnPath = (path: string): boolean => {
    // Only allow relative paths starting with /
    // Prevent protocol-relative URLs or external redirects
    return path.startsWith('/') && !path.startsWith('//');
  };