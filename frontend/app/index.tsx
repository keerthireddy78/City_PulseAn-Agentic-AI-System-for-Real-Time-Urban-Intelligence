import { View, Text, Button, ImageBackground, StyleSheet } from "react-native";
import { Link } from "expo-router";

export default function HomeScreen() {
  return (
    <ImageBackground
      source={require("/Users/manii/Desktop/CityPulse/frontend/assets/images/app_bg.png")}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>🏙️ Trinetra Home</Text>

        <Link href="/report" asChild>
          <Button title="📝 Submit Report" />
        </Link>

        <Link href="/map" asChild>
          <Button title="🗺️ View Map" />
        </Link>

        <Link href="/feed" asChild>
          <Button title="📋 Reports Feed" />
        </Link>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  title: { fontSize: 22, marginBottom: 20, fontWeight: "bold", color: "#333" },
});
