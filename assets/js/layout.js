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
    <a href="https://wa.me/593999999999?text=Hola%2C%20quiero%20consultar%20sobre%20un%20anuncio%20inmobiliario" target="_blank" rel="noopener" class="whatsapp-float">
      WhatsApp
    </a>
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
}
