// Minimal drag slider (no extra package). value/onChange are whole numbers 0..max.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

export default function Slider({ value, max, onChange }) {
  const [width, setWidth] = useState(1);
  const frac = max > 0 ? value / max : 0;
  const setFrom = (x) => onChange(Math.round(Math.max(0, Math.min(1, x / width)) * max));
  return (
    <View
      style={styles.wrap}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width || 1)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(e) => setFrom(e.nativeEvent.locationX)}
      onResponderMove={(e) => setFrom(e.nativeEvent.locationX)}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: `${frac * 100}%` }]} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left: frac * width - 12 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 32, justifyContent: "center" },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.greenPale, overflow: "hidden" },
  fill: { height: 8, backgroundColor: colors.green },
  thumb: { position: "absolute", top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.green, borderWidth: 3, borderColor: colors.paper },
});
