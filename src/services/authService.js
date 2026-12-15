import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../config/firebase";

const googleProvider = new GoogleAuthProvider();

// Memastikan user memiliki dokumen profil di Firestore (sesuai ERD: Users)
export const ensureUserDocument = async (user, extraData = {}) => {
  const userRef = doc(db, "Users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const newUserData = {
      uid: user.uid,
      name: extraData.name || user.displayName || user.email.split("@")[0],
      email: user.email,
      phone_number: extraData.phone_number || user.phoneNumber || "",
      role: "guest", // Dikunci sebagai penyewa; admin diatur langsung di Firestore Console
      create_at: serverTimestamp(),
    };
    await setDoc(userRef, newUserData);
    return newUserData;
  }

  return userSnap.data();
};

export const loginWithEmail = async (email, password, rememberMe = true) => {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const result = await signInWithEmailAndPassword(auth, email, password);
  const userData = await ensureUserDocument(result.user);
  return { user: result.user, profile: userData };
};

export const registerWithEmail = async ({
  name,
  email,
  phone_number,
  password,
}) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  const userData = await ensureUserDocument(result.user, {
    name,
    phone_number,
  });
  return { user: result.user, profile: userData };
};

export const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  const userData = await ensureUserDocument(result.user);
  return { user: result.user, profile: userData };
};

export const resetUserPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

export const logoutUser = async () => {
  await signOut(auth);
};