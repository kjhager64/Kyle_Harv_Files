// Line chart + "Inspect date" slider, ported from the prototype's ProjectionGraph.
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import Slider from "./Slider";
import { colors } from "../constants/theme";
import { money, prettyDate } from "../utils/format";

export default function ProjectionChart({ points, secondary, name, secondaryName }) {
  const [index, setIndex] = useState(Math.max(points.length - 1, 0));
  useEffect(() => setIndex(Math.max(points.length - 1, 0)), [points.length]);

  const combined = secondary ? [...points, ...secondary] : points;
  const values = combined.map((p) => p.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const range = Math.max(max - min, 1);
  const times = combined.map((p) => new Date(`${p.date}T00:00:00Z`).getTime());
  const minT = Math.min(...times);
  const tRange = Math.max(Math.max(...times) - minT, 1);
  const x = (p) => 42 + ((new Date(`${p.date}T00:00:00Z`).getTime() - minT) / tRange) * 250;
  const y = (p) => 138 - ((p.value - min) / range) * 112;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${x(p).toFixed(1)} ${y(p).toFixed(1)}`).join(" ");
  const inspected = points[Math.min(index, points.length - 1)];

  return (
    <View>
      <Svg style={styles.svg} viewBox="0 0 310 165">
        {[0, 0.5, 1].map((f) => {
          const yy = 138 - f * 112;
          return (
            <G key={f}>
              <Line x1="42" x2="292" y1={yy} y2={yy} stroke="#dfe2dc" strokeWidth={1} />
              <SvgText x="1" y={yy + 4} fontSize="7" fill="#596159">{money(min + range * f, false)}</SvgText>
            </G>
          );
        })}
        <Path d={path(points)} fill="none" stroke={colors.green} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {secondary && <Path d={path(secondary)} fill="none" stroke={colors.clay} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
        {inspected && <Circle cx={x(inspected)} cy={y(inspected)} r="5" fill="#fff" stroke={colors.green} strokeWidth={3} />}
      </Svg>
      <View style={styles.legend}>
        <View style={styles.legendItem}><View style={[styles.swatch, { backgroundColor: colors.green }]} /><Text style={styles.legendText}>{name}</Text></View>
        {secondaryName ? (
          <View style={styles.legendItem}><View style={[styles.swatch, { backgroundColor: colors.clay }]} /><Text style={styles.legendText}>{secondaryName}</Text></View>
        ) : null}
      </View>
      {points.length > 1 && (
        <View style={styles.inspector}>
          <Text style={styles.inspectLabel}>Inspect date</Text>
          <Slider value={Math.min(index, points.length - 1)} max={points.length - 1} onChange={setIndex} />
          <Text style={styles.inspectOut}>{inspected ? `${prettyDate(inspected.date)} · ${money(inspected.value)}` : ""}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  svg: { width: "100%", aspectRatio: 310 / 165 },
  legend: { flexDirection: "row", gap: 16, marginTop: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 16, height: 3, borderRadius: 2 },
  legendText: { fontSize: 11, color: colors.muted },
  inspector: { marginTop: 10 },
  inspectLabel: { fontSize: 11, color: colors.muted, marginBottom: 2 },
  inspectOut: { marginTop: 4, textAlign: "right", fontSize: 12, fontWeight: "700", color: colors.ink },
});
