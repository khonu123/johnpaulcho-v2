(function () {
  "use strict";

  const root = document.documentElement;
  const themeKey = "johnpaulcho-theme";
  const themeMedia = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function validTheme(value) {
    return value === "light" || value === "dark";
  }

  function storedTheme() {
    try {
      const saved = window.localStorage.getItem(themeKey);
      return validTheme(saved) ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    if (!validTheme(theme)) return;
    root.dataset.theme = theme;
    const button = document.getElementById("theme-toggle");
    const icon = document.getElementById("theme-icon");
    const isDark = theme === "dark";
    if (button) {
      button.setAttribute("aria-pressed", String(isDark));
      button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    }
    if (icon) icon.textContent = isDark ? "☀" : "☾";
    if (persist) {
      try { window.localStorage.setItem(themeKey, theme); } catch (error) {}
    }
  }

  function initializeTheme() {
    const initial = storedTheme() || (validTheme(root.dataset.theme)
      ? root.dataset.theme
      : (themeMedia && themeMedia.matches ? "dark" : "light"));
    applyTheme(initial, false);
    document.getElementById("theme-toggle")?.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
    if (themeMedia) {
      const syncWithSystem = function (event) {
        if (!storedTheme()) applyTheme(event.matches ? "dark" : "light", false);
      };
      if (typeof themeMedia.addEventListener === "function") themeMedia.addEventListener("change", syncWithSystem);
      else if (typeof themeMedia.addListener === "function") themeMedia.addListener(syncWithSystem);
    }
    window.addEventListener("storage", function (event) {
      if (event.key === themeKey) {
        applyTheme(validTheme(event.newValue) ? event.newValue : (themeMedia && themeMedia.matches ? "dark" : "light"), false);
      }
    });
  }

  function setText(selector, value) {
    const node = document.querySelector(selector);
    if (node && typeof value === "string") node.textContent = value;
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const navigationOrder = [
    "Home",
    "Services",
    "About",
    "Case Studies",
    "Media & Press",
    "Useful Links",
    "Contact"
  ];

  const navigationIcons = {
    "Useful Links": [
      ["path", {d:"M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2"}]
    ],
    "Services": [
      ["rect", {x:"3.5",y:"8",width:"17",height:"12",rx:"1.5"}],
      ["path", {d:"M8 8V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V8M3.5 13h17M10 13v2h4v-2"}]
    ],
    "Contact": [
      ["path", {d:"M4 5.5h16v12H9l-5 3v-15Z"}],
      ["path", {d:"M8 10h8M8 13.5h5"}]
    ],
    "Case Studies": [
      ["rect", {x:"3.5",y:"4.5",width:"17",height:"15",rx:"2"}],
      ["path", {d:"M3.5 8h17M7 12l2.5 2L7 16M12 16h5"}]
    ],
    "Media & Press": [
      ["path", {d:"M4 12h16l-1.5 7h-13L4 12ZM7 9c-.7-1 .7-1.6 0-2.6M12 9c-.7-1 .7-1.6 0-2.6M17 9c-.7-1 .7-1.6 0-2.6"}]
    ],
    "About": [
      ["path", {d:"M12 3.5 20 6v5.7c0 4.3-3.1 7.4-8 9.3-4.9-1.9-8-5-8-9.3V6l8-2.5Z"}],
      ["circle", {cx:"12",cy:"9.5",r:"2.3"}],
      ["path", {d:"M7.8 16.5c.8-2 2.2-3 4.2-3s3.4 1 4.2 3"}]
    ]
  };

  function createNavigationIcon(label) {
    const definition = Object.hasOwn(navigationIcons, label) ? navigationIcons[label] : null;
    if (!definition) return null;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "nav-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    definition.forEach(function (shape) {
      const node = document.createElementNS("http://www.w3.org/2000/svg", shape[0]);
      Object.keys(shape[1]).forEach(function (key) { node.setAttribute(key, shape[1][key]); });
      svg.append(node);
    });
    return svg;
  }

  function renderNavigation(container, links) {
    container.replaceChildren();
    const order = new Map(navigationOrder.map(function (label, index) { return [label, index]; }));
    links.filter(function (item) { return item && typeof item.label === "string"; }).sort(function (a, b) {
      return (order.get(a.label) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.label) ?? Number.MAX_SAFE_INTEGER);
    }).forEach(function (item) {
      if (!item || typeof item.label !== "string" || typeof item.href !== "string" || !/^#[A-Za-z][A-Za-z0-9_-]*$/.test(item.href) || !document.getElementById(item.href.slice(1))) return;
      const link = make("a");
      link.href = item.href;
      const icon = createNavigationIcon(item.label);
      if (icon) link.append(icon);
      link.append(document.createTextNode(item.label));
      container.append(link);
    });
  }

  function renderUsefulLinks(entries) {
    const list = document.getElementById("useful-links-list");
    const empty = document.getElementById("useful-links-empty");
    if (!list || !empty) return;
    list.replaceChildren();
    const seen = new Set();
    for (const entry of Array.isArray(entries) ? entries : []) {
      if (!entry || typeof entry.title !== "string" || !entry.title.trim()) continue;
      let url;
      try { url = new URL(String(entry.url || "")); } catch (_) { continue; }
      if (url.protocol !== "https:" || url.username || url.password || url.port || seen.has(url.href)) continue;
      seen.add(url.href);
      const item = make("li", "useful-link-card");
      const a = make("a", "", entry.title.trim());
      a.href = url.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      item.append(a);
      if (typeof entry.description === "string" && entry.description.trim()) item.append(make("p", "", entry.description.trim()));
      list.append(item);
    }
    list.hidden = !list.childElementCount;
    empty.hidden = !!list.childElementCount;
  }

  function renderAdvisory(container, services) {
    container.replaceChildren();
    services.forEach(function (service, index) {
      const card = make("article", "content-card service-card");
      card.append(make("span", "card-index", "0" + (index + 1)));
      card.append(make("h3", "", service.title));
      card.append(make("p", "", service.description));
      container.append(card);
    });
  }

  function renderDigitalModules(container, modules) {
    container.replaceChildren();
    modules.forEach(function (module, index) {
      const card = make("article", "content-card app-card");
      card.append(make("span", "card-index", "0" + (index + 1)));
      card.append(make("h3", "", module.title));
      card.append(make("p", "", module.description));
      if (module.status) card.append(make("span", "status-badge", module.status));
      if (module.linkUrl) {
        const linkUrl = safeExternalUrl(module.linkUrl, module.allowedHosts || []);
        if (linkUrl) {
          const projectLink = make("a", "request-demo-link", module.linkLabel || "Read more");
          projectLink.href = linkUrl;
          projectLink.target = "_blank";
          projectLink.rel = "noopener noreferrer";
          card.append(projectLink);
        }
      }
      container.append(card);
    });
  }

  function renderOfferings(container, offerings) {
    container.replaceChildren();
    offerings.forEach(function (offer) {
      const item = make("li", "offering-card");
      item.append(make("h3", "", offer.title));
      if (offer.description) item.append(make("p", "", offer.description));
      if (offer.url && offer.linkLabel) {
        const linkUrl = safeExternalUrl(offer.url, ["www.youtube.com", "youtube.com", "english.cctv.com", "www.wallpaper.com", "news.cgtn.com"]);
        if (linkUrl) {
          const link = make("a", "request-demo-link", offer.linkLabel);
          link.href = linkUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          item.append(link);
        }
      } else if (offer.priceIndicator) {
        item.append(make("span", "offering-price-indicator", offer.priceIndicator));
      }
      container.append(item);
    });
  }

  function renderPlaceholder(selector, image) {
    const wrapper = document.querySelector(selector);
    if (!wrapper || !image) return;
    const caption = wrapper.querySelector("[data-placeholder]");
    const imageNode = wrapper.querySelector("[data-asset-image]");
    const fallbackArt = wrapper.querySelector(".placeholder-art");
    const label = image.label || "";
    if (caption) caption.textContent = label;
    if (label) wrapper.setAttribute("aria-label", label);
    else wrapper.removeAttribute("aria-label");
    wrapper.dataset.assetPath = image.path || "";
    if (!imageNode || !fallbackArt) return;

    imageNode.hidden = true;
    if (!image.path) {
      imageNode.removeAttribute("src");
      fallbackArt.hidden = true;
      wrapper.classList.remove("has-image");
      return;
    }
    imageNode.removeAttribute("src");
    fallbackArt.hidden = false;
    if (image.available !== true ||
        !/^assets\/images\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|avif)$/i.test(image.path)) return;
    imageNode.addEventListener("load", function () {
      imageNode.hidden = false;
      fallbackArt.hidden = true;
      wrapper.classList.add("has-image");
    }, { once: true });
    imageNode.addEventListener("error", function () {
      imageNode.hidden = true;
      imageNode.removeAttribute("src");
      fallbackArt.hidden = false;
      wrapper.classList.remove("has-image");
    }, { once: true });
    imageNode.src = image.path;
  }

  function setupLanguageSelector(languages) {
    const menu = document.getElementById("language-menu");
    const trigger = document.getElementById("language-trigger");
    const code = document.getElementById("active-language-code");
    if (!menu || !trigger || !code || !Array.isArray(languages)) return;

    const supported = languages.filter(function (language) {
      return language && typeof language.code === "string" &&
        typeof language.label === "string" && typeof language.name === "string";
    });
    if (!supported.some(function (language) { return language.code === "en"; })) return;

    const currentCode = code.dataset.selectedLanguage || "en";
    const selected = supported.find(function (language) { return language.code === currentCode && (language.code === "en" || language.enabled === true && language.translated === true); }) ||
      supported.find(function (language) { return language.code === "en"; });
    code.dataset.selectedLanguage = selected.code;
    code.textContent = selected.label;
    document.documentElement.lang = selected.code === "bm" ? "ms" : selected.code;

    menu.replaceChildren();
    supported.forEach(function (language) {
      const isSelected = language.code === selected.code;
      const hasTranslation = language.code === "en" || language.enabled === true && language.translated === true;
      const label = language.name + " · " + language.label + (hasTranslation ? "" : " - Coming soon");
      const option = make("button", "language-option", label);
      option.type = "button";
      option.lang = language.code === "bm" ? "ms" : language.code;
      option.disabled = !hasTranslation;
      option.setAttribute("aria-disabled", String(!hasTranslation));
      option.setAttribute("aria-pressed", String(isSelected));
      option.addEventListener("click", function () {
        code.dataset.selectedLanguage = language.code;
        code.textContent = language.label;
        document.documentElement.lang = language.code === "bm" ? "ms" : language.code;
        menu.querySelectorAll(".language-option").forEach(function (button) {
          button.setAttribute("aria-pressed", String(button === option));
        });
        close();
        trigger.focus({ preventScroll: true });
      });
      menu.append(option);
    });

    function open() {
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      const selectedOption = menu.querySelector('[aria-pressed="true"]');
      selectedOption?.focus({ preventScroll: true });
    }
    function close() {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }

    // Bind interactions once; the menu can be refreshed after JSON loads.
    if (trigger.dataset.languageHandlersReady !== "true") {
      trigger.dataset.languageHandlersReady = "true";
      trigger.addEventListener("click", function () {
        if (trigger.getAttribute("aria-expanded") === "true") close();
        else open();
      });
      document.addEventListener("pointerdown", function (event) {
        if (!event.target.closest("#language-picker")) close();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") {
          close();
          trigger.focus();
        }
      });
    }
  }

  function safeExternalUrl(value, allowedHosts) {
    try {
      const url = new URL(String(value || ""));
      if (url.protocol !== "https:" || url.username || url.password || url.port) return "";
      return allowedHosts.includes(url.hostname.toLowerCase()) ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function safeEmail(value) {
    const email = String(value || "").trim();
    return /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) && email.length <= 254 ? email : "";
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function whatsappNumberFromContact(contact) {
    const configured = contact && contact.whatsapp;
    if (typeof configured === "string") {
      try {
        const url = new URL(configured);
        const match = url.pathname.match(/^\/(\d{8,15})\/?$/);
        if (url.protocol === "https:" && url.hostname.toLowerCase() === "wa.me" &&
            !url.username && !url.password && !url.port && match) {
          return match[1];
        }
      } catch (error) {
        return "";
      }
      return "";
    }
    const digits = digitsOnly(configured && configured.number);
    return digits.length >= 8 && digits.length <= 15 ? digits : "";
  }

  function whatsappHref(number, message) {
    const digits = digitsOnly(number);
    const valid = digits.length >= 8 && digits.length <= 15;
    const recipient = valid ? digits : "";
    return "https://wa.me/" + recipient + "?text=" + encodeURIComponent(message);
  }

  function configureContactChannels(data) {
    const contact = data.contact;
    const number = whatsappNumberFromContact(contact);
    const approvedEmail = safeEmail(contact.email);
    setText("[data-contact-quick-label]", contact.quickContactLabel);
    setText("[data-contact-menu-title]", contact.menuTitle);

    const list = document.getElementById("quick-contact-links");
    list.replaceChildren();
    const whatsapp = make("a", "contact-menu-link", "WhatsApp");
    whatsapp.href = number ? "https://wa.me/" + number : "#contact";
    whatsapp.setAttribute("aria-label", "WhatsApp: " + (contact.whatsapp_display || "contact"));
    whatsapp.title = contact.whatsapp_display || "WhatsApp";
    if (number) {
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
    }
    list.append(whatsapp);

    const emailAction = make("a", "contact-menu-link", "Email");
    if (approvedEmail) {
      emailAction.href = "mailto:" + approvedEmail;
      emailAction.title = approvedEmail;
    } else {
      emailAction.href = "#contact";
      emailAction.setAttribute("aria-label", "Email contact pending");
    }
    list.append(emailAction);

    const telegramUrl = safeExternalUrl(contact.telegram, ["t.me"]);
    const facebookUrl = safeExternalUrl(contact.facebook, ["facebook.com", "www.facebook.com", "m.facebook.com"]);
    const instagramUrl = safeExternalUrl(contact.instagram, ["instagram.com", "www.instagram.com"]);
    [
      {label:"Telegram",href:telegramUrl},
      {label:"Facebook Page",href:facebookUrl},
      {label:"Instagram",href:instagramUrl}
    ].forEach(function (item) {
      if (!item.href) return;
      const link = make("a", "contact-menu-link", item.label);
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      list.append(link);
    });

    const phone = make("a", "contact-menu-link", "Phone");
    const phoneNumber = digitsOnly(contact.phone);
    phone.href = phoneNumber.length >= 8 && phoneNumber.length <= 15 ? "tel:+" + phoneNumber : "#contact";
    if (phoneNumber) {
      phone.title = contact.phone;
      phone.setAttribute("aria-label", "Call " + contact.phone);
    }
    list.append(phone);

    const partnershipContact = document.querySelector('[data-contact-interest="Partnership Discussions"]');
    partnershipContact?.addEventListener("click", function () {
      const checkbox = document.querySelector('input[name="interests"][value="Partnership Discussions"]');
      if (checkbox) checkbox.checked = true;
    });
  }

  function renderInterestOptions(container, interests) {
    container.replaceChildren();
    interests.forEach(function (interest, index) {
      const label = make("label", "interest-option");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "interests";
      input.value = interest.value;
      input.id = "project-interest-" + index;
      label.htmlFor = input.id;
      label.append(input, make("span", "", interest.label));
      container.append(label);
    });
  }

  function setupMobileNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("main-navigation");
    if (!toggle || !nav) return;
    const mobile = window.matchMedia("(max-width: 768px)");

    function setOpen(open) {
      const isOpen = Boolean(open && mobile.matches);
      nav.classList.toggle("is-open", isOpen);
      nav.setAttribute("aria-hidden", String(mobile.matches && !isOpen));
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      toggle.querySelector("span").textContent = isOpen ? "Close" : "Menu";
    }

    setOpen(false);
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a[href]")) setOpen(false);
    });
    document.addEventListener("pointerdown", function (event) {
      if (mobile.matches && toggle.getAttribute("aria-expanded") === "true" &&
          !nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    const syncViewport = function () { setOpen(false); };
    if (typeof mobile.addEventListener === "function") mobile.addEventListener("change", syncViewport);
    else if (typeof mobile.addListener === "function") mobile.addListener(syncViewport);
  }

  function setupStaffPortal() {
    const trigger = document.getElementById("staff-portal-trigger");
    const dialog = document.getElementById("staff-portal-dialog");
    const closeButton = document.getElementById("staff-portal-close");
    const form = document.getElementById("staff-portal-form");
    const status = document.getElementById("staff-portal-status");
    const pin = document.getElementById("staff-portal-pin");
    if (!trigger || !dialog || !closeButton || !form) return;

    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      status.textContent = "";
      pin.focus();
    });
    closeButton.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      status.textContent = "Portal sign-in is not configured. Contact the operations lead for access credentials.";
      form.reset();
      pin.value = "";
    });
  }

  function setupContactWidget() {
    const widget = document.getElementById("contact-widget");
    const toggle = document.getElementById("contact-toggle");
    const menu = document.getElementById("contact-menu");
    if (!widget || !toggle || !menu) return;

    function openMenu() {
      menu.hidden = false;
      menu.inert = false;
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close contact options");
      widget.classList.add("is-open");
      menu.classList.add("is-open");
    }
    function closeMenu(returnFocus) {
      if (menu.hidden) return;
      const focusWasInside = menu.contains(document.activeElement);
      menu.classList.remove("is-open");
      widget.classList.remove("is-open");
      menu.inert = true;
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open contact options");
      menu.hidden = true;
      if (returnFocus || focusWasInside) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener("click", function () {
      toggle.getAttribute("aria-expanded") === "true" ? closeMenu(false) : openMenu();
    });
    document.addEventListener("pointerdown", function (event) {
      if (!widget.contains(event.target)) closeMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        event.preventDefault();
        closeMenu(true);
      }
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a[href]")) closeMenu(false);
    });
  }

  function setupInquiryForm(data) {
    const form = document.getElementById("project-inquiry-form");
    const status = document.getElementById("form-status");
    if (!form || !status) return;
    const submit = form.querySelector("button[type=submit]");
    if (!submit) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const interests = values.getAll("interests");
      const lines = [
        "Project inquiry",
        "Name: " + String(values.get("name") || "").trim(),
        "Email: " + String(values.get("contact") || "").trim(),
        "Business / Project: " + (String(values.get("organization") || "").trim() || "Not provided"),
        "Project interest: " + (interests.length ? interests.join(", ") : "Not selected"),
        "Message: " + String(values.get("message") || "").trim()
      ];
      const message = lines.join("\n");
      const digits = whatsappNumberFromContact(data.contact);
      if (digits.length >= 8 && digits.length <= 15) {
        window.open(whatsappHref(digits, message), "_blank", "noopener,noreferrer");
        status.textContent = "A WhatsApp draft is ready for you to review.";
      } else {
        const email = safeEmail(data.contact.email);
        if (!email) {
          status.textContent = "Direct messaging is not configured. Please use the contact details shown on this page.";
          return;
        }
        window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent("Project inquiry") + "&body=" + encodeURIComponent(message);
        status.textContent = "Your email app is opening with the inquiry details.";
      }
    });
    submit.disabled = !(whatsappNumberFromContact(data.contact) || safeEmail(data.contact.email));
    status.textContent = submit.disabled ? "Contact options unavailable. Please use the direct contact details." : "";
  }

  async function loadSiteContent() {
    const status = document.getElementById("content-status");
    try {
      const response = await fetch("./data/site-content.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Content request failed");
      const data = await response.json();
      const page = data.homepage;
      if (!data.brand || !data.contact || !page || !page.hero || !page.advisory || !page.digital || !page.culturalKitchen || !page.principal || !page.contact || !Array.isArray(page.navigation) || !Array.isArray(page.advisory.services) || !Array.isArray(page.digital.modules) || !Array.isArray(page.culturalKitchen.offerings) || !Array.isArray(page.contact.interests) || !Array.isArray(data.localization?.availableLanguages)) throw new Error("Invalid site content");

      document.querySelectorAll("[data-brand-name]").forEach(function (node) { node.textContent = data.brand.name; });
      document.querySelectorAll("[data-brand-short]").forEach(function (node) { node.textContent = data.brand.shortName; });
      document.querySelectorAll("[data-content]").forEach(function (node) {
        const path = node.dataset.content.split(".");
        let value = page;
        path.forEach(function (part) { value = value && Object.hasOwn(value, part) ? value[part] : undefined; });
        if (typeof value === "string") {
          const roles = node.classList.contains("professional-roles") ? value.split("\u2022").map(function (role) { return role.trim(); }) : [];
          if (roles.length === 4) {
            node.replaceChildren(
              Object.assign(document.createElement("span"), { textContent: roles.slice(0, 2).join(" \u2022 ") }),
              Object.assign(document.createElement("span"), { textContent: roles.slice(2).join(" \u2022 ") })
            );
          } else node.textContent = value;
        }
      });

      renderNavigation(document.getElementById("main-navigation"), page.navigation);
      renderAdvisory(document.getElementById("advisory-services"), page.advisory.services);
      renderDigitalModules(document.getElementById("digital-modules"), page.digital.modules);
      renderOfferings(document.getElementById("culinary-offerings"), page.culturalKitchen.offerings);
      renderUsefulLinks(page.usefulLinks);
      renderPlaceholder("#hero-placeholder", page.hero.image);
      renderPlaceholder("#portrait-placeholder", page.principal.portrait);
      renderPlaceholder("#kitchen-placeholder", page.culturalKitchen.image);
      renderInterestOptions(document.getElementById("project-interests"), page.contact.interests);
      setupLanguageSelector(data.localization.availableLanguages);
      configureContactChannels(data);
      setupInquiryForm(data);
      if (status) status.textContent = "Website content loaded.";
    } catch (error) {
      if (status) status.textContent = "Some page content could not load. Refresh the preview to try again.";
      const formStatus = document.getElementById("form-status");
      if (formStatus) formStatus.textContent = "Contact form unavailable. Please use the direct contact details.";
      console.error("Unable to load the staged website content.");
    }
  }

  initializeTheme();
  setupMobileNavigation();
  setupStaffPortal();
  // Bind both controls immediately so they work even when the content JSON is unavailable.
  setupLanguageSelector([
    { code: "en", label: "EN", name: "English", enabled: true, translated: true },
    { code: "bm", label: "BM", name: "Bahasa Melayu", enabled: true, translated: false },
    { code: "zh", label: "简体中文", name: "Simplified Chinese", enabled: true, translated: false },
    { code: "my", label: "မြန်မာ", name: "Burmese", enabled: true, translated: false }
  ]);
  setupContactWidget();
  loadSiteContent();
})();