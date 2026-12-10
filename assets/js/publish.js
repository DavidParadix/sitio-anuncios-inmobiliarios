import { auth, db } from "./firebase-config.js";
import {
  collection, addDoc, serverTimestamp, Timestamp, doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { startPayphoneCheckout } from "./payphone-checkout.js";

/**
 * Convierte un archivo de imagen a string Base64 (JPEG comprimido)
 * para guardarlo directo en Firestore sin usar Firebase Storage.
 */
function fileToCompressedBase64(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("Solo se permiten archivos de imagen."));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagen corrupta o no compatible."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const base64Text = canvas.toDataURL("image/jpeg", quality);
        resolve(base64Text);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function publishProperty(formData, imageFiles) {
  const user = auth.currentUser;
  if (!user) throw new Error("Debes iniciar sesión para publicar.");

  // 1. Obtener detalles del plan desde Firestore (con respaldo seguro si no existe el doc)
  let plan = { name: "Básico Gratuito", price: 0, durationDays: 15, maxPhotos: 4, isFeatured: false };
  try {
    const planSnap = await getDoc(doc(db, "plans", formData.planId));
    if (planSnap.exists()) {
      plan = { ...plan, ...planSnap.data() };
    }
  } catch (_) {
    // Usa valores por defecto si aún no hay planes creados
  }

  // Máximo 4 fotos (o el límite del plan capado a 4 para no exceder 1 MB en Firestore)
  const maxAllowed = Math.min(Number(plan.maxPhotos || 4), 4);
  const filesToProcess = Array.from(imageFiles || []).slice(0, maxAllowed);
  if (filesToProcess.length === 0) {
    throw new Error("Selecciona al menos una fotografía del inmueble.");
  }

  // 2. Convertir imágenes a texto Base64
  const imageStrings = [];
  let totalBytes = 0;

  for (const file of filesToProcess) {
    const b64 = await fileToCompressedBase64(file, 800, 0.7);
    totalBytes += b64.length;
    if (totalBytes > 850000) {
      throw new Error("Las imágenes superan el tamaño permitido. Selecciona menos fotos o más ligeras.");
    }
    imageStrings.push(b64);
  }

  // 3. Calcular fecha de vencimiento
  const days = Number(plan.durationDays || 15);
  const expiresDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const isPaidPlan = Number(plan.price) > 0;

  // 4. Guardar anuncio en Firestore con las imágenes como texto Base64
  const docRef = await addDoc(collection(db, "properties"), {
    ownerId: user.uid,
    ownerEmail: user.email,
    title: formData.title.trim(),
    operation: formData.operation,
    propertyType: formData.propertyType,
    price: Number(formData.price),
    currency: "USD",
    city: formData.city.trim(),
    sector: formData.sector.trim(),
    bedrooms: Number(formData.bedrooms || 0),
    bathrooms: Number(formData.bathrooms || 0),
    areaM2: Number(formData.areaM2 || 0),
    whatsappContact: formData.whatsappContact.trim(),
    description: formData.description.trim(),
    images: imageStrings, // Strings "data:image/jpeg;base64,..."

    planId: formData.planId,
    planName: plan.name,
    isFeatured: false,
    paymentStatus: isPaidPlan ? "pending" : "free",
    moderationStatus: "pending",
    rejectionReason: "",
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresDate)
  });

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
