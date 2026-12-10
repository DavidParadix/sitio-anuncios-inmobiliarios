export function renderLayout(activePage = "") {
  const currentYear = new Date().getFullYear();

  const headerHtml = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand-logo">
          <span>PortalInmuebles</span>
          <span class="brand-badge">Clasificados</span>
        </a>

        <button type="button" id="menu-toggle" class="menu-toggle" aria-label="Abrir menú" aria-expanded="false">
          ☰ Menú
        </button>

        <nav id="nav-menu" class="nav-menu" aria-label="Navegación principal">
          <a href="index.html" class="nav-link ${activePage === "index" ? "active" : ""}">Inicio</a>
          <a href="quienes-somos.html" class="nav-link ${activePage === "quienes-somos" ? "active" : ""}">Quiénes Somos</a>
          <a href="contacto.html" class="nav-link ${activePage === "contacto" ? "active" : ""}">Contacto</a>
          <a href="mi-cuenta.html" class="nav-link ${activePage === "mi-cuenta" ? "active" : ""}">Mi Cuenta</a>
          <a href="admin-moderacion.html" class="nav-link ${activePage === "admin" ? "active" : ""}">🔒</a>
          <a href="publicar.html" class="btn btn-accent">+ Publicar Anuncio</a>
        </nav>
      </div>
    </header>
  `;

  const whatsappSvg = `
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.77 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.47-8.43zm-8.45 18.33h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.51-5.29c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.89-9.89 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35z"/>
    </svg>
  `;

  const footerHtml = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-title">PortalInmuebles</div>
            <p style="font-size:0.88rem;color:#94a3b8;max-width:340px;">
              Plataforma de anuncios clasificados inmobiliarios para compra, venta y alquiler de casas, terrenos, departamentos y locales.
            </p>
          </div>
          <div>
            <div class="footer-title">Navegación</div>
            <ul class="footer-list">
              <li><a href="index.html">Inicio / Catálogo</a></li>
              <li><a href="quienes-somos.html">Quiénes Somos</a></li>
              <li><a href="contacto.html">Contacto</a></li>
              <li><a href="publicar.html">Publicar un Inmueble</a></li>
              <li><a href="mi-cuenta.html">Mi Cuenta</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-title">Atención y Soporte</div>
            <ul class="footer-list">
              <li><a href="mailto:contacto@portalinmuebles.com">contacto@portalinmuebles.com</a></li>
              <li><a href="https://wa.me/593999999999?text=Hola%2C%20necesito%20informaci%C3%B3n%20sobre%20el%20portal%20inmobiliario" target="_blank" rel="noopener">WhatsApp directo</a></li>
              <li>Revisión y moderación de anuncios</li>
              <li>Planes destacados con PayPhone</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${currentYear} PortalInmuebles. Todos los derechos reservados.</span>
          <span>Anuncios inmobiliarios verificados</span>
        </div>
      </div>
    </footer>

    <div class="floating-stack">
      <div id="chatbot-window" class="chatbot-window" role="dialog" aria-label="Asistente virtual">
        <div class="chatbot-header">
          <span>Asistente Inmobiliario</span>
          <button type="button" id="chatbot-close" class="chatbot-close" aria-label="Cerrar chat">×</button>
        </div>
        <div id="chatbot-messages" class="chatbot-messages">
          <div class="chat-bubble bot">¡Hola! Soy el asistente de PortalInmuebles. ¿En qué te ayudo hoy?</div>
        </div>
        <div class="chatbot-quick" id="chatbot-quick">
          <button type="button" class="chat-chip" data-q="publicar">Cómo publicar</button>
          <button type="button" class="chat-chip" data-q="destacar">Planes y PayPhone</button>
          <button type="button" class="chat-chip" data-q="moderacion">Moderación</button>
          <button type="button" class="chat-chip" data-q="contacto">Hablar por WhatsApp</button>
        </div>
        <form id="chatbot-form" class="chatbot-form">
          <input type="text" id="chatbot-input" placeholder="Escribe tu pregunta..." autocomplete="off" />
          <button type="submit">Enviar</button>
        </form>
      </div>

      <button type="button" id="chatbot-toggle" class="chatbot-fab" aria-label="Abrir asistente">
        <span>💬 Chat</span>
      </button>

      <a href="https://wa.me/593999999999?text=Hola%2C%20quiero%20consultar%20sobre%20un%20anuncio%20inmobiliario" target="_blank" rel="noopener" class="whatsapp-fab" title="Chatear por WhatsApp" aria-label="Chatear por WhatsApp">
        ${whatsappSvg}
      </a>
    </div>
  `;

  document.body.insertAdjacentHTML("afterbegin", headerHtml);
  document.body.insertAdjacentHTML("beforeend", footerHtml);

  const toggleBtn = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", () => {
      const expanded = navMenu.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(expanded));
    });
  }

  initChatbot();
}

function getBotReply(text = "") {
  const q = text.toLowerCase();
  if (q.includes("publicar") || q.includes("anuncio") || q.includes("gratis")) {
    return "Para publicar un inmueble, entra a '+ Publicar Anuncio', inicia sesión o crea tu cuenta, llena los datos y fotos, elige tu plan y envíalo.";
  }
  if (q.includes("pagar") || q.includes("payphone") || q.includes("destacar") || q.includes("plan")) {
    return "Puedes destacar tu propiedad en portada pagando con PayPhone al publicar o desde 'Mi Cuenta' en el botón de destacar/pagar.";
  }
  if (q.includes("moderacion") || q.includes("revision") || q.includes("aprobar") || q.includes("rechaz")) {
    return "Todo anuncio pasa primero por moderación antes de mostrarse al público para mantener información confiable. Si es rechazado, puedes editarlo en 'Mi Cuenta'.";
  }
  if (q.includes("buscar") || q.includes("filtr") || q.includes("casa") || q.includes("terreno")) {
    return "En el Inicio puedes filtrar propiedades por operación (venta o alquiler), tipo de inmueble, ciudad y precio máximo en USD.";
  }
  if (q.includes("whatsapp") || q.includes("contacto") || q.includes("asesor") || q.includes("telefono")) {
    return "Puedes escribirnos directo por el botón verde de WhatsApp en la esquina o visitar la sección 'Contacto'.";
  }
  return "Puedo ayudarte con: cómo publicar un anuncio, planes destacados con PayPhone, estado de moderación o contacto directo. Escribe una de esas palabras o toca un botón rápido.";
}

function initChatbot() {
  const win = document.getElementById("chatbot-window");
  const toggle = document.getElementById("chatbot-toggle");
  const closeBtn = document.getElementById("chatbot-close");
  const form = document.getElementById("chatbot-form");
  const input = document.getElementById("chatbot-input");
  const messages = document.getElementById("chatbot-messages");
  const quickChips = document.querySelectorAll(".chat-chip");

  if (!win || !toggle || !form || !messages) return;

  function appendMsg(text, sender = "bot") {
    const div = document.createElement("div");
    div.className = `chat-bubble ${sender}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  toggle.addEventListener("click", () => {
    win.classList.toggle("is-open");
  });

  closeBtn?.addEventListener("click", () => {
    win.classList.remove("is-open");
  });

  quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const label = chip.textContent.trim();
      const key = chip.dataset.q || label;
      win.classList.add("is-open");
      appendMsg(label, "user");
      setTimeout(() => appendMsg(getBotReply(key), "bot"), 180);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;
    appendMsg(val, "user");
    input.value = "";
    setTimeout(() => appendMsg(getBotReply(val), "bot"), 180);
  });
}

  
