import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Image,
  Alert,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  ImageBackground,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { db, storage } from "../src/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function ReportScreen() {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [pickedLocation, setPickedLocation] = useState<any>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ---------- IMAGE PICKER ----------
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Gallery access is needed to attach images.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setImage(asset.uri);

        // ✅ Extract GPS metadata if available
        if (asset.exif?.GPSLatitude && asset.exif?.GPSLongitude) {
          setPickedLocation({
            latitude: Number(asset.exif.GPSLatitude),
            longitude: Number(asset.exif.GPSLongitude),
          });
          Alert.alert("📸 Geo-tag found", "Location extracted from image metadata.");
        } else {
          Alert.alert("⚠️ No GPS metadata", "You can pick or use your current location.");
        }
      }
    } catch (err: any) {
      Alert.alert("❌ Error picking image", err.message);
    }
  };

  // ---------- CURRENT LOCATION ----------
  const useCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Location permission denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setPickedLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      Alert.alert("✅ Location set", "Your current location has been selected.");
    } catch (err) {
      console.error("Error getting location:", err);
    }
  };

  // ---------- MAP PICKER ----------
  const handleMapPress = (e: any) => {
    setPickedLocation(e.nativeEvent.coordinate);
  };

  // ---------- SUBMIT REPORT ----------
  const submitReport = async () => {
    if (!text.trim()) return Alert.alert("Please enter report text.");
    if (!pickedLocation) return Alert.alert("Please select or confirm location.");

    setSubmitting(true);
    try {
      let imageUrl = null;
      if (image) {
        const response = await fetch(image);
        const blob = await response.blob();
        const storageRef = ref(storage, `reports/${Date.now()}.jpg`);
        await uploadBytes(storageRef, blob);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, "reports"), {
        text,
        imageUrl,
        latitude: pickedLocation.latitude,
        longitude: pickedLocation.longitude,
        source: "user",
        createdAt: serverTimestamp(),
        status: "pending",
      });

      Alert.alert("✅ Report submitted successfully!");
      setText("");
      setImage(null);
      setPickedLocation(null);
    } catch (err: any) {
      console.error("🔥 Full Firebase Error:", JSON.stringify(err, null, 2));

      // 👇 Updated Catch Block
      if (err.code?.includes("storage/")) {
        Alert.alert(
          "❌ Firebase Storage Error",
          `Error uploading image.\nCode: ${err.code}\n\nTry checking your Firebase Storage bucket name or permissions.`
        );
      } else if (err.code?.includes("permission-denied")) {
        Alert.alert(
          "🚫 Firestore Permission Error",
          "You don't have permission to write to Firestore.\nMake sure Firestore → Rules allow read, write: if true;"
        );
      } else {
        Alert.alert("❌ Unknown Firebase Error", err.message || "Something went wrong.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- RENDER ----------
  return (
    <ImageBackground
      source={require("/Users/manii/Desktop/CityPulse/frontend/assets/images/app_bg.png")}
      style={styles.bg}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.innerBox}>
          <Text style={styles.title}>📋 Submit Report</Text>

          <TextInput
            placeholder="Describe the issue..."
            value={text}
            onChangeText={setText}
            multiline
            style={styles.input}
          />

          {image && <Image source={{ uri: image }} style={styles.image} />}

          <Button title="📸 Pick Image" onPress={pickImage} />

          <View style={styles.buttonGroup}>
            <Button title="📍 Use My Current Location" onPress={useCurrentLocation} />
          </View>

          <View style={styles.buttonGroup}>
            <Button title="🗺️ Pick Location on Map" onPress={() => setMapVisible(true)} />
          </View>

          {pickedLocation?.latitude && pickedLocation?.longitude && (
            <Text style={styles.locationText}>
              Selected: {pickedLocation.latitude.toFixed(4)}, {pickedLocation.longitude.toFixed(4)}
            </Text>
          )}

          <Button
            title={submitting ? "Submitting..." : "Submit Report"}
            onPress={submitReport}
            disabled={submitting}
          />

          {submitting && (
            <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 10 }} />
          )}
        </View>

        {/* Map Modal */}
        <Modal visible={mapVisible} animationType="slide">
          <MapView
            style={{ flex: 1 }}
            onPress={handleMapPress}
            initialRegion={{
              latitude: pickedLocation?.latitude || 17.385,
              longitude: pickedLocation?.longitude || 78.486,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            {pickedLocation?.latitude && pickedLocation?.longitude && (
              <Marker
                coordinate={{
                  latitude: pickedLocation.latitude,
                  longitude: pickedLocation.longitude,
                }}
                draggable
                onDragEnd={handleMapPress}
              />
            )}
          </MapView>

          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => setMapVisible(false)}
          >
            <Text style={{ color: "white", textAlign: "center", fontWeight: "bold" }}>
              Confirm Location
            </Text>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </ImageBackground>
  );
}

// ---------- STYLES ----------
const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  innerBox: {
    width: "95%",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    height: 100,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginVertical: 10,
  },
  buttonGroup: { marginVertical: 10 },
  locationText: { textAlign: "center", marginVertical: 10 },
  confirmBtn: { backgroundColor: "black", padding: 16 },
});
