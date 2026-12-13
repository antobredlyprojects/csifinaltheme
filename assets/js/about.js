/* CSI VIT Chennai — About page interactions */
(function () {
  'use strict';
  var body = document.body;
  var header = document.getElementById('site-header');
  var nav = document.getElementById('primary-nav');
  var toggle = document.getElementById('nav-toggle');
  var glow = document.getElementById('about-page-glow');
  var canvas = document.getElementById('tech-bg-canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      body.classList.toggle('nav-open', open);
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        body.classList.remove('nav-open');
      });
    });
  }

  window.addEventListener('scroll', function () {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  document.addEventListener('pointermove', function (event) {
    if (glow && !reduced) { glow.style.left = event.clientX + 'px'; glow.style.top = event.clientY + 'px'; }
    var card = event.target.closest && event.target.closest('.tech-card');
    if (card) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', (event.clientX-r.left)+'px'); card.style.setProperty('--my', (event.clientY-r.top)+'px'); }
  }, { passive: true });

  // Progressive reveal: subtle, one-time entrances as cards enter view.
  // Falls back to fully visible content if IntersectionObserver is unavailable.
  if (!reduced && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll(
      '.tech-card, .event-feature-card, .upcoming-card, .circuit-node'
    );
    revealTargets.forEach(function (el, index) {
      if (el.getBoundingClientRect().top < window.innerHeight * .9) return;
      el.classList.add('csi-reveal-pending');
      el.style.setProperty('--csi-reveal-delay', Math.min(index % 4, 3) * 65 + 'ms');
    });
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('csi-revealed');
          entry.target.classList.remove('csi-reveal-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { root: null, threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  }

  // Lightweight animated constellation background, matching the chapter's ambient tech layer.
  if (ctx && canvas) {
    var points = [], width = 0, height = 0, raf = 0, last = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 820 ? 1 : 1.35);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width*dpr)); canvas.height = Math.max(1, Math.floor(height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var count = window.innerWidth < 820 ? Math.min(26, Math.max(14, Math.floor(width*height/42000))) : Math.min(48, Math.max(22, Math.floor(width*height/30000)));
      points = Array.from({length:count}, function () { return {x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.13,vy:(Math.random()-.5)*.13,r:Math.random()*1.35+.45,p:Math.random()*Math.PI*2}; });
    }
    function draw(time) {
      if (document.hidden) { raf = 0; return; }
      if (time-last < 32 && !reduced) { raf = requestAnimationFrame(draw); return; } last = time;
      ctx.clearRect(0,0,width,height);
      for (var i=0;i<points.length;i++) {
        var a=points[i]; a.x+=a.vx; a.y+=a.vy; a.p+=.008;
        if(a.x<0||a.x>width)a.vx*=-1; if(a.y<0||a.y>height)a.vy*=-1;
        for(var j=i+1;j<points.length;j++) { var b=points[j], dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy); if(d<145) { ctx.strokeStyle='rgba(92,190,222,'+((1-d/145)*.13)+')'; ctx.lineWidth=.7; ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke(); } }
        ctx.fillStyle='rgba(142,220,239,'+(.26+Math.sin(a.p)*.12)+')'; ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fill();
      }
      if (!reduced) raf=requestAnimationFrame(draw);
    }
    resize(); if (reduced) draw(0); else raf=requestAnimationFrame(draw);
    window.addEventListener('resize', resize, {passive:true});
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!reduced && !raf) { last = 0; raf = requestAnimationFrame(draw); } });
  }
  window.setTimeout(function () { body.classList.remove('page-enter'); }, reduced ? 0 : 1000);
})();
