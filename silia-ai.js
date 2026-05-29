/* ============================================================
   Silia AI — overlay layer (vanilla JS, no framework)
   Sits on top of the compiled React Data View without touching
   its source. Adds: a Silia AI toolbar button + floating panel,
   a real filter engine driven by the agent, a native-looking
   active-filter chip bar, and saved views persisted to
   localStorage and reusable from a "Vistas" dropdown.
   ============================================================ */
(function () {
  'use strict';

  var LS_KEY = 'silia-saved-views';
  var USER_NAME = 'Axel';

  /* ---------- tiny SVG icon helpers (lucide) ---------- */
  function svg(paths, size) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (size || 16) + '" height="' + (size || 16) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      paths + '</svg>';
  }
  var ICON = {
    sparkles: svg('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>'),
    x: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    send: svg('<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'),
    file: svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>', 14),
    type: svg('<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>', 14),
    calendar: svg('<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>', 14),
    link: svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', 14),
    list: svg('<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>', 14),
    layers: svg('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>', 16),
    trash: svg('<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', 16),
    chart: svg('<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h2"/><path d="M11 12h2"/><path d="M15 8h2"/>', 14),
    fileText: svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>', 14),
    save: svg('<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>', 14),
    upload: svg('<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>', 14),
    share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>', 14),
    corner: svg('<path d="M20 9v6a2 2 0 0 1-2 2H4"/><path d="m9 22-5-5 5-5"/>', 16),
    check: svg('<path d="M20 6 9 17l-5-5"/>', 14),
    table: svg('<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>', 16),
    restart: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>', 18),
    edit: svg('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>', 15),
    more: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    plus: svg('<path d="M5 12h14"/><path d="M12 5v14"/>', 15),
    siliaMark: '<svg width="18" height="20" viewBox="0 0 27 31" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.1284 9.31687V0C13.8143 0.241213 14.5112 0.506724 15.2141 0.796121C22.1803 3.66425 27.0963 7.79245 26.1943 10.0167C25.3436 12.1146 19.621 11.7695 13.1284 9.31687Z" fill="#21212F"/><path d="M13.1284 24.3646V15.0449C13.7736 15.2741 14.4282 15.5247 15.088 15.7964C22.0542 18.6646 26.9702 22.7928 26.0683 25.017C25.2231 27.1014 19.5689 26.7741 13.1284 24.3646Z" fill="#21212F"/><path d="M13.129 5.7857C6.65444 3.34802 0.955495 3.00908 0.106693 5.10231C-0.795247 7.32657 4.12078 11.4548 11.0869 14.3229C11.7749 14.6062 12.4572 14.8665 13.129 15.1037V7.52542V5.7857Z" fill="#21212F"/><path d="M13.129 20.7838C6.65444 18.3461 0.955495 18.0072 0.106693 20.1004C-0.795247 22.3247 4.12078 26.4529 11.0869 29.321C11.7749 29.6043 12.4572 29.8646 13.129 30.1018V20.7838Z" fill="#21212F"/></svg>'
  };

  var COLUMNS = [
    { key: 'fileReceived', label: 'File Received', type: 'file', icon: ICON.file },
    { key: 'name', label: 'Name', type: 'text', icon: ICON.type },
    { key: 'company', label: 'Company', type: 'text', icon: ICON.type },
    { key: 'fecha', label: 'Fecha', type: 'date', icon: ICON.calendar },
    { key: 'email', label: 'Email', type: 'link', icon: ICON.link },
    { key: 'tipoCamion', label: 'Tipo de Camión', type: 'select', icon: ICON.list },
    { key: 'from', label: 'From', type: 'text', icon: ICON.type },
    { key: 'createdAt', label: 'Created at', type: 'date', icon: ICON.calendar }
  ];
  function colByKey(k) { for (var i = 0; i < COLUMNS.length; i++) if (COLUMNS[i].key === k) return COLUMNS[i]; return null; }

  function norm(s) {
    return (s || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  /* ---------- state ---------- */
  var grid, rows = [], totalEl, chipbar, panel, conv, suggestionsEl, sendBtn, inputEl, viewsBtn, viewsMenu, aiBtn;
  var dash;                  // dashboard zone below the table
  var filters = [];          // [{col, op, value}]
  var widgets = [];          // [{id, type:'summary'|'chart', title, spec, width}]
  var widgetSeq = 0;
  var activeViewName = null; // name of the currently applied saved view, if any
  var viewDirty = false;     // current state diverges from the saved view
  var totalPrefix = 'Total Results '; // captured from the live UI (language-agnostic)

  /* ---------- data parsing from the live DOM ---------- */
  function parseRows() {
    rows = [];
    var kids = Array.prototype.slice.call(grid.children);
    // header block = first 10 children (row-index header + 8 col headers + add-col btn)
    // then groups of 10 cells per data row, until the nt-add-row button
    var cells = kids.filter(function (el) {
      return el.classList.contains('nt-cell');
    });
    // cells are in row-major order, 10 per row (index + 8 cols + trailing)
    for (var i = 0; i + 10 <= cells.length; i += 10) {
      var group = cells.slice(i, i + 10);
      var data = {};
      for (var c = 0; c < COLUMNS.length; c++) {
        var cell = group[c + 1]; // group[0] is row-index
        data[COLUMNS[c].key] = cell ? cell.textContent.trim() : '';
      }
      rows.push({ els: group, data: data });
    }
  }

  function distinct(key) {
    var seen = {}, out = [];
    rows.forEach(function (r) {
      var v = r.data[key];
      if (v && !seen[v]) { seen[v] = 1; out.push(v); }
    });
    return out;
  }

  /* ---------- filter engine (real row show/hide) ---------- */
  function rowMatches(r) {
    return filters.every(function (f) {
      var v = r.data[f.col] || '';
      if (f.op === 'contains') return norm(v).indexOf(norm(f.value)) !== -1;
      return norm(v) === norm(f.value); // eq
    });
  }

  function applyFilters() {
    var visible = 0;
    rows.forEach(function (r) {
      var ok = filters.length === 0 || rowMatches(r);
      r.els.forEach(function (el) { el.classList.toggle('sai-row-hidden', !ok); });
      if (ok) visible++;
    });
    if (totalEl) totalEl.textContent = totalPrefix + visible;
    renderChipbar();
    renderDash();
    return visible;
  }

  function addFilter(col, op, value) {
    // replace any existing filter on the same column for clarity
    filters = filters.filter(function (f) { return f.col !== col; });
    filters.push({ col: col, op: op || 'eq', value: value });
    markDirty();
    return applyFilters();
  }
  function clearFilters() {
    filters = [];
    activeViewName = null;
    viewDirty = false;
    applyFilters();
  }
  // "Default" view = the bare table: no filters, no widgets.
  function resetToDefault() {
    filters = [];
    widgets = [];
    activeViewName = null;
    viewDirty = false;
    applyFilters(); // triggers renderChipbar + renderDash
  }
  // any manual edit (new filter or widget) detaches us from the saved view
  function markDirty() {
    if (activeViewName) viewDirty = true;
    activeViewName = null;
  }

  /* ---------- active-filter chip bar (native look) ---------- */
  function renderChipbar() {
    if (!chipbar) return;
    chipbar.innerHTML = '';
    if (filters.length === 0) { chipbar.classList.remove('is-visible'); return; }
    chipbar.classList.add('is-visible');

    if (activeViewName) {
      var tag = document.createElement('span');
      tag.className = 'sai-chipbar__saved-tag';
      tag.innerHTML = ICON.layers + '<span>Vista: ' + escapeHtml(activeViewName) + '</span>';
      chipbar.appendChild(tag);
    }

    filters.forEach(function (f) {
      var col = colByKey(f.col);
      var chip = document.createElement('span');
      chip.className = 'sai-chip';
      var opLabel = f.op === 'contains' ? 'contiene ' : '';
      chip.innerHTML =
        '<span class="sai-chip__icon">' + col.icon + '</span>' +
        '<span class="sai-chip__col">' + escapeHtml(col.label) + '</span>' +
        '<span class="sai-chip__val">' + opLabel + '"' + escapeHtml(f.value) + '"</span>';
      var x = document.createElement('button');
      x.className = 'sai-chip__x';
      x.setAttribute('aria-label', 'Quitar filtro ' + col.label);
      x.innerHTML = ICON.x;
      x.onclick = function () {
        filters = filters.filter(function (g) { return g !== f; });
        activeViewName = null;
        applyFilters();
      };
      chip.appendChild(x);
      chipbar.appendChild(chip);
    });

    var spacer = document.createElement('span');
    spacer.className = 'sai-chipbar__spacer';
    chipbar.appendChild(spacer);

    var clear = document.createElement('button');
    clear.className = 'sai-chipbar__clear';
    clear.textContent = 'Limpiar todos los filtros';
    clear.onclick = clearFilters;
    chipbar.appendChild(clear);
  }

  function escapeHtml(s) {
    return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- saved views (localStorage) ---------- */
  function loadViews() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch (e) { return []; }
  }
  function storeViews(v) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) {}
  }
  function saveCurrentAsView(name) {
    var views = loadViews();
    var view = {
      id: 'v' + Date.now(),
      name: name,
      filters: filters.slice(),
      widgets: widgets.map(cloneWidget)
    };
    views.push(view);
    storeViews(views);
    refreshViewsButton();
    activeViewName = name;
    viewDirty = false;
    return view;
  }
  function cloneWidget(w) {
    return { id: w.id, type: w.type, title: w.title, width: w.width || null, spec: JSON.parse(JSON.stringify(w.spec)) };
  }
  function applyView(view) {
    filters = (view.filters || []).slice();
    widgets = (view.widgets || []).map(function (w) {
      var c = cloneWidget(w);
      c.id = 'w' + (++widgetSeq); // fresh ids for live DOM
      return c;
    });
    activeViewName = view.name;
    viewDirty = false;
    applyFilters(); // renderChipbar + renderDash
  }
  function deleteView(id) {
    storeViews(loadViews().filter(function (v) { return v.id !== id; }));
    refreshViewsButton();
    renderViewsMenu();
  }

  /* ============================================================
     DASHBOARD ZONE — widgets that Silia AI inserts BELOW the table.
     The table stays the source of truth; widgets stack under it so
     the user composes a personal dashboard ("vista"). Widgets are
     reorderable (drag), resizable (right edge) and removable (⋯ menu).
     Widgets live in JS state and are re-rendered on every SPA repaint;
     they only persist to localStorage when saved as a view.
     ============================================================ */

  // Keep the dash element mounted right after the "Total Results" line.
  function ensureDash() {
    if (dash && document.body.contains(dash)) return dash;
    dash = document.querySelector('.sai-dash');
    if (dash) return dash;
    dash = document.createElement('div');
    dash.className = 'sai-dash';
    var anchor = totalEl || document.querySelector('.nt-wrapper');
    if (!anchor || !anchor.parentNode) return null;
    anchor.parentNode.insertBefore(dash, anchor.nextSibling);
    return dash;
  }

  function renderDash() {
    if (!ensureDash()) return;
    dash.innerHTML = '';
    var hasState = widgets.length > 0 || filters.length > 0;
    if (!hasState) { dash.classList.remove('is-visible'); return; }
    dash.classList.add('is-visible');

    // --- view bar: current view name + save action ---
    var bar = document.createElement('div');
    bar.className = 'sai-dash__bar';
    var label = activeViewName ? activeViewName : 'Vista sin guardar';
    var meta = [];
    if (widgets.length) meta.push(widgets.length + ' widget' + (widgets.length === 1 ? '' : 's'));
    if (filters.length) meta.push(filters.length + ' filtro' + (filters.length === 1 ? '' : 's'));
    bar.innerHTML =
      '<span class="sai-dash__bar-icon">' + ICON.layers + '</span>' +
      '<span class="sai-dash__bar-name">' + escapeHtml(label) + '</span>' +
      (meta.length ? '<span class="sai-dash__bar-meta">' + meta.join(' · ') + '</span>' : '');

    var actions = document.createElement('div');
    actions.className = 'sai-dash__actions';

    var exportBtn = document.createElement('button');
    exportBtn.className = 'sai-dash__action';
    exportBtn.innerHTML = '<span class="sai-action__icon">' + ICON.upload + '</span>Exportar';
    exportBtn.onclick = function () {
      toast('Vista "' + (activeViewName || 'sin guardar') + '" exportada (demo)');
    };
    actions.appendChild(exportBtn);

    var shareBtn = document.createElement('button');
    shareBtn.className = 'sai-dash__action';
    shareBtn.innerHTML = '<span class="sai-action__icon">' + ICON.share + '</span>Compartir';
    shareBtn.onclick = function () {
      toast('Enlace de la vista copiado (demo)');
    };
    actions.appendChild(shareBtn);

    var saveBtn = document.createElement('button');
    saveBtn.className = 'sai-dash__save';
    saveBtn.innerHTML = '<span class="sai-action__icon">' + ICON.save + '</span>' +
      (activeViewName ? 'Guardar cambios' : 'Guardar como vista');
    saveBtn.onclick = function () { openDashSave(bar); };
    actions.appendChild(saveBtn);

    bar.appendChild(actions);
    dash.appendChild(bar);

    // --- widget grid ---
    if (widgets.length) {
      var gridEl = document.createElement('div');
      gridEl.className = 'sai-dash__grid';
      widgets.forEach(function (w) { gridEl.appendChild(buildWidgetNode(w)); });
      enableReorder(gridEl);
      dash.appendChild(gridEl);
    } else {
      var hint = document.createElement('div');
      hint.className = 'sai-dash__hint';
      hint.textContent = 'Filtros activos sobre la tabla. Pídele a Silia AI un resumen o una gráfica para insertarlos aquí como widgets.';
      dash.appendChild(hint);
    }
  }

  // inline "save as view" inside the dash bar
  function openDashSave(bar) {
    var form = document.createElement('div');
    form.className = 'sai-dash__saveform';
    var suggested = activeViewName || (filters.length ? describeFilters(filters).split(' · ')[0] : 'Mi vista');
    form.innerHTML = '<input type="text" placeholder="Nombre de la vista" />';
    var ok = document.createElement('button'); ok.className = 'sai-action sai-action--primary'; ok.textContent = 'Guardar';
    var cancel = document.createElement('button'); cancel.className = 'sai-action'; cancel.textContent = 'Cancelar';
    form.appendChild(ok); form.appendChild(cancel);
    bar.replaceWith(form);
    var input = form.querySelector('input'); input.value = suggested; input.focus(); input.select();
    function done() {
      var name = input.value.trim() || suggested;
      saveCurrentAsView(name);
      renderDash();
      toast('Vista "' + name + '" guardada');
    }
    ok.onclick = done;
    cancel.onclick = function () { renderDash(); };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') done(); if (e.key === 'Escape') renderDash(); });
  }

  // ---- one widget card ----
  function buildWidgetNode(w) {
    var el = document.createElement('div');
    el.className = 'sai-widget';
    el.setAttribute('data-id', w.id);
    el.setAttribute('draggable', 'true');
    if (w.width) el.style.width = w.width;
    var icon = w.type === 'chart' ? ICON.chart : ICON.fileText;
    el.innerHTML =
      '<div class="sai-widget__head">' +
        '<span class="sai-widget__icon">' + icon + '</span>' +
        '<span class="sai-widget__title">' + escapeHtml(w.title) + '</span>' +
        '<button class="sai-widget__menu" aria-label="Opciones del widget">' + ICON.more + '</button>' +
      '</div>' +
      '<div class="sai-widget__body">' + (w.type === 'chart' ? renderChartBody(w.spec) : renderSummaryBody(w.spec)) + '</div>' +
      '<span class="sai-widget__resize" aria-hidden="true"></span>';

    el.querySelector('.sai-widget__menu').onclick = function (e) {
      e.stopPropagation();
      openWidgetMenu(this, w);
    };
    enableResize(el, w);
    return el;
  }

  function renderSummaryBody(s) {
    return '' +
      '<div class="sai-stat-grid">' +
        '<div class="sai-stat"><div class="sai-stat__num">' + s.count + '</div><div class="sai-stat__label">Documentos</div></div>' +
        '<div class="sai-stat"><div class="sai-stat__num">' + s.companies + '</div><div class="sai-stat__label">Empresas distintas</div></div>' +
      '</div>' +
      '<div class="sai-stat" style="grid-column:1/-1"><div class="sai-stat__label">Rango de fechas</div>' +
        '<div style="font-weight:600;margin-top:2px">' + escapeHtml(s.range) + '</div></div>' +
      '<div style="font-size:13px;color:var(--silia-text-description)">Distribución por Tipo de Camión</div>' +
      renderBreakdown(s.byType, s.count);
  }
  function renderChartBody(s) {
    return renderBreakdown(s.byType, s.total);
  }

  // ---- widget ⋯ menu (Editar = no-op, Eliminar = remove) ----
  var widgetMenu;
  function openWidgetMenu(btn, w) {
    if (!widgetMenu) {
      widgetMenu = document.createElement('div');
      widgetMenu.className = 'sai-menu sai-wmenu';
      document.body.appendChild(widgetMenu);
      document.addEventListener('click', function (e) {
        if (widgetMenu.classList.contains('is-open') && !widgetMenu.contains(e.target)) {
          widgetMenu.classList.remove('is-open');
        }
      });
    }
    if (widgetMenu.classList.contains('is-open') && widgetMenu._for === w.id) {
      widgetMenu.classList.remove('is-open'); return;
    }
    widgetMenu._for = w.id;
    widgetMenu.innerHTML =
      '<button class="sai-menu__item" data-act="edit">' +
        '<span class="sai-menu__item-icon">' + ICON.edit + '</span>' +
        '<span class="sai-menu__item-body"><span class="sai-menu__item-name">Editar</span></span></button>' +
      '<button class="sai-menu__item" data-act="export">' +
        '<span class="sai-menu__item-icon">' + ICON.upload + '</span>' +
        '<span class="sai-menu__item-body"><span class="sai-menu__item-name">Exportar</span></span></button>' +
      '<div class="sai-menu__sep"></div>' +
      '<button class="sai-menu__item sai-menu__item--danger" data-act="del">' +
        '<span class="sai-menu__item-icon">' + ICON.trash + '</span>' +
        '<span class="sai-menu__item-body"><span class="sai-menu__item-name">Eliminar</span></span></button>';
    widgetMenu.querySelector('[data-act="edit"]').onclick = function () {
      widgetMenu.classList.remove('is-open'); // prototype: edit goes nowhere
    };
    widgetMenu.querySelector('[data-act="export"]').onclick = function () {
      widgetMenu.classList.remove('is-open');
      toast('Widget "' + w.title + '" exportado (demo)');
    };
    widgetMenu.querySelector('[data-act="del"]').onclick = function () {
      widgetMenu.classList.remove('is-open');
      removeWidget(w.id);
    };
    var r = btn.getBoundingClientRect();
    widgetMenu.style.top = (r.bottom + 6) + 'px';
    widgetMenu.style.left = Math.max(8, r.right - 160) + 'px';
    widgetMenu.classList.add('is-open');
  }

  function insertWidget(type, title, spec) {
    var w = { id: 'w' + (++widgetSeq), type: type, title: title, spec: spec, width: null };
    widgets.push(w);
    markDirty();
    renderDash();
    toast('Widget insertado en la vista');
    // bring the new widget into view
    var node = dash && dash.querySelector('[data-id="' + w.id + '"]');
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return w;
  }
  function removeWidget(id) {
    widgets = widgets.filter(function (w) { return w.id !== id; });
    markDirty();
    renderDash();
  }

  // ---- drag to reorder (side-by-side flow) ----
  function enableReorder(gridEl) {
    gridEl.addEventListener('dragstart', function (e) {
      var card = e.target.closest('.sai-widget');
      if (!card) return;
      card.classList.add('sai-widget--dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', card.getAttribute('data-id')); } catch (x) {}
    });
    gridEl.addEventListener('dragend', function (e) {
      var card = e.target.closest('.sai-widget');
      if (card) card.classList.remove('sai-widget--dragging');
      syncWidgetOrder(gridEl);
    });
    gridEl.addEventListener('dragover', function (e) {
      e.preventDefault();
      var dragging = gridEl.querySelector('.sai-widget--dragging');
      if (!dragging) return;
      var after = dragAfterElement(gridEl, e.clientX, e.clientY);
      if (after == null) gridEl.appendChild(dragging);
      else gridEl.insertBefore(dragging, after);
    });
  }
  function dragAfterElement(gridEl, x, y) {
    var cards = Array.prototype.slice.call(gridEl.querySelectorAll('.sai-widget:not(.sai-widget--dragging)'));
    var closest = null, closestDist = Infinity;
    cards.forEach(function (c) {
      var b = c.getBoundingClientRect();
      var cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      // prefer same row: weight vertical distance heavily
      var d = Math.abs(y - cy) * 2 + Math.abs(x - cx);
      if ((y < cy || (Math.abs(y - cy) < b.height / 2 && x < cx)) && d < closestDist) {
        closestDist = d; closest = c;
      }
    });
    return closest;
  }
  function syncWidgetOrder(gridEl) {
    var order = Array.prototype.slice.call(gridEl.querySelectorAll('.sai-widget'))
      .map(function (c) { return c.getAttribute('data-id'); });
    var prev = widgets.map(function (w) { return w.id; }).join(',');
    widgets.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
    if (widgets.map(function (w) { return w.id; }).join(',') !== prev) markDirty();
  }

  // ---- right-edge resize (horizontal) ----
  function enableResize(el, w) {
    var handle = el.querySelector('.sai-widget__resize');
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      el.setAttribute('draggable', 'false'); // don't start a reorder drag
      var startX = e.clientX;
      var startW = el.getBoundingClientRect().width;
      var maxW = el.parentNode.getBoundingClientRect().width;
      el.classList.add('sai-widget--resizing');
      function move(ev) {
        var nw = Math.max(260, Math.min(maxW, startW + (ev.clientX - startX)));
        el.style.width = nw + 'px';
        w.width = nw + 'px';
      }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        el.classList.remove('sai-widget--resizing');
        el.setAttribute('draggable', 'true');
        markDirty();
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  }

  /* ---------- toolbar injection ---------- */
  // Locate the toolbar button group by DOM structure (language-agnostic):
  // the table is preceded by a flex row whose last element child is the
  // group holding the Filters / Configure / Settings buttons.
  function findToolbarGroup() {
    var ntWrapper = document.querySelector('.nt-wrapper');
    if (!ntWrapper) return null;
    var row = ntWrapper.previousElementSibling;
    while (row && row.classList && row.classList.contains('sai-chipbar')) {
      row = row.previousElementSibling; // skip our own injected chip bar
    }
    if (!row) return null;
    var last = row.children[row.children.length - 1];
    if (last && last.querySelector && last.querySelector('.ant-btn')) return last;
    var anyBtn = row.querySelector('.ant-btn');
    return anyBtn ? anyBtn.parentElement : null;
  }

  function injectToolbar() {
    var group = findToolbarGroup();
    if (!group) return false;
    if (group.querySelector('.sai-ai-btn')) return true;

    // Vistas dropdown button (leftmost of the group)
    viewsBtn = document.createElement('button');
    viewsBtn.type = 'button';
    viewsBtn.className = 'sai-toolbar-btn sai-views-btn';
    viewsBtn.onclick = function (e) { e.stopPropagation(); toggleViewsMenu(); };
    group.insertBefore(viewsBtn, group.firstChild);
    refreshViewsButton();

    // Silia AI button (rightmost)
    aiBtn = document.createElement('button');
    aiBtn.type = 'button';
    aiBtn.className = 'sai-toolbar-btn sai-ai-btn';
    aiBtn.innerHTML = '<span class="sai-spark">' + ICON.sparkles + '</span><span>Silia AI</span>';
    aiBtn.onclick = togglePanel;
    group.appendChild(aiBtn);
    return true;
  }

  function refreshViewsButton() {
    if (!viewsBtn) return;
    var n = loadViews().length;
    viewsBtn.innerHTML = ICON.layers + '<span>Vistas</span>' +
      (n ? '<span class="sai-views-btn__badge">' + n + '</span>' : '');
  }

  /* ---------- Vistas dropdown menu ---------- */
  function toggleViewsMenu() {
    if (!viewsMenu) {
      viewsMenu = document.createElement('div');
      viewsMenu.className = 'sai-menu';
      document.body.appendChild(viewsMenu);
      document.addEventListener('click', function (e) {
        if (viewsMenu.classList.contains('is-open') && !viewsMenu.contains(e.target) && e.target !== viewsBtn) {
          viewsMenu.classList.remove('is-open');
        }
      });
    }
    if (viewsMenu.classList.contains('is-open')) { viewsMenu.classList.remove('is-open'); return; }
    renderViewsMenu();
    var r = viewsBtn.getBoundingClientRect();
    viewsMenu.style.top = (r.bottom + 8) + 'px';
    viewsMenu.style.left = r.left + 'px';
    viewsMenu.classList.add('is-open');
  }

  function renderViewsMenu() {
    var views = loadViews();
    var html = '<div class="sai-menu__title">Vistas guardadas</div>';
    html += '<button class="sai-menu__item" data-reset="1">' +
      '<span class="sai-menu__item-icon">' + ICON.table + '</span>' +
      '<span class="sai-menu__item-body"><span class="sai-menu__item-name">Default (solo tabla)</span>' +
      '<span class="sai-menu__item-meta">Sin filtros ni widgets</span></span></button>';
    if (views.length) {
      html += '<div class="sai-menu__sep"></div>';
      views.forEach(function (v) {
        var meta = describeView(v);
        html += '<button class="sai-menu__item" data-id="' + v.id + '">' +
          '<span class="sai-menu__item-icon">' + ICON.layers + '</span>' +
          '<span class="sai-menu__item-body"><span class="sai-menu__item-name">' + escapeHtml(v.name) + '</span>' +
          '<span class="sai-menu__item-meta">' + escapeHtml(meta) + '</span></span>' +
          '<span class="sai-menu__item-del" data-del="' + v.id + '">' + ICON.trash + '</span></button>';
      });
    } else {
      html += '<div class="sai-menu__empty">Aún no tienes vistas. Pídele a Silia AI que cree una.</div>';
    }
    viewsMenu.innerHTML = html;

    viewsMenu.querySelectorAll('.sai-menu__item').forEach(function (item) {
      item.onclick = function (e) {
        if (e.target.closest('[data-del]')) return;
        viewsMenu.classList.remove('is-open');
        if (item.getAttribute('data-reset')) { resetToDefault(); toast('Vista Default aplicada'); return; }
        var id = item.getAttribute('data-id');
        var v = loadViews().filter(function (x) { return x.id === id; })[0];
        if (v) { applyView(v); toast('Vista "' + v.name + '" aplicada'); }
      };
    });
    viewsMenu.querySelectorAll('[data-del]').forEach(function (del) {
      del.onclick = function (e) { e.stopPropagation(); deleteView(del.getAttribute('data-del')); };
    });
  }

  function describeFilters(fs) {
    return fs.map(function (f) {
      var col = colByKey(f.col);
      return col.label + (f.op === 'contains' ? ' contiene ' : ': ') + f.value;
    }).join(' · ');
  }
  function describeView(v) {
    var parts = [];
    var nw = (v.widgets || []).length;
    if (nw) parts.push(nw + ' widget' + (nw === 1 ? '' : 's'));
    if ((v.filters || []).length) parts.push(describeFilters(v.filters));
    return parts.length ? parts.join(' · ') : 'Sin filtros ni widgets';
  }

  /* ---------- floating panel ---------- */
  function buildPanel() {
    panel = document.createElement('aside');
    panel.className = 'sai-panel';
    panel.innerHTML =
      '<div class="sai-panel__header">' +
        '<span class="sai-panel__brand">' + ICON.siliaMark + '</span>' +
        '<span class="sai-panel__title">Silia AI</span>' +
        '<button class="sai-icon-btn sai-restart" aria-label="Reiniciar conversación" title="Reiniciar conversación">' + ICON.restart + '</button>' +
        '<button class="sai-icon-btn sai-close" aria-label="Cerrar">' + ICON.x + '</button>' +
      '</div>' +
      '<div class="sai-conv"></div>' +
      '<div class="sai-suggestions"></div>' +
      '<div class="sai-composer">' +
        '<div class="sai-composer__box">' +
          '<textarea class="sai-composer__input" rows="1" placeholder="¿Cómo te puedo ayudar hoy?"></textarea>' +
          '<button class="sai-send" aria-label="Enviar">' + ICON.send + '</button>' +
        '</div>' +
        '<div class="sai-disclaimer">Silia AI puede cometer errores. Es importante validar los resultados obtenidos.</div>' +
      '</div>';
    document.body.appendChild(panel);

    conv = panel.querySelector('.sai-conv');
    suggestionsEl = panel.querySelector('.sai-suggestions');
    sendBtn = panel.querySelector('.sai-send');
    inputEl = panel.querySelector('.sai-composer__input');

    panel.querySelector('.sai-close').onclick = closePanel;
    panel.querySelector('.sai-restart').onclick = restartConversation;
    sendBtn.onclick = function () { submitInput(); };
    inputEl.addEventListener('input', function () {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
      sendBtn.disabled = !inputEl.value.trim();
    });
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitInput(); }
    });
    sendBtn.disabled = true;

    renderWelcome();
  }

  function renderWelcome() {
    conv.innerHTML =
      '<div class="sai-welcome">' +
        '<div class="sai-welcome__mark">' + ICON.siliaMark.replace('width="18" height="20"', 'width="44" height="48"') + '</div>' +
        '<div class="sai-welcome__hi">Bienvenido de nuevo, ' + USER_NAME + '</div>' +
        '<div class="sai-welcome__sub">Pregúntame sobre los documentos de esta tabla. Puedo filtrarlos, resumirlos o graficarlos sin que salgas de aquí.</div>' +
      '</div>';
    suggestionsEl.innerHTML = '';
    [
      { label: 'Elabora un resumen de los datos', fn: flowSummary },
      { label: 'Ayúdame a crear una nueva vista', fn: flowCreateView },
      { label: 'Quiero crear una gráfica de barras', fn: flowChart }
    ].forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'sai-suggestion';
      b.innerHTML = '<span class="sai-suggestion__icon">' + ICON.corner + '</span><span>' + s.label + '</span>';
      b.onclick = function () { pushUser(s.label); s.fn(); };
      suggestionsEl.appendChild(b);
    });
  }

  function clearWelcome() {
    var w = conv.querySelector('.sai-welcome');
    if (w) w.remove();
    suggestionsEl.innerHTML = '';
  }

  /* Reset only the chat thread back to the welcome screen. Filters and
     saved views are outputs that live on the table, so we leave them intact. */
  function restartConversation() {
    if (inputEl) {
      inputEl.value = '';
      inputEl.style.height = 'auto';
    }
    if (sendBtn) sendBtn.disabled = true;
    renderWelcome();
    if (inputEl) inputEl.focus();
  }

  function togglePanel() { document.body.classList.contains('sai-panel-open') ? closePanel() : openPanel(); }
  function openPanel() {
    document.body.classList.add('sai-panel-open');
    panel.classList.add('is-open');
    aiBtn.classList.add('is-active');
    setTimeout(function () { inputEl && inputEl.focus(); }, 280);
  }
  function closePanel() {
    document.body.classList.remove('sai-panel-open');
    panel.classList.remove('is-open');
    aiBtn.classList.remove('is-active');
  }

  /* ---------- conversation primitives ---------- */
  function scrollConv() { conv.scrollTop = conv.scrollHeight; }
  function pushUser(text) {
    clearWelcome();
    var m = document.createElement('div');
    m.className = 'sai-msg sai-msg--user';
    m.innerHTML = '<div class="sai-msg__bubble">' + escapeHtml(text) + '</div>';
    conv.appendChild(m); scrollConv();
  }
  function pushAi(html) {
    var m = document.createElement('div');
    m.className = 'sai-msg sai-msg--ai';
    m.innerHTML = '<span class="sai-msg__avatar">' + ICON.siliaMark + '</span><div class="sai-msg__bubble">' + html + '</div>';
    conv.appendChild(m); scrollConv();
    return m;
  }
  function pushNode(node) { conv.appendChild(node); scrollConv(); return node; }
  function thinking(cb) {
    var m = document.createElement('div');
    m.className = 'sai-msg sai-msg--ai';
    m.innerHTML = '<span class="sai-msg__avatar">' + ICON.siliaMark + '</span>' +
      '<div class="sai-msg__bubble"><span class="sai-typing"><span></span><span></span><span></span></span></div>';
    conv.appendChild(m); scrollConv();
    setTimeout(function () { m.remove(); cb(); }, 650);
  }

  function submitInput() {
    var text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = ''; inputEl.style.height = 'auto'; sendBtn.disabled = true;
    pushUser(text);
    routeIntent(text);
  }

  /* ---------- intent routing for free text ---------- */
  function routeIntent(text) {
    var n = norm(text);
    if (/resumen|resume|summary/.test(n)) return flowSummary();
    if (/grafic|barras|chart|grafica/.test(n)) return flowChart();

    // detect a Tipo de Camión value
    var tipos = distinct('tipoCamion');
    for (var i = 0; i < tipos.length; i++) {
      var t = norm(tipos[i]);
      if (n.indexOf(t) !== -1 || (t.indexOf('furgon') !== -1 && n.indexOf('furgon') !== -1) ||
          (t.indexOf('pesado') !== -1 && n.indexOf('pesado') !== -1) ||
          (t.indexOf('mediano') !== -1 && n.indexOf('mediano') !== -1) ||
          (t.indexOf('liviano') !== -1 && n.indexOf('liviano') !== -1)) {
        return applyAndConfirm('tipoCamion', 'eq', tipos[i]);
      }
    }
    // email .com
    if (n.indexOf('.com') !== -1 || /correo|email|mail/.test(n)) {
      return applyAndConfirm('email', 'contains', '.com');
    }
    // company match
    var comps = distinct('company');
    for (var c = 0; c < comps.length; c++) {
      if (n.indexOf(norm(comps[c])) !== -1) return applyAndConfirm('company', 'eq', comps[c]);
    }
    if (/vista|guard/.test(n)) return flowCreateView();

    thinking(function () {
      pushAi('Puedo ayudarte a <b>filtrar</b>, <b>resumir</b> o <b>graficar</b> los documentos de esta tabla. Por ejemplo: "muéstrame solo los Camión Pesado" o "resume los datos".');
    });
  }

  // Filter-only result: no widget. The filter shows on the table using the
  // native-style chip bar (same components as the original Filters), so it
  // looks exactly as if applied manually.
  function applyAndConfirm(col, op, value) {
    thinking(function () {
      var n = addFilter(col, op, value);
      var c = colByKey(col);
      pushAi('Listo — apliqué el filtro <b>' + escapeHtml(c.label) + (op === 'contains' ? ' contiene ' : ' = ') +
        escapeHtml(value) + '</b> sobre la tabla. <b>' + n + '</b> resultado' + (n === 1 ? '' : 's') + '. ' +
        'Puedes guardarlo como vista desde la barra bajo la tabla, o pedirme un resumen o gráfica para insertarlos como widgets.');
    });
  }

  /* ---------- FLOW: summary ---------- */
  function flowSummary() {
    thinking(function () {
      var src = visibleRows();
      var spec = {
        count: src.length,
        companies: distinctIn(src, 'company').length,
        range: dateRange(src),
        byType: countBy(src, 'tipoCamion'),
        filtered: filters.length > 0
      };
      var title = 'Resumen de documentos' + (spec.filtered ? ' (filtrados)' : '');
      var card = document.createElement('div'); card.className = 'sai-card';
      card.innerHTML =
        '<div class="sai-card__head"><span class="sai-card__head-icon">' + ICON.fileText + '</span>' + title + '</div>' +
        '<div class="sai-card__body">' + renderSummaryBody(spec) + '</div>';
      appendInsert(card, 'summary', title, spec);
      pushAi('Aquí tienes un resumen de los ' + spec.count + ' documentos' + (spec.filtered ? ' que coinciden con tus filtros' : ' de la tabla') + ':');
      pushNode(card);
    });
  }

  /* ---------- FLOW: create view ---------- */
  function flowCreateView() {
    thinking(function () {
      pushAi('Con gusto. ¿Sobre qué quieres filtrar la vista? Elige una opción o descríbela tú mismo:');
      var wrap = document.createElement('div'); wrap.className = 'sai-quickreplies';
      var opts = [];
      distinct('tipoCamion').forEach(function (v) { opts.push({ label: v, col: 'tipoCamion', op: 'eq', value: v }); });
      opts.push({ label: 'Correos .com', col: 'email', op: 'contains', value: '.com' });
      opts.forEach(function (o) {
        var b = document.createElement('button'); b.className = 'sai-quick'; b.textContent = o.label;
        b.onclick = function () {
          pushUser('Filtrar por ' + o.label);
          wrap.remove();
          applyAndConfirm(o.col, o.op, o.value);
        };
        wrap.appendChild(b);
      });
      pushNode(wrap);
    });
  }

  /* ---------- FLOW: bar chart ---------- */
  function flowChart() {
    thinking(function () {
      var src = visibleRows();
      var spec = { byType: countBy(src, 'tipoCamion'), total: src.length, filtered: filters.length > 0 };
      var title = 'Documentos por Tipo de Camión';
      var card = document.createElement('div'); card.className = 'sai-card';
      card.innerHTML =
        '<div class="sai-card__head"><span class="sai-card__head-icon">' + ICON.chart + '</span>' + title + '</div>' +
        '<div class="sai-card__body">' + renderChartBody(spec) + '</div>';
      appendInsert(card, 'chart', title, spec);
      pushAi('Generé una gráfica de barras con la distribución por Tipo de Camión:');
      pushNode(card);
    });
  }

  /* ---------- chat-card action: insert widget into the view ---------- */
  function appendInsert(card, type, title, spec) {
    var bar = document.createElement('div'); bar.className = 'sai-card__actions';
    var btn = document.createElement('button');
    btn.className = 'sai-action sai-action--primary sai-insert';
    btn.innerHTML = '<span class="sai-action__icon">' + ICON.plus + '</span>Insertar en la vista';
    btn.onclick = function () {
      insertWidget(type, title, JSON.parse(JSON.stringify(spec)));
      btn.disabled = true;
      btn.classList.add('is-done');
      btn.innerHTML = '<span class="sai-action__icon">' + ICON.check + '</span>Insertado en la vista';
    };
    bar.appendChild(btn);
    card.appendChild(bar);
  }

  /* ---------- analytics helpers ---------- */
  function visibleRows() { return filters.length ? rows.filter(rowMatches) : rows.slice(); }
  function countBy(src, key) {
    var map = {};
    src.forEach(function (r) { var v = r.data[key] || '—'; map[v] = (map[v] || 0) + 1; });
    return map;
  }
  function distinctIn(src, key) {
    var seen = {}, out = [];
    src.forEach(function (r) { var v = r.data[key]; if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
    return out;
  }
  // Per-bar palette pulled from the native --silia-* tokens (and close kin),
  // so the chart reads as one palette with the rest of the UI.
  var BAR_COLORS = [
    '#e3f571', // lime
    '#cdbbff', // purple4
    '#f9c5e0', // accent-bd (soft pink)
    '#67e8f9', // info-bd (cyan)
    '#a493d9', // purple5
    '#f5d0fe'  // accent-bd alt (light magenta)
  ];
  function renderBreakdown(map, total) {
    var keys = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
    var max = Math.max.apply(null, keys.map(function (k) { return map[k]; }).concat([1]));
    var html = '<div class="sai-breakdown">';
    keys.forEach(function (k, i) {
      var pct = Math.round((map[k] / max) * 100);
      var color = BAR_COLORS[i % BAR_COLORS.length];
      html += '<div class="sai-breakdown__row">' +
        '<span class="sai-breakdown__label" title="' + escapeHtml(k) + '">' + escapeHtml(k) + '</span>' +
        '<span class="sai-breakdown__track"><span class="sai-breakdown__fill" style="width:' + pct + '%;background:' + color + '"></span></span>' +
        '<span class="sai-breakdown__val">' + map[k] + '</span></div>';
    });
    html += '</div>';
    return html;
  }
  function parseFecha(s) {
    var m = (s || '').match(/(\d{2})\/(\d{2})\/(\d{2})/);
    if (!m) return null;
    return new Date(2000 + (+m[3]), (+m[2]) - 1, +m[1]);
  }
  function dateRange(src) {
    var ds = src.map(function (r) { return parseFecha(r.data.fecha); }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!ds.length) return '—';
    function fmt(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + String(d.getFullYear()).slice(-2); }
    return fmt(ds[0]) + ' → ' + fmt(ds[ds.length - 1]);
  }

  /* ---------- toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'sai-toast'; document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<span style="display:inline-flex;color:var(--silia-lime)">' + ICON.check + '</span>' + escapeHtml(msg);
    toastEl.classList.add('is-visible');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2400);
  }

  /* ---------- boot ---------- */
  function findTotalEl() {
    var divs = document.querySelectorAll('main div');
    for (var i = 0; i < divs.length; i++) {
      var tx = divs[i].textContent.trim();
      if (/^Total\b.*\d+$/.test(tx) && divs[i].children.length === 0) {
        totalPrefix = tx.replace(/\d+\s*$/, ''); // keep "Total de resultados " or "Total Results "
        return divs[i];
      }
    }
    return null;
  }

  // init() is idempotent and re-runnable: it (re)injects the overlay onto
  // whatever Data View table is currently mounted. Because the app is a SPA,
  // the table can appear/disappear as the user navigates, so we keep watching.
  function init() {
    grid = document.querySelector('.nt-grid');
    if (!grid) return false;
    parseRows();
    if (!rows.length) return false;

    // chip bar between toolbar row and table (recreate if React replaced the DOM)
    var ntWrapper = document.querySelector('.nt-wrapper');
    chipbar = document.querySelector('.sai-chipbar');
    if (ntWrapper && !chipbar) {
      chipbar = document.createElement('div');
      chipbar.className = 'sai-chipbar';
      ntWrapper.parentNode.insertBefore(chipbar, ntWrapper);
    }
    totalEl = findTotalEl();
    injectToolbar();
    if (!panel) buildPanel();

    // re-apply any active filter state (persists across SPA navigation)
    applyFilters();
    return true;
  }

  function isReady() {
    if (!document.querySelector('.nt-grid') ||
        !document.querySelector('.sai-ai-btn') ||
        !document.querySelector('.sai-chipbar')) return false;
    // if we have dashboard state, the dash must be mounted too
    if ((widgets.length || filters.length) && !document.querySelector('.sai-dash')) return false;
    return true;
  }

  function tryInit() {
    // (re)inject whenever a table is present but our overlay isn't wired in
    if (document.querySelector('.nt-grid') && !isReady()) init();
  }

  // The app boots on the "One Source" home. Auto-navigate once to the Data
  // View table (the sidebar's table icon) so the prototype lands on the
  // section this challenge is about. Only fires once, so manual navigation
  // afterwards is respected.
  var autoNavDone = false;
  function autoNavigateToTable() {
    if (autoNavDone) return;
    if (document.querySelector('.nt-grid')) { autoNavDone = true; return; }
    var rows = document.querySelectorAll('.silia-nav-row');
    if (!rows.length) return; // sidebar not mounted yet; retry on next tick
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('.lucide-table')) {
        autoNavDone = true;
        rows[i].click();
        return;
      }
    }
    autoNavDone = true; // sidebar present but no table icon found; give up gracefully
  }

  function startObserver() {
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; autoNavigateToTable(); tryInit(); });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    // initial attempts (sidebar may mount slightly after first paint)
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      autoNavigateToTable();
      tryInit();
      if (autoNavDone && isReady()) clearInterval(iv);
      if (tries > 40) clearInterval(iv);
    }, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
})();
