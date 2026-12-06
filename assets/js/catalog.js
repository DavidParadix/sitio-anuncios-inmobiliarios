import { db } from "./firebase-config.js";
import {
  collection, query, where, orderBy, getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export async function loadProperties(filters = {}) {
  const container = document.getElementById("properties-list");
  if (!container) return;

  container.innerHTML = "<p>Cargando inmuebles...</p>";

  try {
    const constraints = [
      where("moderationStatus", "==", "approved"),
      orderBy("isFeatured", "desc"),
      orderBy("createdAt", "desc")
    ];

    if (filters.operation) constraints.unshift(where("operation", "==", filters.operation));
    if (filters.propertyType) constraints.unshift(where("propertyType", "==", filters.propertyType));
    if (filters.city) constraints.unshift(where("city", "==", filters.city));

    const q = query(collection(db, "properties"), ...constraints);
    const snap = await getDocs(q);

    const now = Date.now();
    const items = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      // Filtrar vencidos
      if (data.expiresAt && data.expiresAt.toMillis() < now) return;
      // Filtro de precio máximo en cliente
      if (filters.maxPrice && Number(data.price) > Number(filters.maxPrice)) return;

      items.push({ id: docSnap.id, ...data });
    });

    if (items.length === 0) {
      container.innerHTML = "<p>No se encontraron propiedades con esos criterios.</p>";
      return;
    }

    container.innerHTML = items.map(renderPropertyCard).join("");
  } catch (err) {
    console.error("Error cargando catálogo:", err);
    container.innerHTML = "<p>Error al cargar los anuncios.</p>";
  }
}

function renderPropertyCard(item) {
  const cover = item.images?.[0] || "assets/img/no-photo.jpg";
  const featuredBadge = item.isFeatured ? `<span class="badge-featured">Destacado</span>` : "";
  const featuredClass = item.isFeatured ? "is-featured" : "";

  return `
    <article class="property-card ${featuredClass}">
      ${featuredBadge}
      <a href="propiedad.html?id=${item.id}">
        <img src="${cover}" alt="${escapeHtml(item.title)}" class="property-thumb" loading="lazy">
      </a>
      <div class="property-body">
        <div class="property-price">$${Number(item.price).toLocaleString("en-US")} <small>(${item.operation})</small></div>
        <h3 class="property-title">${escapeHtml(item.title)}</h3>
        <div class="property-meta">${escapeHtml(item.city)} • ${escapeHtml(item.sector || "")}</div>
        <div class="property-meta">${item.bedrooms || 0} hab • ${item.bathrooms || 0} baños • ${item.areaM2 || 0} m²</div>
        <a href="propiedad.html?id=${item.id}" class="btn btn-primary" style="margin-top:auto;">Ver detalle</a>
      </div>
    </article>
  `;
}

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[m]));
}
