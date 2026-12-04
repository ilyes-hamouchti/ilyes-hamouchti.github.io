/*
 * Le portfolio était publié sous https://ilyes-hamouchti.github.io/portfolio/.
 * Il est désormais à la racine du domaine. Les anciens liens (CV, LinkedIn, favoris)
 * arrivent sur la page 404 : on les renvoie aussitôt vers la même page à la racine.
 * Seul le préfixe /portfolio est retiré ; le reste de l'adresse est conservé tel quel.
 */
(() => {
  'use strict';
  const chemin = window.location.pathname;
  if (!/^\/portfolio(\/|$)/.test(chemin)) return;
  const nouveau = chemin.replace(/^\/portfolio/, '') || '/';
  window.location.replace(nouveau + window.location.search + window.location.hash);
})();
