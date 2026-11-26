# How to run the Harvest mobile app

1. Install Node.js (LTS) from nodejs.org.
2. Open the `mobile` folder in VS Code, then open a terminal (Ctrl+`).
3. Run:
   ```
   npm install
   npx expo install --fix
   npx expo start --localhost --android -c
   ```
   (Start an Android emulator first. For a real phone use `npx expo start` and scan the QR code with Expo Go.)

If it complains about a missing package, run `npx expo install <package-name>`.
