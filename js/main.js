document.addEventListener('DOMContentLoaded', function () {

  // Navigacija - mobilni izbornik
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.nav-links');
  if (toggle && menu) {
    toggle.addEventListener('click', function () { menu.classList.toggle('open'); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.navbar')) menu.classList.remove('open'); });
  }

  // Aktivna veza u navigaciji
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) { if (a.getAttribute('href') === page) a.classList.add('active'); });

  // Kalendar
  var cal = document.getElementById('festivalCalendar');
  if (cal) {
    var h = '<div class="calendar-title">Lipanj 2026</div><div class="calendar-legend"><div class="legend-item"><div class="legend-dot festival"></div> Festival (13.-27.6.)</div><div class="legend-item"><div class="legend-dot other"></div> Ostalo</div></div><div class="calendar-grid">';
    ['pon', 'uto', 'sri', 'cet', 'pet', 'sub', 'ned'].forEach(function (d) { h += '<div class="cal-day-name">' + d + '</div>'; });
    for (var i = 1; i <= 30; i++) h += '<div class="cal-day ' + (i >= 13 && i <= 27 ? 'festival' : 'other') + '">' + i + '</div>';
    cal.innerHTML = h + '</div>';
  }

  // Karta
  var mapEl = document.getElementById('festival-map');
  if (mapEl && typeof L !== 'undefined') {
    var map = L.map(mapEl, { scrollWheelZoom: false }).setView([43.7355, 15.8935], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
    [[[43.7367, 15.8965], 'Tvrdava sv. Mihovila'], [[43.7349, 15.8908], 'Trg Republike'], [[43.7346, 15.8921], 'Gradska knjiznica'], [[43.7339, 15.8900], 'Kazaliste Sibenik'], [[43.7357, 15.8944], 'Ulice Starog grada']]
      .forEach(function (v) { L.marker(v[0]).addTo(map).bindPopup(v[1]); });
  }

  // Filter programa
  var items = document.querySelectorAll('.program-item'), currentDay = '';
  if (items.length) {
    function filter() {
      var cat = (document.getElementById('filterCat') || {}).value || '', vis = 0;
      items.forEach(function (it) { var ok = (!currentDay || it.dataset.day === currentDay) && (!cat || it.dataset.category === cat); it.style.display = ok ? '' : 'none'; if (ok) vis++; });
      var noR = document.querySelector('.no-results'); if (noR) noR.style.display = vis ? 'none' : 'block';
    }
    var sel = document.getElementById('filterCat');
    if (sel) sel.addEventListener('change', filter);
    document.querySelectorAll('.filter-btn[data-day]').forEach(function (btn) {
      btn.addEventListener('click', function () { document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); }); this.classList.add('active'); currentDay = this.dataset.day; filter(); });
    });
    var reset = document.getElementById('filterReset');
    if (reset) reset.addEventListener('click', function () { currentDay = ''; if (sel) sel.value = ''; document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); }); filter(); });
    var first = document.querySelector('.filter-btn[data-day="13.6"]'); if (first) first.click();
  }

  // Izvodaci - toggle detalja
  document.querySelectorAll('.toggle-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { var det = document.getElementById(this.dataset.target); if (det) { det.classList.toggle('open'); this.textContent = det.classList.contains('open') ? 'Sakrij' : 'Prikazi vise'; } });
  });

  // Forma - vise koraka
  var step = 1;
  if (document.querySelector('.form-step')) {
    function goTo(n) { document.querySelectorAll('.form-step').forEach(function (el, i) { el.classList.toggle('active', i + 1 === n); }); var fill = document.getElementById('progressFill'); if (fill) fill.style.width = ((n - 1) / 4 * 100) + '%'; }
    goTo(1);
    document.querySelectorAll('.btn-next').forEach(function (b) { b.addEventListener('click', function () { if (step < 5) { step++; goTo(step); scrollTo(0, 0); } }); });
    document.querySelectorAll('.btn-prev').forEach(function (b) { b.addEventListener('click', function () { if (step > 1) { step--; goTo(step); scrollTo(0, 0); } }); });
    var sub = document.querySelector('.btn-submit-form');
    if (sub) sub.addEventListener('click', function () { var o = document.querySelector('.form-outer'), s = document.querySelector('.success-msg'); if (o) o.style.display = 'none'; if (s) s.classList.add('show'); });
    document.querySelectorAll('.radio-opt input').forEach(function (r) { r.addEventListener('change', function () { document.querySelectorAll('input[name="' + this.name + '"]').forEach(function (x) { x.closest('.radio-opt').classList.remove('selected'); }); this.closest('.radio-opt').classList.add('selected'); }); });
  }

});
