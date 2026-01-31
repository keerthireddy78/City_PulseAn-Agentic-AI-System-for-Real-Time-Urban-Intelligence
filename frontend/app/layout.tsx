import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../src/firebase";
import { View, ActivityIndicator } from "react-native";

export default function Layout() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // 🔐 Listen for login/logout
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (loading) return;
  
    const inAuthScreen = segments[0] === "login";
  
    if (!user && !inAuthScreen) {
      router.replace("/login");
    } else if (user && inAuthScreen) {
      router.replace("/index"); // 👈 redirect to dashboard now
    }
  }, [user, loading, segments]);
  

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ title: "Login" }} />
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen name="feed" options={{ title: "Reports Feed" }} />
      <Stack.Screen name="report" options={{ title: "Submit Report" }} />
      <Stack.Screen name="map" options={{ title: "City Map" }} />
    </Stack>
  );
}
