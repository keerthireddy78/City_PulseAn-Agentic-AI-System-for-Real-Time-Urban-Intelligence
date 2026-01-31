import { useEffect, useState } from "react";
import { FlatList, View, Text, Image, StyleSheet, Button, ImageBackground } from "react-native";
import { db } from "../src/firebase";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";

export default function FeedScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "resolved">("all");

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const filteredReports =
    filter === "all" ? reports : reports.filter((r) => r.status === filter);

  return (
    <ImageBackground
      source={require("/Users/manii/Desktop/CityPulse/frontend/assets/images/app_bg.png")}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.85)" }}>
        {/* 🔹 Filter buttons */}
        <View style={styles.filterRow}>
          <Button title="All" onPress={() => setFilter("all")} />
          <Button title="Pending" onPress={() => setFilter("pending")} />
          <Button title="Resolved" onPress={() => setFilter("resolved")} />
        </View>

        {/* 🔹 Reports List */}
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.text}>{item.text}</Text>
              <Text style={styles.status}>Status: {item.status || "pending"}</Text>
              {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.image} />
              )}
            </View>
          )}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  card: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "rgba(255,255,255,0.9)",
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 10,
  },
  text: { fontWeight: "bold", fontSize: 16 },
  status: { color: "gray", marginBottom: 5 },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginTop: 10,
  },
});
