import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import LoadingButton from "./LoadingButton";
import { Dialog, DialogContent, DialogTrigger} from "./ui/dialog";
import UserProfileForm, { UserFormData } from "@/forms/user-profile-form/UserProfileForm";
import { useGetMyUser } from "@/api/MyUserApi";
import { useAuth } from "@/auth/AuthProvider";

type Props = {
    onCheckout: (userFormData: UserFormData) => void;
    disabled: boolean;
    isLoading: boolean
}

const CheckoutButton = ({onCheckout, disabled, isLoading}: Props) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { pathname } = useLocation();

  const {currentUser, isLoading: isGetUserLoading} = useGetMyUser();

  const onLogin = async () => {
    navigate(`/login?returnTo=${encodeURIComponent(pathname)}`);
  };

  if (!isAuthenticated) {
    return (
      <Button onClick={onLogin} className="bg-orange-500 flex-1">
        Log in to check out
      </Button>
    );
  }

  if (!currentUser || isLoading) {
    return <LoadingButton children={""} />;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button disabled={disabled} className="bg-orange-500 flex-1 mt-6">Go to Checkout</Button>
      </DialogTrigger>
      <DialogContent className="max-w-[425px] md:min-w-[700px] bg-gray-50">
        <UserProfileForm
          currentUser={currentUser}
          onSave={onCheckout}
          isLoading={isGetUserLoading}
          title="Confirm Delivery Details"
          buttonText="Proceed to Order"
        />
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutButton;
