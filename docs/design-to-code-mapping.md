# Design-to-Code Mapping

This document records which part of the Figma prototype each part of the mobile
app was built from, so the team can explain where everything came from.

## Sources

| Source | What it is |
| --- | --- |
| Figma Make project "Harvest Savings App" (exported as `Harvest_Savings_App.zip`) | The interactive prototype. React + Vite web app. Contains the screens, colours, sample data and finance rules. |
| `.figma/reference.png` in that export | Static image of four frames: Home, Buckets, Bucket detail, Forecast. |
| `mobile/` in this repository | The React Native / Expo app, written to follow the prototype. |

The prototype is web code (HTML elements, CSS). It cannot run inside a React
Native app, so each screen was rewritten using React Native components
(`View`, `Text`, `Pressable`, ...). The layout, colours, wording and logic were
taken from the prototype; the code itself is new.

## Screens (frames)

| Prototype frame (function in `App.tsx`) | Mobile file | Notes |
| --- | --- | --- |
| Bottom navigation (`BottomNav`) | `mobile/src/app/(tabs)/_layout.jsx` | Four tabs: Home, Buckets, Calendar, Forecast. |
| `HomeScreen` | `mobile/src/app/(tabs)/dashboard.jsx` | Harvest Balance card, garden strip, "Create a projection", "Coming up". |
| `BucketsScreen` | `mobile/src/app/(tabs)/buckets.jsx` | Bucket list and create button. |
| `BucketCard` | `mobile/src/components/BucketCard.jsx` | One bucket row. |
| `DetailScreen` | `mobile/src/app/bucket/[id].jsx` | Opens when a bucket is tapped. |
| `CalendarScreen` | `mobile/src/app/(tabs)/calendar.jsx` | Month grid and scheduled activities. |
| `ForecastScreen` + `ProjectionEditor` | `mobile/src/app/(tabs)/projections.jsx` | Projection / Saved / Compare tabs and the editor. |
| `ProjectionGraph` | `mobile/src/components/ProjectionChart.jsx` | Line chart and "Inspect date" slider. |
| `Botanical.tsx` | `mobile/src/components/Botanical.jsx` | Plant / tree drawings that grow with progress. |
| `ProgressBar` | `mobile/src/components/ProgressBar.jsx` | |

## Pop-up forms (sheets)

All in `mobile/src/components/sheets.jsx`, shown through `Sheet.jsx`.

| Prototype component | Mobile component |
| --- | --- |
| `CreateBucketSheet` | `CreateBucketSheet` |
| `BucketTransactionSheet` | `BucketTransactionSheet` |
| `RemoveBucketSheet` | `RemoveBucketSheet` ("Dig up bucket") |
| `ScheduleSheet` | `ScheduleSheet` |
| `ProjectionTransactionSheet` | `ProjectionTransactionSheet` |

## Logic and data

| Prototype file | Mobile file | Contents |
| --- | --- | --- |
| `src/finance.ts` | `mobile/src/utils/finance.js` | Sample buckets and activities, balance totals, recurrence rules, projection calculation, bucket activity rules. |
| `src/App.tsx` (state in `App`) | `mobile/src/state/HarvestContext.jsx` | Shared state and actions. Saved on the device with AsyncStorage (the prototype used browser localStorage). |
| `src/index.css` (`:root` variables) | `mobile/src/constants/theme.js` | Colour palette and card style. |

## Differences from the prototype

- Dates are typed as `YYYY-MM-DD` instead of using a date picker.
- Dropdowns are shown as rows of tappable chips.
- The Inter font is not loaded yet.
- The soft background gradient is not reproduced.
- Data is local sample data. It is not connected to the Flask backend yet
  (`mobile/src/services/*.js` are still empty).

## Authorship and tools

- The Figma prototype was produced in Figma Make, which includes an AI chat
  assistant (the export shows a chat titled "Build Interactive Savings App").
- The React Native / Expo code in `mobile/src` (navigation, screens, components,
  state, finance logic port) was written with the help of Claude (Anthropic)
  working from the exported prototype.
- Team members should add their own contributions below, with names and dates.

| Area | Who | Notes |
| --- | --- | --- |
| Figma design | _fill in_ | |
| Backend (Flask, database) | _fill in_ | |
| Mobile code review / testing | _fill in_ | |
