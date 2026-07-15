# SyncTask AI — POC

Real-time collaborative task workspace for a Dev team (4 members) and QA team (2 members), modeled on a simplified JIRA-style workflow. Built as a proof-of-concept per `plan.md` (full architecture, data model, and E2E flow diagrams live there — this file is about running and testing what's been built).

## What's implemented

**Backend** (`backend/`) — Node.js + Express + Mongoose + Socket.io
- JWT auth with refresh-token rotation (`/auth/login`, `/auth/refresh`, `/auth/logout`)
- MongoDB models: `User`, `Workspace`, `Task` (subtasks embedded on the task document)
- Server-authoritative Socket.io layer: every task mutation (`task:create`, `task:update_status`, `task:assign`, `task:subtask_toggle`) is validated server-side against a role-aware status transition table, persisted, then broadcast as `task:created`/`task:updated` to everyone in that workspace's room —  this is what makes "User A updates, User B sees it instantly" work with no polling.
- REST `GET /tasks`, `GET /tasks/:id`, `GET /workspace/members` — used for initial load and reconnect reconciliation only; all writes go through sockets.
- Seed script creates 1 workspace, 4 Dev users (`dev1`–`dev4`), 2 QA users (`qa1`–`qa2`), all `@synctask.demo`, password `password123`, plus one sample task with subtasks.

**Mobile** (`mobile/`) — Expo Router + TypeScript + Zustand
- Login screen, Dev board (Kanban: New / In Progress / On Hold / In Test), QA queue (QA In Progress / Ready for Prod / Blocker / Reopen), task detail screen with a live subtask checklist and role-scoped status action buttons.
- `src/sockets/socket.ts` connects with the JWT in the handshake, listens for `task:created`/`task:updated` and patches the Zustand store directly — no refetch, no polling.
- `src/storage/secureStorage.ts` — cross-platform token storage: `expo-secure-store` on native, `localStorage` on web (added specifically to unblock browser testing, see below).

## Status transition rules (enforced server-side)

```
New → In Progress → On Hold → In Test → (Dev assigns to QA) → QA In Progress
                                                                    ├── Ready for Prod
                                                                    ├── Blocker  → back to Dev (On Hold)
                                                                    └── Reopen   → back to Dev (New)
```
Table lives in `backend/src/services/taskStateMachine.js`. The mobile `StatusActionSheet` component mirrors this table to only show valid buttons per role — but the server is the actual source of truth; an invalid transition is rejected via a socket ack error even if a client somehow requested it.

---

## Running it locally

### 1. Database — using an actual MongoDB (this session used a local install, not Atlas)

We used **MongoDB Community Server installed natively on Windows via winget** (`winget install MongoDB.Server`), not Docker and not Atlas — Docker wasn't available on this machine, and Atlas needs a browser signup flow I can't drive. It installed as an always-on Windows service:

```powershell
Get-Service -Name MongoDB   # should show Status: Running
```

It listens on the default `mongodb://127.0.0.1:27017`. `backend/.env` (created from `.env.example`, **not committed to git**) points at it:

```
MONGODB_URI=mongodb://127.0.0.1:27017/synctask
```

**To switch to MongoDB Atlas (needed for the real deliverable — a "managed cloud database" is in the assignment spec):**
1. Sign up at mongodb.com/cloud/atlas/register, create a free **M0** cluster.
2. Database Access → add a database user (username + password — separate from your Atlas login).
3. Network Access → allow your IP (or `0.0.0.0/0` for POC convenience).
4. Connect → Drivers → copy the `mongodb+srv://...` connection string.
5. Paste it into `backend/.env` as `MONGODB_URI`, replacing the local one. Nothing else changes — same Mongoose models, same code.
6. Re-run `npm run seed` once pointed at Atlas, since it's a separate empty database.

### 2. Backend

```powershell
cd backend
npm install
copy .env.example .env   # then edit MONGODB_URI / JWT secrets as above
npm run seed              # populates workspace + 4 dev + 2 qa users
npm run dev                # starts on http://localhost:4000
```

Health check: `curl http://localhost:4000/health` → `{"ok":true}`

### 3. Mobile

```powershell
cd mobile
npm install
npm run web     # browser testing (see below)
npm run android # requires an Android emulator or device — see "Mobile testing" below
```

---

## Browser testing — what was actually done and why

You don't have a physical Android device or an Android emulator set up yet, so this session validated the app via **`expo start --web`** (React Native Web) instead, as a fast way to confirm the login → board → real-time-sync flow works before investing in emulator setup.

**Changes made specifically to make web mode work** (native/Android behavior is unaffected by any of these):

1. **`expo-secure-store` has no web implementation** — it throws/no-ops in a browser. Added `mobile/src/storage/secureStorage.ts`, a thin wrapper that uses `expo-secure-store` on native and `window.localStorage` on web (`Platform.OS === 'web'` branch). All token reads/writes (`authStore.ts`, `client.ts`, `socket.ts`) now go through this wrapper instead of calling `expo-secure-store` directly.
2. **Added missing web dependencies**: `react-dom`, `react-native-web` (required by Expo's Metro web support; not needed for native builds but harmless to have installed).
3. **Fixed the API base URL for web**: `app.json`'s `extra.apiUrl` was hardcoded to `10.0.2.2` (the special alias the *Android emulator* uses to reach the host machine's `localhost` — meaningless in a browser). `mobile/src/api/client.ts` now branches: `EXPO_PUBLIC_API_URL` env override → `http://localhost:4000` on web → `extra.apiUrl`/`10.0.2.2` fallback on native.
4. **Fixed a root layout crash**: `mobile/app/_layout.tsx` originally returned `<Redirect>` synchronously on first render (before auth state had loaded and before any navigator had mounted), which expo-router throws on ("Attempted to navigate before mounting the Root Layout component"). Fixed to always render `<Slot />` immediately and perform the login redirect as a `router.replace()` side-effect once auth state is restored, using `useSegments()` to check whether we're already on the auth screen.

**Result — confirmed working**: backend (`:4000`) and Expo web (`:8081`) are both running. Login succeeded in the browser (`dev1@synctask.demo` / `password123`) and the Dev board loaded with the seeded task. Both fixes above (root-layout crash, `10.0.2.2` → `localhost` base URL) are verified working, not just applied.

**How to test the real-time sync in the browser** (once login works): open two browser tabs at `http://localhost:8081`, log in as `dev1@synctask.demo` in one and `qa1@synctask.demo` in the other (both password `password123`), then move a task through the Dev board in tab 1 — it should update/appear in tab 2 instantly with no refresh.

---

## What changes for real mobile testing (Android emulator / device)

The app code itself does **not** need to change — the platform branches (`secureStorage.ts`, `client.ts`) already handle native vs. web automatically via `Platform.OS`. What's still needed:

1. **Install an Android runtime.** Either:
   - Android Studio + an AVD (emulator) — free, runs entirely on this Windows laptop, no physical device needed, closest to real device behavior. Needed anyway to sideload/validate the final EAS-built APK.
   - Or the **Expo Go** app on any physical Android/iOS phone — scan the QR code from `expo start`, no build step, fastest for quick checks.
2. **Backend reachability from the device/emulator:**
   - Android emulator → host machine: `10.0.2.2` (already the default in `app.json`, no change needed).
   - Physical device on the same Wi-Fi: neither `localhost` nor `10.0.2.2` will work — use the laptop's LAN IP (e.g. `http://192.168.x.x:4000`), set via `EXPO_PUBLIC_API_URL` when starting Expo, and make sure Windows Firewall allows inbound connections to port 4000.
   - Once the backend is deployed (Render/Railway), point `EXPO_PUBLIC_API_URL` at that live URL instead and this distinction goes away.
3. **Socket.io transport**: currently forced to `['websocket']` in `mobile/src/sockets/socket.ts` — this works on both web and native, no change expected, but worth watching for connection issues on the emulator's virtualized network the first time.
4. **EAS Build APK** (the actual deliverable): requires an Expo account, `eas build -p android --profile preview` (config already scaffolded in `mobile/eas.json`), then either sideload onto the emulator (`adb install`) or share the build link. This produces a *production* build, which is a meaningfully different test than dev-mode Expo Go/web — worth doing as a final check even after emulator testing passes.

---

## Pending / not yet done

- **Full real-time sync test across two sessions** (two browser tabs — one Dev, one QA — or later two emulators) — login and single-session task interaction are confirmed working; the two-tab live-broadcast check hasn't been explicitly run yet.
- **Android Studio / emulator setup** — not started; needed for true mobile validation and for the APK sideload check.
- **MongoDB Atlas migration** — currently running on local MongoDB only; Atlas is required for the actual deliverable ("managed cloud database") and for anyone besides this laptop to reach the data.
- **Backend deployment** (Render/Railway/Fly.io) — not yet deployed; currently local-only (`localhost:4000`).
- **EAS Build → APK** — not yet built.
- **Demo video / README walkthrough** — not yet recorded.
- **Task creation UI** — the backend socket handler for `task:create` exists, but there's no "New Task" button/form in the mobile UI yet; currently the only task in the system is the seeded one. Needed before a full demo (Dev creating a task from scratch, not just moving the seeded one).
- **Presence indicators, animations on live update** — mentioned as nice-to-haves in `plan.md` (§2.2, §5) but not implemented; not required for the core "instant sync" requirement, which works without them.

See `plan.md` for the full architecture (data model, indexes, folder structure, UI mockups, E2E sequence diagrams) and `session-2026-07-14.md` for a chronological log of this build session.
