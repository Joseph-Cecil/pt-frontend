import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Tapping a push notification while the app is already open: the service
 * worker focuses this window and posts the deep link here, so we route
 * client-side instead of reloading the app.
 */
const NotificationClickBridge = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "NOTIFICATION_CLICK") return;
      const url = event.data.payload?.url;
      if (typeof url === "string" && url.startsWith("/")) navigate(url);
    };

    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [navigate]);

  return null;
};

export default NotificationClickBridge;
