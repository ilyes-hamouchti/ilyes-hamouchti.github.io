/*
 * ilyes.sh — terminal-assistant de l'accueil (sans bibliothèque, sans serveur).
 *
 * 1. Il « tape » la présentation déjà écrite dans le HTML (lisible sans JavaScript).
 * 2. Il devient ensuite interactif, avec deux façons de dialoguer :
 *    - des commandes de développeur (help, ls, cat, cd, scan, hash, neofetch…) ;
 *    - des questions en langage naturel (« tu fais quoi en alternance ? »,
 *      « quel est ton niveau en React ? »), comprises localement grâce à des mots-clés,
 *      une tolérance aux fautes de frappe (distance de Damerau-Levenshtein) et la
 *      détection des compétences et des projets présents dans la page.
 * 3. Les réponses s'écrivent progressivement, avec un indicateur de réflexion,
 *    des suggestions cliquables et une autocomplétion « fantôme ».
 *
 * Les connaissances viennent de la page elle-même (compétences, projets, parcours,
 * veilles, citation) : quand la page change, l'assistant suit sans autre modification.
 *
 * Sécurité :
 * - aucune donnée saisie ne quitte le navigateur (pas d'IA en ligne, pas de journal) ;
 * - la saisie n'est jamais interprétée comme du HTML ou du code : tout passe par textContent ;
 * - les liens produits sont filtrés (même site, https vers une liste blanche, mailto) ;
 * - le code respecte la CSP du site (aucun script en ligne, aucun eval) et Trusted Types ;
 * - les fonctions de cryptographie utilisent l'API Web Crypto du navigateur.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
   * 0. Éléments de la page et réglages
   * ------------------------------------------------------------------ */
  const ecran = document.getElementById('terminal-ecran');
  if (!ecran) return;
  const intro = ecran.querySelector('.terminal-intro');
  const historique = ecran.querySelector('.terminal-historique');
  const saisie = ecran.querySelector('.terminal-saisie');
  const champ = document.getElementById('terminal-commande');
  const annonce = document.getElementById('terminal-annonce');
  const aide = document.getElementById('terminal-aide');
  const effets = window.PortfolioEffets;

  const VERSION = '2.0';
  const LONGUEUR_MAX = 120;          // longueur maximale d'une saisie
  const LIGNES_MAX = 400;            // au-delà, les plus anciennes lignes sont retirées
  const PROMPT = 'ilyes@portfolio:~$ ';
  const debutSession = Date.now();

  const mouvement = () => (effets ? effets.mouvementAutorise() : true);
  const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms));

  const commandesPassees = [];
  let position = 0;
  let occupe = false;          // une réponse est en cours d'affichage
  let accelerer = false;       // l'utilisateur veut voir la fin tout de suite
  let interrompre = false;     // Ctrl+C : on arrête la réponse en cours
  const fileAttente = [];

  /* ------------------------------------------------------------------
   * 1. Outils de texte
   * ------------------------------------------------------------------ */

  // Minuscules, sans accents ni ponctuation : « Compétences ? » → « competences ».
  function normaliser(texte) {
    return String(texte)
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’']/g, ' ')
      .replace(/[^a-z0-9.+#\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Distance de Damerau-Levenshtein (insertion, suppression, substitution, inversion).
  function distance(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 3) return 99;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cout = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  // Un mot de la saisie correspond-il à un mot-clé ? (début de mot, ou faute de frappe légère)
  function correspond(mot, cle) {
    if (mot === cle) return true;
    if (cle.length >= 4 && mot.startsWith(cle)) return true;
    if (cle.length >= 5 && mot.length >= 4 && distance(mot, cle) <= 1) return true;
    if (cle.length >= 8 && distance(mot, cle) <= 2) return true;
    return false;
  }

  // Seuls ces liens peuvent être affichés (défense en profondeur).
  function lienSur(lien) {
    if (!lien) return null;
    if (/^mailto:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(lien)) return lien;
    if (/^#[a-z0-9-]+$/i.test(lien)) return lien;
    try {
      const url = new URL(lien, location.href);
      if (url.origin === location.origin) return url.href;
      if (url.protocol === 'https:' && /(^|\.)(github\.com|linkedin\.com)$/.test(url.hostname)) return url.href;
    } catch { /* lien invalide */ }
    return null;
  }

  /* ------------------------------------------------------------------
   * 2. Affichage
   * ------------------------------------------------------------------ */

  // Fabrique une ligne. Chaque morceau est [texte, classe, lien] ; tout passe par textContent.
  function creerLigne(morceaux, classe) {
    const element = document.createElement('span');
    element.className = 'ligne' + (classe ? ' ' + classe : '');
    const liste = Array.isArray(morceaux) ? morceaux : [[String(morceaux)]];
    const parties = liste.map(([texte, classeMorceau, lien]) => {
      const sur = lienSur(lien);
      const morceau = document.createElement(sur ? 'a' : 'span');
      if (sur) {
        morceau.href = sur;
        if (/^https:/.test(sur) && !sur.startsWith(location.origin)) morceau.rel = 'noopener noreferrer';
      }
      if (classeMorceau) morceau.className = classeMorceau;
      element.append(morceau);
      return { morceau, texte: String(texte ?? '') };
    });
    return { element, parties };
  }

  function ajouter(element) {
    historique.append(element);
    while (historique.childElementCount > LIGNES_MAX) historique.firstElementChild.remove();
    defilerEnBas();
  }

  function defilerEnBas() { ecran.scrollTop = ecran.scrollHeight; }

  // Écrit une ligne, caractère par caractère si les animations sont autorisées.
  async function ecrire(morceaux, classe) {
    const { element, parties } = creerLigne(morceaux, classe);
    ajouter(element);
    const total = parties.reduce((n, p) => n + p.texte.length, 0);
    const anime = mouvement() && !accelerer && total > 0;
    if (!anime) {
      parties.forEach((p) => { p.morceau.textContent = p.texte; });
      return element;
    }
    // Vitesse adaptée : une longue ligne s'écrit plus vite, jamais plus de ~0,45 s.
    const pas = Math.max(1, Math.ceil(total / 90));
    const delai = Math.min(14, 450 / Math.max(1, total / pas));
    for (const p of parties) {
      for (let i = 0; i < p.texte.length; i += pas) {
        if (accelerer || interrompre) { p.morceau.textContent = p.texte; break; }
        p.morceau.textContent = p.texte.slice(0, i + pas);
        await attendre(delai);
      }
      p.morceau.textContent = p.texte;
    }
    defilerEnBas();
    return element;
  }

  // Raccourci : écrit plusieurs lignes à la suite.
  async function ecrireTout(lignes) {
    for (const [morceaux, classe] of lignes) {
      if (interrompre) return;
      await ecrire(morceaux, classe);
    }
  }

  // Ligne d'invite « ilyes@portfolio:~$ commande ».
  function invite(commande) {
    const { element, parties } = creerLigne([[PROMPT, 'invite'], [commande, 'saisie-passee']]);
    parties.forEach((p) => { p.morceau.textContent = p.texte; });
    ajouter(element);
  }

  // Indicateur « l'assistant réfléchit » (points braille animés).
  async function reflechir(texte, duree) {
    const { element, parties } = creerLigne([['⠋ ', 'roue'], [texte, 'discret']], 'reflexion');
    parties.forEach((p) => { p.morceau.textContent = p.texte; });
    ajouter(element);
    if (mouvement() && !accelerer) {
      const images = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
      const fin = Date.now() + duree;
      let i = 0;
      while (Date.now() < fin && !accelerer && !interrompre) {
        parties[0].morceau.textContent = images[i++ % images.length] + ' ';
        await attendre(70);
      }
    }
    element.remove();
  }

  // Barre de progression animée, puis résultat (pour scan, hack…).
  async function progression(libelle, duree) {
    const { element, parties } = creerLigne([['[', 'discret'], ['', 'barre'], [']', 'discret'], [' ' + libelle, 'discret']]);
    parties.forEach((p) => { p.morceau.textContent = p.texte; });
    ajouter(element);
    const largeur = 16;
    const etapes = mouvement() && !accelerer ? 16 : 1;
    for (let i = 1; i <= etapes; i++) {
      if (accelerer || interrompre) break;
      parties[1].morceau.textContent = '■'.repeat(Math.round((i / etapes) * largeur)).padEnd(largeur, '·');
      await attendre(duree / etapes);
    }
    parties[1].morceau.textContent = '■'.repeat(largeur);
    return element;
  }

  // Suggestions cliquables affichées sous la dernière réponse.
  function suggerer(liste) {
    historique.querySelectorAll('.terminal-suggestions').forEach((e) => e.remove());
    const propres = [...new Set(liste)].filter(Boolean).slice(0, 5);
    if (!propres.length) return;
    const conteneur = document.createElement('div');
    conteneur.className = 'terminal-suggestions';
    conteneur.setAttribute('role', 'group');
    conteneur.setAttribute('aria-label', 'Suggestions');
    propres.forEach((texte) => {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'puce';
      bouton.textContent = texte;
      bouton.addEventListener('click', () => { soumettre(texte); champ.focus({ preventScroll: true }); });
      conteneur.append(bouton);
    });
    ajouter(conteneur);
  }

  function aller(cible) {
    const element = document.querySelector(cible);
    if (element) element.scrollIntoView({ behavior: mouvement() ? 'smooth' : 'auto' });
  }

  /* ------------------------------------------------------------------
   * 3. Connaissances lues dans la page
   * ------------------------------------------------------------------ */
  const texteDe = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  function lireCompetences() {
    return [...document.querySelectorAll('#competences .niveaux li')].map((li) => {
      const jauge = li.querySelector('.jauge');
      const nom = [...li.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('').trim();
      const niveau = parseFloat(String(jauge?.getAttribute('aria-label') || '0').replace(',', '.'));
      const categorie = texteDe(li.closest('.competences-bloc')?.querySelector('h3'));
      return { nom, niveau, categorie, cle: normaliser(nom) };
    }).filter((c) => c.nom);
  }

  function lireProjets() {
    return [...document.querySelectorAll('#projets .projet-apercu')].map((carte) => ({
      titre: texteDe(carte.querySelector('h3')),
      type: texteDe(carte.querySelector('.repere')),
      resume: texteDe(carte.querySelector('.projet-description > p:not(.repere)')),
      technos: [...carte.querySelectorAll('.technologies li')].map(texteDe),
      lien: carte.querySelector('a.lien-texte')?.getAttribute('href') || ''
    })).filter((p) => p.titre);
  }

  function lireParcours(titre) {
    const bloc = [...document.querySelectorAll('#parcours .parcours-colonnes > div')]
      .find((div) => normaliser(texteDe(div.querySelector('h3'))) === titre);
    return bloc ? [...bloc.querySelectorAll('li')].map((li) => ({
      date: texteDe(li.querySelector('.parcours-date')),
      titre: texteDe(li.querySelector('h4')),
      detail: texteDe(li.querySelector('p'))
    })) : [];
  }

  function lireVeilles() {
    return [...document.querySelectorAll('#veille .veille-carte')].map((carte) => ({
      nom: texteDe(carte.querySelector('h3')),
      numero: texteDe(carte.querySelector('.veille-numero')),
      derniere: texteDe(carte.querySelector('li')),
      lien: carte.getAttribute('href') || ''
    }));
  }

  // Alias pratiques pour retrouver une compétence dans une question.
  const ALIAS_COMPETENCES = {
    js: 'javascript', node: 'node.js', nodejs: 'node.js', html: 'html5 / css3', css: 'html5 / css3',
    html5: 'html5 / css3', css3: 'html5 / css3', git: 'git / github', vscode: 'visual studio',
    teams: 'microsoft teams', project: 'microsoft project', mysql: 'sql', postgresql: 'sql',
    drawio: 'draw.io', anglais: 'anglais', arabe: 'arabe', espagnol: 'espagnol'
  };

  function trouverCompetence(mots) {
    const competences = lireCompetences();
    for (const mot of mots) {
      const cible = ALIAS_COMPETENCES[mot] || mot;
      const trouvee = competences.find((c) => c.cle === cible || c.cle.split(/[\s/]+/).includes(cible) ||
        (cible.length >= 4 && c.cle.startsWith(cible)) || (cible.length >= 5 && distance(cible, c.cle) <= 1));
      if (trouvee) return trouvee;
    }
    return null;
  }

  // Forme compacte d'un titre : « EYE’s.Contact » → « eyescontact ».
  const compact = (texte) => normaliser(texte).replace(/[^a-z0-9]/g, '');
  // Nom court d'un projet, utilisé dans les suggestions : « simmu-impot », « eyes », « veille ».
  const nomCourt = (titre) => normaliser(titre.replace(/[’']/g, '')).split(/[\s.]/)[0];

  function trouverProjet(texte) {
    const cible = compact(normaliser(texte).replace(/^(le |la |l |projet )+/, ''));
    if (cible.length < 3) return null;
    const projets = lireProjets();
    return projets.find((p) => compact(p.titre).startsWith(cible) || cible.startsWith(compact(p.titre))) ||
      projets.find((p) => compact(p.titre).includes(cible)) ||
      projets.find((p) => distance(cible, compact(p.titre).slice(0, cible.length)) <= 1 && cible.length >= 5) ||
      null;
  }

  // Une technologie d'un projet correspond-elle à une compétence ? (« Java » ≠ « JavaScript »)
  function utiliseCompetence(projet, competence) {
    const parties = competence.cle.split(/\s*\/\s*/).map((m) => m.replace(/\d+$/, ''));
    return projet.technos.some((t) => {
      const n = normaliser(t).replace(/\d+$/, '');
      return n === competence.cle || parties.includes(n);
    });
  }

  const jaugeTexte = (niveau) => {
    const plein = Math.floor(niveau);
    return '█'.repeat(plein) + (niveau % 1 ? '▌' : '') + '░'.repeat(5 - Math.ceil(niveau));
  };

  /* ------------------------------------------------------------------
   * 4. Commandes
   *    Chaque commande : description, catégorie, alias et action (async).
   *    L'action reçoit les arguments et renvoie un résumé pour les lecteurs d'écran.
   * ------------------------------------------------------------------ */
  const C = {};

  C.help = {
    categorie: 'système', description: 'afficher cette aide', alias: ['aide', '?', 'commandes'],
    action: async () => {
      await ecrire([['ilyes.sh ' + VERSION, 'succes'], [' — tapez une commande ou posez une question en français.', 'discret']]);
      const categories = ['découvrir', 'naviguer', 'sécurité', 'système'];
      for (const categorie of categories) {
        await ecrire([['# ' + categorie, 'info']]);
        for (const [nom, c] of Object.entries(C)) {
          if (c.categorie !== categorie || c.cache) continue;
          await ecrire([['  ' + (nom + (c.usage ? ' ' + c.usage : '')).padEnd(18), 'succes'], [c.description, 'discret']]);
        }
      }
      await ecrire([['Astuces : ', 'discret'], ['Tab', 'info'], [' complète · ', 'discret'], ['↑ ↓', 'info'],
        [' historique · ', 'discret'], ['Ctrl+L', 'info'], [' efface · ', 'discret'], ['Ctrl+C', 'info'], [' interrompt', 'discret']]);
      suggerer(['qui es-tu ?', 'projets', 'scan', 'ton niveau en react ?']);
      return 'Aide affichée.';
    }
  };

  C.whoami = {
    categorie: 'découvrir', description: 'qui suis-je ?', alias: ['qui', 'moi', 'presentation', 'profil'],
    action: async () => {
      await ecrireTout([
        [[['Ilyes Hamouchti', 'succes'], [' — développeur fullstack en formation, 21 ans.']]],
        ['Deuxième année de BTS SIO à l’IPSSI, en alternance à La Poste Groupe.'],
        ['J’aime voir une page prendre forme et comprendre comment une action produit un résultat,', 'discret'],
        ['côté client comme côté serveur. Organisé · Autonome · Créatif.', 'discret']
      ]);
      suggerer(['alternance', 'competences', 'projets', 'contact']);
      return 'Ilyes Hamouchti, développeur fullstack en formation, en alternance à La Poste Groupe.';
    }
  };

  C.alternance = {
    categorie: 'découvrir', description: 'mon alternance en cours', alias: ['entreprise', 'travail', 'job', 'poste'],
    action: async () => {
      const missions = [...document.querySelectorAll('#parcours .alternance-missions li')].map(texteDe);
      await ecrireTout([
        [[['[EN COURS] ', 'succes'], ['Contrat d’apprentissage — La Poste Groupe (siège, Paris 15e)']]],
        ['Poste   : gestionnaire processus national'],
        ['Période : septembre 2026 → juin 2027', 'discret'],
        ['Rythme  : 1 semaine en entreprise / 1 semaine en formation', 'discret']
      ]);
      if (missions.length) {
        await ecrire('Missions :', 'info');
        for (const m of missions.slice(0, 4)) await ecrire([['  ▸ ', 'succes'], [m]]);
      }
      suggerer(['formation', 'experiences', 'cd parcours']);
      return 'Alternance en cours à La Poste Groupe, gestionnaire processus national.';
    }
  };

  C.formation = {
    categorie: 'découvrir', description: 'mes études', alias: ['etudes', 'ecole', 'diplomes', 'cursus'],
    action: async () => {
      const liste = lireParcours('formation');
      for (const f of liste) await ecrire([['▸ ', 'succes'], [f.titre], ['  ' + f.date.toLowerCase(), 'discret']]);
      suggerer(['experiences', 'alternance', 'competences']);
      return 'Formation : ' + liste.map((f) => f.titre).join(', ') + '.';
    }
  };

  C.experiences = {
    categorie: 'découvrir', description: 'stages et expériences', alias: ['experience', 'stages', 'stage'],
    action: async () => {
      const liste = lireParcours('experiences');
      for (const e of liste) {
        await ecrire([['▸ ', 'succes'], [e.titre], ['  ' + e.date.toLowerCase(), 'discret']]);
        await ecrire('    ' + e.detail.split(' · ')[0], 'discret');
      }
      suggerer(['alternance', 'projets', 'cv']);
      return liste.length + ' expériences affichées.';
    }
  };

  C.competences = {
    categorie: 'découvrir', usage: '[nom]', description: 'mes langages et outils', alias: ['skills', 'stack', 'technos', 'langages'],
    action: async (args) => {
      if (args.length) {
        const trouvee = trouverCompetence(args.map(normaliser));
        if (trouvee) return repondreCompetence(trouvee);
      }
      const competences = lireCompetences();
      let categorie = '';
      for (const c of competences) {
        if (c.categorie !== categorie) { categorie = c.categorie; await ecrire([['# ' + categorie.toLowerCase(), 'info']]); }
        await ecrire([['  ' + c.nom.padEnd(18)], [jaugeTexte(c.niveau), 'succes'], ['  ' + String(c.niveau).replace('.', ',') + '/5', 'discret']]);
      }
      suggerer(['ton niveau en react ?', 'projets', 'github']);
      return competences.length + ' compétences affichées avec leur niveau.';
    }
  };

  C.projets = {
    categorie: 'découvrir', description: 'mes réalisations', alias: ['projects', 'realisations', 'travaux'],
    action: async () => {
      const projets = lireProjets();
      for (const p of projets) {
        await ecrire([['▸ ' + p.titre, 'succes'], ['  ' + p.type.replace(/^\d+\s*\/\s*/, ''), 'discret']]);
        await ecrire('    ' + p.resume, 'discret');
        await ecrire([['    ' + p.technos.join(' · '), 'info']]);
      }
      suggerer(projets.map((p) => 'ouvre ' + nomCourt(p.titre)).concat(['github']));
      return projets.length + ' projets : ' + projets.map((p) => p.titre).join(', ') + '.';
    }
  };

  C.ouvre = {
    categorie: 'naviguer', usage: '<projet>', description: 'ouvrir la page d’un projet', alias: ['open', 'voir'],
    action: async (args) => {
      const projet = trouverProjet(args.join(' '));
      if (!projet) {
        await ecrire([['Projet introuvable. ', 'erreur'], ['Projets disponibles :', 'discret']]);
        for (const p of lireProjets()) await ecrire('  ' + nomCourt(p.titre), 'succes');
        return 'Projet introuvable.';
      }
      const lien = lienSur(projet.lien);
      await ecrire([['→ Ouverture de ', 'discret'], [projet.titre, 'succes', lien], ['…', 'discret']]);
      if (lien) setTimeout(() => { location.href = lien; }, mouvement() ? 700 : 0);
      return 'Ouverture du projet ' + projet.titre + '.';
    }
  };

  C.github = {
    categorie: 'découvrir', description: 'mes dépôts publics, en direct', alias: ['repos', 'depots', 'git'],
    action: async () => {
      await reflechir('git fetch github.com/ilyes-hamouchti …', 500);
      const depots = await lireDepots();
      if (!depots) {
        await ecrire('GitHub ne répond pas pour le moment (limite de requêtes ?).', 'erreur');
      } else {
        for (const d of depots.slice(0, 6)) {
          const date = new Date(d.pushed_at || d.updated_at);
          await ecrire([['▸ ', 'succes'], [d.name, '', d.html_url], ['  ' + (d.language || '—') + ' · ' +
            date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }), 'discret']]);
        }
      }
      await ecrire([['→ ', 'discret'], ['github.com/ilyes-hamouchti', '', 'https://github.com/ilyes-hamouchti']]);
      suggerer(['projets', 'competences']);
      return depots ? depots.length + ' dépôts publics.' : 'GitHub indisponible.';
    }
  };

  C.veille = {
    categorie: 'découvrir', description: 'mes veilles technologiques', alias: ['veilles', 'actus'],
    action: async () => {
      for (const v of lireVeilles()) {
        await ecrire([[v.numero.padEnd(26), 'info'], [v.nom, 'succes', v.lien]]);
        await ecrire('  dernière entrée : ' + v.derniere, 'discret');
      }
      await ecrire([['  méthode           ', 'info'], ['veille.html', '', 'veille.html']]);
      suggerer(['competences react', 'competences node']);
      return 'Deux veilles : React et Node.js.';
    }
  };

  C.cv = {
    categorie: 'découvrir', description: 'afficher mon CV', alias: ['curriculum', 'resume'],
    action: async () => {
      await ecrire('→ Ouverture de cv-ilyes-hamouchti.pdf…', 'discret');
      document.querySelector('[data-cv-ouvrir]')?.click();
      return 'Ouverture du CV.';
    }
  };

  C.contact = {
    categorie: 'découvrir', description: 'me contacter', alias: ['mail', 'email', 'joindre'],
    action: async () => {
      await ecrireTout([
        [[['e-mail   : ', 'discret'], ['ilyes.hamouchti@gmail.com', '', 'mailto:ilyes.hamouchti@gmail.com']]],
        [[['linkedin : ', 'discret'], ['linkedin.com/in/ilyes-hamouchti', '', 'https://www.linkedin.com/in/ilyes-hamouchti/']]],
        [[['github   : ', 'discret'], ['github.com/ilyes-hamouchti', '', 'https://github.com/ilyes-hamouchti']]],
        ['Je réponds avec plaisir aux questions sur mon alternance, ma formation ou mes projets.', 'discret']
      ]);
      suggerer(['cv', 'cd contact']);
      return 'Coordonnées affichées.';
    }
  };

  // --- Naviguer -------------------------------------------------------
  const SECTIONS = {
    accueil: '#accueil', apropos: '#a-propos', 'a-propos': '#a-propos', parcours: '#parcours',
    competences: '#competences', projets: '#projets', veille: '#veille', citation: '#citation', contact: '#contact'
  };
  const FICHIERS = {
    'apropos.txt': 'whoami', 'alternance.txt': 'alternance', 'formation.txt': 'formation',
    'experiences.txt': 'experiences', 'competences.md': 'competences', 'contact.vcf': 'contact',
    'cv.pdf': 'cv', 'citation.txt': 'citation', '.secret': 'secret'
  };

  C.ls = {
    categorie: 'naviguer', description: 'lister les fichiers', alias: ['dir', 'll'],
    action: async (args) => {
      const tout = args.some((a) => /^-\w*a/.test(a));
      const noms = Object.keys(FICHIERS).filter((n) => tout || !n.startsWith('.'));
      await ecrire([['projets/  parcours/  veille/  ', 'info'], [noms.join('  ')]]);
      if (!tout) await ecrire('(ls -a pour tout voir)', 'discret');
      suggerer(['cat apropos.txt', 'cd projets', 'ls -a']);
      return 'Fichiers listés.';
    }
  };

  C.cat = {
    categorie: 'naviguer', usage: '<fichier>', description: 'lire un fichier', alias: ['more', 'less', 'type'],
    action: async (args) => {
      const nom = normaliser(args[0] || '');
      const cible = FICHIERS[nom] || FICHIERS[nom + '.txt'];
      if (!cible) {
        await ecrire([['cat: ' + (args[0] || '') + ': fichier introuvable', 'erreur']]);
        suggerer(['ls']);
        return 'Fichier introuvable.';
      }
      return executerCommande(cible, []);
    }
  };

  C.cd = {
    categorie: 'naviguer', usage: '<section>', description: 'aller à une section de la page', alias: ['goto'],
    action: async (args) => {
      const nom = normaliser(args[0] || '').replace(/\/$/, '');
      const cible = SECTIONS[nom] || SECTIONS[Object.keys(SECTIONS).find((s) => correspond(nom, s)) || ''];
      if (!cible || !nom) {
        await ecrire([['cd: sections disponibles : ', 'discret'], [Object.keys(SECTIONS).filter((s) => s !== 'a-propos').join('  '), 'info']]);
        return 'Sections listées.';
      }
      await ecrire('→ ' + cible.slice(1), 'discret');
      aller(cible);
      return 'Défilement vers ' + cible.slice(1) + '.';
    }
  };

  // --- Sécurité -------------------------------------------------------
  function lireCsp() {
    const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    const directives = {};
    String(meta?.content || '').split(';').map((d) => d.trim()).filter(Boolean).forEach((d) => {
      const [nom, ...valeurs] = d.split(/\s+/);
      directives[nom] = valeurs;
    });
    return directives;
  }

  // Trusted Types : le navigateur le gère-t-il et la CSP l'exige-t-elle ?
  function trustedTypesExige() {
    return 'trustedTypes' in window && (lireCsp()['require-trusted-types-for'] || []).includes("'script'");
  }

  // Tente réellement une injection HTML sur un élément détaché (jamais affiché) :
  // Trusted Types doit la refuser. Le navigateur journalise le refus dans la console.
  function sondeInjection() {
    try {
      const sonde = document.createElement('div');
      sonde.innerHTML = '<b>sonde</b>';
      return false;
    } catch {
      return true;
    }
  }

  C.scan = {
    categorie: 'sécurité', description: 'auditer la sécurité de cette page, en direct', alias: ['audit', 'securite'],
    action: async () => {
      const csp = lireCsp();
      const a = (nom) => csp[nom] || [];
      const tiers = [...document.scripts].filter((s) => s.src && new URL(s.src).origin !== location.origin);
      const externes = [...document.querySelectorAll('a[href^="http"]')].filter((l) => new URL(l.href).origin !== location.origin);
      const liensSurs = externes.every((l) => /noopener/.test(l.rel));
      const controles = [
        ['Connexion chiffrée (HTTPS)', location.protocol === 'https:' || location.hostname === 'localhost',
          location.protocol === 'https:' ? 'https · TLS' : 'localhost (test local)'],
        ['Politique de sécurité (CSP)', Object.keys(csp).length > 0, Object.keys(csp).length + ' directives'],
        ['Scripts limités au site', a('script-src').join(' ') === "'self'", 'script-src ' + a('script-src').join(' ')],
        ['Aucun script tiers', tiers.length === 0, tiers.length + ' script(s) tiers'],
        ['Aucun eval / code en ligne', !/unsafe-(inline|eval)/.test(JSON.stringify(csp)), 'pas de unsafe-*'],
        ['Anti-clickjacking', window.top === window.self && a('frame-src').includes("'none'"), 'cadres interdits'],
        ['Trusted Types', trustedTypesExige(), 'exigés par la CSP'],
        ['Aucun formulaire sortant', a('form-action').includes("'none'"), "form-action 'none'"],
        ['Aucun cookie', document.cookie === '', 'document.cookie vide'],
        ['Liens externes isolés', liensSurs, externes.length + ' liens avec noopener']
      ];
      await ecrire([['ilyes-scan ' + VERSION, 'succes'], [' — audit local de ' + location.host + location.pathname, 'discret']]);
      let score = 0;
      for (const [nom, ok, detail] of controles) {
        if (interrompre) break;
        const element = await progression(nom, 160);
        element.replaceChildren();
        const { parties } = creerLigne([[ok ? '  ✔ ' : '  ✖ ', ok ? 'succes' : 'erreur'], [nom.padEnd(34)], [detail, 'discret']]);
        parties.forEach((p) => { p.morceau.textContent = p.texte; element.append(p.morceau); });
        if (ok) score++;
      }
      const note = Math.round((score / controles.length) * 100);
      await ecrire([['Score : ', 'info'], [score + '/' + controles.length + ' (' + note + ' %)', score === controles.length ? 'succes' : 'alerte']]);
      await ecrire('Tout est vérifié dans votre navigateur ; rien n’est envoyé.', 'discret');
      suggerer(['csp', 'hack', 'motdepasse']);
      return 'Audit terminé : ' + score + ' contrôles réussis sur ' + controles.length + '.';
    }
  };

  C.csp = {
    categorie: 'sécurité', description: 'lire la politique de sécurité du contenu', alias: ['headers', 'politique'],
    action: async () => {
      const csp = lireCsp();
      for (const [nom, valeurs] of Object.entries(csp)) await ecrire([[nom.padEnd(26), 'info'], [valeurs.join(' ') || '✓']]);
      await ecrire('Seuls les fichiers du site et api.github.com sont autorisés.', 'discret');
      return Object.keys(csp).length + ' directives CSP affichées.';
    }
  };

  C.hash = {
    categorie: 'sécurité', usage: '<texte>', description: 'empreinte SHA-256 (Web Crypto)', alias: ['sha256'],
    action: async (args, brut) => {
      const texte = brut.replace(/^\s*\S+\s*/, '');
      if (!texte) { await ecrire('usage : hash <texte>', 'discret'); return 'Usage de hash.'; }
      if (!crypto.subtle) { await ecrire('Web Crypto indisponible (connexion non sécurisée).', 'erreur'); return 'Indisponible.'; }
      const tampon = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
      const hex = [...new Uint8Array(tampon)].map((o) => o.toString(16).padStart(2, '0')).join('');
      await ecrire([['sha256  ', 'info'], [hex, 'succes']]);
      await ecrire('Une virgule de plus et l’empreinte change complètement : c’est l’effet avalanche.', 'discret');
      return 'Empreinte SHA-256 calculée.';
    }
  };

  C.motdepasse = {
    categorie: 'sécurité', usage: '[n]', description: 'générer un mot de passe robuste', alias: ['mdp', 'password', 'genpass'],
    action: async (args) => {
      const longueur = Math.min(64, Math.max(12, parseInt(args[0], 10) || 20));
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#$%&*+-=?@_';
      const resultat = [];
      // Tirage sans biais : on rejette les valeurs qui fausseraient la répartition.
      const limite = 256 - (256 % alphabet.length);
      while (resultat.length < longueur) {
        for (const octet of crypto.getRandomValues(new Uint8Array(longueur * 2))) {
          if (octet < limite && resultat.length < longueur) resultat.push(alphabet[octet % alphabet.length]);
        }
      }
      const motDePasse = resultat.join('');
      const entropie = Math.round(longueur * Math.log2(alphabet.length));
      await ecrire([['  ' + motDePasse, 'succes']]);
      await ecrire([['  ' + entropie + ' bits d’entropie', 'info'], [' · généré avec crypto.getRandomValues, jamais envoyé', 'discret']]);
      const conteneur = document.createElement('div');
      conteneur.className = 'terminal-suggestions';
      const copier = document.createElement('button');
      copier.type = 'button';
      copier.className = 'puce';
      copier.textContent = 'copier';
      copier.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(motDePasse); copier.textContent = 'copié ✓'; } catch { copier.textContent = 'copie impossible'; }
      });
      conteneur.append(copier);
      ajouter(conteneur);
      return 'Mot de passe de ' + longueur + ' caractères généré.';
    }
  };

  C.hack = {
    categorie: 'sécurité', description: 'essayer de pirater ce site 😈', alias: ['nmap', 'exploit', 'pirater', 'ssh'],
    action: async () => {
      const tentatives = [
        ['injection XSS via <script>', 'bloquée — tout est affiché en texte'],
        ['injection HTML via innerHTML', null],
        ['chargement d’un script externe', 'bloqué — CSP script-src \'self\''],
        ['affichage dans un cadre piégé', 'bloqué — frame-src \'none\' + anti-cadre'],
        ['envoi d’un formulaire', 'bloqué — form-action \'none\''],
        ['vol de cookie de session', 'rien à voler — aucun cookie']
      ];
      await ecrire([['Lancement de l’attaque…', 'alerte']]);
      for (const [cible, prevu] of tentatives) {
        if (interrompre) break;
        const element = await progression(cible, 220);
        // Celle-ci est une vraie tentative, faite sur un élément invisible.
        const bloquee = prevu ? true : sondeInjection();
        const resultat = prevu || (bloquee ? 'bloquée pour de vrai — Trusted Types (voir la console)' :
          'acceptée par ce navigateur, mais la saisie n’est jamais lue comme du HTML');
        element.replaceChildren();
        const { parties } = creerLigne([[bloquee ? '  ✖ ' : '  ! ', bloquee ? 'erreur' : 'alerte'], [cible.padEnd(32)], [resultat, 'discret']]);
        parties.forEach((p) => { p.morceau.textContent = p.texte; element.append(p.morceau); });
      }
      await ecrire([['0 faille exploitable. ', 'succes'], ['Bien essayé ! Pour me recruter plutôt : ', 'discret'], ['contact', 'info']]);
      suggerer(['scan', 'contact']);
      return 'Simulation d’attaque : toutes les tentatives sont bloquées.';
    }
  };

  // --- Système --------------------------------------------------------
  C.neofetch = {
    categorie: 'système', description: 'fiche système façon Linux', alias: ['fetch', 'info', 'sysinfo'],
    action: async () => {
      const ua = navigator.userAgent;
      const navigateur = (/Edg\//.test(ua) && 'Edge') || (/Firefox\//.test(ua) && 'Firefox') ||
        (/Chrome\//.test(ua) && 'Chrome') || (/Safari\//.test(ua) && 'Safari') || 'navigateur';
      const systeme = (/Windows/.test(ua) && 'Windows') || (/Android/.test(ua) && 'Android') ||
        (/iPhone|iPad/.test(ua) && 'iOS') || (/Mac OS/.test(ua) && 'macOS') || (/Linux/.test(ua) && 'Linux') || 'inconnu';
      const logo = [
        '██╗██╗  ██╗',
        '██║██║  ██║',
        '██║███████║',
        '██║██╔══██║',
        '██║██║  ██║',
        '╚═╝╚═╝  ╚═╝'
      ];
      const infos = [
        [['visiteur', 'succes'], ['@', 'discret'], ['portfolio', 'succes']],
        [['─────────────────', 'discret']],
        [['Shell     ', 'info'], ['ilyes.sh ' + VERSION]],
        [['Système   ', 'info'], [systeme]],
        [['Navig.    ', 'info'], [navigateur]],
        [['Langue    ', 'info'], [navigator.language || 'fr']],
        [['Écran     ', 'info'], [screen.width + '×' + screen.height]],
        [['Thème     ', 'info'], [document.documentElement.dataset.theme || 'nuit']],
        [['Sécurité  ', 'info'], ['CSP + Trusted Types']],
        [['Session   ', 'info'], [Math.round((Date.now() - debutSession) / 1000) + ' s']]
      ];
      for (let i = 0; i < Math.max(logo.length, infos.length); i++) {
        await ecrire([[(logo[i] || '').padEnd(14), 'logo'], ...(infos[i] || [])]);
      }
      await ecrire('Ces informations sont lues localement et ne quittent pas votre navigateur.', 'discret');
      return 'Fiche système affichée.';
    }
  };

  C.history = {
    categorie: 'système', description: 'commandes déjà tapées', alias: ['historique'],
    action: async () => {
      const liste = commandesPassees.slice(-15);
      const debut = commandesPassees.length - liste.length;
      for (let i = 0; i < liste.length; i++) await ecrire([[String(debut + i + 1).padStart(4) + '  ', 'discret'], [liste[i]]]);
      return liste.length + ' commandes.';
    }
  };

  C.date = {
    categorie: 'système', description: 'date et heure', alias: ['heure', 'time', 'uptime'],
    action: async () => {
      const texte = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date());
      await ecrire(texte);
      await ecrire('session ouverte depuis ' + Math.round((Date.now() - debutSession) / 1000) + ' s', 'discret');
      return texte;
    }
  };

  C.theme = {
    categorie: 'système', description: 'basculer jour / nuit', alias: ['jour', 'nuit', 'dark', 'light'],
    action: async () => {
      document.querySelector('.bouton-theme')?.click();
      await ecrire([['Thème : ', 'discret'], [document.documentElement.dataset.theme || 'nuit', 'succes']]);
      return 'Thème modifié.';
    }
  };

  C.animations = {
    categorie: 'système', description: 'mettre en pause / reprendre les animations', alias: ['pause', 'reprendre'],
    action: async () => {
      document.querySelector('.bouton-mouvement')?.click();
      await ecrire([['Animations : ', 'discret'], [mouvement() ? 'actives' : 'en pause', 'succes']]);
      return 'Animations basculées.';
    }
  };

  C.citation = {
    categorie: 'système', description: 'citation tech du jour', alias: ['quote'],
    action: async () => {
      const figure = document.getElementById('citation');
      await ecrire('« ' + texteDe(figure?.querySelector('blockquote')) + ' »', 'info');
      const legende = figure?.querySelector('figcaption')?.cloneNode(true);
      legende?.querySelector('.citation-original')?.remove();
      await ecrire(texteDe(legende), 'discret');
      return 'Citation affichée.';
    }
  };

  C.echo = {
    categorie: 'système', usage: '<texte>', description: 'répéter un texte', alias: ['print'],
    action: async (args, brut) => { const t = brut.replace(/^\s*\S+\s*/, ''); await ecrire(t); return t; }
  };

  C.clear = {
    categorie: 'système', description: 'effacer l’écran', alias: ['cls', 'effacer'],
    action: async () => { historique.replaceChildren(); intro.hidden = true; return 'Écran effacé.'; }
  };

  // Commandes cachées (ne figurent pas dans l'aide).
  C.sudo = {
    cache: true, alias: ['su', 'rm', 'chmod', 'root'],
    action: async () => {
      await ecrire('[sudo] accès refusé : ce portfolio est en lecture seule 🔒', 'erreur');
      await ecrire('Bien essayé. Mais vous pouvez toujours me recruter : tapez contact', 'discret');
      suggerer(['contact', 'hack']);
      return 'Accès refusé.';
    }
  };
  C.secret = {
    cache: true, alias: [],
    action: async () => {
      await ecrire([['🔑 ', ''], ['Vous avez trouvé le fichier caché. ', 'succes'], ['La vraie clé, c’est la curiosité.', 'discret']]);
      return 'Fichier caché trouvé.';
    }
  };
  C.exit = {
    cache: true, alias: ['quit', 'logout'],
    action: async () => {
      await ecrire('Impossible de quitter : vous êtes ici chez vous 🙂 Je vous emmène plutôt découvrir mes projets.', 'discret');
      aller('#projets');
      return 'Défilement vers les projets.';
    }
  };
  C.blague = {
    cache: true, alias: ['joke', 'drole'],
    action: async () => {
      const blagues = [
        'Il y a 10 types de personnes : celles qui comprennent le binaire, et les autres.',
        'Un développeur entre dans un bar. Il commande 1 bière. Puis 0. Puis 999999. Puis -1. Puis « une bière ».',
        '« Ça marche sur ma machine. » — Alors on va livrer ta machine.',
        'Pourquoi les développeurs confondent Halloween et Noël ? Parce que OCT 31 = DEC 25.'
      ];
      const tirage = crypto.getRandomValues(new Uint32Array(1))[0] % blagues.length;
      await ecrire(blagues[tirage], 'info');
      suggerer(['blague', 'hack']);
      return blagues[tirage];
    }
  };

  // Index des noms et alias → commande.
  const INDEX = new Map();
  for (const [nom, c] of Object.entries(C)) {
    INDEX.set(nom, nom);
    (c.alias || []).forEach((a) => INDEX.set(normaliser(a) || a, nom));
  }

  /* ------------------------------------------------------------------
   * 5. Compréhension du langage naturel
   * ------------------------------------------------------------------ */
  const INTENTIONS = [
    { id: 'salut', mots: ['bonjour', 'salut', 'hello', 'hey', 'coucou', 'bonsoir', 'yo', 'hi'], reponse: async () => {
      await ecrire([['Bonjour ! ', 'succes'], ['Je suis l’assistant du portfolio d’Ilyes. Posez-moi une question ou tapez help.']]);
      suggerer(['qui es-tu ?', 'tu fais quoi en alternance ?', 'montre tes projets']);
      return 'Bonjour.';
    } },
    { id: 'merci', mots: ['merci', 'thanks', 'top', 'super', 'genial', 'cool', 'parfait', 'bravo'], reponse: async () => {
      await ecrire('Avec plaisir ! Si le profil vous intéresse, le plus simple est de m’écrire : tapez contact.', 'succes');
      suggerer(['contact', 'cv']);
      return 'Avec plaisir.';
    } },
    { id: 'bot', mots: ['ia', 'robot', 'bot', 'chatgpt', 'claude', 'intelligence', 'assistant', 'humain', 'marches', 'fonctionnes'],
      reponse: async () => {
        await ecrireTout([
          [[['Je suis un assistant local', 'succes'], [', écrit en JavaScript sans bibliothèque.']]],
          ['Je comprends vos questions grâce à des mots-clés, une tolérance aux fautes de frappe'],
          ['et les informations de cette page. Pas d’IA en ligne : rien de ce que vous tapez', 'discret'],
          ['ne quitte votre navigateur.', 'discret']
        ]);
        suggerer(['scan', 'csp', 'help']);
        return 'Assistant local, sans IA en ligne : rien n’est envoyé.';
      } },
    { id: 'whoami', mots: ['qui', 'presente', 'presentation', 'ilyes', 'profil', 'parle', 'decris'], poids: 0.8 },
    { id: 'alternance', mots: ['alternance', 'alternant', 'apprentissage', 'apprenti', 'poste', 'laposte', 'poste', 'entreprise', 'travail', 'travailles', 'boulot', 'job', 'contrat', 'missions', 'mission'] },
    { id: 'formation', mots: ['formation', 'etude', 'etudes', 'ecole', 'bts', 'sio', 'ipssi', 'diplome', 'cursus', 'bac', 'licence', 'staps', 'etudies'] },
    { id: 'experiences', mots: ['experience', 'experiences', 'stage', 'stages', 'gringer', 'vels', 'animateur', 'directeur', 'sejour'] },
    { id: 'competences', mots: ['competence', 'competences', 'langage', 'langages', 'techno', 'technologies', 'stack', 'outils', 'maitrise', 'maitrises', 'sais', 'savoir', 'niveau', 'code'] },
    { id: 'projets', mots: ['projet', 'projets', 'realisation', 'realisations', 'travaux', 'portfolio', 'fait', 'realise', 'montre'] },
    { id: 'github', mots: ['github', 'depot', 'depots', 'repo', 'repos', 'commit', 'push', 'open-source'] },
    { id: 'veille', mots: ['veille', 'veilles', 'actualite', 'actualites', 'nouveautes', 'curieux', 'informes'] },
    { id: 'cv', mots: ['cv', 'curriculum', 'resume', 'pdf'] },
    { id: 'contact', mots: ['contact', 'contacter', 'mail', 'email', 'joindre', 'ecrire', 'linkedin', 'telephone', 'rencontrer'] },
    { id: 'recruter', mots: ['recruter', 'recrute', 'embaucher', 'embauche', 'disponible', 'disponibilite', 'cdi', 'cdd', 'freelance', 'offre', 'apres'],
      reponse: async () => {
        await ecrireTout([
          ['Je suis en alternance à La Poste Groupe jusqu’en juin 2027 (1 semaine entreprise / 1 semaine école).'],
          ['Je suis ouvert aux échanges pour la suite de mon parcours en développement.', 'discret'],
          [[['→ ', 'discret'], ['ilyes.hamouchti@gmail.com', 'succes', 'mailto:ilyes.hamouchti@gmail.com']]]
        ]);
        suggerer(['cv', 'contact', 'projets']);
        return 'En alternance jusqu’en juin 2027, contact par e-mail.';
      } },
    { id: 'securite', mots: ['securite', 'securise', 'securisee', 'faille', 'failles', 'xss', 'csp', 'protection', 'protege', 'pirate', 'pirater', 'hacker', 'attaque', 'cyber', 'cybersecurite'],
      reponse: async () => {
        await ecrireTout([
          [[['Ce site est protégé en profondeur :', 'succes']]],
          ['  ▸ CSP stricte : uniquement les scripts du site, aucun code en ligne ni eval'],
          ['  ▸ Trusted Types : impossible d’injecter du HTML par un script'],
          ['  ▸ aucun cadre, aucun formulaire, aucun cookie, aucun traqueur'],
          ['  ▸ publication automatisée, dépendances surveillées, signalement des failles'],
          ['Vérifiez par vous-même avec scan, ou tentez votre chance avec hack.', 'discret']
        ]);
        suggerer(['scan', 'hack', 'csp']);
        return 'Mesures de sécurité expliquées.';
      } },
    { id: 'langues', mots: ['langue', 'langues', 'parles', 'parler', 'arabe', 'espagnol', 'anglais', 'english', 'bilingue'],
      reponse: async () => {
        const langues = lireCompetences().filter((c) => /langue/i.test(c.categorie));
        for (const l of langues) {
          await ecrire([['  ' + l.nom.padEnd(12)], [jaugeTexte(l.niveau), 'succes'], ['  ' + String(l.niveau).replace('.', ',') + '/5', 'discret']]);
        }
        suggerer(['competences', 'loisirs']);
        return 'Langues : ' + langues.map((l) => l.nom).join(', ') + '.';
      } },
    { id: 'loisirs', mots: ['loisir', 'loisirs', 'passion', 'passions', 'sport', 'hobby', 'hobbies', 'ski', 'voyage', 'voyages', 'temps'],
      reponse: async () => {
        await ecrire('En dehors de l’informatique : salle de sport, ski et voyages (Maroc, Turquie, Suisse).');
        await ecrire('L’animation et la direction de séjours m’ont appris à coordonner une équipe et garder mon sang-froid.', 'discret');
        return 'Loisirs : sport, ski, voyages.';
      } },
    { id: 'lieu', mots: ['habites', 'ville', 'region', 'localisation', 'situe', 'paris', 'ou'], poids: 0.7,
      reponse: async () => {
        await ecrire('En Île-de-France. Mon alternance se déroule au siège de La Poste Groupe, à Paris 15e.');
        return 'Île-de-France, alternance à Paris 15e.';
      } },
    { id: 'age', mots: ['age', 'ans', 'vieux'], reponse: async () => { await ecrire('J’ai 21 ans.'); return '21 ans.'; } },
    { id: 'blague', mots: ['blague', 'joke', 'drole', 'rire', 'humour'] },
    { id: 'citation', mots: ['citation', 'quote', 'inspiration'] },
    { id: 'theme', mots: ['sombre', 'clair', 'nuit', 'jour', 'theme', 'couleurs'] },
    { id: 'help', mots: ['aide', 'help', 'commandes', 'possible', 'peux', 'faire'], poids: 0.6 }
  ];

  // Évalue chaque intention : somme des mots-clés reconnus, pondérée.
  function comprendre(mots) {
    let meilleure = null;
    let meilleurScore = 0;
    for (const intention of INTENTIONS) {
      let score = 0;
      const vus = new Set();
      for (const mot of mots) {
        if (mot.length < 2) continue;
        if (intention.mots.some((cle) => correspond(mot, cle)) && !vus.has(mot)) { vus.add(mot); score += 1; }
      }
      score *= intention.poids || 1;
      if (score > meilleurScore) { meilleurScore = score; meilleure = intention; }
    }
    return meilleurScore >= 0.6 ? meilleure : null;
  }

  async function repondreCompetence(competence) {
    await reflechir('lecture de #competences …', 350);
    const appreciation = competence.niveau >= 4.5 ? 'très à l’aise' : competence.niveau >= 4 ? 'à l’aise' :
      competence.niveau >= 3 ? 'bonne base, en progression' : competence.niveau >= 2 ? 'les bases' : 'en découverte';
    await ecrire([[competence.nom.padEnd(16), 'succes'], [jaugeTexte(competence.niveau), 'succes'],
      ['  ' + String(competence.niveau).replace('.', ',') + '/5 — ' + appreciation, 'discret']]);
    const lies = lireProjets().filter((p) => utiliseCompetence(p, competence));
    if (lies.length) await ecrire([['Utilisé dans : ', 'discret'], [lies.map((p) => p.titre).join(', '), 'info']]);
    const veille = lireVeilles().find((v) => normaliser(v.nom).startsWith(competence.cle.split(/[\s/.]/)[0]));
    if (veille) await ecrire([['J’en fais aussi une veille : ', 'discret'], [veille.nom, 'succes', veille.lien]]);
    suggerer(['competences', 'projets'].concat(veille ? ['veille'] : []));
    return competence.nom + ' : ' + String(competence.niveau).replace('.', ',') + ' sur 5.';
  }

  /* ------------------------------------------------------------------
   * 6. Exécution
   * ------------------------------------------------------------------ */
  async function executerCommande(nom, args, brut = '') {
    const commande = C[nom];
    return commande ? commande.action(args, brut || nom) : null;
  }

  async function traiter(brut) {
    const texte = normaliser(brut);
    const mots = texte.split(' ').filter(Boolean);
    const premier = mots[0] || '';
    const argsBruts = brut.trim().split(/\s+/).slice(1);

    // 1) Commande exacte (ou alias) en premier mot.
    if (INDEX.has(premier) && (mots.length <= 3 || !/\?$/.test(brut.trim()))) {
      return executerCommande(INDEX.get(premier), argsBruts, brut);
    }

    // 2) Question en langage naturel.
    const competence = trouverCompetence(mots);
    const intention = comprendre(mots);
    const parleDeNiveau = mots.some((m) => ['niveau', 'sais', 'maitrise', 'maitrises', 'connais', 'fais', 'code', 'bon', 'utilises'].includes(m));
    if (competence && (parleDeNiveau || !intention || intention.id === 'competences' || mots.length <= 2)) {
      return repondreCompetence(competence);
    }
    const projet = mots.length <= 4 ? trouverProjet(mots.filter((m) => !['ouvre', 'le', 'projet', 'montre', 'voir'].includes(m)).join(' ')) : null;
    if (projet && /ouvr|montr|voir/.test(texte)) return executerCommande('ouvre', [projet.titre]);
    if (intention) {
      if (mots.length > 1) await reflechir('analyse de la question …', 380);
      if (intention.reponse) return intention.reponse();
      return executerCommande(intention.id, []);
    }

    // 3) Faute de frappe sur une commande ?
    let proche = null;
    let ecart = 3;
    for (const cle of INDEX.keys()) {
      if (cle.length < 3) continue;
      const d = distance(premier, cle);
      if (d < ecart) { ecart = d; proche = INDEX.get(cle); }
    }
    if (proche && ecart <= 2 && mots.length <= 2) {
      await ecrire([['commande introuvable : ', 'erreur'], [premier], [' — vouliez-vous dire ', 'discret'], [proche, 'succes'], [' ?', 'discret']]);
      suggerer([proche, 'help']);
      return 'Commande introuvable. Vouliez-vous dire ' + proche + ' ?';
    }

    // 4) Rien de reconnu.
    await ecrire([['Je n’ai pas compris « ', 'discret'], [brut.trim().slice(0, 50)], [' ».', 'discret']]);
    await ecrire('Essayez une question sur mon parcours, mes compétences ou mes projets, ou tapez help.', 'discret');
    suggerer(['qui es-tu ?', 'tes compétences ?', 'projets', 'help']);
    return 'Question non comprise. Tapez help.';
  }

  async function soumettre(brut) {
    const texte = String(brut).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, LONGUEUR_MAX);
    if (!texte) return;
    if (occupe) { accelerer = true; fileAttente.push(texte); return; }
    occupe = true;
    accelerer = false;
    interrompre = false;
    ecran.setAttribute('aria-busy', 'true');
    historique.querySelectorAll('.terminal-suggestions').forEach((e) => e.remove());
    invite(texte);
    if (commandesPassees[commandesPassees.length - 1] !== texte) commandesPassees.push(texte);
    position = commandesPassees.length;
    let message = '';
    try {
      message = await traiter(texte);
    } catch {
      await ecrire('Une erreur inattendue est survenue. Réessayez ou tapez help.', 'erreur');
      message = 'Erreur.';
    }
    if (interrompre) { await ecrire('^C', 'discret'); message = 'Interrompu.'; }
    if (annonce) annonce.textContent = message || '';
    ecran.removeAttribute('aria-busy');
    occupe = false;
    accelerer = false;
    interrompre = false;
    defilerEnBas();
    if (fileAttente.length) soumettre(fileAttente.shift());
  }

  /* ------------------------------------------------------------------
   * 7. Saisie : historique, complétion fantôme, raccourcis
   * ------------------------------------------------------------------ */
  const fantome = document.createElement('span');
  fantome.className = 'fantome';
  fantome.setAttribute('aria-hidden', 'true');
  const fantomeDebut = document.createElement('span');
  fantomeDebut.className = 'fantome-debut';
  const fantomeFin = document.createElement('span');
  fantomeFin.className = 'fantome-fin';
  fantome.append(fantomeDebut, fantomeFin);

  const SUGGESTIONS_PHRASES = [
    'qui es-tu ?', 'tu fais quoi en alternance ?', 'quel est ton niveau en react ?', 'montre tes projets',
    'comment te contacter ?', 'ton site est-il sécurisé ?', 'quelles langues parles-tu ?'
  ];

  function completion(valeur) {
    const v = valeur.toLowerCase();
    if (!v.trim()) return '';
    const [premier, ...reste] = v.split(' ');
    if (reste.length === 0) {
      const noms = Object.keys(C).filter((n) => !C[n].cache);
      const trouve = noms.find((n) => n.startsWith(premier) && n !== premier);
      if (trouve) return trouve.slice(premier.length);
    }
    if (['ouvre', 'open', 'voir'].includes(premier) && reste.length === 1) {
      const projet = lireProjets().map((p) => nomCourt(p.titre)).find((p) => p.startsWith(reste[0]) && p !== reste[0]);
      if (projet) return projet.slice(reste[0].length);
    }
    if (premier === 'cd' && reste.length === 1) {
      const s = Object.keys(SECTIONS).find((n) => n.startsWith(reste[0]) && n !== reste[0]);
      if (s) return s.slice(reste[0].length);
    }
    if (premier === 'cat' && reste.length === 1) {
      const f = Object.keys(FICHIERS).filter((n) => !n.startsWith('.')).find((n) => n.startsWith(reste[0]) && n !== reste[0]);
      if (f) return f.slice(reste[0].length);
    }
    if (v.length >= 3) {
      const phrase = SUGGESTIONS_PHRASES.find((p) => p.startsWith(v) && p !== v);
      if (phrase) return phrase.slice(v.length);
    }
    return '';
  }

  function majFantome() {
    const reste = champ.selectionStart === champ.value.length ? completion(champ.value) : '';
    fantomeDebut.textContent = champ.value;
    fantomeFin.textContent = reste;
    fantome.hidden = !reste;
  }

  function accepterFantome() {
    if (!fantomeFin.textContent) return false;
    champ.value += fantomeFin.textContent;
    majFantome();
    return true;
  }

  function activerSaisie() {
    saisie.hidden = false;
    if (aide) aide.hidden = false;
    champ.maxLength = LONGUEUR_MAX;
    if (window.matchMedia('(max-width: 479px)').matches) champ.placeholder = 'question ou help';
    const enveloppe = document.createElement('span');
    enveloppe.className = 'terminal-champ';
    champ.replaceWith(enveloppe);
    enveloppe.append(fantome, champ);
    fantome.hidden = true;
    historique.setAttribute('aria-live', 'off');
    defilerEnBas();

    champ.addEventListener('input', majFantome);
    champ.addEventListener('blur', () => { fantome.hidden = true; });
    champ.addEventListener('focus', majFantome);
    champ.addEventListener('keydown', (evenement) => {
      const touche = evenement.key;
      if (occupe && touche !== 'Enter' && !(evenement.ctrlKey && touche.toLowerCase() === 'c')) accelerer = true;

      if (touche === 'Enter') {
        evenement.preventDefault();
        const valeur = champ.value;
        champ.value = '';
        majFantome();
        soumettre(valeur);
      } else if (evenement.ctrlKey && touche.toLowerCase() === 'c' && occupe && !String(window.getSelection())) {
        evenement.preventDefault();
        interrompre = true;
      } else if (evenement.ctrlKey && touche.toLowerCase() === 'l') {
        evenement.preventDefault();
        historique.replaceChildren();
        intro.hidden = true;
      } else if (evenement.ctrlKey && touche.toLowerCase() === 'u') {
        evenement.preventDefault();
        champ.value = '';
        majFantome();
      } else if (touche === 'Escape') {
        champ.value = '';
        majFantome();
      } else if (touche === 'ArrowUp' && commandesPassees.length) {
        evenement.preventDefault();
        position = Math.max(0, position - 1);
        champ.value = commandesPassees[position];
        majFantome();
      } else if (touche === 'ArrowDown' && commandesPassees.length) {
        evenement.preventDefault();
        position = Math.min(commandesPassees.length, position + 1);
        champ.value = commandesPassees[position] || '';
        majFantome();
      } else if (touche === 'Tab' && champ.value) {
        if (accepterFantome()) evenement.preventDefault();
      } else if ((touche === 'ArrowRight' || touche === 'End') && champ.selectionStart === champ.value.length) {
        if (accepterFantome()) evenement.preventDefault();
      }
    });

    // Un clic dans l'écran place le curseur dans le champ (sauf sur un lien ou un bouton).
    ecran.addEventListener('click', (evenement) => {
      if (!(evenement.target instanceof Element) || evenement.target.closest('a, button')) return;
      if (window.getSelection && String(window.getSelection())) return;
      champ.focus({ preventScroll: true });
    });

    suggerer(['help', 'qui es-tu ?', 'projets', 'scan']);
  }

  /* ------------------------------------------------------------------
   * 8. Introduction animée (texte déjà présent dans le HTML)
   * ------------------------------------------------------------------ */
  async function taper() {
    const lignes = [...intro.querySelectorAll('.ligne')];
    if (!mouvement()) { activerSaisie(); return; }
    const textes = lignes.map((element) => element.querySelector('.cmd')?.textContent || '');
    lignes.forEach((element) => {
      element.classList.add('ligne-cachee');
      const cmd = element.querySelector('.cmd');
      if (cmd) cmd.textContent = '';
    });
    const curseur = document.createElement('span');
    curseur.className = 'curseur';
    await attendre(500);
    for (let i = 0; i < lignes.length; i++) {
      const element = lignes[i];
      element.classList.remove('ligne-cachee');
      const cmd = element.querySelector('.cmd');
      if (cmd && mouvement()) {
        element.append(curseur);
        for (const caractere of textes[i]) {
          cmd.textContent += caractere;
          await attendre(26 + Math.random() * 40);
        }
        await attendre(220);
      } else if (cmd) {
        cmd.textContent = textes[i];
      } else {
        await attendre(mouvement() ? 110 : 0);
      }
    }
    curseur.remove();
    activerSaisie();
  }

  // Dépôts GitHub : on réutilise la mémoire de js/github.js, sinon une requête en lecture seule.
  async function lireDepots() {
    const cle = 'portfolio-github-ilyes-hamouchti';
    try {
      const memo = JSON.parse(sessionStorage.getItem(cle) || 'null');
      if (memo && Array.isArray(memo.depots)) return memo.depots;
    } catch { /* stockage indisponible */ }
    try {
      const controleur = new AbortController();
      const delai = setTimeout(() => controleur.abort(), 8000);
      const reponse = await fetch('https://api.github.com/users/ilyes-hamouchti/repos?sort=pushed&per_page=10&type=owner', {
        headers: { Accept: 'application/vnd.github+json' }, credentials: 'omit', referrerPolicy: 'no-referrer', signal: controleur.signal
      });
      clearTimeout(delai);
      if (!reponse.ok) return null;
      const donnees = await reponse.json();
      return Array.isArray(donnees) ? donnees.filter((d) => d && !d.fork && !d.private).map((d) => ({
        name: String(d.name), html_url: String(d.html_url), language: d.language ? String(d.language) : '',
        pushed_at: d.pushed_at, updated_at: d.updated_at
      })) : null;
    } catch {
      return null;
    }
  }

  taper();
})();
