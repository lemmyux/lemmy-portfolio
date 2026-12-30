// Shared behaviour for the VitaShield sub pages, taken from the landing page script (index.html):
// fit-to-width scaling, hero light columns, word-by-word headline, menus, scroll reveals and the footer track.
// Each page can hook in with window.VS.onTick / VS.reduce / VS.scale.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.getElementById('page');
  var VS = window.VS = { reduce: reduce, scale: 1 };

  // Fit the 1440px design to the window: scale down on narrow windows, centre on wide ones.
  function fit() {
    var w = document.documentElement.clientWidth;
    VS.scale = Math.min(1, w / 1440);
    page.style.transform = 'scale(' + VS.scale + ')';
    page.style.left = Math.max(0, (w - 1440) / 2) + 'px';
    document.body.style.height = Math.ceil(page.offsetHeight * VS.scale) + 'px';
  }
  VS.fit = fit;
  fit();
  addEventListener('resize', fit);
  addEventListener('load', fit);

  // Hero: stepped light columns hanging from the top (same sizes as the landing page).
  var bars = document.getElementById('bars');
  if (bars) [[-240,186,770],[-54,186,583],[132,185,395],[316,186,257],[502,186,192],[887,199,166],[1086,199,257],[1282,197,395],[1481,199,583],[1680,199,770]].forEach(function (b, i) {
    var d = document.createElement('i'); d.className = 'bar';
    d.style.cssText = 'left:' + b[0] + 'px;width:' + b[1] + 'px;height:' + b[2] + 'px;animation-delay:' + (-i * .7) + 's';
    bars.appendChild(d);
  });

  // Headline: words rise in one after another.
  var h1 = document.getElementById('headline');
  if (h1) h1.innerHTML = h1.innerHTML.split(/(<br>)/).map(function (part) {
    if (part === '<br>') return part;
    return part.split(' ').filter(Boolean).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  }).join('');
  if (h1) [].forEach.call(h1.querySelectorAll('.w'), function (w, i) { w.style.animationDelay = (.15 + i * .07) + 's'; });

  // Footer: sliding mint track.
  var track = document.getElementById('track');
  if (track) [[-41,265],[398,265],[841,127],[1192,265]].forEach(function (p) { [0, 1440].forEach(function (o) { var t = document.createElement('i'); t.style.left = (p[0] + o) + 'px'; t.style.width = p[1] + 'px'; track.appendChild(t); }); });

  // Menus open on hover or click.
  document.querySelectorAll('.dd').forEach(function (dd) {
    var btn = dd.querySelector('button');
    function set(on) { dd.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); }
    dd.addEventListener('mouseenter', function () { set(true); });
    dd.addEventListener('mouseleave', function () { set(false); });
    btn.addEventListener('click', function () { set(!dd.classList.contains('open')); });
  });

  // Tap a framed card to play its hover state (for touch screens).
  var boxes = document.querySelectorAll('.box');
  boxes.forEach(function (c) {
    c.addEventListener('click', function (e) { if (e.target.closest('a')) return; var on = !c.classList.contains('hot'); boxes.forEach(function (o) { o.classList.remove('hot'); }); c.classList.toggle('hot', on); });
  });

  // In-page links glide; links to the other pages fade the page out first.
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function glide(to, ms) {
    var from = scrollY, start = performance.now();
    if (reduce) { scrollTo(0, to); return; }
    (function step(now) { var t = Math.min(1, (now - start) / ms); scrollTo(0, from + (to - from) * ease(t)); if (t < 1) requestAnimationFrame(step); })(start);
  }
  document.querySelectorAll('a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href.charAt(0) === '#') {
      a.addEventListener('click', function (e) { var t = document.querySelector(href); if (!t) return; e.preventDefault(); var y = 0; for (var n = t; n && n !== page; n = n.offsetParent) y += n.offsetTop; glide(y * VS.scale, 900); });
    } else if (!a.target && !/^[a-z]+:/i.test(href)) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
        e.preventDefault(); document.body.classList.add('leaving');
        setTimeout(function () { location.href = href; }, 300);
      });
    }
  });
  // Coming back with the browser's back button shows the page again.
  addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

  // Reveal parts as they scroll into view.
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
  document.querySelectorAll('.reveal, section, footer').forEach(function (n) { io.observe(n); });
})();
