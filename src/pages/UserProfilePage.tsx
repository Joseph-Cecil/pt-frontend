import { useGetMyUser, useUpdateMyUser } from "@/api/MyUserApi";
import UserProfileSkeleton from "@/components/UserProfileSkeleton";
import UserProfileForm from "@/forms/user-profile-form/UserProfileForm";
import { useNavigate } from "react-router-dom";
import NotificationSettings from "@/components/NotificationSettings";

const UserProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, isLoading: isGetLoading } = useGetMyUser();
  const { updateUser, isLoading: isUpdateLoading } = useUpdateMyUser();

  console.log('VAPID Key:', import.meta.env.VITE_FIREBASE_VAPID_KEY);


  if (isGetLoading) {
    return <UserProfileSkeleton/>;
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center gap-5">
        <br/>
        <span className="text-2xl font-semibold text-gray-700">
          Oops! Cannot Get User Profile.
        </span>
        <p className="text-gray-500">
          We couldn't find Your Details in Our Server. Try Signing Up to Open a New Account.
        </p>
        <button
          onClick={() => navigate("/")} // Redirect to home
          className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <UserProfileForm
        currentUser={currentUser}
        onSave={updateUser}
        isLoading={isUpdateLoading}
      />
      <NotificationSettings />
    </div>
  );
};

export default UserProfilePage;
