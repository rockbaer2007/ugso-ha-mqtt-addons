class HaGrafikIngressPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._loaded = false;
    this._opening = false;
  }

  set hass(value) {
    this._hass = value;
    if (!this._loaded) {
      this._loaded = true;
      this._openPanel();
    }
  }

  set panel(value) {
    this._panel = value;
    this._openPanel();
  }

  async _openPanel() {
    if (!this._hass || !this._panel || this._frame || this._opening) return;
    this._opening = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; width: 100%; height: 100%; }
        iframe { display: block; width: 100%; height: 100%; border: 0; }
        p { padding: 16px; font: 14px sans-serif; }
      </style>
      <p>HA Grafik Visual Studio wird geöffnet …</p>`;
    try {
      const addonSuffix = this._panel.config.addon_suffix;
      const result = await this._hass.callWS({
        type: "supervisor/api",
        endpoint: "/addons",
        method: "get",
      });
      // The installed-app list contains summaries, not ingress capability/URL.
      const matches = (result.addons || []).filter((item) => typeof item.slug === "string" && item.slug.endsWith(addonSuffix));
      if (!matches.length) throw new Error("Das installierte HA Grafik Visual Studio Add-on wurde nicht gefunden.");
      if (matches.length !== 1) throw new Error("Mehrere Studio-Apps installiert. Bitte den gewünschten App-Ingress direkt öffnen.");
      const addon = await this._hass.callWS({type: "supervisor/api", endpoint: `/addons/${encodeURIComponent(matches[0].slug)}/info`, method: "get"});
      if (!addon.ingress) throw new Error("Die Studio-App bietet keinen Ingress-Zugang.");
      if (!addon.ingress_url) throw new Error("Home Assistant hat keine Ingress-Adresse für das Add-on geliefert.");

      const ingressUrl = new URL(addon.ingress_url, location.origin);
      if (ingressUrl.origin !== location.origin || !/^\/api\/hassio_ingress\/[a-zA-Z0-9_-]+\/?$/.test(ingressUrl.pathname) || ingressUrl.search || ingressUrl.hash) throw new Error("Die Ingress-Adresse verweist auf ein unerwartetes Ziel.");

      const session = await this._hass.callWS({
        type: "supervisor/api",
        endpoint: "/ingress/session",
        method: "post",
        data: this._hass.user?.id ? { user_id: this._hass.user.id } : {},
      });
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `ingress_session=${session.session}; path=/api/hassio_ingress/; SameSite=Strict${secure}`;

      const frame = document.createElement("iframe");
      frame.title = this._panel.config.path === "/runtime" ? "HA Grafik Runtime" : "HA Grafik Editor";
      const ingressBase = ingressUrl.pathname.endsWith("/") ? ingressUrl.pathname : `${ingressUrl.pathname}/`;
      frame.src = `${ingressBase}${this._panel.config.path === "/runtime" ? "runtime" : "editor"}`;
      this.shadowRoot.replaceChildren(this.shadowRoot.querySelector("style"), frame);
      this._frame = frame;
    } catch (error) {
      const message = document.createElement("p");
      message.textContent = `Panel konnte nicht geöffnet werden: ${error.message}`;
      this.shadowRoot.replaceChildren(this.shadowRoot.querySelector("style"), message);
    } finally {
      this._opening = false;
    }
  }
}

// HA may load editor/runtime concurrently or retain an older version's module.
// A versioned tag replaces the old class; the guard makes duplicate imports safe.
if (!customElements.get("ha-grafik-ingress-panel-v0311")) {
  customElements.define("ha-grafik-ingress-panel-v0311", HaGrafikIngressPanel);
}
