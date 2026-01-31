# Google Sign-In Setup Guide

## Step 1: Get Google Web Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create a new one)
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Choose **Web application** as the application type
6. Give it a name (e.g., "React Native App Web Client")
7. Copy the **Client ID** (format: `xxxxxx-xxxxx.apps.googleusercontent.com`)
8. Replace `YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com` in `LoginScreen.js`

## Step 2: Get SHA-1 Fingerprint (Android)

### For Debug Build:
```bash
cd android
./gradlew signingReport
```

Look for `SHA1:` under `Variant: debug` → `Config: debug`

Or use keytool:
```bash
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

### For Release Build:
```bash
keytool -list -v -keystore your-release-key.keystore -alias your-key-alias
```

## Step 3: Configure OAuth Client for Android

1. Go back to Google Cloud Console → **Credentials**
2. Click on your OAuth 2.0 Client ID
3. Under **Authorized redirect URIs**, add:
   - `com.mytestproject:/oauth2redirect` (replace `com.mytestproject` with your package name if different)
4. Under **Authorized JavaScript origins**, add:
   - `https://your-domain.com` (if you have a backend)

## Step 4: Create Android OAuth Client

1. In Google Cloud Console → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Choose **Android** as the application type
4. Enter:
   - **Package name**: `com.mytestproject` (from `android/app/build.gradle`)
   - **SHA-1 certificate fingerprint**: (from Step 2)
5. Click **Create**
6. The Android client ID will be automatically used by the Google Sign-In SDK

## Step 5: Install Dependencies

```bash
npm install
cd android
./gradlew clean
cd ..
npm run android
```

## Step 6: Update LoginScreen.js

Replace `YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com` with your actual Web Client ID from Step 1.

## Testing

1. Run the app: `npm run android`
2. Click "Sign in with Google" button
3. Select your Google account
4. Grant permissions
5. You should be signed in and navigated to Home screen

## Troubleshooting

### Error: "DEVELOPER_ERROR"
- Make sure SHA-1 fingerprint is correct
- Ensure Android OAuth client is created with correct package name
- Rebuild the app after adding SHA-1

### Error: "SIGN_IN_REQUIRED"
- User cancelled the sign-in
- Check if Google Play Services are available on device

### Error: "NETWORK_ERROR"
- Check internet connection
- Verify Web Client ID is correct

## Notes

- The Web Client ID is required for the `serverAuthCode` which allows server-side authentication
- The Android OAuth client is automatically used by the SDK (no need to configure it in code)
- Make sure `google-services.json` is properly configured (already done for OneSignal)
