import { auth, db, storage } from "./firebase-config.js";
import {
  collection, addDoc, serverTimestamp, Timestamp, doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  ref, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";
import { startPayphoneCheckout } from "./payphone-checkout.js";

export async function publishProperty(formData, imageFiles) {
  const user = auth.currentUser;
  if (!user) throw new Error("Debes iniciar sesión para publicar.");

  // 1. Obtener detalles reales del plan desde Firestore
  const planRef = doc(db, "plans", formData.planId);
  const planSnap = await getDoc(planRef);
  if (!planSnap.exists()) throw new Error("El plan seleccionado no existe.");
  const plan = planSnap.data();

  // Validar límite de fotos del plan
  const filesToUpload = Array.from(imageFiles).slice(0, plan.maxPhotos || 4);
  if (filesToUpload.length === 0) throw new Error("Sube al menos una foto del inmueble.");

  // 2. Subir imágenes a Firebase Storage
  const uploadedUrls = [];
  for (const file of filesToUpload) {
    if (!file.type.startsWith("image/")) continue;
    const cleanName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
    const storageRef = ref(storage, `properties/${user.uid}/${cleanName}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    uploadedUrls.push(url);
  }

  // 3. Calcular fecha de vencimiento
  const days = Number(plan.durationDays || 15);
  const expiresDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const isPaidPlan = Number(plan.price) > 0;

  // 4. Crear documento en Firestore (siempre entra a moderación)
  const docRef = await addDoc(collection(db, "properties"), {
    ownerId: user.uid,
    ownerEmail: user.email,
    title: formData.title.trim(),
    operation: formData.operation,       // venta | alquiler
    propertyType: formData.propertyType, // casa | departamento | terreno | local
    price: Number(formData.price),
    currency: "USD",
    city: formData.city.trim(),
    sector: formData.sector.trim(),
    bedrooms: Number(formData.bedrooms || 0),
    bathrooms: Number(formData.bathrooms || 0),
    areaM2: Number(formData.areaM2 || 0),
    description: formData.description.trim(),
    whatsappContact: formData.whatsappContact.trim(),
    images: uploadedUrls,

    // Control de plan, pago y moderación
    planId: formData.planId,
    planName: plan.name,
    isFeatured: false, // Solo pasa a true tras confirmar el pago en PHP
    paymentStatus: isPaidPlan ? "pending" : "free",
    moderationStatus: "pending", // pending | approved | rejected
    rejectionReason: "",
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresDate)
  });

  // 5. Si es plan de pago, lanzar checkout PayPhone
  if (isPaidPlan) {
    await startPayphoneCheckout({
      propertyId: docRef.id,
      planId: formData.planId,
      userId: user.uid,
      email: user.email
    });
    return { propertyId: docRef.id, requiresPayment: true };
  }

  return { propertyId: docRef.id, requiresPayment: false };
}
