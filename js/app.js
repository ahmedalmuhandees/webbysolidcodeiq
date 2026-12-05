(() => {
  const data = window.GENEVA_DATA;
  if (!data) return;

  const scene = document.getElementById("scene");
  const zoneFade = document.getElementById("zone-fade");
  const parcelsEl = document.getElementById("parcels");
  const hotspotsEl = document.getElementById("hotspots");
  const detail = document.getElementById("detail");
  const backBtn = document.getElementById("back-btn");
  const titleAr = document.getElementById("detail-title-ar");
  const titleEn = document.getElementById("detail-title-en");
  const subtitle = document.getElementById("detail-subtitle");
  const bar = document.getElementById("detail-bar");
  const zoneNav = document.getElementById("detail-zone-nav");
  const media = document.getElementById("detail-media");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxThumbs = document.getElementById("lightbox-thumbs");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let lang = "ar";
  let activeId = null;
  let lightboxPhotos = [];
  let lightboxIndex = 0;
  let lightboxAltPrefix = "";

  function syncLightbox() {
    if (!lightbox || !lightboxImg || !lightboxPhotos.length) return;
    const src = lightboxPhotos[lightboxIndex];
    lightboxImg.src = src;
    lightboxImg.alt = lightboxAltPrefix
      ? `${lightboxAltPrefix} ${lightboxIndex + 1}`
      : "";

    const multi = lightboxPhotos.length > 1;
    if (lightboxPrev) lightboxPrev.hidden = !multi;
    if (lightboxNext) lightboxNext.hidden = !multi;

    if (lightboxThumbs) {
      lightboxThumbs.querySelectorAll(".lightbox__thumb").forEach((btn, i) => {
        btn.classList.toggle("is-active", i === lightboxIndex);
        if (i === lightboxIndex) {
          btn.scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "nearest",
          });
        }
      });
    }
  }

  function renderLightboxThumbs() {
    if (!lightboxThumbs) return;
    lightboxThumbs.innerHTML = "";
    if (lightboxPhotos.length <= 1) return;

    lightboxPhotos.forEach((src, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lightbox__thumb";
      btn.setAttribute("role", "listitem");
      btn.setAttribute(
        "aria-label",
        lightboxAltPrefix
          ? `${lightboxAltPrefix} ${i + 1}`
          : `Photo ${i + 1}`
      );
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.loading = "lazy";
      btn.appendChild(img);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        lightboxIndex = i;
        syncLightbox();
      });
      lightboxThumbs.appendChild(btn);
    });
  }

  function openLightbox(photos, startIndex = 0, altPrefix = "") {
    if (!lightbox || !lightboxImg) return;
    const list = Array.isArray(photos) ? photos.filter(Boolean) : [photos];
    if (!list.length) return;

    lightboxPhotos = list;
    lightboxIndex = Math.max(0, Math.min(startIndex, list.length - 1));
    lightboxAltPrefix = altPrefix || "";

    renderLightboxThumbs();
    syncLightbox();

    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.classList.add("is-open");
    lightboxClose?.focus();
  }

  function stepLightbox(delta) {
    if (lightboxPhotos.length <= 1) return;
    lightboxIndex =
      (lightboxIndex + delta + lightboxPhotos.length) % lightboxPhotos.length;
    syncLightbox();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    lightboxImg.alt = "";
    lightboxPhotos = [];
    lightboxIndex = 0;
    lightboxAltPrefix = "";
    if (lightboxThumbs) lightboxThumbs.innerHTML = "";
  }

  function applyLanguage() {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    document.body.dir = "rtl";
    backBtn.setAttribute("aria-label", "عودة");
  }

  /* PSD canvas — parcel/hotspot % are authored against this ratio */
  const DESIGN_ASPECT = 4000 / 2358;
  /* Keep the seven-zone cluster in frame when cover crops (matches CSS object-position) */
  const MAP_FOCUS_X = 0.26;
  const MAP_FOCUS_Y = 0.52;

  function getCoverMapRect() {
    const sceneBox = scene.getBoundingClientRect();
    const viewW = sceneBox.width;
    const viewH = sceneBox.height;
    if (viewW < 1 || viewH < 1) {
      return { x: 0, y: 0, w: viewW, h: viewH };
    }
    const viewAspect = viewW / viewH;
    let w;
    let h;
    if (viewAspect > DESIGN_ASPECT) {
      /* viewport wider than design → cover crops top/bottom */
      w = viewW;
      h = viewW / DESIGN_ASPECT;
    } else {
      /* viewport taller → cover crops left/right */
      h = viewH;
      w = viewH * DESIGN_ASPECT;
    }
    /* object-position-like offset so focus point stays on-screen */
    const x = MAP_FOCUS_X * (viewW - w);
    const y = MAP_FOCUS_Y * (viewH - h);
    return { x, y, w, h };
  }

  function applyCoverBox(el, leftPct, topPct, widthPct, heightPct) {
    const map = getCoverMapRect();
    el.style.left = `${map.x + (leftPct / 100) * map.w}px`;
    el.style.top = `${map.y + (topPct / 100) * map.h}px`;
    if (widthPct != null) el.style.width = `${(widthPct / 100) * map.w}px`;
    if (heightPct != null) el.style.height = `${(heightPct / 100) * map.h}px`;
  }

  function renderParcels() {
    parcelsEl.innerHTML = "";
    parcelsEl.removeAttribute("aria-hidden");
    data.zones.forEach((zone) => {
      const el = document.createElement("div");
      el.className = "parcel";
      el.dataset.zone = String(zone.id);
      el.dataset.left = String(zone.shapeBox.left);
      el.dataset.top = String(zone.shapeBox.top);
      el.dataset.width = String(zone.shapeBox.width);
      el.dataset.height = String(zone.shapeBox.height);

      const img = document.createElement("img");
      img.src = zone.shape;
      img.alt = "";
      img.draggable = false;
      el.appendChild(img);

      if (zone.enabled && zone.detail) {
        el.classList.add("parcel--clickable");
        el.setAttribute("role", "button");
        el.tabIndex = 0;
        el.setAttribute(
          "aria-label",
          lang === "ar" ? zone.name.ar : zone.name.en
        );
        const open = () => openZone(zone);
        el.addEventListener("click", open);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });
      }

      parcelsEl.appendChild(el);
    });
    layoutCoverLayers();
  }

  /* Circular hotspots retired — parcels are the click target */
  function clearHotspots() {
    if (!hotspotsEl) return;
    hotspotsEl.innerHTML = "";
    hotspotsEl.setAttribute("aria-hidden", "true");
  }

  function layoutCoverLayers() {
    parcelsEl.querySelectorAll(".parcel").forEach((el) => {
      applyCoverBox(
        el,
        parseFloat(el.dataset.left),
        parseFloat(el.dataset.top),
        parseFloat(el.dataset.width),
        parseFloat(el.dataset.height)
      );
    });
  }

  function setActiveParcel(id) {
    parcelsEl.querySelectorAll(".parcel").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.zone === String(id));
    });
  }

  function renderZoneNav(activeZoneId) {
    if (!zoneNav) return;
    zoneNav.innerHTML = "";
    data.zones.forEach((zone) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "detail__zone-nav-btn";
      btn.style.setProperty("--zone-swatch", zone.color);
      btn.textContent = String(zone.id);
      btn.setAttribute(
        "aria-label",
        lang === "ar" ? zone.name.ar : zone.name.en
      );
      btn.title = lang === "ar" ? zone.name.ar : zone.name.en;
      if (zone.id === activeZoneId) btn.classList.add("is-active");
      if (!zone.enabled || !zone.detail) btn.classList.add("is-disabled");

      btn.addEventListener("click", () => {
        if (zone.enabled && zone.detail) {
          openZone(zone);
          return;
        }
        // Coming soon — return to map and highlight that parcel
        closeZone();
        setActiveParcel(zone.id);
        const parcel = parcelsEl.querySelector(
          `.parcel[data-zone="${zone.id}"]`
        );
        if (parcel) {
          parcel.classList.add("is-flash");
          window.setTimeout(() => parcel.classList.remove("is-flash"), 1200);
        }
      });
      zoneNav.appendChild(btn);
    });
  }

  function fitTextToWidth(el, targetWidth) {
    if (!el || targetWidth < 8) return;
    el.style.display = "block";
    el.style.whiteSpace = "nowrap";
    el.style.width = `${targetWidth}px`;
    el.style.letterSpacing = "0px";

    let lo = 12;
    let hi = Math.min(96, targetWidth * 0.22);
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      el.style.fontSize = `${mid}px`;
      if (el.scrollWidth > targetWidth) hi = mid;
      else lo = mid;
    }
    el.style.fontSize = `${lo}px`;

    // Expand tracking so glyphs span the full Arabic width
    let spacing = 0;
    while (el.scrollWidth < targetWidth - 1.5 && spacing < 28) {
      spacing += 0.2;
      el.style.letterSpacing = `${spacing}px`;
    }
    if (el.scrollWidth > targetWidth) {
      spacing = Math.max(0, spacing - 0.2);
      el.style.letterSpacing = `${spacing}px`;
    }
  }

  function syncTitleWidths() {
    /* Title assets are normalized to the same canvas — keep a shared width,
       only fit text fallbacks when images are missing. */
    const titlesBox = titleAr.parentElement;
    const boxW = titlesBox ? titlesBox.getBoundingClientRect().width : 0;
    if (boxW < 8) return;

    const enImg = titleEn.querySelector("img");
    if (!enImg) {
      titleEn.style.width = `${boxW}px`;
      fitTextToWidth(titleEn, boxW);
    } else {
      titleEn.style.width = "";
      titleEn.style.fontSize = "";
      titleEn.style.letterSpacing = "";
    }

    const subImg = subtitle.querySelector("img");
    const subText = subtitle.querySelector(".detail__subtitle-text");
    if (subImg) {
      subtitle.style.width = "";
    } else if (subText) {
      subtitle.style.width = `${boxW}px`;
      if (subText.textContent.includes("\n")) {
        const lines = subText.textContent.split("\n").map((s) => s.trim()).filter(Boolean);
        const probe = document.createElement("span");
        probe.style.cssText =
          "position:absolute;visibility:hidden;white-space:nowrap;font:" +
          getComputedStyle(subText).font;
        document.body.appendChild(probe);
        let longest = 0;
        lines.forEach((line) => {
          probe.textContent = line;
          longest = Math.max(longest, probe.offsetWidth);
        });
        document.body.removeChild(probe);
        const scale = longest > 0 ? boxW / longest : 1;
        const base = parseFloat(getComputedStyle(subText).fontSize) || 14;
        subText.style.fontSize = `${Math.min(base * scale * 1.05, boxW * 0.12)}px`;
        subText.style.width = `${boxW}px`;
        subText.style.whiteSpace = "pre-line";
        subText.style.letterSpacing = "0.06em";
      } else {
        fitTextToWidth(subText, boxW);
      }
    }
  }

  function setZoneFade(color) {
    if (!zoneFade) return;
    scene.style.setProperty("--fade-color", color);
    zoneFade.style.setProperty("--fade-color", color);
    zoneFade.setAttribute("aria-hidden", "false");
  }

  function clearZoneFade() {
    if (!zoneFade) return;
    zoneFade.setAttribute("aria-hidden", "true");
  }

  function openZone(zone) {
    if (!zone.enabled || !zone.detail) return;
    activeId = zone.id;
    scene.classList.add("is-detail");
    setActiveParcel(zone.id);
    setZoneFade(zone.color);

    const d = zone.detail;
    detail.style.setProperty("--zone-color", zone.color);

    titleAr.innerHTML = "";
    if (d.titleAr) {
      const img = document.createElement("img");
      img.src = d.titleAr;
      img.alt = zone.name.ar;
      titleAr.appendChild(img);
    } else {
      const span = document.createElement("div");
      span.className = "detail__title-ar-text";
      span.textContent = zone.name.ar;
      titleAr.appendChild(span);
    }

    titleEn.innerHTML = "";
    if (d.titleEn) {
      const img = document.createElement("img");
      img.className = "detail__title-en-img";
      img.src = d.titleEn;
      img.alt = zone.name.en;
      titleEn.appendChild(img);
    } else {
      titleEn.textContent = zone.name.en.toUpperCase();
    }

    subtitle.innerHTML = "";
    if (d.subtitle) {
      const img = document.createElement("img");
      img.src = d.subtitle;
      img.alt = zone.description.en;
      subtitle.appendChild(img);
    } else {
      const p = document.createElement("p");
      p.className = "detail__subtitle-text";
      const desc = zone.description[lang] || zone.description.en;
      // EN: uppercase; keep explicit newlines from data (PSD two-line subtitles)
      if (lang === "en") {
        if (desc.includes("·") && !desc.includes("\n")) {
          const parts = desc.split("·").map((s) => s.trim());
          if (parts.length >= 3) {
            p.textContent = `${parts[0]} · ${parts[1]}\n${parts.slice(2).join(" · ")}`.toUpperCase();
          } else {
            p.textContent = desc.toUpperCase();
          }
        } else {
          p.textContent = desc.toUpperCase();
        }
      } else {
        p.textContent = desc;
      }
      subtitle.appendChild(p);
    }

    // Match EN + subtitle width to Arabic title width (same for all zones)
    const scheduleSync = () => requestAnimationFrame(() => syncTitleWidths());
    const titleImgs = [
      titleAr.querySelector("img"),
      titleEn.querySelector("img"),
      subtitle.querySelector("img"),
    ].filter(Boolean);
    if (!titleImgs.length) {
      scheduleSync();
    } else {
      let pending = titleImgs.length;
      const done = () => {
        pending -= 1;
        if (pending <= 0) scheduleSync();
      };
      titleImgs.forEach((img) => {
        if (img.complete) done();
        else img.addEventListener("load", done, { once: true });
      });
    }

    /* Tall number bar — full SVG banner (zones 3–7) or number + name plates (1–2) */
    bar.innerHTML = "";
    bar.setAttribute("aria-hidden", "false");

    if (d.banner) {
      bar.style.background = "transparent";
      bar.classList.add("detail__bar--banner");
      const bannerImg = document.createElement("img");
      bannerImg.className = "detail__bar-banner-img";
      bannerImg.src = d.banner;
      bannerImg.alt = `${zone.name.en} — ${zone.id}`;
      bannerImg.draggable = false;
      bar.appendChild(bannerImg);
    } else {
      bar.style.background = zone.color;
      bar.classList.remove("detail__bar--banner");

      if (d.number) {
        const numImg = document.createElement("img");
        numImg.className = "detail__bar-num-img";
        numImg.src = d.number;
        numImg.alt = "";
        numImg.draggable = false;
        bar.appendChild(numImg);
      } else {
        const num = document.createElement("div");
        num.className = "detail__bar-num-text";
        num.textContent = String(zone.id);
        bar.appendChild(num);
      }

      if (d.verticalName) {
        const nameImg = document.createElement("img");
        nameImg.className = "detail__bar-name-img";
        nameImg.src = d.verticalName;
        nameImg.alt = zone.name.en || "";
        nameImg.draggable = false;
        bar.appendChild(nameImg);
      } else {
        const name = document.createElement("div");
        name.className = "detail__bar-name-text";
        const enName = (zone.name.en || "").trim();
        const parts = enName.split(/\s+/);
        if (
          parts.length >= 2 &&
          parts[parts.length - 1].toUpperCase() === "LAKE"
        ) {
          const main = document.createElement("span");
          main.className = "detail__bar-name-main";
          main.textContent = parts.slice(0, -1).join(" ");
          const sub = document.createElement("span");
          sub.className = "detail__bar-name-sub";
          sub.textContent = "LAKE";
          name.appendChild(main);
          name.appendChild(sub);
        } else {
          const main = document.createElement("span");
          main.className = "detail__bar-name-main";
          main.textContent = enName;
          name.appendChild(main);
        }
        bar.appendChild(name);
      }
    }

    media.innerHTML = "";
    const photos =
      d.photos && d.photos.length
        ? d.photos
        : d.photo
          ? [d.photo]
          : d.slide
            ? [d.slide]
            : [];

    if (photos.length > 1) {
      media.appendChild(buildGallery(photos, zone));
    } else if (photos.length === 1) {
      const photo = document.createElement("img");
      photo.src = photos[0];
      photo.alt = `${zone.name.en} — ${zone.name.ar}`;
      photo.loading = "eager";
      photo.addEventListener("click", () =>
        openLightbox(photos, 0, zone.name.en)
      );
      media.appendChild(photo);
    }

    renderZoneNav(zone.id);

    detail.classList.add("is-open");
    detail.setAttribute("aria-hidden", "false");
    backBtn.hidden = false;
    backBtn.classList.add("is-visible");
    backBtn.focus();
  }

  function buildGallery(photos, zone) {
    let index = 0;
    const root = document.createElement("div");
    root.className = "gallery gallery--vertical";
    root.setAttribute("role", "region");
    root.setAttribute(
      "aria-label",
      lang === "ar" ? `معرض ${zone.name.ar}` : `${zone.name.en} gallery`
    );
    root.tabIndex = 0;

    const stage = document.createElement("div");
    stage.className = "gallery__stage";

    const cards = [];
    photos.forEach((src, i) => {
      const card = document.createElement("div");
      card.className = "gallery__card";
      card.dataset.index = String(i);
      const img = document.createElement("img");
      img.dataset.src = src;
      img.alt = `${zone.name.en} ${i + 1}`;
      img.width = 1920;
      img.height = 824;
      img.decoding = "async";
      img.draggable = false;
      card.appendChild(img);
      stage.appendChild(card);
      cards.push(card);
    });

    function ensureImage(i) {
      const img = cards[i]?.querySelector("img");
      if (!img || img.src) return;
      const src = img.dataset.src;
      if (!src) return;
      img.src = src;
    }

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "gallery__nav gallery__nav--up";
    prev.setAttribute("aria-label", lang === "ar" ? "السابق" : "Previous");
    prev.textContent = "‹";

    const next = document.createElement("button");
    next.type = "button";
    next.className = "gallery__nav gallery__nav--down";
    next.setAttribute("aria-label", lang === "ar" ? "التالي" : "Next");
    next.textContent = "›";

    const counter = document.createElement("div");
    counter.className = "gallery__counter";

    const n = photos.length;
    const peek = Math.min(2, Math.max(1, Math.floor((n - 1) / 2)));

    function circularOffset(i) {
      let raw = i - index;
      if (raw > n / 2) raw -= n;
      if (raw < -n / 2) raw += n;
      return raw;
    }

    function sync() {
      cards.forEach((card, i) => {
        const offset = circularOffset(i);
        const abs = Math.abs(offset);
        const scale = offset === 0 ? 1 : Math.max(0.86, 1 - abs * 0.04);
        /* Negative = above, positive = below the color front image */
        const y = offset * 72;
        card.style.transform = `translate(-50%, calc(-50% + ${y}px)) scale(${scale})`;
        card.style.zIndex = String(300 - abs);
        card.classList.toggle("is-active", offset === 0);
        card.classList.toggle("is-behind", offset !== 0);
        card.classList.toggle("is-above", offset < 0);
        card.classList.toggle("is-below", offset > 0);

        /* Only fetch images near the front card */
        if (abs <= peek + 1) ensureImage(i);

        if (abs > peek) {
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
          card.style.visibility = "hidden";
        } else if (offset === 0) {
          card.style.visibility = "visible";
          card.style.filter = "none";
          card.style.opacity = "1";
          card.style.pointerEvents = "auto";
        } else {
          card.style.visibility = "visible";
          card.style.filter = "grayscale(1) brightness(1.6) contrast(0.88)";
          card.style.opacity = String(Math.max(0.35, 0.78 - abs * 0.18));
          card.style.pointerEvents = "none";
        }
      });
      counter.textContent = `${index + 1} / ${n}`;
      prev.disabled = false;
      next.disabled = false;
    }

    function goTo(i) {
      index = ((i % n) + n) % n;
      sync();
    }

    prev.addEventListener("click", () => goTo(index - 1));
    next.addEventListener("click", () => goTo(index + 1));

    // Vertical wheel — up = previous (from top), down = next (from bottom)
    let wheelLock = false;
    stage.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (wheelLock) return;
        if (Math.abs(e.deltaY) < 8) return;
        wheelLock = true;
        goTo(e.deltaY > 0 ? index + 1 : index - 1);
        setTimeout(() => {
          wheelLock = false;
        }, 420);
      },
      { passive: false }
    );

    // Vertical swipe + tap to open fullscreen
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let deltaY = 0;
    let dragging = false;
    let openedByTap = false;

    function openActivePhoto() {
      openLightbox(photos, index, zone.name.en);
    }

    stage.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button != null && e.button !== 0) return;
        dragging = true;
        openedByTap = false;
        startX = e.clientX;
        startY = e.clientY;
        deltaX = 0;
        deltaY = 0;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add("is-dragging");
      },
      { passive: true }
    );

    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      deltaY = e.clientY - startY;
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      const absY = Math.abs(deltaY);
      const absX = Math.abs(deltaX);
      if (absY > 48 && absY >= absX) {
        goTo(deltaY < 0 ? index + 1 : index - 1);
        return;
      }
      /* Tap / light press → fullscreen */
      if (absY <= 48 && absX <= 48) {
        openedByTap = true;
        openActivePhoto();
      }
    }

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    /* Fallback click (some browsers / cached handlers) */
    stage.addEventListener("click", (e) => {
      if (openedByTap) {
        openedByTap = false;
        return;
      }
      if (e.target.closest(".gallery__nav")) return;
      openActivePhoto();
    });

    cards.forEach((card) => {
      card.addEventListener("dblclick", (e) => {
        e.preventDefault();
        openActivePhoto();
      });
    });

    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(index - 1);
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        goTo(index + 1);
      }
    });

    root.appendChild(stage);
    root.appendChild(prev);
    root.appendChild(next);
    root.appendChild(counter);
    sync();
    return root;
  }

  function closeZone() {
    closeLightbox();
    activeId = null;
    scene.classList.remove("is-detail");
    setActiveParcel(null);
    clearZoneFade();
    detail.classList.remove("is-open");
    detail.setAttribute("aria-hidden", "true");
    backBtn.classList.remove("is-visible");
    backBtn.hidden = true;
  }

  backBtn.addEventListener("click", closeZone);

  lightboxClose?.addEventListener("click", (e) => {
    e.stopPropagation();
    closeLightbox();
  });
  lightboxPrev?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });
  lightboxNext?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox__stage")) {
      closeLightbox();
    }
  });

  /* Horizontal swipe on lightbox image / thumbs area */
  let lbStartX = 0;
  let lbDeltaX = 0;
  let lbDragging = false;
  lightbox?.addEventListener(
    "pointerdown",
    (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.target.closest(".lightbox__close, .lightbox__nav, .lightbox__thumb"))
        return;
      lbDragging = true;
      lbStartX = e.clientX;
      lbDeltaX = 0;
    },
    { passive: true }
  );
  lightbox?.addEventListener(
    "pointermove",
    (e) => {
      if (!lbDragging) return;
      lbDeltaX = e.clientX - lbStartX;
    },
    { passive: true }
  );
  function endLightboxDrag() {
    if (!lbDragging) return;
    lbDragging = false;
    if (Math.abs(lbDeltaX) > 56) {
      /* Natural: swipe left → next in LTR feel; RTL flips visually via arrows */
      stepLightbox(lbDeltaX < 0 ? 1 : -1);
    }
  }
  lightbox?.addEventListener("pointerup", endLightboxDrag);
  lightbox?.addEventListener("pointercancel", endLightboxDrag);

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("is-open")) {
      if (e.key === "Escape" && activeId != null) closeZone();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepLightbox(-1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepLightbox(1);
    }
  });

  window.addEventListener("resize", () => {
    layoutCoverLayers();
    if (activeId != null) syncTitleWidths();
  });

  applyLanguage();
  clearHotspots();
  renderParcels();
})();
