import React, { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  Text,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
} from 'firebase/auth';
import { auth } from '../src/firebase';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleEmailLogin = async () => {
    if (!email || !password) return Alert.alert('⚠️ Enter both email and password');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/feed');
    } catch (err: any) {
      // For demo: if user doesn’t exist or password wrong, create the account
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          await createUserWithEmailAndPassword(auth, email.trim(), password);
          router.replace('/feed');
          return;
        } catch (e: any) {
          return Alert.alert('❌ Sign up failed', e.message);
        }
      }
      Alert.alert('❌ Login failed', err.message);
    }
  };

  const handleAnon = async () => {
    try {
      await signInAnonymously(auth);
      router.replace('/feed');
    } catch (e: any) {
      Alert.alert('❌ Anonymous sign-in failed', e.message);
    }
  };

  return (
    <ImageBackground
      source={require('/Users/manii/Desktop/CityPulse/frontend/assets/images/login_bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Login</Text>

          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            placeholder="Password (min 6 chars)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
          <Button title="LOGIN / SIGN UP" onPress={handleEmailLogin} />

          <TouchableOpacity onPress={handleAnon} style={{ marginTop: 16 }}>
            <Text style={styles.demoText}>Continue without login (demo)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // subtle dark layer for readability
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 24,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  demoText: {
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: '600',
  },
});
