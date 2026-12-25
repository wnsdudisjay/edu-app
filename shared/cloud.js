// Cloud sync with Firebase: email/password sign-in (Firebase Auth) + one Firestore document per app.
// Path: users/{uid}/apps/{app}  fields: json (the whole saved state as text), upd (last change time).
// Firestore is reached through its REST API so the page stays small; security rules limit each
// signed-in account to its own users/{uid} documents.
import { initializeApp } from './firebase/firebase-app.js';
import { getAuth, signOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from './firebase/firebase-auth.js';

const cfg = {
  apiKey: 'AIzaSyAAQMDHV0fCFi7KYWND3IgQ_cE4opldc0Y',
  authDomain: 'edu-app-d3535.firebaseapp.com',
  projectId: 'edu-app-d3535',
  storageBucket: 'edu-app-d3535.firebasestorage.app',
  messagingSenderId: '603373994185',
  appId: '1:603373994185:web:f70341fa67aa9cca7c0d18'
};
const auth = getAuth(initializeApp(cfg));
const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/`;
const url = app => base + `users/${auth.currentUser.uid}/apps/${app}`;
const head = async () => ({ Authorization: 'Bearer ' + await auth.currentUser.getIdToken(), 'Content-Type': 'application/json' });
const fail = async r => { let m = ''; try { m = (await r.json()).error?.message || ''; } catch { } const e = new Error(m || 'HTTP ' + r.status); e.status = r.status; throw e; };
// a request that hangs on a weak connection must not block later saves: give up after 20 s
const tfetch = (u, o = {}) => fetch(u, Object.assign({}, o, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }));
const subs = [];
let known = false;
onAuthStateChanged(auth, u => { known = true; subs.forEach(cb => cb(u)); });

window.CLOUD = {
  get user() { return auth.currentUser; },
  onUser(cb) { subs.push(cb); if (known) cb(auth.currentUser); },
  // Email/password: sign in, or create the account the first time. Firebase answers a wrong password and an unknown
  // email the same way (auth/invalid-credential), so try creating; "email-already-in-use" then means a wrong password.
  async signInEmail(email, pw) {
    try { return await signInWithEmailAndPassword(auth, email, pw); }
    catch (e) {
      if (!['auth/invalid-credential', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(e.code)) throw e;
      try { const r = await createUserWithEmailAndPassword(auth, email, pw); r.created = true; return r; }
      catch (e2) { if (e2.code === 'auth/email-already-in-use') { const w = new Error('wrong password'); w.code = 'auth/wrong-password'; throw w; } throw e2; }
    }
  },
  // sign in to an EXISTING account only (never creates one): used to prove the parent before resetting the PIN
  verifyEmail: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
  signOut: () => signOut(auth),
  async load(app) {
    const r = await tfetch(url(app), { headers: await head(), cache: 'no-store' });
    if (r.status === 404) return null; if (!r.ok) await fail(r);
    const f = (await r.json()).fields || {};
    return f.json ? { json: f.json.stringValue, upd: +(f.upd?.integerValue || 0) } : null;
  },
  async save(app, json, upd) {
    const r = await tfetch(url(app), { method: 'PATCH', headers: await head(), body: JSON.stringify({ fields: { json: { stringValue: json }, upd: { integerValue: String(upd || 0) } } }) });
    if (!r.ok) await fail(r);
  }
};
window.dispatchEvent(new Event('cloudready'));
