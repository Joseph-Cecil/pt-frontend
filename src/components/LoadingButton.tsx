import { Loader2 } from "lucide-react";
import { Button, ButtonProps } from "./ui/button";

interface LoadingButtonProps extends ButtonProps {
  loading?: boolean;
  children: React.ReactNode;
}

const LoadingButton = ({ 
  loading = false, 
  children, 
  disabled,
  ...props 
}: LoadingButtonProps) => {
  return (
    <Button 
      disabled={loading || disabled}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        children
      )}
    </Button>
  );
};

export default LoadingButton;