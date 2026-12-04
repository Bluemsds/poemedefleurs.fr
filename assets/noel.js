/* =====================================================================
   ANIMATION DE NOËL — neige douce
   ---------------------------------------------------------------------
   Pour la RETIRER : supprimer la ligne <script src="assets/noel.js" ...>
   dans index.html (juste avant </body>), puis ce fichier.
   Pour la COUPER sans rien supprimer : mettre ACTIF à false ci-dessous.
   Elle s'arrête aussi toute seule après la date FIN.
   ===================================================================== */
(() => {
  const ACTIF = true;
  const FIN = '2027-01-07T00:00:00+01:00'; // lendemain de l'Épiphanie

  if (!ACTIF || Date.now() > Date.parse(FIN)) return;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.matches) return;

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  // Au-dessus du contenu mais sous le bouton « Appeler » mobile (z 40), sans bloquer les clics
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:39';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  // Petits dessins pré-calculés (plus léger que de tout redessiner à chaque image)
  const sprite = (s, draw) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); return c; };
  // Flocon : blanc avec un léger halo gris-bleu, pour rester visible sur le fond blanc du site
  const FLOCON = sprite(32, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.38, 'rgba(255,255,255,1)');
    r.addColorStop(.55, 'rgba(150,160,178,.55)'); r.addColorStop(1, 'rgba(150,160,178,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });

  let W, H, dpr, parts = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const neuf = (p, haut) => {
    p.x = rnd(0, W); p.y = haut ? rnd(-H * .2, -10) : rnd(0, H);
    p.t = rnd(8, 16); p.vy = rnd(.35, .9) * (p.t / 10); p.o = rnd(.7, 1);
    p.vx = rnd(-.15, .15); p.ph = rnd(0, 6.3); p.amp = rnd(.2, .6);
    return p;
  };
  function taille() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = W < 760;
    const nNeige = mobile ? 30 : 65; // moins de flocons sur mobile
    parts = [];
    for (let i = 0; i < nNeige; i++) parts.push(neuf({}, false));
  }

  let raf = 0, t = 0;
  function image() {
    t += 1; ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin(t * .012 + p.ph) * p.amp * .5;
      if (p.y > H + 12 || p.x < -20 || p.x > W + 20) neuf(p, true);
      ctx.globalAlpha = p.o;
      ctx.drawImage(FLOCON, p.x - p.t / 2, p.y - p.t / 2, p.t, p.t);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(image);
  }
  const marche = () => { if (!raf) raf = requestAnimationFrame(image); };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };

  taille(); marche();
  addEventListener('resize', () => { if (Math.abs(innerWidth - W) > 40) taille(); else { H = innerHeight; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); } });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : marche()); // économise la batterie
  mq.addEventListener?.('change', e => { if (e.matches) { pause(); cv.remove(); } });
})();
/* ===================== FIN ANIMATION DE NOËL ===================== */
