/*
 * Reconstitution interactive du rapport Power BI.
 * - Un clic sur un visuel (ou dans la liste) affiche son explication.
 * - Les boutons « Simuler le segment » reproduisent le filtrage par type de site.
 * Sans JavaScript, toutes les explications restent affichées les unes sous les autres.
 */
(() => {
  'use strict';
  const page = document.querySelector('.pbi-page');
  const panneau = document.getElementById('pbi-panneau');
  if (!page || !panneau) return;
  document.documentElement.classList.add('js-pbi');

  const details = [...panneau.querySelectorAll('.pbi-detail')];
  const tuiles = [...page.querySelectorAll('[data-pbi]')];
  const liste = panneau.querySelector('.pbi-liste');
  const boutonsListe = liste ? [...liste.querySelectorAll('[data-pbi]')] : [];
  const nav = panneau.querySelector('.pbi-nav');
  const total = details.length;
  let courant = 2; // on commence par la carte, le visuel principal

  function afficher(numero, focus) {
    courant = ((numero - 1 + total) % total) + 1;
    details.forEach((detail, i) => { detail.hidden = i + 1 !== courant; });
    [...tuiles, ...boutonsListe].forEach((bouton) => {
      bouton.setAttribute('aria-pressed', String(Number(bouton.dataset.pbi) === courant));
    });
    if (focus) details[courant - 1].querySelector('h3')?.focus({ preventScroll: true });
  }

  details.forEach((detail) => detail.querySelector('h3')?.setAttribute('tabindex', '-1'));
  if (liste) liste.hidden = false;
  if (nav) nav.hidden = false;

  document.addEventListener('click', (evenement) => {
    const cible = evenement.target instanceof Element ? evenement.target : null;
    if (!cible) return;
    const choix = cible.closest('[data-pbi]');
    if (choix) {
      afficher(Number(choix.dataset.pbi), false);
      // Sur petit écran, le panneau est sous le schéma : on le fait apparaître.
      if (!window.matchMedia('(min-width: 1100px)').matches && page.contains(choix)) {
        panneau.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const pas = cible.closest('[data-pbi-pas]');
    if (pas) afficher(courant + Number(pas.dataset.pbiPas), true);
  });

  // Flèches gauche / droite quand le focus est sur un visuel.
  page.addEventListener('keydown', (evenement) => {
    if (evenement.key !== 'ArrowRight' && evenement.key !== 'ArrowLeft') return;
    evenement.preventDefault();
    afficher(courant + (evenement.key === 'ArrowRight' ? 1 : -1), false);
    page.querySelector('#pbi-v' + courant)?.focus();
  });

  // Simulation du segment « Type de site ».
  const filtres = [...document.querySelectorAll('[data-filtre]')];
  const puces = [...page.querySelectorAll('.pbi-segment-puces [data-type]')];
  function filtrer(type) {
    filtres.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtre === type)));
    page.classList.toggle('filtre-actif', type !== 'tous');
    page.querySelectorAll('.pbi-points').forEach((groupe) => {
      groupe.classList.toggle('visible', groupe.classList.contains('pbi-type-' + type));
    });
    puces.forEach((puce) => puce.classList.toggle('actif', puce.dataset.type === type));
  }
  filtres.forEach((bouton) => bouton.addEventListener('click', () => filtrer(bouton.dataset.filtre)));

  afficher(courant, false);
})();
