# FCM Quick Start Guide

## 🚀 Quick Setup

### 1. Environment Variables
Make sure your `.env` file contains all required Firebase configuration:

```env
# Frontend (.env)
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_VAPID_KEY=your-vapid-key
VITE_API_BASE_URL=http://localhost:4000
```

### 2. Start the Application
```bash
# Frontend
cd pt-frontend
npm run dev

# Backend
cd pt-backend
npm run dev
```

### 3. Test FCM Implementation

#### Option A: Use the Test Component
1. Import and use the `FCMTestComponent` in your app:
```tsx
import FCMTestComponent from '@/components/FCMTestComponent';

// Add to your app
<FCMTestComponent />
```

#### Option B: Use Existing NotificationSettings
1. Navigate to the notification settings page
2. Click "Enable Push Notifications"
3. Grant permission when prompted
4. Test with "Send Test Notification"

### 4. Verify Implementation

#### Check Browser Console
Look for these success messages:
- ✅ Firebase messaging initialized successfully
- ✅ Firebase messaging service worker registered successfully
- ✅ FCM token refreshed: [token]

#### Check Service Worker
1. Open DevTools → Application → Service Workers
2. Verify `firebase-messaging-sw.js` is registered
3. Check for any errors

#### Test Notifications
1. **Foreground**: Send test notification while app is open
2. **Background**: Send notification while app is minimized
3. **Click**: Click on notifications to verify navigation

## 🔧 Common Issues & Solutions

### Issue: "Firebase messaging not initialized"
**Solution**: Check environment variables are set correctly

### Issue: "Service worker not registered"
**Solution**: 
- Ensure `firebase-messaging-sw.js` is in `/public` folder
- Check browser console for errors
- Try hard refresh (Ctrl+Shift+R)

### Issue: "No FCM token available"
**Solution**:
- Verify VAPID key is correct
- Check notification permission is granted
- Ensure service worker is active

### Issue: "Permission denied"
**Solution**:
- Clear browser data and try again
- Check browser notification settings
- Test in incognito mode

## 📱 Testing Checklist

- [ ] Environment variables set
- [ ] App starts without errors
- [ ] Service worker registers
- [ ] Notification permission granted
- [ ] FCM token generated
- [ ] Token saved to backend
- [ ] Foreground notifications work
- [ ] Background notifications work
- [ ] Notification clicks work
- [ ] Token refresh works

## 🎯 Next Steps

1. **Test thoroughly** using the test component
2. **Monitor logs** in browser console
3. **Test on different devices** and browsers
4. **Verify backend integration** with your API
5. **Test in production** environment

## 📚 Additional Resources

- [FCM Testing Guide](./FCM_TESTING_GUIDE.md) - Comprehensive testing instructions
- [FCM Implementation Summary](./FCM_IMPLEMENTATION_SUMMARY.md) - Complete implementation details
- [Firebase Console](https://console.firebase.google.com) - Send test notifications
- [Browser DevTools](https://developer.chrome.com/docs/devtools/) - Debug service workers

## 🆘 Need Help?

1. Check browser console for error messages
2. Verify all environment variables are set
3. Test with the FCMTestComponent for detailed debugging
4. Refer to the comprehensive testing guide
5. Check Firebase Console for project configuration

Happy testing! 🎉
