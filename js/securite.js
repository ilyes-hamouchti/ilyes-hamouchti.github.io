/*
 * Protections côté navigateur, chargées en premier sur chaque page.
 * GitHub Pages ne permet pas d'envoyer des en-têtes HTTP personnalisés :
 * la politique de sécurité du contenu (CSP) est donc déclarée dans chaque page
 * avec une balise <meta>, et ce script complète ce qu'une balise meta ne couvre pas.
 */
(() => {
  'use strict';

  // 1. Anti-« clickjacking » : le portfolio refuse d'être affiché dans le cadre
  //    (iframe) d'un autre site qui pourrait piéger les clics des visiteurs.
  if (window.top !== window.self) {
    let memeOrigine = false;
    try { memeOrigine = window.top.location.origin === window.location.origin; } catch { memeOrigine = false; }
    if (!memeOrigine) {
      document.documentElement.hidden = true;
      try { window.top.location.replace(window.location.href); } catch { /* le site reste masqué */ }
      return;
    }
  }

  // 2. Liens externes : on empêche la page ouverte d'accéder à la nôtre
  //    (window.opener) et on n'envoie pas l'adresse complète de la page.
  function securiserLiens() {
    document.querySelectorAll('a[href]').forEach((lien) => {
      let url;
      try { url = new URL(lien.getAttribute('href'), window.location.href); } catch { return; }
      // On neutralise les schémas dangereux s'ils étaient ajoutés par erreur.
      if (!['http:', 'https:', 'mailto:', 'file:'].includes(url.protocol)) {
        lien.removeAttribute('href');
        return;
      }
      if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== window.location.origin) {
        const rel = new Set((lien.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
        rel.add('noopener');
        rel.add('noreferrer');
        lien.setAttribute('rel', [...rel].join(' '));
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', securiserLiens, { once: true });
  } else {
    securiserLiens();
  }

  // 3. Petit message pour les curieux qui ouvrent la console.
  try {
    console.info('%c>_ ilyes@portfolio', 'color:#b8f53d;font:bold 14px monospace',
      '\nCurieux ? Le code source est sur https://github.com/ilyes-hamouchti/ilyes-hamouchti.github.io');
  } catch { /* console indisponible */ }
})();
