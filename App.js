import React, { useEffect } from "react";
import { Platform, PermissionsAndroid } from "react-native";
import AppNavigator from "./src/navigation/AppNavigator";

const ONESIGNAL_APP_ID = "9009417e-4095-4999-8c45-69b698c99d34";

// Import OneSignal at module level - try different import methods
let OneSignal;
try {
  const OneSignalModule = require('react-native-onesignal');
  
  // Try different ways to access OneSignal
  OneSignal = OneSignalModule.default || 
              OneSignalModule.OneSignal || 
              OneSignalModule ||
              (OneSignalModule.default && OneSignalModule.default.default);
  
  console.log('OneSignal imported successfully');
  console.log('Module structure:', {
    hasDefault: !!OneSignalModule.default,
    hasOneSignal: !!OneSignalModule.OneSignal,
    keys: Object.keys(OneSignalModule),
    OneSignalType: typeof OneSignal,
    OneSignalKeys: OneSignal ? Object.keys(OneSignal) : 'null'
  });
} catch (error) {
  console.error('Failed to import OneSignal module:', error);
}

export default function App() {
  useEffect(() => {
    const setupOneSignal = async () => {
      try {
        if (!OneSignal) {
          console.error('OneSignal module not available. Make sure react-native-onesignal is installed and linked.');
          console.log('Try running: npm install react-native-onesignal && cd android && ./gradlew clean && cd .. && npm run android');
          return;
        }

        // Log detailed OneSignal structure
        console.log('=== OneSignal Debug Info ===');
        console.log('OneSignal type:', typeof OneSignal);
        console.log('OneSignal value:', OneSignal);
        console.log('All OneSignal keys:', OneSignal ? Object.keys(OneSignal) : 'null');
        console.log('OneSignal methods:', OneSignal ? Object.keys(OneSignal).filter(key => typeof OneSignal[key] === 'function') : 'null');
        console.log('===========================');

        // Try to initialize OneSignal - check multiple possible methods
        let initialized = false;
        
        // Method 1: setAppId (v4 API)
        if (OneSignal && typeof OneSignal.setAppId === 'function') {
          try {
            OneSignal.setAppId(ONESIGNAL_APP_ID);
            console.log('✓ OneSignal initialized with setAppId');
            initialized = true;
          } catch (err) {
            console.error('setAppId error:', err);
          }
        }
        
        // Method 2: initialize (v5 API)
        if (!initialized && OneSignal && typeof OneSignal.initialize === 'function') {
          try {
            OneSignal.initialize(ONESIGNAL_APP_ID);
            console.log('✓ OneSignal initialized with initialize');
            initialized = true;
          } catch (err) {
            console.error('initialize error:', err);
          }
        }

        // Method 3: Try accessing via default export differently
        if (!initialized) {
          try {
            const OneSignalModule = require('react-native-onesignal');
            // Try direct call on module
            if (typeof OneSignalModule.initialize === 'function') {
              OneSignalModule.initialize(ONESIGNAL_APP_ID);
              console.log('✓ OneSignal initialized via module.initialize');
              initialized = true;
            } else if (typeof OneSignalModule.setAppId === 'function') {
              OneSignalModule.setAppId(ONESIGNAL_APP_ID);
              console.log('✓ OneSignal initialized via module.setAppId');
              initialized = true;
            }
          } catch (err) {
            console.error('Module direct initialization error:', err);
          }
        }

        if (!initialized) {
          console.error('✗ OneSignal initialization failed - no valid method found');
          console.log('Please check the console above for available methods');
          console.log('OneSignal module might need to be reinstalled or rebuilt');
          return;
        }

        // Request Android 13+ POST_NOTIFICATIONS permission
        if (Platform.OS === 'android' && Platform.Version >= 33) {
          try {
            const granted = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
            );
            console.log('POST_NOTIFICATIONS permission:', granted);
          } catch (err) {
            console.error('Permission request error:', err);
          }
        }

        // Request OneSignal push notification permission
        setTimeout(() => {
          if (OneSignal.promptForPushNotificationsWithUserResponse) {
            OneSignal.promptForPushNotificationsWithUserResponse((response) => {
              console.log('OneSignal permission response:', response);
            });
          }
        }, 500);

        // Log device state
        const logDeviceState = () => {
          if (OneSignal.getDeviceState) {
            OneSignal.getDeviceState()
              .then((deviceState) => {
                console.log('=== OneSignal Device State ===');
                console.log('User ID:', deviceState.userId);
                console.log('Push Token:', deviceState.pushToken);
                console.log('Is Subscribed:', deviceState.isSubscribed);
                console.log('Has Notification Permission:', deviceState.hasNotificationPermission);
                console.log('=============================');
              })
              .catch((error) => {
                console.error('Error getting device state:', error);
              });
          }
        };

        // Log initial state
        setTimeout(logDeviceState, 1500);

        // Listen for subscription changes and log
        if (OneSignal.addSubscriptionObserver) {
          OneSignal.addSubscriptionObserver((event) => {
            console.log('=== Subscription Changed ===');
            console.log('Is Subscribed:', event.to.isSubscribed);
            console.log('Push Token:', event.to.pushToken);
            console.log('User ID:', event.to.userId);
            console.log('===========================');
          });
        }

      } catch (error) {
        console.error('OneSignal setup error:', error);
      }
    };

    setupOneSignal();
  }, []);

  return <AppNavigator />;
}
