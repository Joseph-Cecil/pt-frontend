import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import LoadingButton from "./LoadingButton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import UserProfileForm, { UserFormData } from "@/forms/user-profile-form/UserProfileForm";
import { useGetMyUser } from "@/api/MyUserApi";
import { useAuth } from "@/auth/AuthProvider";

type Props = {
    onCheckout: (userFormData: UserFormData) => Promise<any>; // Changed to Promise<any>
    disabled: boolean;
    isLoading: boolean;
}

const CheckoutButton = ({ onCheckout, disabled, isLoading }: Props) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { currentUser, isLoading: isGetUserLoading } = useGetMyUser();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const onLogin = () => {
    navigate(`/login?returnTo=${encodeURIComponent(pathname)}`);
  };

  const handleCheckout = async (data: UserFormData) => {
    try {
      setIsProcessing(true);
      await onCheckout(data);
      setIsDialogOpen(false);
      
      // Navigate to order status page after successful checkout
      navigate("/order-status");
    } catch (error) {
      console.error("Error during checkout:", error);
      // Optionally show an error message here
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Button 
        onClick={onLogin} 
        className="bg-orange-500 hover:bg-orange-600 text-white w-full mt-6"
      >
        Log in to check out
      </Button>
    );
  }

  if (!currentUser || isGetUserLoading) {
    return (
      <LoadingButton className="w-full mt-6">
        Loading your information...
      </LoadingButton>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={(open) => {
      // Only allow closing if not processing
      if (!isProcessing || !open) {
        setIsDialogOpen(open);
      }
    }}>
      <DialogTrigger asChild>
        <Button 
          disabled={disabled} 
          className="bg-orange-500 hover:bg-orange-600 text-white w-full mt-6"
        >
          Go to Checkout
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-[425px] md:max-w-[700px] bg-gray-50 overflow-y-auto max-h-[90vh]"
        aria-describedby="checkout-dialog"
      >
        <DialogHeader>
          <DialogTitle id="checkout-dialog">Complete Your Order</DialogTitle>
        </DialogHeader>
        <UserProfileForm
          currentUser={currentUser}
          onSave={handleCheckout}
          isLoading={isLoading || isProcessing}
          title="Confirm Delivery Details"
          buttonText={(isLoading || isProcessing) ? "Processing..." : "Proceed to Order"}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutButton;