/* ============================================================
   66. Međunarodni dječji festival Šibenik 2026 – script.js
   ============================================================ */

'use strict';

/* ── DOMContentLoaded ─────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  initNavigation();
  setActiveNavLink();
  initProgram();
  initPerformers();
  initForm();
  initCalendar();
  initCountUp();
  initFestivalMap();
  initGallery();
  initScrollReveal();
  initNavbarScroll();
  initDarkToggle();
});

/* ============================================================
   DARK MODE
   ============================================================ */
function initTheme() {
  var saved      = localStorage.getItem('mdf-theme');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'), false);
}

function applyTheme(theme, save) {
  document.documentElement.setAttribute('data-theme', theme);
  if (save !== false) localStorage.setItem('mdf-theme', theme);

  document.querySelectorAll('.dark-toggle').forEach(function (btn) {
    var icon  = btn.querySelector('.toggle-icon');
    var label = btn.querySelector('.toggle-label');
    var isDark = theme === 'dark';
    if (icon)  icon.textContent  = isDark ? '☀️' : '🌙';
    if (label) label.textContent = isDark ? 'Svjetlo' : 'Tamno';
    btn.setAttribute('aria-label', isDark ? 'Uključi svjetlu temu' : 'Uključi tamnu temu');
  });
}

function initDarkToggle() {
  document.querySelectorAll('.dark-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  });
}

/* ============================================================
   SCROLL REVEAL  (fade-up on scroll via IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;

  var selectors = [
    '.card',
    '.gallery-item',
    '.program-item',
    '.performer-card',
    '.section-header',
    '.stat-item',
    '.about-visual',
    '.about-content',
    '.map-legend-item',
    '.cta-section .container > *'
  ];

  var targets = document.querySelectorAll(selectors.join(','));
  if (!targets.length) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el) {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

/* ============================================================
   NAVBAR SCROLL  (compact navbar after scrolling down)
   ============================================================ */
function initNavbarScroll() {
  var navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ============================================================
   GALLERY / LIGHTBOX
   ============================================================ */
function initGallery() {
  var items   = Array.from(document.querySelectorAll('.gallery-item[data-index]'));
  var lb      = document.getElementById('lightbox');
  if (!items.length || !lb) return;

  var lbImg     = lb.querySelector('.lb-img');
  var lbCaption = lb.querySelector('.lb-caption');
  var lbClose   = lb.querySelector('.lb-close');
  var lbPrev    = lb.querySelector('.lb-prev');
  var lbNext    = lb.querySelector('.lb-next');
  var lbCounter = lb.querySelector('.lb-counter');
  var current   = 0;

  function show(index) {
    current = (index + items.length) % items.length;
    var item    = items[current];
    var fullSrc = item.dataset.src || item.querySelector('img').src;
    var caption = item.querySelector('figcaption').textContent;

    lbImg.classList.add('swapping');
    setTimeout(function () {
      lbImg.src         = fullSrc;
      lbImg.alt         = caption;
      lbCaption.textContent = caption;
      if (lbCounter) lbCounter.textContent = (current + 1) + ' / ' + items.length;
      lbImg.classList.remove('swapping');
    }, 150);
  }

  function openLightbox(index) {
    show(index);
    lb.removeAttribute('hidden');
    /* rAF ensures the transition fires after display */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { lb.classList.add('open'); });
    });
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { lb.setAttribute('hidden', ''); }, 300);
  }

  /* Click / keyboard on grid items */
  items.forEach(function (item) {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', 'Otvori fotografiju: ' + item.querySelector('figcaption').textContent);
    item.addEventListener('click', function () { openLightbox(Number(item.dataset.index)); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(Number(item.dataset.index));
      }
    });
  });

  /* Lightbox controls */
  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener( 'click', function () { show(current - 1); });
  lbNext.addEventListener( 'click', function () { show(current + 1); });
  lb.querySelector('.lb-overlay').addEventListener('click', closeLightbox);

  /* Keyboard navigation */
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if      (e.key === 'Escape')     closeLightbox();
    else if (e.key === 'ArrowLeft')  show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });

  /* Touch swipe support */
  var touchStartX = 0;
  lb.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend',   function (e) {
    var dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
  });
}

/* ============================================================
   LEAFLET MAP  (OpenStreetMap — besplatno, bez API ključa)
   ============================================================ */
function initFestivalMap() {
  var mapEl = document.getElementById('festival-map');
  if (!mapEl || typeof L === 'undefined') return;

  var map = L.map(mapEl, { scrollWheelZoom: false }).setView([43.7355, 15.8935], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  /* ── Festival venue markers ─────────────────── */
  var venues = [
    {
      pos:   [43.7367, 15.8965],
      color: '#c0392b',
      label: '1',
      title: 'Tvrđava sv. Mihovila',
      events: [
        'Bajka o zlatnoj ribici  (13.6, 19:00)',
        'Kazališne izvedbe — gostujuće trupe  (19.6, 18:30)',
        'International Puppet Theatre  (25.6, 19:30)',
        'Zajednički scenski finale  (27.6, 18:00)'
      ],
      note: 'Ulaz uz festival pristupnicu'
    },
    {
      pos:   [43.7349, 15.8908],
      color: '#1565c0',
      label: '2',
      title: 'Trg Republike Hrvatske',
      events: [
        'Svečano otvaranje festivala  (13.6, 17:00)',
        'Kazalište na otvorenom  (17.6, 19:00)',
        'Otvoreni mikrofon za mlade  (24.6, 17:00)',
        'Završnica festivala — svečana parada  (27.6, 15:00)'
      ],
      note: 'Slobodan ulaz'
    },
    {
      pos:   [43.7346, 15.8921],
      color: '#2e7d32',
      label: '3',
      title: 'Gradska knjižnica Šibenik',
      events: [
        'Literarne aktivnosti za djecu  (18.6, 11:00)',
        'Literarni program — susret s piscima  (21.6, 11:00)',
        'Sajam dječje knjige  (22.6, 10:00–18:00)'
      ],
      note: 'Besplatan ulaz za djecu'
    },
    {
      pos:   [43.7339, 15.8900],
      color: '#6a1b9a',
      label: '4',
      title: 'Kazalište Šibenik',
      events: [
        'Plesna predstava — Četiri godišnja doba  (20.6, 20:30)',
        'Glazbeno-scenski program  (24.6, 20:00)',
        'Glazbeni završni nastupi  (26.6, 20:30)',
        'Završni svečani koncert  (27.6, 21:00)'
      ],
      note: 'Ulaznice na blagajni kazališta'
    },
    {
      pos:   [43.7357, 15.8944],
      color: '#e65100',
      label: '5',
      title: 'Ulice Starog grada',
      events: [
        'Ulični glazbeni program  (14.6, 16:00–20:00)',
        'Ulična kazališna predstava — Klauni  (18.6, 18:00)',
        'Ulični program — žongleri i mađioničari  (22.6, 16:00–21:00)',
        'Svečana parada sudionika  (27.6, 15:00)'
      ],
      note: 'Slobodan ulaz'
    }
  ];

  venues.forEach(function (venue) {
    /* SVG drop-pin with colored body and numbered label */
    var svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44">',
      '<path d="M17 0C7.6 0 0 7.6 0 17c0 12.2 17 27 17 27s17-14.8 17-27C34 7.6 26.4 0 17 0z" fill="' + venue.color + '"/>',
      '<circle cx="17" cy="17" r="10" fill="rgba(0,0,0,.2)"/>',
      '<text x="17" y="22" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="#fff">' + venue.label + '</text>',
      '</svg>'
    ].join('');

    var icon = L.icon({
      iconUrl:     'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
      iconSize:    [34, 44],
      iconAnchor:  [17, 44],
      popupAnchor: [0, -44]
    });

    var listItems = venue.events
      .map(function (e) { return '<li>' + e + '</li>'; })
      .join('');

    var popupHtml = [
      '<div class="map-info-window">',
      '<h4>' + venue.title + '</h4>',
      '<ul>' + listItems + '</ul>',
      '<p class="info-meta">📍 ' + venue.note + '</p>',
      '</div>'
    ].join('');

    L.marker(venue.pos, { icon: icon, title: venue.title })
      .addTo(map)
      .bindPopup(popupHtml, { maxWidth: 240 });
  });
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function initNavigation() {
  const toggle  = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-links');
  if (!toggle || !navMenu) return;

  toggle.addEventListener('click', function () {
    const open = navMenu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  });

  // Close when clicking outside the nav
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navbar')) {
      navMenu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    }
  });

  // Close on link click (mobile)
  navMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      navMenu.classList.remove('open');
      toggle.classList.remove('open');
    });
  });
}

function setActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/* ============================================================
   COUNTER ANIMATION (stat numbers)
   ============================================================ */
function initCountUp() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '+';
      let   start  = 0;
      const step   = target / 50;
      const timer  = setInterval(function () {
        start += step;
        if (start >= target) {
          el.textContent = target + suffix;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(start) + suffix;
        }
      }, 20);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(function (c) { observer.observe(c); });
}

/* ============================================================
   PROGRAM FILTER  (program.html)
   ============================================================ */
function initProgram() {
  const selectCat  = document.getElementById('filterCat');
  const items      = document.querySelectorAll('.program-item');
  const noRes      = document.querySelector('.no-results');
  const dayBanner  = document.getElementById('programDayBanner');

  if (!items.length) return;

  let currentDay = '';

  const DAY_LABELS = {
    '13.6': '13. lipnja — subota',    '14.6': '14. lipnja — nedjelja',
    '15.6': '15. lipnja — ponedjeljak', '16.6': '16. lipnja — utorak',
    '17.6': '17. lipnja — srijeda',   '18.6': '18. lipnja — četvrtak',
    '19.6': '19. lipnja — petak',     '20.6': '20. lipnja — subota',
    '21.6': '21. lipnja — nedjelja',  '22.6': '22. lipnja — ponedjeljak',
    '23.6': '23. lipnja — utorak',    '24.6': '24. lipnja — srijeda',
    '25.6': '25. lipnja — četvrtak',  '26.6': '26. lipnja — petak',
    '27.6': '27. lipnja — subota'
  };

  // Inject "Prikaži više / Sakrij" toggle into every card description
  items.forEach(function (item) {
    var desc = item.querySelector('.prog-desc');
    if (!desc) return;
    var btn = document.createElement('button');
    btn.className = 'show-more-btn';
    btn.textContent = 'Prikaži više ▼';
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var expanded = desc.classList.toggle('expanded');
      btn.textContent = expanded ? 'Sakrij ▲' : 'Prikaži više ▼';
      btn.setAttribute('aria-expanded', String(expanded));
    });
    desc.after(btn);
  });

  function applyFilter() {
    var cat = selectCat ? selectCat.value : '';
    var visible = 0;

    items.forEach(function (item) {
      var matchDay = !currentDay || item.getAttribute('data-day') === currentDay;
      var matchCat = !cat || item.getAttribute('data-category') === cat;
      if (matchDay && matchCat) {
        item.style.display = '';
        visible++;
      } else {
        item.style.display = 'none';
      }
    });

    if (noRes) noRes.style.display = visible === 0 ? 'block' : 'none';

    // Update day banner
    if (dayBanner) {
      if (currentDay && DAY_LABELS[currentDay]) {
        dayBanner.textContent = '📅 ' + DAY_LABELS[currentDay];
        dayBanner.hidden = false;
      } else {
        dayBanner.hidden = true;
      }
    }
  }

  if (selectCat) selectCat.addEventListener('change', applyFilter);

  // Day buttons
  document.querySelectorAll('.filter-btn[data-day]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn[data-day]').forEach(function (b) {
        b.classList.remove('active');
      });
      this.classList.add('active');
      currentDay = this.getAttribute('data-day');
      applyFilter();
    });
  });

  // Reset button — show all days
  var resetBtn = document.getElementById('filterReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      currentDay = '';
      if (selectCat) selectCat.value = '';
      document.querySelectorAll('.filter-btn[data-day]').forEach(function (b) {
        b.classList.remove('active');
      });
      applyFilter();
    });
  }

  // Auto-select the first festival day on load
  var firstBtn = document.querySelector('.filter-btn[data-day="13.6"]');
  if (firstBtn) firstBtn.click();
}

