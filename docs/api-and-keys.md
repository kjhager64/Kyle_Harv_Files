# API Keys, Secrets and Configuration

**Summary: the project currently uses no third-party API keys.**

## Configuration values

| Name | File | Purpose | Secret? |
| --- | --- | --- | --- |
| `SECRET_KEY` | `backend/.env.example` | Flask signing key. Placeholder only; not used by any code yet. | Yes, once a real value is set. Never commit the real value. |
| `DATABASE_URL` | `backend/.env.example` | Database location (`sqlite:///harvest.db`). | No (local file). |
| `EXPO_PUBLIC_API_URL` | `mobile/.env.example` | Address of the Flask API (`http://localhost:5000`). | No. Values starting with `EXPO_PUBLIC_` are visible inside the app, so never put a secret in one. |

Real values go in `.env` files, which are ignored by git (see `.gitignore`).
Only the `.env.example` templates are committed.

## External services

| Service | Used by | Key needed? |
| --- | --- | --- |
| None at runtime | `mobile/`, `backend/` | No |
| Google Fonts (Inter) | Figma prototype only (`src/index.css`); not part of this repository's app | No |

## Third-party packages (mobile)

Expo, expo-router, React Native, react-native-svg,
@react-native-async-storage/async-storage, @expo/vector-icons and related
Expo packages. All are open source and need no keys. Exact versions are in
`mobile/package.json`.

## Rules for the team

1. Never commit `.env` files or paste keys into source files.
2. If a key is added later (for example a bank-data provider), add a row to the
   tables above in the same commit.
3. If a key is ever committed by mistake, treat it as leaked: revoke it and
   create a new one.
