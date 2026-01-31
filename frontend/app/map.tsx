import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  Linking,
  Image,
  Pressable,
  Platform,
  Dimensions,
  ScrollView,
  StyleSheet,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../src/firebase";

type Report = {
  id: string;
  latitude?: number | string;
  longitude?: number | string;
  summary?: string;
  text?: string;
  source_url?: string;
  image_urls?: string[];
  createdAt?: any; // Firestore Timestamp
  pinColor?: string;
  source?: "user" | "scrape" | "traffic" | string;
};

export default function MapScreen() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Report | null>(null);
  const mapRef = useRef<MapView>(null);

  const [region, setRegion] = useState({
    latitude: 17.385,
    longitude: 78.4867,
    latitudeDelta: 0.15,
    longitudeDelta: 0.08,
  });

  useEffect(() => {
    try {
      const collections = [
        { name: "reports", color: "#007AFF", source: "user" as const },
        { name: "scrape_reports", color: "#2ecc71", source: "scrape" as const },
        { name: "live_traffic_reports", color: "#e74c3c", source: "traffic" as const },
      ];

      const unsubscribers: (() => void)[] = [];
      const all: Record<string, Report> = {};

      collections.forEach(({ name, color, source }) => {
        const unsub = onSnapshot(collection(db, name), (snap) => {
          snap.docChanges().forEach((chg) => {
            const data = { id: chg.doc.id, ...chg.doc.data() } as any;
            const r: Report = {
              ...data,
              latitude: Number(data.latitude),
              longitude: Number(data.longitude),
              pinColor: color,
              source,
            };

            if (chg.type === "added" || chg.type === "modified") {
              all[r.id] = r;
            } else if (chg.type === "removed") {
              delete all[r.id];
            }
          });
          setReports(Object.values(all));
        });
        unsubscribers.push(unsub);
      });

      return () => unsubscribers.forEach((u) => u());
    } catch (err) {
      console.error("Error initializing map:", err);
      Alert.alert("Error", "Could not load map data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const formatTimestamp = (ts: any) => {
    try {
      if (!ts?.toDate) return "";
      const diff = (Date.now() - ts.toDate().getTime()) / 60000;
      if (diff < 1) return "Just now";
      if (diff < 60) return `${Math.floor(diff)} min ago`;
      const hrs = Math.floor(diff / 60);
      return hrs < 24 ? `${hrs} hr ago` : `${Math.floor(hrs / 24)} days ago`;
    } catch {
      return "";
    }
  };

  const onMarkerPress = (r: Report) => {
    if (r.latitude && r.longitude && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          latitudeDelta: 0.08,
          longitudeDelta: 0.04,
        },
        250
      );
    }
    setSelected(r);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 8 }}>Loading live map reports...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
  ref={mapRef}
  style={{ flex: 1 }}
  provider={PROVIDER_GOOGLE}
  region={region}
  showsUserLocation
  showsCompass
  zoomControlEnabled
  moveOnMarkerPress={false}
  onPress={() => setSelected(null)}
>
  {reports
    .filter(
      (r) =>
        r.latitude !== undefined &&
        r.longitude !== undefined &&
        !isNaN(Number(r.latitude)) &&
        !isNaN(Number(r.longitude))
    )
    .map((r) => (
      <Marker
        key={r.id}
        coordinate={{
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
        }}
        pinColor={r.pinColor || "#d23f31"}
        tracksViewChanges={false}
        onPress={() => onMarkerPress(r)}
      />
    ))}
</MapView>

      {/* Bottom info card (always works on Android/iOS) */}
      {selected && (
        <View style={styles.sheet}>
          <View style={styles.grabber} />

          <Text style={styles.source}>
            {(selected.source || "UNKNOWN").toUpperCase()}
          </Text>

          <ScrollView
            style={{ maxHeight: 160 }}
            showsVerticalScrollIndicator
            nestedScrollEnabled
          >
            <Text style={styles.mainText}>
              {selected.summary?.trim() ||
                selected.text?.trim() ||
                "No summary available."}
            </Text>

            {selected.image_urls?.length > 0 && (
              <Image
                source={{ uri: selected.image_urls[0] }}
                style={styles.image}
                resizeMode="cover"
              />
            )}
          </ScrollView>

          <View style={styles.row}>
            <Text style={styles.time}>
              {selected.createdAt ? `⏱ ${formatTimestamp(selected.createdAt)}` : ""}
            </Text>
            {selected.source_url ? (
              <Pressable
                onPress={() => Linking.openURL(String(selected.source_url))}
                style={styles.linkBtn}
              >
                <Text style={styles.linkText}>View Source →</Text>
              </Pressable>
            ) : null}
          </View>

          <Pressable onPress={() => setSelected(null)} style={styles.closeBtn}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  sheet: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: "white",
    borderRadius: 14,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
    borderWidth: Platform.OS === "android" ? 0.3 : 0,
    borderColor: "#ddd",
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CCC",
    marginBottom: 8,
  },
  source: {
    textAlign: "center",
    fontWeight: "700",
    color: "#111",
    marginBottom: 6,
  },
  mainText: { fontSize: 14, color: "#222", lineHeight: 20 },
  image: {
    width: "100%",
    height: 140,
    borderRadius: 8,
    marginTop: 8,
  },
  row: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  time: { fontSize: 12, color: "gray", fontStyle: "italic" },
  linkBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#eef5ff",
    borderRadius: 8,
  },
  linkText: { color: "#007AFF", fontWeight: "600" },
  closeBtn: {
    marginTop: 10,
    alignSelf: "center",
    backgroundColor: "#ededed",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  closeText: { color: "#333", fontWeight: "600" },
});
