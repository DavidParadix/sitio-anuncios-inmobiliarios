import { API_PHP_BASE } from "./firebase-config.js";

export async function startPayphoneCheckout({ propertyId, planId, userId, email }) {
  const res = await fetch(`${API_PHP_BASE}/create-payment.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ propertyId, planId, userId, email })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || "No se pudo iniciar el pago con PayPhone.");
  }

  // Redirige al link de pago generado por PayPhone (payWithCard / prepare)
  if (data.payWithCardUrl) {
    window.location.href = data.payWithCardUrl;
  }
}

// Llamar esta función en la página de retorno (ej: pago-resultado.html)
export async function verifyPayphoneReturn() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const clientTransactionId = params.get("clientTransactionId");

  if (!id || !clientTransactionId) {
    return { success: false, message: "Parámetros de transacción incompletos." };
  }

  const res = await fetch(`${API_PHP_BASE}/payphone-callback.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: Number(id), clientTransactionId })
  });

  return await res.json();
}
