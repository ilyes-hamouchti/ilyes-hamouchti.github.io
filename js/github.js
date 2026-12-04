/*
 * Dépôts publics chargés en direct depuis l'API REST de GitHub.
 * - Lecture seule, sans clé d'API : rien de secret n'est présent dans le site.
 * - Les réponses sont gardées 15 minutes dans sessionStorage pour limiter
 *   les appels (l'API publique autorise 60 requêtes par heure et par visiteur).
 * - Toutes les données reçues sont insérées avec textContent et les liens
 *   sont vérifiés : une réponse modifiée ne peut pas injecter de code.
 */
(() => {
  'use strict';
  const zone = document.getElementById('depots');
  if (!zone || !window.fetch) return;
  const utilisateur = zone.dataset.githubUtilisateur;
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(utilisateur || '')) return;
  const liste = zone.querySelector('.depots-liste');
  const statut = zone.querySelector('.depots-statut');
  const CLE = 'portfolio-github-' + utilisateur;
  const DUREE = 15 * 60 * 1000;
  const NOMBRE = 6;
  const SECOURS = [
    { name: 'ilyes-hamouchti.github.io', description: 'Ce portfolio : HTML, CSS, JavaScript, composants React et vue 3D three.js.', html_url: 'https://github.com/' + utilisateur + '/ilyes-hamouchti.github.io', language: 'HTML' },
    { name: 'simmu-impot', description: 'Simulation d’impôt sur le revenu avec calcul progressif dans le navigateur.', html_url: 'https://github.com/' + utilisateur + '/simmu-impot', language: 'JavaScript' },
    { name: 'Project-School', description: 'EYE’s.Contact : site de présentation d’une entreprise fictive (formation IPSSI).', html_url: 'https://github.com/' + utilisateur + '/Project-School', language: 'CSS' }
  ];

  const relatif = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
  function depuis(dateTexte) {
    const date = new Date(dateTexte);
    if (Number.isNaN(date.getTime())) return '';
    const secondes = (date.getTime() - Date.now()) / 1000;
    const unites = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unite, duree] of unites) {
      if (Math.abs(secondes) >= duree) return relatif.format(Math.round(secondes / duree), unite);
    }
    return 'à l’instant';
  }

  // N'accepte que des liens https vers GitHub (ou https pour une démo).
  function lienSur(url, githubSeulement) {
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:') return null;
      if (githubSeulement && u.hostname !== 'github.com') return null;
      return u.href;
    } catch { return null; }
  }

  function element(balise, classe, texte) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }

  function squelettes() {
    liste.replaceChildren(...Array.from({ length: 3 }, () => {
      const li = element('li');
      li.append(element('div', 'depot-squelette'));
      li.setAttribute('aria-hidden', 'true');
      return li;
    }));
  }

  function afficher(depots, activite) {
    const cartes = depots.slice(0, NOMBRE).map((depot) => {
      const url = lienSur(depot.html_url, true);
      if (!url) return null;
      const li = element('li');
      const carte = element('a', 'depot-carte projecteur');
      carte.href = url;
      carte.rel = 'noopener noreferrer';
      carte.append(element('span', 'depot-nom', String(depot.name || '').slice(0, 100)));
      carte.append(element('span', 'depot-description',
        String(depot.description || 'Dépôt sans description.').slice(0, 180)));
      const meta = element('span', 'depot-meta');
      if (depot.language) meta.append(element('span', 'depot-langue', String(depot.language).slice(0, 30)));
      if (depot.stargazers_count !== undefined) meta.append(element('span', '', '★ ' + (Number(depot.stargazers_count) || 0)));
      const maj = depuis(depot.pushed_at || depot.updated_at);
      if (maj) meta.append(element('span', '', 'mis à jour ' + maj));
      carte.append(meta);
      li.append(carte);
      return li;
    }).filter(Boolean);
    liste.replaceChildren(...cartes);

    statut.replaceChildren();
    statut.append(element('span', 'ok', '● '), document.createTextNode(
      depots.length + ' dépôt' + (depots.length > 1 ? 's' : '') + ' public' + (depots.length > 1 ? 's' : '')));
    if (activite) {
      statut.append(document.createTextNode(' · dernier push sur « ' + String(activite.depot).slice(0, 80) + ' » ' + depuis(activite.date)));
    }
  }

  async function lireJson(url) {
    const controleur = new AbortController();
    const delai = setTimeout(() => controleur.abort(), 8000);
    try {
      const reponse = await fetch(url, {
        headers: { Accept: 'application/vnd.github+json' },
        credentials: 'omit', referrerPolicy: 'no-referrer', signal: controleur.signal
      });
      if (!reponse.ok) throw new Error('HTTP ' + reponse.status);
      return await reponse.json();
    } finally { clearTimeout(delai); }
  }

  async function charger() {
    try {
      const memo = JSON.parse(sessionStorage.getItem(CLE) || 'null');
      if (memo && Date.now() - memo.temps < DUREE && Array.isArray(memo.depots)) return memo;
    } catch { /* stockage indisponible */ }
    const base = 'https://api.github.com/users/' + encodeURIComponent(utilisateur);
    const [depots, evenements] = await Promise.all([
      lireJson(base + '/repos?sort=pushed&per_page=30&type=owner'),
      lireJson(base + '/events/public?per_page=30').catch(() => [])
    ]);
    if (!Array.isArray(depots)) throw new Error('réponse inattendue');
    const push = Array.isArray(evenements) ? evenements.find((e) => e && e.type === 'PushEvent') : null;
    const donnees = {
      temps: Date.now(),
      // On ne garde que les champs utiles.
      depots: depots.filter((d) => d && !d.fork && !d.private).map((d) => ({
        name: d.name, description: d.description, html_url: d.html_url, language: d.language,
        stargazers_count: d.stargazers_count, pushed_at: d.pushed_at, updated_at: d.updated_at
      })),
      activite: push && push.repo ? { depot: String(push.repo.name || '').split('/').pop(), date: push.created_at } : null
    };
    try { sessionStorage.setItem(CLE, JSON.stringify(donnees)); } catch { /* sans mémoire */ }
    return donnees;
  }

  // On ne contacte GitHub que lorsque la section approche de l'écran.
  function demarrer() {
    squelettes();
    statut.textContent = '$ git fetch github.com/' + utilisateur + ' …';
    charger()
      .then((donnees) => afficher(donnees.depots, donnees.activite))
      .catch(() => {
        // Repli hors ligne : quelques dépôts connus, sans données en direct.
        afficher(SECOURS, null);
        statut.textContent = 'GitHub ne répond pas pour le moment : voici une sélection de mes dépôts.';
      });
  }

  if ('IntersectionObserver' in window) {
    const observateur = new IntersectionObserver((entrees) => {
      if (!entrees.some((e) => e.isIntersecting)) return;
      observateur.disconnect();
      demarrer();
    }, { rootMargin: '400px 0px' });
    observateur.observe(zone);
  } else {
    demarrer();
  }
})();
