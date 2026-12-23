/* Art page: subject filters, plus a viewer where each piece has its own link
   (art.html#diana) and the browser's Back button closes the viewer.
   Without this script, or if lightGallery fails to load, each piece is still
   an ordinary link to its full image. */
(function () {
  var gallery = document.getElementById('gallery');
  var filters = document.getElementById('art-filters');
  var tiles = Array.prototype.slice.call(gallery.querySelectorAll('.tile'));
  var pageUrl = location.pathname + location.search;
  var viewer = null;
  var isOpen = false;

  function shown() {
    return tiles.filter(function (t) { return !t.hidden; });
  }

  /* ---- filters ---- */
  function setFilter(kind) {
    tiles.forEach(function (t) {
      t.hidden = kind !== 'all' && t.dataset.kind !== kind;
    });
    filters.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
    });
    if (viewer) viewer.refresh();
  }
  filters.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) setFilter(b.dataset.kind);
  });

  if (typeof lightGallery === 'undefined') return;

  /* Ctrl/Cmd/Shift-click keeps its usual meaning: open in a new tab or window. */
  gallery.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) e.stopPropagation();
  }, true);

  /* ---- viewer ---- */
  viewer = lightGallery(gallery, {
    plugins: [lgZoom, lgThumbnail],
    selector: '.tile:not([hidden])',
    speed: 300,
    download: false,
    licenseKey: '0000-0000-000-0000'
  });

  function idFromUrl() { return location.hash.slice(1); }

  gallery.addEventListener('lgBeforeOpen', function () { isOpen = true; });

  gallery.addEventListener('lgAfterSlide', function (e) {
    var tile = shown()[e.detail.index];
    if (!isOpen || !tile || idFromUrl() === tile.dataset.id) return;
    var url = pageUrl + '#' + tile.dataset.id;
    // Opening adds one history entry; moving between pieces only updates it,
    // so a single press of Back always closes the viewer.
    if (idFromUrl()) history.replaceState(history.state, '', url);
    else history.pushState({ artViewer: true }, '', url);
  });

  gallery.addEventListener('lgBeforeClose', function () {
    isOpen = false;
    var tile = shown()[viewer.index];
    if (tile) tile.focus();
    if (!idFromUrl()) return;                       // closed by Back
    if (history.state && history.state.artViewer) history.back();
    else history.replaceState(null, '', pageUrl);   // arrived by a direct link
  });

  /* Match the viewer to the address: direct links, Back and Forward. */
  function syncToUrl() {
    var id = idFromUrl();
    var tile = tiles.filter(function (t) { return t.dataset.id === id; })[0];
    if (!tile) { if (isOpen) viewer.closeGallery(); return; }
    if (tile.hidden) setFilter('all');
    var i = shown().indexOf(tile);
    if (isOpen) viewer.slide(i); else viewer.openGallery(i, tile);
  }
  window.addEventListener('popstate', syncToUrl);
  if (idFromUrl()) syncToUrl();
})();
