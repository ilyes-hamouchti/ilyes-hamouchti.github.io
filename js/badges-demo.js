/*
 * Démonstration du projet « Suivi des badges d'accueil ».
 * Reproduit dans le navigateur, avec des données FICTIVES, la logique réelle
 * mise en place dans SharePoint et Power Automate :
 * - colonne calculée « Couleur badge » (même règle que la formule SharePoint) ;
 * - compteur J+n et alerte au-delà de 7 jours ;
 * - actions en un clic : « Avec moi / À l'accueil », « Badge remis » ;
 * - vues Cartes, Tous les éléments et Statistiques ;
 * - flux « Alerte badges » (message Teams) et « Archive mensuelle » (CSV).
 * Rien n'est envoyé ni enregistré : tout reste dans la page.
 */
(() => {
  'use strict';
  const racine = document.getElementById('demo-badges');
  if (!racine) return;
  const zone = racine.querySelector('.demo-zone');
  const resume = racine.querySelector('.demo-resume');
  const sortie = racine.querySelector('.demo-sortie');
  const onglets = [...racine.querySelectorAll('[data-vue]')];
  const JOUR = 86400000;
  const aujourdhui = new Date(); aujourdhui.setHours(0, 0, 0, 0);
  const ilYa = (n) => new Date(aujourdhui.getTime() - n * JOUR);
  const fmt = (d) => d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  const moisDe = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

  // Données fictives (aucune personne réelle).
  const initiales = () => [
    { nom: 'MARTIN', prenom: 'Hugo', statut: 'Titulaire', cree: ilYa(2), remise: 'Sac de bienvenue', hotbox: true, emplacement: 'Avec moi' },
    { nom: 'BERNARD', prenom: 'Inès', statut: 'CDD/Alternant', cree: ilYa(9), remise: 'Badge + Mug', hotbox: false, emplacement: 'Accueil' },
    { nom: 'PETIT', prenom: 'Lucas', statut: 'Stagiaire', cree: ilYa(5), remise: 'Badge seul', hotbox: false, emplacement: '' },
    { nom: 'GARNIER', prenom: 'Yanis', statut: 'Prestataire/consultant', cree: ilYa(12), remise: 'Badge seul', hotbox: false, emplacement: '' },
    { nom: 'LEROY', prenom: 'Sami', statut: 'Remplacement badge', cree: ilYa(1), remise: 'Badge seul', hotbox: false, emplacement: 'Avec moi' },
    { nom: 'ROUX', prenom: 'Chloé', statut: 'Stagiaire', cree: ilYa(14), remise: 'Badge seul', hotbox: false, emplacement: 'Accueil', remisLe: ilYa(10) },
    { nom: 'FAURE', prenom: 'Nina', statut: 'Titulaire', cree: ilYa(20), remise: 'Sac de bienvenue', hotbox: true, hotboxLe: ilYa(18), emplacement: 'Accueil', remisLe: ilYa(18) }
  ];
  let badges = initiales();
  let vue = 'cartes';

  // Même logique que la colonne calculée SharePoint « Couleur badge » (annexe C du dossier).
  function couleurBadge(statut) {
    const s = (statut || '').toLowerCase();
    const contient = (...mots) => mots.some((m) => s.includes(m));
    if (contient('cdd', 'altern')) return 'Vert';
    if (contient('visit')) return 'Jaune';
    if (contient('oubli', 'substitu')) return 'Rouge';
    if (contient('prestat', 'rim', 'stagi', 'extern', 'consult')) return 'Bleu institutionnel';
    if (!s || s === 'à compléter') return '';
    return 'Bleu turquoise';
  }
  const classeCouleur = { 'Vert': 'c-vert-carte', 'Jaune': 'c-jaune-carte', 'Rouge': 'c-rouge-carte', 'Bleu institutionnel': 'c-institutionnel-carte', 'Bleu turquoise': 'c-turquoise-carte' };
  const attente = (b) => Math.round((aujourdhui - b.cree) / JOUR);
  const etat = (b) => b.remisLe ? 'Remis' : 'À remettre';
  const enRetard = (b) => !b.remisLe && attente(b) > 7;

  function el(balise, classe, texte) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  function bouton(texte, classe, action, presse) {
    const b = el('button', classe, texte);
    b.type = 'button';
    if (presse !== undefined) b.setAttribute('aria-pressed', String(presse));
    b.addEventListener('click', action);
    return b;
  }

  // Actions en un clic (équivalent de setValue dans la mise en forme JSON).
  function remettre(b) { b.remisLe = new Date(aujourdhui); annoncer(b.prenom + ' ' + b.nom + ' : badge remis aujourd’hui.'); dessiner(); }
  function placer(b, lieu) { b.emplacement = lieu; annoncer('Badge de ' + b.prenom + ' ' + b.nom + ' : ' + (lieu === 'Accueil' ? 'déposé à l’accueil.' : 'avec moi.')); dessiner(); }
  function annoncer(texte) { const a = document.getElementById('demo-annonce'); if (a) a.textContent = texte; }

  /* ---------- Vue « Cartes à remettre » (galerie) ---------- */
  function vueCartes() {
    const ul = el('ul', 'cartes-badges');
    const liste = badges.filter((b) => !b.remisLe).sort((a, b) => a.cree - b.cree);
    if (!liste.length) zone.append(el('p', '', 'Tous les badges ont été remis. 🎉'));
    liste.forEach((b) => {
      const couleur = couleurBadge(b.statut);
      const li = el('li');
      const carte = el('article', 'carte-badge ' + (classeCouleur[couleur] || ''));
      const tete = el('div', 'carte-badge-tete');
      tete.append(el('span', 'initiales', b.nom[0] + b.prenom[0]));
      const nom = el('div', 'carte-badge-nom');
      nom.append(el('strong', '', b.nom + ' ' + b.prenom), el('span', '', 'Badge ' + (couleur ? couleur.toLowerCase() : 'à définir') + ' · ' + b.statut));
      const j = el('span', 'compteur-j' + (enRetard(b) ? ' retard' : ''), 'J+' + attente(b));
      j.append(el('small', '', enRetard(b) ? 'EN RETARD' : 'EN ATTENTE'));
      tete.append(nom, j);
      const corps = el('div', 'carte-badge-corps');
      const infos = el('dl', 'carte-infos');
      [['Demandé le', fmt(b.cree)], ['Remis le', 'Pas encore'], ['Emplacement', b.emplacement === 'Accueil' ? 'À l’accueil' : b.emplacement || 'À définir'],
        ['HotBox', b.hotbox ? (b.hotboxLe ? 'Remise' : 'À remettre') : 'Non proposée']].forEach(([t, v]) => {
        const d = el('div'); d.append(el('dt', '', t), el('dd', v === 'Pas encore' ? 'pas-encore' : '', v)); infos.append(d);
      });
      const choix = el('div', 'choix-emplacement');
      choix.append(bouton('Avec moi', '', () => placer(b, 'Avec moi'), b.emplacement === 'Avec moi'),
        bouton('À l’accueil', '', () => placer(b, 'Accueil'), b.emplacement === 'Accueil'));
      corps.append(el('p', 'remise-type', b.remise), infos, el('p', 'ou-badge', 'Où est le badge ?'), choix,
        bouton('✓ Badge remis', 'bouton-remis', () => remettre(b)));
      carte.append(tete, corps);
      li.append(carte);
      ul.append(li);
    });
    zone.append(ul);
  }

  /* ---------- Vue « Tous les éléments » (lignes) ---------- */
  function vueLignes() {
    const ul = el('ul', 'lignes-badges');
    [...badges].sort((a, b) => b.cree - a.cree).forEach((b) => {
      const couleur = couleurBadge(b.statut);
      const li = el('li', 'ligne-badge ' + (classeCouleur[couleur] || ''));
      if (!b.remisLe) li.classList.add(enRetard(b) ? 'en-retard' : 'a-remettre', b.emplacement === 'Accueil' ? 'a-l-accueil' : b.emplacement === 'Avec moi' ? 'avec-moi' : 'sans-lieu');
      const infos = el('div', 'ligne-badge-infos');
      infos.append(el('strong', '', b.nom + ' ' + b.prenom), el('span', '', b.statut + ' · créé le ' + fmt(b.cree)));
      const actions = el('div', 'ligne-badge-actions');
      const pastille = b.remisLe ? el('span', 'etat-pastille remis', '✓ Remis le ' + fmt(b.remisLe))
        : el('span', 'etat-pastille' + (enRetard(b) ? ' retard' : ''), (enRetard(b) ? '⚠ En retard · ' : '⏳ À remettre · ') + attente(b) + ' j');
      actions.append(pastille, el('span', 'etat-pastille remis-type', b.remise));
      if (!b.remisLe) {
        actions.append(bouton('Avec moi', 'mini-bouton', () => placer(b, 'Avec moi'), b.emplacement === 'Avec moi'),
          bouton('À l’accueil', 'mini-bouton', () => placer(b, 'Accueil'), b.emplacement === 'Accueil'),
          bouton('✓ Remis aujourd’hui', 'mini-bouton vert', () => remettre(b)));
      }
      li.append(el('span', 'initiales', b.nom[0] + b.prenom[0]), infos, actions);
      ul.append(li);
    });
    zone.append(ul);
  }

  /* ---------- Vue « Statistiques » (groupes avec compteur et barre) ---------- */
  function groupe(titre, cles, classeDe) {
    zone.append(el('p', 'stats-titre', titre));
    const ul = el('ul', 'groupes-stats');
    const max = Math.max(1, ...cles.map(([, n]) => n));
    cles.forEach(([nom, n]) => {
      const li = el('li', classeDe ? classeDe(nom) : '');
      const barre = el('span', 'barre-stat');
      barre.style.width = Math.round((n / max) * 100) + '%';
      li.append(el('strong', '', nom || 'Non renseigné'), el('span', 'nb', String(n)), barre);
      ul.append(li);
    });
    zone.append(ul);
  }
  function compter(fn) {
    const total = new Map();
    badges.forEach((b) => total.set(fn(b), (total.get(fn(b)) || 0) + 1));
    return [...total.entries()];
  }
  function vueStats() {
    groupe('Regroupé par État remise', compter(etat).sort(), (n) => n === 'Remis' ? 'g-remis' : 'g-remettre');
    groupe('Regroupé par Mois demande', compter((b) => moisDe(b.cree)).sort().reverse());
    groupe('Regroupé par Couleur badge', compter((b) => couleurBadge(b.statut)).sort((a, b) => b[1] - a[1]));
  }

  function dessiner() {
    zone.replaceChildren();
    if (vue === 'cartes') vueCartes(); else if (vue === 'lignes') vueLignes(); else vueStats();
    const aRemettre = badges.filter((b) => !b.remisLe).length;
    const retards = badges.filter(enRetard).length;
    resume.replaceChildren();
    [['À remettre', aRemettre], ['En retard (+7 j)', retards], ['Remis', badges.length - aRemettre], ['Total', badges.length]].forEach(([t, n]) => {
      const s = el('span', '', t + ' : '); s.append(el('b', '', String(n))); resume.append(s);
    });
    onglets.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.vue === vue)));
  }

  /* ---------- Flux « Alerte badges » ---------- */
  function fluxAlerte() {
    const retards = badges.filter(enRetard);
    sortie.replaceChildren();
    const message = el('div', 'message-teams');
    const entete = el('div', 'message-teams-entete');
    entete.append(el('b', '', 'Flow bot'), el('span', '', 'Canal Général · ' + new Date().toLocaleDateString('fr-FR') + ' 08:30'));
    message.append(entete);
    if (!retards.length) {
      message.append(el('p', '', 'Condition fausse : aucun badge en attente depuis plus de 7 jours, aucun message n’est publié.'));
    } else {
      message.append(el('strong', '', retards.length + ' badge(s) en attente depuis plus de 7 jours'));
      const table = el('table');
      const thead = el('tr');
      ['Nom', 'Prénom', 'Demandé le', 'Jours d’attente', 'Emplacement'].forEach((t) => thead.append(el('th', '', t)));
      table.append(thead);
      retards.forEach((b) => {
        const tr = el('tr');
        [b.nom, b.prenom, fmt(b.cree), String(attente(b)), b.emplacement || ''].forEach((v) => tr.append(el('td', '', v)));
        table.append(tr);
      });
      message.append(table);
    }
    sortie.append(message);
  }

  /* ---------- Flux « Archive mensuelle » ---------- */
  function csvMoisPrecedent() {
    const debut = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() - 1, 1);
    const fin = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);
    const propre = (v) => String(v ?? '').replace(/;/g, ',').replace(/[\r\n]+/g, ' ');
    const lignes = badges.filter((b) => b.cree >= debut && b.cree < fin).map((b) => [
      b.nom, b.prenom, fmt(b.cree), b.statut, couleurBadge(b.statut), b.remise, fmt(b.remisLe),
      b.emplacement, b.hotbox ? 'OUI' : 'NON', fmt(b.hotboxLe), ''
    ].map(propre).join(';'));
    const entetes = 'Nom;Prénom;Date création;Statut;Couleur badge;Remise;Remis le;Emplacement;HotBox proposée;HotBox remise le;Commentaires';
    return { nom: 'Badges_' + moisDe(debut) + '.csv', texte: [entetes, ...lignes].join('\r\n'), nombre: lignes.length };
  }
  function fluxArchive() {
    const { nom, texte, nombre } = csvMoisPrecedent();
    sortie.replaceChildren();
    const message = el('div', 'message-teams');
    const entete = el('div', 'message-teams-entete');
    entete.append(el('b', '', 'Archive mensuelle'), el('span', '', 'Documents › General › Archives badges › ' + nom));
    message.append(entete, el('p', '', nombre + ' demande(s) du mois écoulé. Séparateur « ; » et BOM UTF-8 pour qu’Excel ouvre le fichier en colonnes avec les accents.'));
    message.append(el('pre', 'apercu-csv', texte));
    const telecharger = bouton('↓ Télécharger ' + nom, 'demo-action', () => {
      const blob = new Blob(['﻿' + texte], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = el('a'); a.href = url; a.download = nom; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });
    telecharger.style.marginTop = '.6rem';
    message.append(telecharger);
    sortie.append(message);
  }

  onglets.forEach((o) => o.addEventListener('click', () => { vue = o.dataset.vue; dessiner(); }));
  racine.querySelector('[data-flux="alerte"]')?.addEventListener('click', fluxAlerte);
  racine.querySelector('[data-flux="archive"]')?.addEventListener('click', fluxArchive);
  racine.querySelector('[data-flux="reset"]')?.addEventListener('click', () => {
    badges = initiales(); sortie.replaceChildren(); annoncer('Démonstration réinitialisée.'); dessiner();
  });
  racine.hidden = false;
  document.getElementById('demo-sans-js')?.remove();
  dessiner();
})();
