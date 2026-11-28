// NotAtölyesi tablet kabuğu: siteyi tam ekran açar, PDF'leri paylaşma penceresine verir.
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, ActivityIndicator, Text, Pressable, Platform, BackHandler } from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import * as NavigationBar from "expo-navigation-bar";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";

const SITE = "https://notums.vercel.app";

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64ToBytes(s) {
  const clean = s.replace(/[^A-Za-z0-9+/]/g, "");
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const n = (B64.indexOf(clean[i]) << 18) | (B64.indexOf(clean[i + 1]) << 12) | ((B64.indexOf(clean[i + 2]) & 63) << 6) | (B64.indexOf(clean[i + 3]) & 63);
    out[o++] = (n >> 16) & 255;
    if (clean[i + 2] !== undefined && o < out.length) out[o++] = (n >> 8) & 255;
    if (clean[i + 3] !== undefined && o < out.length) out[o++] = n & 255;
  }
  return out.subarray(0, o);
}

export default function App() {
  const web = useRef(null);
  const [failed, setFailed] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (Platform.OS === "android") {
      NavigationBar.setVisibilityAsync("hidden").catch(() => {});
      const sub = BackHandler.addEventListener("hardwareBackPress", () => { web.current?.goBack(); return true; });
      return () => sub.remove();
    }
  }, []);

  const onMessage = async (e) => {
    let msg; try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (msg.type !== "pdf") return;
    try {
      const file = new File(Paths.cache, msg.name || "not.pdf");
      if (file.exists) file.delete();
      file.create();
      file.write(b64ToBytes(msg.data));
      await Sharing.shareAsync(file.uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: msg.name });
    } catch (err) { console.warn("PDF paylaşılamadı", err); }
  };

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {failed ? (
        <View style={styles.center}>
          <Text style={styles.title}>Bağlantı kurulamadı</Text>
          <Text style={styles.sub}>İnternet bağlantını kontrol et.</Text>
          <Pressable style={styles.btn} onPress={() => { setFailed(false); setKey(key + 1); }}><Text style={styles.btnText}>Tekrar dene</Text></Pressable>
        </View>
      ) : (
        <WebView
          key={key}
          ref={web}
          source={{ uri: SITE }}
          style={styles.root}
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          allowFileAccess
          allowsBackForwardNavigationGestures
          allowsInlineMediaPlayback
          keyboardDisplayRequiresUserAction={false}
          setSupportMultipleWindows={false}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          bounces={false}
          startInLoadingState
          renderLoading={() => <View style={[styles.center, StyleSheet.absoluteFill]}><ActivityIndicator size="large" color="#4F46E5" /></View>}
          onMessage={onMessage}
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F5F6F8" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F5F6F8", gap: 10 },
  title: { fontSize: 20, fontWeight: "700", color: "#0F172A" },
  sub: { fontSize: 15, color: "#475569" },
  btn: { marginTop: 8, backgroundColor: "#4F46E5", paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
