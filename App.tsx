import React, { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import Slider from "@react-native-community/slider";
import { CameraView, useCameraPermissions, type CameraType, type FlashMode } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import * as ImagePicker from "expo-image-picker";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Button from "./src/components/Button";

type Photo = { uri: string; source: "camera" | "album" };

const FLASH_MODES: FlashMode[] = ["off", "on", "auto"];
const FLASH_ICON: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  off: "flash-off",
  on: "flash",
  auto: "flash-outline",
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <CameraScreen />
    </SafeAreaProvider>
  );
}

function CameraScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);
  const [isReady, setReady] = useState(false);
  const [isCapturing, setCapturing] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [zoom, setZoom] = useState(0);

  const takePicture = useCallback(async () => {
    if (!cameraRef.current || !isReady || isCapturing) return;
    setCapturing(true);
    try {
      const result = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (result?.uri) setPhoto({ uri: result.uri, source: "camera" });
    } catch (error) {
      Alert.alert("Could not take photo", String(error));
    } finally {
      setCapturing(false);
    }
  }, [isReady, isCapturing]);

  const pickImage = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
      });
      if (!result.canceled && result.assets[0]) {
        setPhoto({ uri: result.assets[0].uri, source: "album" });
      }
    } catch (error) {
      Alert.alert("Could not open your photos", String(error));
    }
  }, []);

  const savePicture = useCallback(async () => {
    if (!photo || isSaving) return;
    setSaving(true);
    try {
      const { granted } = await MediaLibrary.requestPermissionsAsync(true, ["photo"]);
      if (!granted) {
        Alert.alert("Permission needed", "Allow access to your photos to save pictures.", [
          { text: "Cancel", style: "cancel" },
          { text: "Open settings", onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      await MediaLibrary.Asset.create(photo.uri);
      setLastSaved(photo.uri);
      setPhoto(null);
      Alert.alert("Saved", "The photo was saved to your gallery.");
    } catch (error) {
      const message = String(error);
      Alert.alert(
        "Could not save photo",
        message.includes("Expo Go")
          ? "Expo Go on Android can't write to the gallery. Saving works in a development or release build (npx expo run:android or an EAS build)."
          : message,
      );
    } finally {
      setSaving(false);
    }
  }, [photo, isSaving]);

  const toggleFacing = () => {
    setReady(false);
    setZoom(0);
    setFacing((f) => (f === "back" ? "front" : "back"));
  };
  const cycleFlash = () => setFlash((f) => FLASH_MODES[(FLASH_MODES.indexOf(f) + 1) % FLASH_MODES.length]);

  // ── Preview ────────────────────────────────────────────────────────────
  const renderPreview = () => {
    if (!photo) return null;
    return (
      <SafeAreaView style={[StyleSheet.absoluteFill, styles.screen]}>
        <View style={styles.topBar}>
          <Text style={styles.previewLabel}>{photo.source === "album" ? "From your album" : "Preview"}</Text>
        </View>
        <View style={styles.viewport}>
          <Image source={{ uri: photo.uri }} style={styles.previewImage} resizeMode="contain" />
        </View>
        <View style={styles.previewActions}>
          <Button
            variant="pill"
            icon={photo.source === "album" ? "close" : "refresh"}
            title={photo.source === "album" ? "Close" : "Retake"}
            onPress={() => setPhoto(null)}
            disabled={isSaving}
          />
          {photo.source === "camera" && (
            <Button
              variant="pill"
              icon="download-outline"
              title={isSaving ? "Saving…" : "Save"}
              onPress={savePicture}
              disabled={isSaving}
              color="#000"
              style={styles.primaryPill}
            />
          )}
        </View>
      </SafeAreaView>
    );
  };

  // ── Permission states ────────────────────────────────────────────────────
  if (!cameraPermission) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    const canAsk = cameraPermission.canAskAgain;
    return (
      <SafeAreaView style={[styles.screen, styles.center, { padding: 32 }]}>
        <Ionicons name="camera-outline" size={64} color="#f5f5f5" />
        <Text style={styles.title}>Camera access needed</Text>
        <Text style={styles.subtitle}>
          {canAsk
            ? "Allow camera access to take photos. You can still pick photos from your album."
            : "Camera access was turned off. Enable it in Settings to take photos."}
        </Text>
        <Button
          variant="pill"
          title={canAsk ? "Allow camera" : "Open settings"}
          onPress={canAsk ? requestCameraPermission : () => Linking.openSettings()}
          style={styles.primaryPill}
          color="#000"
        />
        <Button variant="pill" icon="images-outline" title="Pick from album" onPress={pickImage} style={{ marginTop: 12 }} />
        {renderPreview()}
      </SafeAreaView>
    );
  }

  // ── Camera ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Button
          icon={FLASH_ICON[flash]}
          title={flash === "auto" ? "Auto" : undefined}
          color={flash === "off" ? "#f5f5f5" : "#ffcc4d"}
          onPress={cycleFlash}
          accessibilityLabel={`Flash ${flash}`}
        />
        <Text style={styles.zoomBadge}>{(1 + zoom * 9).toFixed(1)}×</Text>
      </View>

      <View style={styles.viewport}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={flash}
          zoom={zoom}
          mirror={facing === "front"}
          onCameraReady={() => setReady(true)}
          onMountError={(e) => Alert.alert("Camera error", e.message)}
        />
        <View style={styles.zoomRow} pointerEvents="box-none">
          <Pressable onPress={() => setZoom(0)} hitSlop={8}>
            <Text style={styles.zoomLabel}>1×</Text>
          </Pressable>
          <Slider
            style={styles.zoomSlider}
            minimumValue={0}
            maximumValue={1}
            value={zoom}
            onValueChange={setZoom}
            minimumTrackTintColor="#ffcc4d"
            maximumTrackTintColor="rgba(255,255,255,0.4)"
            thumbTintColor="#ffffff"
            accessibilityLabel="Zoom"
          />
          <Text style={styles.zoomLabel}>10×</Text>
        </View>
      </View>

      <View style={styles.bottomBar}>
        <Pressable onPress={pickImage} accessibilityRole="button" accessibilityLabel="Open album" style={styles.thumb}>
          {lastSaved ? (
            <Image source={{ uri: lastSaved }} style={styles.thumbImage} />
          ) : (
            <Ionicons name="images-outline" size={24} color="#f5f5f5" />
          )}
        </Pressable>

        <Pressable
          onPress={takePicture}
          disabled={!isReady || isCapturing}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={({ pressed }) => [styles.shutter, (pressed || isCapturing) && { transform: [{ scale: 0.92 }] }]}
        >
          <View style={[styles.shutterInner, !isReady && { opacity: 0.5 }]}>
            {isCapturing && <ActivityIndicator color="#000" />}
          </View>
        </Pressable>

        <Button variant="round" icon="camera-reverse-outline" onPress={toggleFacing} accessibilityLabel="Switch camera" />
      </View>

      {renderPreview()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000" },
  center: { alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", marginTop: 20 },
  subtitle: { color: "#bdbdbd", fontSize: 15, textAlign: "center", marginTop: 10, marginBottom: 28, lineHeight: 21 },
  primaryPill: { backgroundColor: "#ffcc4d" },
  topBar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  zoomBadge: { color: "#ffcc4d", fontSize: 15, fontWeight: "700", fontVariant: ["tabular-nums"] },
  viewport: { flex: 1, marginHorizontal: 8, borderRadius: 20, overflow: "hidden", backgroundColor: "#111" },
  zoomRow: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  zoomSlider: { flex: 1, height: 40, marginHorizontal: 6 },
  zoomLabel: { color: "#fff", fontSize: 13, fontWeight: "600", minWidth: 28, textAlign: "center" },
  bottomBar: {
    height: 120,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumbImage: { width: "100%", height: "100%" },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  previewLabel: { color: "#fff", fontSize: 17, fontWeight: "600" },
  previewImage: { width: "100%", height: "100%" },
  previewActions: {
    height: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
});
