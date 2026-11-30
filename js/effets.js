/*
 * Effets visuels du thème « terminal » (sans bibliothèque) :
 * - barre de progression de lecture ;
 * - pluie de caractères dans l'accueil (canvas) ;
 * - glitch périodique sur le nom ;
 * - titres qui se « décodent » à leur apparition ;
 * - jauges de compétences qui se remplissent ;
 * - halo qui suit la souris sur les cartes.
 * Tout s'arrête avec le bouton « Animations Ⅱ », quand l'onglet est masqué,
 * et respecte la préférence « réduire les animations » de l'appareil.
 */
window.PortfolioEffets = (() => {
  'use strict';
  const racine = document.documentElement;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Vrai si les mouvements sont autorisés à cet instant.
  function mouvementAutorise() {
    if (racine.classList.contains('animations-en-pause') || document.hidden) return false;
    if (reduit.matches && !racine.classList.contains('mouvements-autorises')) return false;
    return true;
  }

  // 1. Barre de progression de lecture.
  function progressionLecture() {
    const barre = document.createElement('div');
    barre.className = 'progression-lecture';
    barre.setAttribute('aria-hidden', 'true');
    document.body.prepend(barre);
    let demande = false;
    function maj() {
      demande = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barre.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    window.addEventListener('scroll', () => {
      if (!demande) { demande = true; requestAnimationFrame(maj); }
    }, { passive: true });
    window.addEventListener('resize', maj, { passive: true });
    maj();
  }

  // 2. Pluie de caractères : dessinée seulement quand l'accueil est visible.
  function pluieDeCode() {
    const canvas = document.querySelector('.pluie-code');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const caracteres = '01{}[]<>/=;$#&|ILYES0101'.split('');
    const taille = 16;
    let colonnes = [];
    let largeur = 0;
    let hauteur = 0;
    let couleur = '#b8f53d';
    let fond = '#06090d';
    let visible = true;
    let derniere = 0;
    let image = 0;

    function lireCouleurs() {
      const styles = getComputedStyle(racine);
      couleur = styles.getPropertyValue('--accent').trim() || couleur;
      fond = styles.getPropertyValue('--fond').trim() || fond;
    }

    function dimensionner() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      largeur = canvas.clientWidth;
      hauteur = canvas.clientHeight;
      canvas.width = Math.round(largeur * ratio);
      canvas.height = Math.round(hauteur * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const nombre = Math.ceil(largeur / taille);
      colonnes = Array.from({ length: nombre }, () => Math.random() * -hauteur / taille);
      ctx.clearRect(0, 0, largeur, hauteur);
    }

    function dessiner(temps) {
      requestAnimationFrame(dessiner);
      if (!visible || !mouvementAutorise()) return;
      if (temps - derniere < 55) return; // environ 18 images par seconde : léger pour la batterie
      derniere = temps;
      if (image++ % 40 === 0) lireCouleurs();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = fond;
      ctx.fillRect(0, 0, largeur, hauteur);
      ctx.globalAlpha = 1;
      ctx.fillStyle = couleur;
      ctx.font = (taille - 2) + 'px monospace';
      for (let i = 0; i < colonnes.length; i++) {
        const y = colonnes[i] * taille;
        if (y > 0) {
          ctx.globalAlpha = Math.random() > 0.96 ? 1 : 0.55;
          ctx.fillText(caracteres[(Math.random() * caracteres.length) | 0], i * taille, y);
        }
        colonnes[i] = y > hauteur && Math.random() > 0.97 ? 0 : colonnes[i] + 1;
      }
      ctx.globalAlpha = 1;
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; }).observe(canvas);
    }
    lireCouleurs();
    dimensionner();
    let attente;
    window.addEventListener('resize', () => {
      clearTimeout(attente);
      attente = setTimeout(dimensionner, 150);
    }, { passive: true });
    // Au changement de thème, on efface pour éviter des traces de l'ancienne couleur.
    new MutationObserver(() => { lireCouleurs(); ctx.clearRect(0, 0, largeur, hauteur); })
      .observe(racine, { attributes: true, attributeFilter: ['data-theme'] });
    requestAnimationFrame(dessiner);
  }

  // 3. Glitch : déclenché toutes les quelques secondes et au survol du titre.
  function glitch() {
    const elements = [...document.querySelectorAll('.glitch')];
    if (!elements.length) return;
    function lancer() {
      if (!mouvementAutorise()) return;
      elements.forEach((element, index) => {
        setTimeout(() => {
          element.classList.remove('glitch-actif');
          void element.offsetWidth; // relance l'animation CSS
          element.classList.add('glitch-actif');
          setTimeout(() => element.classList.remove('glitch-actif'), 600);
        }, index * 120);
      });
    }
    setTimeout(lancer, 1400);
    setInterval(lancer, 6500);
    const titre = elements[0].closest('h1');
    titre?.addEventListener('mouseenter', lancer);
  }

  // 4. Titres « décodés » : les lettres défilent avant d'afficher le vrai texte.
  function decodage() {
    const titres = document.querySelectorAll('main h2:not(.sr-only)');
    if (!titres.length || !('IntersectionObserver' in window)) return;
    const signes = '!<>-_\\/[]{}—=+*^?#01';

    function decoder(titre) {
      if (!mouvementAutorise()) return;
      const noeuds = [];
      const parcours = document.createTreeWalker(titre, NodeFilter.SHOW_TEXT);
      while (parcours.nextNode()) noeuds.push(parcours.currentNode);
      const originaux = noeuds.map((noeud) => noeud.nodeValue);
      titre.setAttribute('aria-label', titre.textContent.replace(/\s+/g, ' ').trim());
      const debut = performance.now();
      const duree = 700;
      function etape(maintenant) {
        const progres = Math.min(1, (maintenant - debut) / duree);
        noeuds.forEach((noeud, n) => {
          const texte = originaux[n];
          const fixes = Math.floor(texte.length * progres);
          let resultat = texte.slice(0, fixes);
          for (let i = fixes; i < texte.length; i++) {
            resultat += /\s/.test(texte[i]) ? texte[i] : signes[(Math.random() * signes.length) | 0];
          }
          noeud.nodeValue = resultat;
        });
        if (progres < 1 && mouvementAutorise()) {
          requestAnimationFrame(etape);
        } else {
          noeuds.forEach((noeud, n) => { noeud.nodeValue = originaux[n]; });
          titre.removeAttribute('aria-label');
        }
      }
      requestAnimationFrame(etape);
    }

    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (!entree.isIntersecting) return;
        observateur.unobserve(entree.target);
        decoder(entree.target);
      });
    }, { threshold: 0.6 });
    titres.forEach((titre) => observateur.observe(titre));
  }

  // 5. Jauges de compétences : remplies quand leur bloc devient visible.
  function jauges() {
    const blocs = document.querySelectorAll('.competences-bloc');
    if (!blocs.length) return;
    if (!('IntersectionObserver' in window)) { blocs.forEach((b) => b.classList.add('rempli')); return; }
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (!entree.isIntersecting) return;
        entree.target.classList.add('rempli');
        observateur.unobserve(entree.target);
      });
    }, { threshold: 0.3 });
    blocs.forEach((bloc) => observateur.observe(bloc));
  }

  // 6. Halo qui suit la souris (ordinateurs uniquement).
  function projecteur() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('pointermove', (evenement) => {
      const carte = evenement.target instanceof Element ? evenement.target.closest('.projecteur') : null;
      if (!carte) return;
      const zone = carte.getBoundingClientRect();
      carte.style.setProperty('--x', (evenement.clientX - zone.left) + 'px');
      carte.style.setProperty('--y', (evenement.clientY - zone.top) + 'px');
    }, { passive: true });
  }

  progressionLecture();
  pluieDeCode();
  glitch();
  decodage();
  jauges();
  projecteur();

  return { mouvementAutorise };
})();