/* ============================================================
   PERFORMER TOGGLE  (izvaci.html)
   ============================================================ */
function initPerformers() {
  document.querySelectorAll('.toggle-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = this.getAttribute('data-target');
      const details  = document.getElementById(targetId);
      if (!details) return;

      const isOpen = details.classList.toggle('open');
      this.classList.toggle('open', isOpen);
      this.textContent = isOpen ? '▲ Sakrij detalje' : '▼ Prikaži više';
      this.setAttribute('aria-expanded', isOpen);
    });
  });
}

/* ============================================================
   MULTI-STEP FORM  (prijava.html)
   ============================================================ */
const TOTAL_STEPS = 5;
let currentStep   = 1;

function initForm() {
  if (!document.querySelector('.form-step')) return;

  showStep(1);

  // Next buttons
  document.querySelectorAll('.btn-next').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (validateStep(currentStep)) {
        if (currentStep === TOTAL_STEPS - 1) buildReview();
        currentStep++;
        showStep(currentStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  // Prev buttons
  document.querySelectorAll('.btn-prev').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentStep--;
      showStep(currentStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Submit
  const submitBtn = document.querySelector('.btn-submit-form');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitForm);
  }

  // Radio option visual feedback
  document.querySelectorAll('.radio-opt input[type="radio"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      const name = this.name;
      document.querySelectorAll('input[name="' + name + '"]').forEach(function (r) {
        r.closest('.radio-opt').classList.remove('selected');
      });
      this.closest('.radio-opt').classList.add('selected');
    });
  });
}

/* Show/hide steps + update progress */
function showStep(step) {
  document.querySelectorAll('.form-step').forEach(function (el, i) {
    el.classList.toggle('active', i + 1 === step);
  });
  updateProgress(step);
}

function updateProgress(step) {
  const fill = document.getElementById('progressFill');
  if (fill) {
    const pct = ((step - 1) / (TOTAL_STEPS - 1)) * 100;
    fill.style.width = pct + '%';
  }

  document.querySelectorAll('.step-circle').forEach(function (circle, i) {
    const n = i + 1;
    circle.classList.remove('active', 'completed');
    if (n < step) {
      circle.classList.add('completed');
      circle.textContent = '✓';
    } else if (n === step) {
      circle.classList.add('active');
      circle.textContent = n;
    } else {
      circle.textContent = n;
    }
  });
}

