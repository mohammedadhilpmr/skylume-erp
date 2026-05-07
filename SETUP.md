# Skylume ERP — Setup Guide

## Overview
Full-stack ERP for Skylume built in Next.js with Firebase Firestore for real-time sync.
Any user update is instantly reflected on all other devices.

---

## Step 1: Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (e.g. `skylume-erp`)
3. Enable **Firestore Database** (start in test mode for now)
4. Go to **Project Settings → Your Apps → Add Web App**
5. Copy the config values

---

## Step 2: Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your Firebase values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=skylume-erp.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=skylume-erp
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=skylume-erp.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234:web:abcdef
```

---

## Step 3: Run the App

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — data seeds automatically on first launch.

---

## Step 4: Deploy to Vercel (for live URL to convert to APK)

```bash
npm install -g vercel
vercel --prod
```

Add your env variables in the Vercel dashboard under Project → Settings → Environment Variables.

---

## Step 5: Convert to Android APK

### Option A: PWABuilder (Recommended — Free)
1. Deploy to Vercel and get your live URL (e.g. `https://skylume-erp.vercel.app`)
2. Go to [pwabuilder.com](https://www.pwabuilder.com)
3. Enter your URL → click Start
4. Click **Android** → **Generate Package**
5. Download the `.apk` file
6. Install on Android: enable "Install from unknown sources" → tap the APK

### Option B: Capacitor (Full native wrapper)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Skylume ERP" "com.skylume.erp"
npm run build
npx cap add android
npx cap copy android
npx cap open android   # Opens Android Studio
```
Then in Android Studio: Build → Generate Signed APK

---

## Firestore Security Rules (Production)

In Firebase Console → Firestore → Rules, replace with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      // TODO: Add authentication. For now allow read/write.
      allow read, write: if true;
    }
  }
}
```

For production, add Firebase Auth and restrict to authenticated users.

---

## Data Structure

| Collection | Description |
|---|---|
| `projects` | All project records |
| `income` | Income transactions |
| `expenses` | Project-level expenses |
| `companyExpenses` | Company overhead expenses |
| `partners` | Partner configuration & share % |

All collections auto-seed from your Excel data on first load.

---

## Real-Time Sync
All data uses Firestore `onSnapshot` listeners — any change by one user is pushed to all connected devices instantly, no refresh needed.
