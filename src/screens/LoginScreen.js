import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

const isValidEmail = (email) => {
  const re =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@(([^<>()[\]\.,;:\s@"]+\.)+[^<>()[\]\.,;:\s@"]{2,})$/i;
  return re.test(String(email).toLowerCase());
};

const isStrongPassword = (password) => {
  // At least 8 chars, one upper, one lower, one number, one special char
  const strongRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
  return strongRegex.test(password);
};

// Configure Google Sign-In
// Replace with your Web Client ID from Google Cloud Console
// Format: xxxxxx-xxxxx.apps.googleusercontent.com
const GOOGLE_WEB_CLIENT_ID = '979524365559-jfdeu8nmn37piqbe5hv0hj1h0bheevaa.apps.googleusercontent.com';

GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID, // From Google Cloud Console
  // offlineAccess: true, // If you want to access Google API on behalf of the user FROM YOUR SERVER
  // forceCodeForRefreshToken: true, // [Android] related to `serverAuthCode`, read the docs link below *.
});

const LoginScreen = () => {
  const navigation = useNavigation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [secure, setSecure] = useState(true);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [googleLogoError, setGoogleLogoError] = useState(false);

  useEffect(() => {
    // Check if user is already signed in
    checkGoogleSignInStatus();
  }, []);

  const checkGoogleSignInStatus = async () => {
    try {
      const isSignedIn = await GoogleSignin.isSignedIn();
      if (isSignedIn) {
        // User is already signed in, you can get user info
        const currentUser = await GoogleSignin.getCurrentUser();
        console.log('User already signed in:', currentUser);
      }
    } catch (error) {
      console.log('Error checking sign-in status:', error);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsGoogleSigningIn(true);
      
      // Check if Google Play Services are available
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Sign out and revoke access so account picker + consent screen always show
      try {
        await GoogleSignin.revokeAccess(); // Revokes app access → consent screen will show on next sign-in
      } catch (_) {
        // Ignore if no access to revoke
      }
      try {
        await GoogleSignin.signOut(); // Clears cached account → account picker will show
      } catch (_) {
        // Ignore if not signed in
      }
      
      // Get user info from Google (account picker → select account → consent screen → success)
      const response = await GoogleSignin.signIn();
      
      console.log('Google Sign-In Response:', response);
      
      // User cancelled or no account selected
      if (response?.type === 'cancelled' || !response?.data) {
        Alert.alert('Cancelled', 'No account selected. Please try again and choose a Google account.');
        return;
      }

      // response.data can be { user: { id, name, email, photo, givenName, familyName }, idToken, serverAuthCode } or flat user object
      const data = response.data;
      const userInfo = data?.user ?? data; // nested .user (iOS/typed) or flat (Android)
      const displayName =
        userInfo?.name ??
        ([userInfo?.givenName, userInfo?.familyName].filter(Boolean).join(' ') || userInfo?.email || 'User');

      const userData = {
        id: userInfo?.id,
        name: userInfo?.name ?? displayName,
        email: userInfo?.email,
        photo: userInfo?.photo,
        idToken: data?.idToken ?? response.data?.idToken,
        serverAuthCode: data?.serverAuthCode ?? response.data?.serverAuthCode,
      };

      Alert.alert(
        'Success',
        `Signed in as ${displayName}`,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('Home');
            },
          },
        ]
      );
    } catch (error) {
      // Log full error for debugging
      console.error('Google Sign-In Error:', error);
      console.error('Error code:', error?.code);
      console.error('Error message:', error?.message);

      // Handle specific error codes
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Sign in was cancelled');
      } else if (error?.code === statusCodes.IN_PROGRESS) {
        Alert.alert('In Progress', 'Sign in is already in progress');
      } else if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Google Play Services not available. Please update Google Play Services on your device.');
      } else if (error?.code === statusCodes.SIGN_IN_REQUIRED) {
        Alert.alert('Sign-in required', 'Please try again and select your Google account.');
      } else if (error?.code === 10 || error?.code === 12500 || (error?.message && error.message.includes('DEVELOPER_ERROR'))) {
        // Error 10 or 12500: Android OAuth not configured - SHA-1 missing or wrong
        Alert.alert(
          'Fix Google Sign-In (Error 12500)',
          'Your app\'s SHA-1 is not registered with Google.\n\n' +
          '1. In project folder run:\n   cd android && ./gradlew signingReport\n\n' +
          '2. Copy the SHA1 under "Variant: debug".\n\n' +
          '3. Google Cloud Console → Credentials → Create Credentials → OAuth client ID → Android\n\n' +
          '4. Package name: com.mytestproject\n   SHA-1: (paste from step 1)\n\n' +
          '5. Wait 2–5 minutes, then uninstall the app and reinstall (npm run android).'
        );
      } else {
        // Show actual error so user can fix it
        const message = error?.message || String(error);
        Alert.alert(
          'Google Sign-In Error',
          message + (error?.code ? `\n\nCode: ${error.code}` : '')
        );
      }
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleLogin = () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    setFormError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      valid = false;
    } else if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      valid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      valid = false;
    } else if (!isStrongPassword(password)) {
      setPasswordError(
        'Password must include upper, lower, number and special character'
      );
      valid = false;
    }

    if (!valid) {
      setFormError('Please fix the errors above and try again.');
      return;
    }

    // Here you could call an API. For now, just navigate.
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, emailError ? styles.inputError : null]}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Password</Text>
        <View
          style={[
            styles.passwordContainer,
            passwordError ? styles.inputError : null,
          ]}
        >
          <TextInput
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry={secure}
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setSecure((prev) => !prev)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeButtonText}>{secure ? 'Show' : 'Hide'}</Text>
          </TouchableOpacity>
        </View>
        {passwordError ? (
          <Text style={styles.errorText}>{passwordError}</Text>
        ) : null}
      </View>

      <View style={styles.rememberRow}>
        <View style={styles.rememberLeft}>
          <Switch
            value={rememberMe}
            onValueChange={setRememberMe}
            trackColor={{ false: '#ccc', true: '#4CAF50' }}
            thumbColor="#fff"
          />
          <Text style={styles.rememberText}>Remember me</Text>
        </View>
      </View>

      {formError ? <Text style={styles.formErrorText}>{formError}</Text> : null}

      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.loginButtonText}>Login</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Google Sign-In Button */}
      <TouchableOpacity
        style={[styles.googleButton, isGoogleSigningIn && styles.googleButtonDisabled]}
        onPress={handleGoogleSignIn}
        disabled={isGoogleSigningIn}
      >
        {isGoogleSigningIn ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <View style={styles.googleButtonLogoContainer}>
              {googleLogoError ? (
                <Text style={styles.googleButtonLogoFallback}>G</Text>
              ) : (
                <Image
                  source={require('../assets/googlelogo.jpg')}
                  style={styles.googleButtonLogo}
                  resizeMode="contain"
                  onError={() => setGoogleLogoError(true)}
                />
              )}
            </View>
            <Text style={styles.googleButtonText}>Sign in with Google</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 32,
    textAlign: 'center',
    color: '#333',
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#555',
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#e53935',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  passwordInput: {
    flex: 1,
  },
  eyeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  eyeButtonText: {
    color: '#1976D2',
    fontWeight: '500',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  rememberLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberText: {
    marginLeft: 8,
    color: '#555',
  },
  errorText: {
    marginTop: 4,
    color: '#e53935',
    fontSize: 12,
  },
  formErrorText: {
    marginBottom: 12,
    color: '#e53935',
    fontSize: 13,
    textAlign: 'center',
  },
  loginButton: {
    height: 50,
    borderRadius: 8,
    backgroundColor: '#1976D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#666',
    fontSize: 14,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 8,
    backgroundColor: '#4285F4',
    marginTop: 8,
  },
  googleButtonDisabled: {
    opacity: 0.6,
  },
  googleButtonLogoContainer: {
    width: 24,
    height: 24,
    marginRight: 12,
    borderRadius: 2,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButtonLogo: {
    width: 22,
    height: 22,
  },
  googleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginScreen;
