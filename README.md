# College Events Management System

A lightweight web application for colleges to publish events and let students register. It's implemented as a static single-page site hosted on Firebase Hosting and uses Firebase Authentication and Firestore for backend services.

**Live demo:** https://college-events-system-9044f.web.app

**Quick summary:** Students can register/login, view events, and register for them. Admins can add/delete events and view registered students.

**Key technologies:** Firebase Hosting, Firebase Auth, Cloud Firestore, HTML/CSS/Vanilla JS

**Status:** Functional minimal MVP — ready for customization and hardening before production use.

**Table of contents**
- **Overview**
- **How it works**
- **File structure**
- **Setup & Local Run**
- **Firebase configuration**
- **Data model & Firestore collections**
- **Security & Rules**
- **Deployment**
- **Troubleshooting**
- **Next steps & Improvements**

**Overview**
This project provides two main user experiences:
- Student UI: browse upcoming events, register for events, and view your registrations.
- Admin UI: create events, delete events, and view students registered for each event.

All UI pages live inside the `public/` folder and rely on a small `app.js` for logic and `firebase.js` for Firebase initialization.

**How it works (flows)**
- Authentication: Users register via email/password using Firebase Auth. After successful login, the app redirects students to `dashboard.html` and admins to `admin.html` (there is no separate admin user check — access control is currently based on who can access the admin page).
- Events: Events are stored in the `events` collection in Firestore. Admins add events with a title and date.
- Registrations: When a student registers for an event, a document is created in the `registrations` collection with a deterministic id `${user.uid}_${eventId}` to prevent duplicate registrations.

**File structure (important files)**
- `firebase.json` — Firebase Hosting configuration (serves files from `public/` and rewrites all routes to `index.html`).
- `.firebaserc` — links the project id used for deploys.
- `firestore.rules` — (currently empty) place to add Firestore security rules.
- `public/` — all frontend assets:
	- `index.html` — landing page with links to register/login and admin.
	- `register.html` — student signup page.
	- `login.html` — student login page.
	- `dashboard.html` — student dashboard that lists events and student's registrations.
	- `admin.html` — admin panel for adding/deleting events and viewing registrations.
	- `firebase.js` — Firebase initialization (contains `firebaseConfig` for this project).
	- `app.js` — core client-side logic (auth, CRUD with Firestore, UI rendering).
	- `style.css` — styling for all pages.
	- `images/` — static images for the UI (logo, hero image).

**Quick read of `app.js` responsibilities**
- User registration & login via `createUserWithEmailAndPassword` and `signInWithEmailAndPassword`.
- `loadEvents()` reads all documents from `events` and renders them on the dashboard.
- `addEvent()` creates a new document in `events`.
- `deleteEvent()` removes an event document.
- `registerEvent(eventId)` creates a `registrations` document with id `${user.uid}_${eventId}`.
- `loadMyRegistrations()` and `viewRegisteredStudents(eventId)` read `registrations` to show relevant data.

**Data model (Firestore collections)**
- `events` collection — documents with fields: `title` (string), `date` (string or ISO date), `createdAt` (timestamp).
- `registrations` collection — documents keyed by `${userUid}_${eventId}` with fields: `userId`, `email`, `eventId`, `timestamp`.

Note: There is no separate `users` collection in this code — user identity is provided by Firebase Auth.

**Setup & Run locally**
Prerequisites:
- Node.js + npm (optional, only if you want to use a local static server)
- Firebase CLI (optional for deploying/emulating): `npm install -g firebase-tools`

To run quickly (static):
1. Open `public/index.html` in a browser. The app loads Firebase from CDN and expects `public/firebase.js` to contain a valid `firebaseConfig`.

Alternatively, serve the `public/` folder with a simple HTTP server (recommended to avoid CORS issues when opened as file):
```bash
# Using npm http-server (install if needed)
npx http-server public -p 8080
# Open http://localhost:8080
```

**Firebase configuration**
1. Create a Firebase project at https://console.firebase.google.com/ (if you want to use your own project).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a Firestore database (start in test mode while developing).
4. Update `public/firebase.js` with your project's `firebaseConfig` object (replace the example values).

Current `public/firebase.js` already contains a `firebaseConfig` pointing to `college-events-system-9044f` — you can use that project or swap your own config.

**Security & Firestore rules**
Currently `firestore.rules` is empty. Before production you should add rules such as:

```text
rules_version = '2';
service cloud.firestore {
	match /databases/{database}/documents {
		// Events: allow read to anyone, writes only to authenticated users with admin flag
		match /events/{eventId} {
			allow read: if true;
			allow create, delete: if request.auth != null && request.auth.token.admin == true;
		}

		// Registrations: allow create/read for authenticated users only
		match /registrations/{regId} {
			allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
			allow read: if request.auth != null && resource.data.userId == request.auth.uid;
		}
	}
}
```

This example assumes you manage an `admin` custom claim for admin users (set via Firebase Admin SDK). The current client code does not set or check admin claims — it assumes anyone who opens `admin.html` can add events. Add server-side or rules-based protection before using with real users.

**Deployment (Firebase Hosting)**
1. Install Firebase CLI: `npm install -g firebase-tools` (or use `npx firebase`)
2. Login and init (if not done):
```bash
firebase login
firebase init hosting
```
Choose `public` as the folder and accept single-page app rewrites if prompted. Your repository already contains `firebase.json` and `.firebaserc` configured for the example project.

3. Deploy:
```bash
firebase deploy --only hosting
```

**Troubleshooting & common issues**
- Blank pages or `auth` undefined: ensure `firebase.js` is loaded before `app.js` in the HTML (this repo already does that).
- CORS or local-file issues: use a local HTTP server instead of opening files via `file://`.
- Duplicate registrations: the client creates registration document IDs using `${user.uid}_${eventId}` to avoid duplicates; if you switch to `addDoc` adjust the duplicate check logic.
- Admin protection: right now the admin page is purely client-side — secure it with Firestore rules + admin claims before production.

**Next steps & improvements**
- Add proper admin authentication/authorization (custom claims or separate admin users list).
- Improve UI/UX and validation flows.
- Add pagination and search for events.
- Add email confirmations for registrations (via Cloud Functions + SendGrid or Firebase Extensions).
- Harden Firestore Security Rules and move sensitive actions to server-side Cloud Functions.

**Contributing**
Feel free to open issues or PRs. Typical contributions:
- Migrate to a frontend framework (React/Vue) for scalability.
- Add unit/integration tests and CI.
- Add Firestore rules and emulator-based tests.

---