# Google Services Setup for OneSignal

## Current Issue
The `google-services.json` file in this directory is a **service account key**, not a Firebase configuration file. The Google Services plugin requires a Firebase config file with `project_info` object.

## How to Fix

### Step 1: Get the Correct google-services.json

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **training-project-cafd4**
3. Click the gear icon ⚙️ next to "Project Overview"
4. Select **Project settings**
5. Scroll down to **Your apps** section
6. If you don't have an Android app registered:
   - Click **Add app** → Select Android icon
   - Enter package name: `com.mytestproject`
   - Enter app nickname (optional): `Training Project`
   - Click **Register app**
7. Download the `google-services.json` file
8. Place it in: `android/app/google-services.json`

### Step 2: Enable the Google Services Plugin

After adding the correct `google-services.json`, uncomment this line in `android/app/build.gradle`:

```gradle
apply plugin: "com.google.gms.google-services"
```

### Step 3: Rebuild the App

```bash
cd android
./gradlew clean
cd ..
npm run android
```

## What the Correct File Should Look Like

The correct `google-services.json` should have this structure:

```json
{
  "project_info": {
    "project_number": "123456789012",
    "project_id": "training-project-cafd4",
    "storage_bucket": "training-project-cafd4.appspot.com"
  },
  "client": [
    {
      "client_info": {
        "mobilesdk_app_id": "1:123456789012:android:abcdef123456",
        "android_client_info": {
          "package_name": "com.mytestproject"
        }
      },
      "oauth_client": [...],
      "api_key": [...],
      "services": {...}
    }
  ]
}
```

## Note
- The service account key file has been backed up as `google-services.json.service-account-backup`
- You may need the service account key for server-side operations, but not for the Android app
- OneSignal requires FCM (Firebase Cloud Messaging) for Android push notifications, which needs the correct `google-services.json`
