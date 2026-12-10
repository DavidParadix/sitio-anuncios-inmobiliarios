import { db } from "./firebase-config.js";
import {
  collection, query, where, getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export async function loadProperties(filters = {}) {
  const container = document.getElementById("properties-list");
  if (!container) return;

  container.innerHTML = "<p>Cargando inmuebles...</p>";

  try {
    // Consulta base: solo anuncios aprobados (evita fallos por índices compuestos al combinar filtros)
    const q = query(
      collection(db, "properties"),
      where("moderationStatus", "==", "approved")
    );
    const snap = await getDocs(q);

    const now = Date.now();
    const items = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();

      // Excluir vencidos si tienen expiresAt
      if (data.expiresAt && typeof data.expiresAt.toMillis === "function") {
        if (data.expiresAt.toMillis() < now) return;
      }

      // Filtros opcionales
      if (filters.operation && data.operation !== filters.operation) return;
      if (filters.propertyType && data.propertyType !== filters.propertyType) return;
      if (filters.city) {
        const cityFilter = filters.city.toLowerCase();
        const cityItem = (data.city || "").toLowerCase();
        if (!cityItem.includes(cityFilter)) return;
      }
      if (filters.maxPrice && Number(data.price) > Number(filters.maxPrice)) return;

      items.push({ id: docSnap.id, ...data });
    });

    // Ordenar: primero destacados (isFeatured = true), luego más recientes (createdAt)
    items.sort((a, b) => {
      const featDiff = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      if (featDiff !== 0) return featDiff;

      const timeA = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });

    if (items.length === 0) {
      container.innerHTML = "<p>No se encontraron propiedades aprobadas por el momento.</p>";
      return;
    }

    container.innerHTML = items.map(renderPropertyCard).join("");
  } catch (err) {
    console.error("Error cargando catálogo:", err);
    container.innerHTML = `<p>Error al cargar los anuncios: ${escapeHtml(err.message || "revisa la consola y las reglas de Firestore.")}</p>`;
  }
}

function renderPropertyCard(item) {
  const cover = item.images?.[0] || "";
  const featuredBadge = item.isFeatured ? `<span class="badge-featured">Destacado</span>` : "";
  const featuredClass = item.isFeatured ? "is-featured" : "";

  return `
    <article class="property-card ${featuredClass}">
      ${featuredBadge}
      <a href="propiedad.html?id=${item.id}">
        ${cover
          ? `<img src="${cover}" alt="${escapeHtml(item.title)}" class="property-thumb" loading="lazy">`
          : `<div class="property-thumb"></div>`
        }
      </a>
      <div class="property-body">
        <div class="property-price">$${Number(item.price || 0).toLocaleString("en-US")} <small>(${escapeHtml(item.operation || "")})</small></div>
        <h3 class="property-title">${escapeHtml(item.title || "Inmueble")}</h3>
        <div class="property-meta">${escapeHtml(item.city || "")} ${item.sector ? "• " + escapeHtml(item.sector) : ""}</div>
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