/* Validate each step before proceeding */
function validateStep(step) {
  let ok = true;

  if (step === 1) {
    ['ime', 'email', 'drzava'].forEach(function (id) {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Err');
      if (!el) return;

      el.classList.remove('error');
      if (err) err.classList.remove('show');

      if (!el.value.trim()) {
        el.classList.add('error');
        if (err) { err.textContent = 'Ovo polje je obavezno.'; err.classList.add('show'); }
        ok = false;
      } else if (id === 'email' && !validEmail(el.value)) {
        el.classList.add('error');
        if (err) { err.textContent = 'Unesite ispravnu e-mail adresu.'; err.classList.add('show'); }
        ok = false;
      }
    });
  }

  if (step === 2) {
    const checked = document.querySelector('input[name="sudjelovanje"]:checked');
    const err     = document.getElementById('sudjelovanjeErr');
    if (!checked) {
      if (err) err.classList.add('show');
      ok = false;
    } else {
      if (err) err.classList.remove('show');
    }
  }

  if (step === 3) {
    const opis = document.getElementById('opis');
    const err  = document.getElementById('opisErr');
    if (opis && !opis.value.trim()) {
      opis.classList.add('error');
      if (err) { err.textContent = 'Opišite ukratko vaše sudjelovanje.'; err.classList.add('show'); }
      ok = false;
    } else if (opis && err) {
      opis.classList.remove('error');
      err.classList.remove('show');
    }
  }

  return ok;
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Build the review summary in step 5 */
function buildReview() {
  const box = document.getElementById('reviewContent');
  if (!box) return;

  function val(id) {
    const el = document.getElementById(id);
    return el ? (el.value.trim() || '–') : '–';
  }
  function radioLabel(name) {
    const el = document.querySelector('input[name="' + name + '"]:checked');
    if (!el) return '–';
    const lbl = el.closest('.radio-opt').querySelector('.opt-label');
    return lbl ? lbl.textContent.trim() : '–';
  }
  function selectText(id) {
    const el = document.getElementById(id);
    return el ? el.options[el.selectedIndex].text : '–';
  }

  box.innerHTML =
    '<div class="review-box">' +
      '<h4>Osobni podaci</h4>' +
      '<div class="review-row"><strong>Ime i prezime:</strong><span>' + val('ime') + '</span></div>' +
      '<div class="review-row"><strong>E-mail:</strong><span>' + val('email') + '</span></div>' +
      '<div class="review-row"><strong>Država:</strong><span>' + val('drzava') + '</span></div>' +
    '</div>' +
    '<div class="review-box">' +
      '<h4>Vrsta sudjelovanja</h4>' +
      '<div class="review-row"><strong>Odabrano:</strong><span>' + radioLabel('sudjelovanje') + '</span></div>' +
    '</div>' +
    '<div class="review-box">' +
      '<h4>Detalji prijave</h4>' +
      '<div class="review-row"><strong>Organizacija / grupa:</strong><span>' + val('organizacija') + '</span></div>' +
      '<div class="review-row"><strong>Kategorija programa:</strong><span>' + selectText('kategorija') + '</span></div>' +
      '<div class="review-row"><strong>Opis sudjelovanja:</strong><span>' + val('opis') + '</span></div>' +
    '</div>' +
    '<div class="review-box">' +
      '<h4>Dodatni zahtjevi</h4>' +
      '<div class="review-row"><strong>Posebni zahtjevi:</strong><span>' + val('zahtjevi') + '</span></div>' +
      '<div class="review-row"><strong>Tehnička oprema:</strong><span>' + val('oprema') + '</span></div>' +
    '</div>';
}

/* Submit form */
function submitForm() {
  const outer   = document.querySelector('.form-outer');
  const success = document.querySelector('.success-msg');
  if (outer)   outer.style.display   = 'none';
  if (success) success.classList.add('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   CALENDAR  (June 2026, festival 13–27.6.)
   ============================================================ */
function initCalendar() {
  const wrap = document.getElementById('festivalCalendar');
  if (!wrap) return;

  // June 1, 2026 is Monday (index 0 in Mon-first grid)
  const firstDayIndex = 0;
  const daysInJune    = 30;
  const dayNames      = ['pon', 'uto', 'sri', 'čet', 'pet', 'sub', 'ned'];

  // Determine today (for highlight)
  const now       = new Date();
  const isJune26  = now.getFullYear() === 2026 && now.getMonth() === 5;
  const todayDate = isJune26 ? now.getDate() : -1;

  let html = '<div class="calendar-title">Lipanj 2026</div>';
  html += '<div class="calendar-legend">' +
    '<div class="legend-item"><div class="legend-dot festival"></div> Dani festivala (13.–27.6.)</div>' +
    '<div class="legend-item"><div class="legend-dot other"></div> Ostalo</div>' +
  '</div>';
  html += '<div class="calendar-grid">';

  // Day name headers
  dayNames.forEach(function (d) {
    html += '<div class="cal-day-name">' + d + '</div>';
  });

  // Leading empty cells
  for (var e = 0; e < firstDayIndex; e++) {
    html += '<div class="cal-day empty"></div>';
  }

  // Day cells
  for (var d = 1; d <= daysInJune; d++) {
    const isFestival = d >= 13 && d <= 27;
    const isToday    = d === todayDate;
    let cls = 'cal-day ' + (isFestival ? 'festival' : 'other') + (isToday ? ' today' : '');
    const title = isFestival ? 'Festival: ' + d + '. lipnja 2026.' : '';
    html += '<div class="' + cls + '"' + (title ? ' title="' + title + '"' : '') + '>' + d + '</div>';
  }

  html += '</div>';
  wrap.innerHTML = html;
}
