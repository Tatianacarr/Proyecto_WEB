import { db } from "./firebase"
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore"

export async function getRutas() {
  const snap = await getDocs(collection(db, "rutas"))
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getEventos() {
  const snap = await getDocs(collection(db, "eventos"))
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getTestimonios() {
  const snap = await getDocs(collection(db, "opiniones"))
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getFeatures() {
  const snap = await getDocs(collection(db, "features"))
  return snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
}

export async function getFaqItems() {
  const snap = await getDocs(collection(db, "faq"))
  return snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
}

export async function getFooterLinks() {
  const snap = await getDocs(collection(db, "footerLinks"))
  return snap.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
}

export async function enviarMensaje({ nombre, correo, asunto, mensaje }) {
  await addDoc(collection(db, "mensajes"), {
    nombre,
    correo,
    asunto,
    mensaje,
    timestamp: serverTimestamp(),
  })
}
