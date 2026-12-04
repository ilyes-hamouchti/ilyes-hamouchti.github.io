/*
 * Visuel 3D du projet ATLAS : une sphère armillaire.
 * ATLAS « porte son ciel » : au centre le cœur du système, autour les modules en orbite,
 * à l'extérieur les 20 paires Binance surveillées. Les impulsions lumineuses sont des
 * ordres simulés : environ un sur quatre est refusé par le Risk Manager (rouge).
 *
 * Contraintes du portfolio respectées :
 * - CSP stricte et Trusted Types : aucun innerHTML, tout le DOM est créé avec
 *   createElement/textContent ; three.js est servi depuis js/vendor (aucun CDN).
 * - Le bouton « Animations » de l'en-tête met la scène en pause (PortfolioEffets),
 *   comme la préférence « réduire les animations » de l'appareil.
 * - Rien n'est calculé quand la scène n'est pas visible ou que l'onglet est masqué.
 */
(() => {
  'use strict';
  const figure = document.querySelector('.atlas-3d');
  if (!figure) return;

  const C = { bleu: 0x3d7bff, violet: 0x8b5cf6, vert: 0x2bd49a, rouge: 0xff5c6c, ambre: 0xf5b547, blanc: 0xeef1f5 };
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');

  // Contenu public : fonctions des modules, sans paramètre interne ni détail exploitable.
  const MODULES = [
    { id: 'coeur', nom: 'Cœur ATLAS', role: 'Orchestrer', col: C.bleu,
      desc: 'Le programme de simulation qui réunit tous les modules et tourne 24 h/24, relancé automatiquement en cas d’arrêt.',
      faits: ['Battement de cœur publié en continu', 'Instantané du portefeuille à intervalle régulier', 'Commandes de l’application appliquées en quelques secondes', 'Un redémarrage après plantage compte comme erreur critique'] },
    { id: 'binance', nom: 'Binance', role: 'Source de données', col: C.ambre,
      desc: 'Le flux temps réel des 20 paires USDT les plus échangées, hors stablecoins. Données publiques uniquement.',
      faits: ['WebSocket et API REST publics, sans clé', 'Reconnexion automatique', 'Marché au comptant (Spot) uniquement', 'Aucune permission de retrait, jamais'] },
    { id: 'marche', nom: 'Market Intelligence', role: 'Observer', col: C.bleu,
      desc: 'Transforme les bougies de prix en indicateurs et refuse de décider sur des données douteuses.',
      faits: ['Moyennes mobiles, RSI, ATR, bandes de Bollinger, volatilité', 'Aucun regard vers le futur, vérifié par des tests', 'Contrôle qualité : trous, données périmées, anomalies', 'Une anomalie de prix suspend les nouvelles positions'] },
    { id: 'trading', nom: 'Trading Engine', role: 'Décider', col: C.violet,
      desc: 'Applique la stratégie et produit des décisions toujours justifiées, exécutées en simulation sur le vrai carnet d’ordres.',
      faits: ['Deux stratégies de référence pour comparer', 'Frais, glissement de prix et exécutions partielles simulés', 'Refus si les données de marché sont trop anciennes', 'Exécution réelle volontairement non construite'] },
    { id: 'risque', nom: 'Risk Manager', role: 'Contrôler · droit de veto', col: C.rouge,
      desc: 'Indépendant de la stratégie : aucun ordre ne passe sans son accord, et la base de données elle-même refuse tout ordre non approuvé.',
      faits: ['Limites de perte, de baisse et de taille de position', 'Suspension partielle ou complète, reprise manuelle', 'Arrêt d’urgence depuis l’application', 'Chaque décision est enregistrée avec ses raisons'] },
    { id: 'portefeuille', nom: 'Portfolio Manager', role: 'Suivre', col: C.vert,
      desc: 'Tient le compte simulé : valeur, liquidités, exposition et concentration.',
      faits: ['Capital fictif de 1 000 USDT, capital réel à zéro', 'Rendement pondéré par le temps', 'Alertes de concentration', 'Compte reconstitué après un redémarrage'] },
    { id: 'memoire', nom: 'Mémoire', role: 'Retenir', col: C.vert,
      desc: 'Une base PostgreSQL qui conserve chaque signal, décision, ordre et exécution.',
      faits: ['Journal d’audit en ajout seul', 'Règles de sécurité écrites dans la base elle-même', 'Montants stockés sans perte de précision', 'Historique complet pour l’apprentissage'] },
    { id: 'apprentissage', nom: 'Learning Engine', role: 'Apprendre', col: C.violet,
      desc: 'Compare les stratégies, mesure leurs résultats nets de frais et décide si elles méritent la confiance.',
      faits: ['Backtest et validation walk-forward', 'Rapport de validation automatique toutes les 6 h', 'NON VALIDÉ → VALIDÉ EN SIMULATION → AUTORISÉ EN PRODUCTION', 'La production exige une autorisation humaine explicite'] },
    { id: 'application', nom: 'Application', role: 'Montrer', col: C.blanc,
      desc: 'Une application installable sur téléphone et ordinateur pour suivre ATLAS en temps réel.',
      faits: ['Dix écrans : portefeuille, trading, risque, apprentissage…', 'Connexion par mot de passe et double authentification', 'Alertes Telegram', 'Arrêt d’urgence avec confirmation'] },
  ];
  const PARCOURS = ['binance', 'marche', 'trading', 'risque', 'portefeuille', 'memoire', 'apprentissage', 'application'];
  const ORDRE = ['coeur', ...PARCOURS];
  const parId = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  const $ = (sel) => figure.querySelector(sel);

  // ---------------------------------------------------------------- fiche
  let choisi = 'coeur';
  function choisir(id) {
    if (!parId[id]) return;
    choisi = id;
    const m = parId[id];
    $('.atlas-role').textContent = m.role;
    $('.atlas-role').style.color = hex(m.col === C.blanc ? C.bleu : m.col);
    $('.atlas-nom').textContent = m.nom;
    $('.atlas-desc').textContent = m.desc;
    const liste = $('.atlas-faits');
    liste.replaceChildren(...m.faits.map((f) => {
      const li = document.createElement('li');
      li.textContent = f;
      return li;
    }));
    figure.querySelectorAll('[data-atlas-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.atlasId === id)));
  }
  figure.addEventListener('click', (e) => {
    const b = e.target.closest('[data-atlas-id]');
    if (b) choisir(b.dataset.atlasId);
  });
  const avancer = (d) => choisir(ORDRE[(ORDRE.indexOf(choisi) + d + ORDRE.length) % ORDRE.length]);
  $('.atlas-precedent').addEventListener('click', () => avancer(-1));
  $('.atlas-suivant').addEventListener('click', () => avancer(1));

  // Étiquettes des modules, placées sur la scène à chaque image.
  const calque = $('.atlas-etiquettes');
  const etiquettes = {};
  MODULES.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'atlas-etiquette';
    b.dataset.atlasId = m.id;
    const point = document.createElement('i');
    point.setAttribute('aria-hidden', 'true');
    point.style.background = hex(m.col);
    b.append(point, m.nom);
    calque.append(b);
    etiquettes[m.id] = b;
  });
  choisir('coeur');

  // ---------------------------------------------------------------- 3D
  const zone = $('.atlas-fig');
  const T = window.THREE;
  let rendu = null;
  if (T) {
    try { rendu = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { rendu = null; }
  }
  if (!rendu) {
    $('.atlas-secours').hidden = false;
    calque.hidden = true;
    $('.atlas-aide').hidden = true;
    return;
  }

  const effets = window.PortfolioEffets;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
  const enMouvement = () => (effets ? effets.mouvementAutorise() : !reduit.matches && !document.hidden);

  rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  zone.prepend(rendu.domElement);
  rendu.domElement.setAttribute('role', 'img');
  rendu.domElement.setAttribute('aria-label', 'Représentation 3D d’ATLAS : un cœur lumineux entouré de sept modules en orbite et de vingt paires Binance.');

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x05070b, 0.028);
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 4.2, 13.5);

  let manipule = false;
  let relance = 0;
  const ctl = T.OrbitControls ? new T.OrbitControls(camera, rendu.domElement) : null;
  if (ctl) {
    ctl.enableDamping = true;
    ctl.dampingFactor = 0.06;
    ctl.minDistance = 7;
    ctl.maxDistance = 32;
    ctl.enablePan = false;
    ctl.autoRotateSpeed = 0.55;
    ctl.addEventListener('start', () => { manipule = true; clearTimeout(relance); });
    ctl.addEventListener('end', () => { relance = setTimeout(() => { manipule = false; }, 4000); });
  }

  scene.add(new T.AmbientLight(0x8899cc, 0.35));
  const cle = new T.DirectionalLight(0xffffff, 0.9); cle.position.set(-6, 9, 7); scene.add(cle);
  const contre = new T.DirectionalLight(C.violet, 0.8); contre.position.set(7, -3, -8); scene.add(contre);
  scene.add(new T.PointLight(C.bleu, 2.2, 14));

  // Halo : dégradé radial dessiné dans un canvas (aucune image externe).
  const texHalo = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(255,255,255,.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();
  const halo = (col, taille, op = 0.9) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: texHalo, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.set(taille, taille, 1);
    return s;
  };

  // Cœur et sphère armillaire.
  const coeur = new T.Mesh(new T.IcosahedronGeometry(1, 3), new T.MeshStandardMaterial({ color: 0x14234f, emissive: C.bleu, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.5, flatShading: true }));
  coeur.userData.id = 'coeur';
  scene.add(coeur);
  const haloCoeur = halo(C.bleu, 5.2, 0.75);
  scene.add(haloCoeur);
  const coque = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.55, 1)), new T.LineBasicMaterial({ color: C.violet, transparent: true, opacity: 0.45 }));
  scene.add(coque);
  const armille = new T.Group();
  scene.add(armille);
  [[0, 0, 0, C.bleu], [Math.PI / 2, 0, 0, C.violet], [Math.PI / 2, Math.PI / 3, 0, C.bleu], [0.41, 0, 0.2, C.ambre]].forEach(([x, y, z, c], i) => {
    const anneau = new T.Mesh(new T.TorusGeometry(i === 3 ? 2.6 : 2.2, i === 3 ? 0.018 : 0.012, 8, 160), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: i === 3 ? 0.75 : 0.5 }));
    anneau.rotation.set(x, y, z);
    armille.add(anneau);
  });

  // Modules en orbite, chacun avec une forme qui évoque son rôle.
  const formes = {
    marche: new T.OctahedronGeometry(0.36),
    trading: new T.BoxGeometry(0.52, 0.52, 0.52),
    risque: new T.CylinderGeometry(0.42, 0.42, 0.16, 6),
    portefeuille: new T.DodecahedronGeometry(0.36),
    apprentissage: new T.TorusKnotGeometry(0.24, 0.08, 90, 12),
    application: new T.BoxGeometry(0.34, 0.6, 0.06),
  };
  const RAYON = 4.6;
  const mods = {};
  const cliquables = [coeur];
  const enOrbite = PARCOURS.filter((id) => id !== 'binance');
  enOrbite.forEach((id, i) => {
    const a = (i / enOrbite.length) * Math.PI * 2;
    const m = parId[id];
    const groupe = new T.Group();
    groupe.position.set(Math.cos(a) * RAYON, Math.sin(a * 2) * 0.9, Math.sin(a) * RAYON);
    const matiere = () => new T.MeshStandardMaterial({ color: m.col, emissive: m.col, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.45, flatShading: id !== 'apprentissage' });
    let corps;
    if (id === 'memoire') {
      corps = new T.Group();
      for (let k = 0; k < 3; k++) {
        const disque = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.13, 32), matiere());
        disque.position.y = (k - 1) * 0.18;
        corps.add(disque);
      }
    } else {
      corps = new T.Mesh(formes[id], matiere());
      if (id === 'risque') corps.rotation.x = Math.PI / 2;
    }
    corps.traverse((o) => { o.userData.id = id; if (o.isMesh) cliquables.push(o); });
    groupe.add(corps);
    const h = halo(m.col, 1.6, 0.55);
    groupe.add(h);
    const lien = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), groupe.position.clone().multiplyScalar(-1)]), new T.LineBasicMaterial({ color: m.col, transparent: true, opacity: 0.12 }));
    groupe.add(lien);
    scene.add(groupe);
    mods[id] = { groupe, corps, halo: h, lien };
  });

  // Les 20 paires Binance sur l'anneau extérieur.
  const paires = new T.Group();
  paires.rotation.x = 0.18;
  scene.add(paires);
  const posPaires = [];
  const spheresPaires = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const p = new T.Vector3(Math.cos(a) * 8.2, Math.sin(a * 3) * 0.35, Math.sin(a) * 8.2);
    const sph = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), new T.MeshBasicMaterial({ color: C.ambre }));
    sph.position.copy(p);
    sph.userData.id = 'binance';
    paires.add(sph);
    cliquables.push(sph);
    spheresPaires.push(sph);
    const h = halo(C.ambre, 0.7, 0.6);
    h.position.copy(p);
    paires.add(h);
    posPaires.push(p);
  }
  const anneauPaires = new T.Mesh(new T.TorusGeometry(8.2, 0.008, 6, 240), new T.MeshBasicMaterial({ color: C.ambre, transparent: true, opacity: 0.25 }));
  anneauPaires.rotation.x = Math.PI / 2;
  paires.add(anneauPaires);

  // Orbite qui relie les modules dans l'ordre du parcours.
  const orbite = new T.CatmullRomCurve3(enOrbite.map((id) => mods[id].groupe.position), true, 'centripetal');
  scene.add(new T.Line(new T.BufferGeometry().setFromPoints(orbite.getPoints(300)), new T.LineBasicMaterial({ color: 0x5b6b8f, transparent: true, opacity: 0.35 })));

  // Étoiles.
  const pts = [];
  for (let i = 0; i < 1100; i++) {
    const r = 35 + Math.random() * 45;
    const t = Math.random() * Math.PI * 2;
    const u = Math.acos(2 * Math.random() - 1);
    pts.push(r * Math.sin(u) * Math.cos(t), r * Math.cos(u), r * Math.sin(u) * Math.sin(t));
  }
  const geoEtoiles = new T.BufferGeometry();
  geoEtoiles.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  scene.add(new T.Points(geoEtoiles, new T.PointsMaterial({ color: 0xaab8ff, size: 0.12, transparent: true, opacity: 0.7, fog: false })));

  // Flux de prix : des paires vers Market Intelligence.
  const NF = 90;
  const posFlux = new Float32Array(NF * 3);
  const geoFlux = new T.BufferGeometry();
  geoFlux.setAttribute('position', new T.BufferAttribute(posFlux, 3));
  scene.add(new T.Points(geoFlux, new T.PointsMaterial({ color: C.ambre, size: 0.09, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false })));
  const flux = [];
  const relancerFlux = (f) => { f.de = posPaires[(Math.random() * 20) | 0]; f.t = -Math.random(); f.v = 0.25 + Math.random() * 0.25; };
  for (let i = 0; i < NF; i++) { const f = {}; relancerFlux(f); f.t = Math.random(); flux.push(f); }

  // Ordres : impulsions le long du parcours ; certaines sont refusées au Risk Manager.
  const segments = [];
  for (let i = 1; i < PARCOURS.length - 1; i++) {
    const a = mods[PARCOURS[i]].groupe.position;
    const b = mods[PARCOURS[i + 1]].groupe.position;
    const milieu = a.clone().add(b).multiplyScalar(0.5);
    milieu.setLength(milieu.length() + 1.1).y += 1.2;
    segments.push(new T.QuadraticBezierCurve3(a, milieu, b));
  }
  const VETO = PARCOURS.indexOf('risque') - 1;
  const impulsions = [];
  const relancerImpulsion = (p) => {
    p.seg = 0; p.t = -Math.random() * 0.6; p.veto = Math.random() < 0.28; p.efface = 0;
    p.m.scale.setScalar(1); p.m.material.color.setHex(0xffffff); p.h.material.color.setHex(C.bleu);
  };
  for (let i = 0; i < 9; i++) {
    const m = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), new T.MeshBasicMaterial({ color: 0xffffff }));
    const h = halo(C.bleu, 0.9, 0.9);
    scene.add(m, h);
    const p = { m, h };
    relancerImpulsion(p);
    p.t = -i * 0.55;
    impulsions.push(p);
  }

  // Sélection au clic ou au toucher (un glissement ne compte pas comme un clic).
  const rayon = new T.Raycaster();
  const ndc = new T.Vector2();
  let appui = null;
  const viser = (e) => {
    const r = rendu.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayon.setFromCamera(ndc, camera);
    return rayon.intersectObjects(cliquables, false)[0];
  };
  rendu.domElement.addEventListener('pointerdown', (e) => { appui = [e.clientX, e.clientY]; });
  rendu.domElement.addEventListener('pointerup', (e) => {
    if (!appui || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 6) return;
    const touche = viser(e);
    if (touche) choisir(touche.object.userData.id);
  });
  rendu.domElement.addEventListener('pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    rendu.domElement.style.cursor = viser(e) ? 'pointer' : 'grab';
  });

  const ancre = (id) => {
    if (id === 'coeur') return new T.Vector3(0, 1.35, 0);
    if (id === 'binance') return paires.localToWorld(posPaires[5].clone());
    return mods[id].groupe.position.clone().add(new T.Vector3(0, 0.55, 0));
  };

  function dimensionner() {
    const l = zone.clientWidth;
    const h = zone.clientHeight;
    if (!l || !h) return;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    // Recul de la caméra selon la largeur : sur téléphone, toute l'orbite reste visible.
    const demiChamp = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    camera.position.setLength(Math.min(28, Math.max(13.9, 6.2 / demiChamp)));
    camera.updateProjectionMatrix();
  }
  const observateurTaille = new ResizeObserver(dimensionner);
  observateurTaille.observe(zone);
  dimensionner();

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(zone);
  }

  const horloge = new T.Clock();
  const tmp = new T.Vector3();
  const mondial = new T.Vector3();
  let temps = 0;
  let premiere = true;

  function image() {
    requestAnimationFrame(image);
    const dtBrut = Math.min(horloge.getDelta(), 0.05);
    if (!visible && !premiere) return;
    const bouge = enMouvement();
    const dt = bouge ? dtBrut : 0;
    temps += dt;
    if (ctl) ctl.autoRotate = bouge && !manipule;

    coeur.rotation.y += dt * 0.25;
    coeur.rotation.x = Math.sin(temps * 0.3) * 0.15;
    coque.rotation.y -= dt * 0.12;
    armille.rotation.y += dt * 0.08;
    armille.rotation.z = Math.sin(temps * 0.2) * 0.1;
    paires.rotation.y += dt * 0.03;
    const battement = 1 + Math.sin(temps * 2.2) * 0.04;
    coeur.scale.setScalar(battement * (choisi === 'coeur' ? 1.12 : 1));
    haloCoeur.scale.setScalar(5.2 * battement);

    Object.entries(mods).forEach(([id, md]) => {
      const actif = choisi === id;
      md.corps.rotation.y += dt * (actif ? 1.2 : 0.45);
      const k = md.groupe.scale.x + ((actif ? 1.45 : 1) - md.groupe.scale.x) * 0.12;
      md.groupe.scale.setScalar(k);
      md.lien.material.opacity = actif ? 0.7 : 0.12;
      md.halo.material.opacity = actif ? 0.95 : 0.5;
    });
    spheresPaires.forEach((s) => s.scale.setScalar(choisi === 'binance' ? 1.8 : 1));

    const cible = mods.marche.groupe.position;
    flux.forEach((f, i) => {
      f.t += dt * f.v;
      if (f.t > 1) relancerFlux(f);
      const t = Math.max(0, f.t);
      mondial.copy(f.de);
      paires.localToWorld(mondial);
      tmp.copy(mondial).lerp(cible, t);
      tmp.y += Math.sin(t * Math.PI) * 1.4;
      posFlux[i * 3] = tmp.x; posFlux[i * 3 + 1] = tmp.y; posFlux[i * 3 + 2] = tmp.z;
    });
    geoFlux.attributes.position.needsUpdate = true;

    impulsions.forEach((p) => {
      if (p.efface > 0) {
        p.efface -= dt * 1.6;
        p.m.scale.setScalar(1 + (1 - p.efface) * 3);
        p.h.material.opacity = Math.max(0, p.efface);
        if (p.efface <= 0) relancerImpulsion(p);
        return;
      }
      p.t += dt * 0.55;
      const vue = p.t >= 0;
      p.m.visible = p.h.visible = vue;
      if (!vue) return;
      if (p.t >= 1) {
        p.t = 0;
        p.seg++;
        if (p.seg === VETO && p.veto) {
          p.efface = 1;
          p.m.material.color.setHex(C.rouge);
          p.h.material.color.setHex(C.rouge);
          p.m.position.copy(mods.risque.groupe.position);
          p.h.position.copy(p.m.position);
          return;
        }
        if (p.seg >= segments.length) { relancerImpulsion(p); return; }
      }
      p.h.material.color.setHex(p.seg >= VETO ? C.vert : p.seg >= 1 ? C.violet : C.bleu);
      p.h.material.opacity = 0.9;
      segments[p.seg].getPoint(p.t, p.m.position);
      p.h.position.copy(p.m.position);
    });

    if (ctl) ctl.update();
    rendu.render(scene, camera);
    premiere = false;

    const l = zone.clientWidth;
    const h = zone.clientHeight;
    const distance = camera.position.length();
    MODULES.forEach((m) => {
      const v = ancre(m.id);
      const derriere = v.distanceTo(camera.position) > distance + 0.8;
      v.project(camera);
      const e = etiquettes[m.id];
      if (v.z > 1) { e.style.opacity = '0'; return; }
      e.style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * l).toFixed(1) + 'px,' + ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px) translate(-50%,-100%)';
      // Sur un écran étroit, seule l'étiquette du module choisi reste affichée (lisibilité) ;
      // les autres modules se choisissent en touchant la scène ou le parcours.
      const masque = l < 560 && m.id !== choisi;
      e.hidden = masque;
      e.style.opacity = m.id === choisi ? '1' : derriere ? '.4' : '.92';
      e.style.zIndex = m.id === choisi ? '3' : derriere ? '1' : '2';
    });
  }
  requestAnimationFrame(image);
})();
