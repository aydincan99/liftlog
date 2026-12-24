(function () {
  var KEY = 'aflift.scriptfail';
  window.addEventListener(
    'error',
    function (ev) {
      var el = ev.target;
      if (!el || el.tagName !== 'SCRIPT') return;
      try {
        if (sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, '1');
      } catch (e) {
        return;
      }
      var u = new URL(location.href);
      u.searchParams.set('r', String(Date.now()));
      location.replace(u.pathname + u.search);
    },
    true,
  );

  function pref() {
    try {
      var raw = localStorage.getItem('liftlog.v3');
      if (!raw) return 'light';
      var data = JSON.parse(raw);
      var a = data && data.appearance;
      if (a === 'dark' || a === 'system') return a;
    } catch (e) {
      /* keep light */
    }
    return 'light';
  }

  var choice = pref();
  var dark =
    choice === 'dark' ||
    (choice === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var scheme = dark ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', scheme);
  document.documentElement.style.colorScheme = scheme;
  var theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute('content', '#070807');
})();

// Opening. It lives here and not in the app so that it starts with the first paint, while the app is still loading.
(function () {
  var A = 'M0.00 120.00L84.00 0.00L84.00 48.57L63.40 78.00L84.00 78.00L84.00 104.00L45.20 104.00L34.00 120.00Z';
  var S = 'M91.00 0.00L119.00 0.00L119.00 120.00L91.00 120.00Z';
  var B = 'M126.00 0.00L190.00 0.00L170.40 28.00L126.00 28.00Z';
  var C = 'M126.00 46.00L172.00 46.00L152.40 74.00L126.00 74.00Z';
  var LIFT = ["M2.6 22V-0.03H8.85V16.93H21.94V22Z", "M38.24 22V-0.03H44.49V22Z", "M62.69 22V-0.03H82.67V4.68H68.94V9.24H81.1V13.92H68.94V22Z", "M106.35 22V5H97.66V-0.03H121.29V5H112.6V22Z"];
  var W = 190;
  var H = 120;
  var LIFT_W = 122.1;
  // Middle of the F's stem: the camera flies through here.
  var EYE = [105, 60];
  var DARK = '#070807';

  var root = document.documentElement;
  if (!Element.prototype.animate || typeof MutationObserver === 'undefined') return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The whole opening once a day. After that it runs at double speed.
  var today = new Date().toDateString();
  var fast = false;
  try {
    fast = localStorage.getItem('aflift.intro') === today;
    localStorage.setItem('aflift.intro', today);
  } catch (e) {
    /* full opening */
  }
  var rate = fast ? 1.9 : 1;

  var css = document.createElement('style');
  css.textContent =
    '#intro{position:fixed;inset:0;z-index:2147483000;overflow:hidden;contain:strict;touch-action:none}' +
    '#intro *{position:absolute;pointer-events:none}' +
    '#intro svg *{position:static}' +
    '#intro .stage{inset:0;background:' + DARK + '}' +
    '#intro .glow{left:50%;top:47%;width:150vmin;height:150vmin;margin:-75vmin 0 0 -75vmin;opacity:0;background:radial-gradient(closest-side,rgba(214,242,90,.3),rgba(214,242,90,.09) 42%,transparent)}' +
    '#intro .beam{left:50%;top:50%;width:34vmin;height:240vmax;margin:-120vmax 0 0 -17vmin;opacity:0;background:linear-gradient(90deg,transparent,rgba(245,255,214,.17),transparent)}' +
    '#intro .cam{left:0;top:0;width:100%;height:100%;will-change:transform}' +
    '#intro .cam svg{left:0;top:0;width:100%;height:100%;overflow:visible}' +
    '#intro .dust{width:3px;height:3px;border-radius:50%;background:#F2FFC2;opacity:0}' +
    // The first screen waits and comes in while the camera passes through the mark.
    'html[data-intro] #root *{animation-play-state:paused!important}';
  document.head.appendChild(css);
  root.setAttribute('data-intro', '');

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SLAM = 'cubic-bezier(.2,1.25,.35,1)';

  function build() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var k = Math.min(vw * 0.56, 270) / W;
    var x = (vw - W * k) / 2;
    var y = vh * 0.47 - (H * k) / 2;
    var ex = x + EYE[0] * k;
    var ey = y + EYE[1] * k;
    var place = 'translate(' + x + ' ' + y + ') scale(' + k + ')';
    // The page pulls back a little before it goes through, so the dark reaches past the edges.
    var l = (-0.1 * vw - x) / k;
    var t = (-0.1 * vh - y) / k;
    var lk = 0.62;
    var lx = (W - LIFT_W * lk) / 2;

    var box = document.createElement('div');
    box.id = 'intro';
    box.setAttribute('aria-hidden', 'true');
    var dust = '';
    for (var i = 0; i < 16; i += 1) dust += '<i class="dust" style="left:' + (8 + ((i * 53) % 86)) + '%;top:' + (42 + ((i * 37) % 30)) + '%"></i>';
    box.innerHTML =
      '<div class="stage"></div><div class="glow"></div><div class="beam"></div>' + dust +
      // Dark page with the mark cut out of it. It shows the app once the letters fade.
      '<div class="cam hole" style="visibility:hidden"><svg><g transform="' + place + '"><path fill="' + DARK + '" fill-rule="evenodd" d="M' +
      l + ' ' + t + 'H' + (l + (1.2 * vw) / k) + 'V' + (t + (1.2 * vh) / k) + 'H' + l + 'Z' + A + S + B + C + '"/></g></svg></div>' +
      '<div class="cam mark"><svg><defs>' +
      '<linearGradient id="iA" x1="0" y1="1" x2=".6" y2="0"><stop stop-color="#B7DA2F"/><stop offset="1" stop-color="#E6FF7A"/></linearGradient>' +
      '<linearGradient id="iF" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#D9DED4"/></linearGradient>' +
      '<linearGradient id="iS" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="iFloor"><path d="M-400-400H600V' + H + 'H-400Z"/></clipPath>' +
      '<clipPath id="iStem"><path d="M126-50H400V170H126Z"/></clipPath>' +
      '<clipPath id="iMark"><path d="' + A + S + B + C + '"/></clipPath>' +
      '<clipPath id="iWord"><path d="M-50 142H300V' + (142.5 + 22 * lk) + 'H-50Z"/></clipPath></defs>' +
      '<g transform="' + place + '">' +
      '<g clip-path="url(#iFloor)"><path class="a" fill="url(#iA)" d="' + A + '"/><path class="s" fill="url(#iF)" d="' + S + '"/></g>' +
      '<g clip-path="url(#iStem)"><path class="b" fill="url(#iF)" d="' + B + '"/><path class="c" fill="url(#iF)" d="' + C + '"/></g>' +
      '<g clip-path="url(#iMark)"><g transform="skewX(-35)"><path class="sweep" fill="url(#iS)" d="M-10-10H50V130H-10Z"/></g></g>' +
      '<g transform="translate(' + (W / 2) + ' ' + H + ')"><path class="floor" fill="#E6FF7A" d="M-130-.7H130V.7H-130Z"/></g>' +
      '<g class="word" clip-path="url(#iWord)"><g transform="translate(' + lx + ' 142) scale(' + lk + ')">' +
      LIFT.map(function (d) {
        return '<path class="l" fill="#F5F7F2" d="' + d + '"/>';
      }).join('') +
      '</g></g></g></svg></div>';
    document.body.appendChild(box);

    var get = function (c) {
      return box.querySelector('.' + c);
    };
    var run = function (el, frames, at, ms, easing) {
      var a = el.animate(frames, { duration: ms, delay: at, easing: easing || OUT, fill: 'both' });
      a.playbackRate = rate;
      return a;
    };
    var move = function (from, to) {
      return [{ transform: from }, { transform: to || 'translate(0px,0px)' }];
    };
    var mark = get('mark');
    var hole = get('hole');
    mark.style.transformOrigin = hole.style.transformOrigin = ex + 'px ' + ey + 'px';

    var ready = false;
    var built = false;
    var left = false;
    var gone = function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      root.removeAttribute('data-intro');
      var bar = document.querySelector('meta[name="theme-color"]');
      if (bar) bar.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#090A09' : '#EEF0EA');
    };

    var leave = function () {
      if (left || !ready) return;
      left = true;
      root.removeAttribute('data-intro');
      if (still) {
        box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'both' }).onfinish = gone;
        return;
      }
      rate = fast ? 1.25 : 1;
      hole.style.visibility = 'visible';
      get('stage').style.display = 'none';
      var deep = Math.max(vw / (28 * k), vh / (H * k)) * 1.5;
      var zoom = [{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: 0.2, easing: 'cubic-bezier(.7,0,.75,.25)' }, { transform: 'scale(' + deep + ')' }];
      run(mark, zoom, 0, 860, 'ease-out');
      run(mark, [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], 0, 520, 'linear');
      run(get('glow'), [{ opacity: 0.9 }, { opacity: 0 }], 0, 300, 'linear');
      run(get('word'), [{ opacity: 1 }, { opacity: 0 }], 0, 140, 'linear');
      var app = document.getElementById('root');
      if (app) app.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 860 / rate, delay: 240 / rate, easing: OUT, fill: 'backwards' });
      run(hole, zoom, 0, 860, 'ease-out').onfinish = gone;
    };

    var shine = function () {
      if (left) return;
      if (ready) return leave();
      // The app is not here yet: light keeps passing over the mark.
      var a = get('sweep').animate(move('translate(-60px,0px)', 'translate(330px,0px)'), { duration: 1100, delay: 250, easing: 'ease-in-out', fill: 'both' });
      a.onfinish = shine;
    };

    if (still) {
      get('floor').style.display = 'none';
      get('sweep').style.display = 'none';
      built = true;
    } else {
      // A bar of light on the floor, then every piece is lifted out of it.
      run(get('floor'), [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.35 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.7 }, { transform: 'scaleX(1)', opacity: 0 }], 0, 1150);
      run(get('a'), move('translate(-91px,130px)'), 200, 620);
      run(get('s'), move('translate(0px,126px)'), 360, 560);
      run(get('b'), move('translate(-70px,0px)'), 660, 380, SLAM);
      run(get('c'), move('translate(-60px,0px)'), 740, 380, SLAM);
      run(mark, [{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], 0, 1500, 'cubic-bezier(.2,.7,.2,1)');
      run(get('glow'), [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0.35, transform: 'scale(.8)', offset: 0.55 }, { opacity: 1, transform: 'scale(1.06)', offset: 0.72 }, { opacity: 0.9, transform: 'scale(1)' }], 0, 1350, 'linear');
      run(get('beam'), [{ opacity: 0, transform: 'translateX(-60vw) rotate(35deg)' }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: 'translateX(60vw) rotate(35deg)' }], 250, 1500, 'ease-in-out');
      [].forEach.call(box.querySelectorAll('.dust'), function (d, n) {
        run(d, [{ opacity: 0, transform: 'translate(0,0) scale(.6)' }, { opacity: 0.15 + (n % 4) * 0.13, offset: 0.3 }, { opacity: 0, transform: 'translate(' + (((n * 29) % 60) - 30) + 'px,' + -(70 + ((n * 41) % 110)) + 'px) scale(1)' }], 380 + (n % 5) * 90, 1500, 'ease-out');
      });
      [].forEach.call(box.querySelectorAll('.l'), function (l, n) {
        run(l, move('translate(0px,26px)'), 900 + n * 60, 460);
      });
      run(get('sweep'), move('translate(-60px,0px)', 'translate(330px,0px)'), 980, 620, 'ease-in-out').onfinish = function () {
        built = true;
        shine();
      };
    }

    window.addEventListener('aflift-ready', function () {
      ready = true;
      if (built) requestAnimationFrame(leave);
    });
    // One tap skips the rest.
    box.addEventListener('pointerdown', leave);
    // Never stand in the way: if the app is there but has not said so, open anyway.
    setTimeout(function () {
      var app = document.getElementById('root');
      if (app && app.childElementCount) {
        ready = true;
        leave();
        setTimeout(gone, 1500);
      }
    }, 7000);
  }

  if (document.body) build();
  else {
    var wait = new MutationObserver(function () {
      if (!document.body) return;
      wait.disconnect();
      build();
    });
    wait.observe(root, { childList: true });
  }
})();
