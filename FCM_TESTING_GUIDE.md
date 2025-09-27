# Firebase Cloud Messaging (FCM) Testing Guide

This guide provides comprehensive instructions for testing and troubleshooting FCM implementation in your React TypeScript application.

## Prerequisites

1. **Firebase Project Setup**
   - Firebase project created
   - Web app added to Firebase project
   - Service account key generated
   - VAPID key pair generated

2. **Environment Variables**
   Ensure all required environment variables are set in your `.env` file:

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

   # Backend (.env)
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
   REACT_APP_FIREBASE_API_KEY=your-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
   REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef123456
   REACT_APP_FIREBASE_VAPID_KEY=your-vapid-key
   ```

## Testing Steps

### 1. Basic Setup Test

1. **Start the application**
   ```bash
   # Frontend
   cd pt-frontend
   npm run dev

   # Backend
   cd pt-backend
   npm run dev
   ```

2. **Check browser console**
   - Look for Firebase initialization messages
   - Verify no configuration errors
   - Check for service worker registration

3. **Verify service worker**
   - Open DevTools → Application → Service Workers
   - Confirm `firebase-messaging-sw.js` is registered
   - Check for any errors in service worker

### 2. Permission Testing

1. **Test notification permission request**
   - Navigate to notification settings
   - Click "Enable Push Notifications"
   - Verify permission dialog appears
   - Test all permission states (granted, denied, default)

2. **Test permission states**
   ```javascript
   // In browser console
   console.log('Notification permission:', Notification.permission);
   ```

### 3. Token Generation Test

1. **Get FCM token**
   - Enable notifications in settings
   - Check browser console for token generation
   - Verify token is saved to backend

2. **Test token refresh**
   - Click "Refresh Token" button
   - Verify new token is generated
   - Check token is updated in backend

### 4. Foreground Notification Test

1. **Send test notification**
   - Click "Send Test Notification" button
   - Verify notification appears in foreground
   - Test notification click behavior

2. **Test message handling**
   ```javascript
   // In browser console
   import notificationService from './src/services/notificationService';
   
   notificationService.onMessage((payload) => {
     console.log('Message received:', payload);
   });
   ```

### 5. Background Notification Test

1. **Test background notifications**
   - Send notification while app is in background
   - Verify notification appears in system tray
   - Test notification click opens app

2. **Test service worker**
   - Open DevTools → Application → Service Workers
   - Check service worker logs for background message handling

### 6. API Integration Test

1. **Test backend endpoints**
   ```bash
   # Test FCM token save
   curl -X POST http://localhost:4000/api/push/fcm-token \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"fcmToken":"YOUR_FCM_TOKEN"}'

   # Test notification send
   curl -X POST http://localhost:4000/api/push/test \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

2. **Test Firebase Admin SDK**
   - Verify service account key is valid
   - Check Firebase Admin SDK initialization
   - Test notification sending from backend

## Common Issues and Solutions

### 1. Service Worker Issues

**Problem**: Service worker not registering
**Solutions**:
- Check file path: `/public/firebase-messaging-sw.js`
- Verify HTTPS in production
- Clear browser cache and hard refresh
- Check browser console for errors

**Problem**: Service worker not receiving messages
**Solutions**:
- Verify service worker is active
- Check Firebase configuration in service worker
- Ensure service worker has proper event listeners

### 2. Token Issues

**Problem**: FCM token not generated
**Solutions**:
- Verify VAPID key is correct
- Check notification permission is granted
- Ensure service worker is registered
- Verify Firebase configuration

**Problem**: Token refresh not working
**Solutions**:
- Check `onTokenRefresh` listener is set up
- Verify token refresh callback is working
- Test manual token refresh

### 3. Permission Issues

**Problem**: Permission denied
**Solutions**:
- Clear browser data and try again
- Check browser notification settings
- Test in incognito mode
- Verify HTTPS in production

**Problem**: Permission not requested
**Solutions**:
- Check `Notification.requestPermission()` call
- Verify user interaction triggered permission request
- Test permission state handling

### 4. Configuration Issues

**Problem**: Firebase not initialized
**Solutions**:
- Verify all environment variables are set
- Check Firebase configuration object
- Ensure proper Firebase SDK version
- Test configuration validation

**Problem**: Backend Firebase Admin SDK issues
**Solutions**:
- Verify service account key format
- Check environment variables in backend
- Test Firebase Admin SDK initialization
- Verify project ID matches

### 5. Network Issues

**Problem**: API calls failing
**Solutions**:
- Check API base URL configuration
- Verify CORS settings
- Test network connectivity
- Check authentication tokens

**Problem**: Notifications not received
**Solutions**:
- Verify FCM token is valid
- Check Firebase project settings
- Test with Firebase Console
- Verify notification payload format

## Debugging Tools

### 1. Browser DevTools

```javascript
// Check FCM support
console.log('FCM supported:', 'serviceWorker' in navigator && 'Notification' in window);

// Check notification permission
console.log('Permission:', Notification.permission);

// Check service worker registration
navigator.serviceWorker.getRegistrations().then(registrations => {
  console.log('Service workers:', registrations);
});

// Check FCM token
import { getFCMToken } from './src/config/firebase';
getFCMToken().then(token => console.log('FCM Token:', token));
```

### 2. Firebase Console

1. **Project Settings**
   - Verify web app configuration
   - Check service account keys
   - Verify VAPID key pair

2. **Cloud Messaging**
   - Test notification sending
   - Check delivery reports
   - Verify token registration

### 3. Network Tab

- Monitor API calls to `/api/push/*` endpoints
- Check Firebase API calls
- Verify authentication headers
- Monitor service worker requests

## Testing Checklist

- [ ] Firebase project configured
- [ ] Environment variables set
- [ ] Service worker registered
- [ ] Notification permission granted
- [ ] FCM token generated
- [ ] Token saved to backend
- [ ] Foreground notifications working
- [ ] Background notifications working
- [ ] Notification clicks working
- [ ] Token refresh working
- [ ] Error handling working
- [ ] API endpoints responding
- [ ] Firebase Admin SDK working

## Performance Testing

1. **Token Refresh Performance**
   - Test token refresh frequency
   - Monitor memory usage
   - Check for memory leaks

2. **Notification Delivery**
   - Test with multiple devices
   - Verify delivery rates
   - Check notification timing

3. **Service Worker Performance**
   - Monitor service worker lifecycle
   - Check for service worker updates
   - Test offline functionality

## Security Testing

1. **Token Security**
   - Verify tokens are not logged in production
   - Check token transmission security
   - Test token validation

2. **API Security**
   - Verify authentication requirements
   - Test authorization checks
   - Check input validation

3. **Firebase Security**
   - Verify Firebase rules
   - Check service account permissions
   - Test API key restrictions

## Production Deployment

1. **Environment Setup**
   - Set production environment variables
   - Configure Firebase project for production
   - Update API endpoints

2. **HTTPS Requirements**
   - Ensure HTTPS in production
   - Configure SSL certificates
   - Test service worker over HTTPS

3. **Monitoring**
   - Set up error tracking
   - Monitor notification delivery
   - Track user engagement

## Support and Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Web Push Protocol](https://tools.ietf.org/html/rfc8030)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Notification API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API)

For additional support, check the browser console for detailed error messages and refer to the Firebase documentation for specific error codes.
