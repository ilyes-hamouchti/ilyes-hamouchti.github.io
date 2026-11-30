/*
 * Terminal de l'accueil.
 * 1. Il « tape » la présentation déjà écrite dans le HTML (lisible sans JavaScript).
 * 2. Il devient ensuite interactif : le visiteur peut saisir quelques commandes.
 * Sécurité : la saisie n'est jamais interprétée comme du HTML ou du code.
 * Seules les commandes de la liste ci-dessous sont reconnues, et tout texte
 * est inséré avec textContent.
 */
(() => {
  'use strict';
  const ecran = document.getElementById('terminal-ecran');
  if (!ecran) return;
  const intro = ecran.querySelector('.terminal-intro');
  const historique = ecran.querySelector('.terminal-historique');
  const saisie = ecran.querySelector('.terminal-saisie');
  const champ = document.getElementById('terminal-commande');
  const annonce = document.getElementById('terminal-annonce');
  const aide = document.getElementById('terminal-aide');
  const effets = window.PortfolioEffets;
  const mouvement = () => (effets ? effets.mouvementAutorise() : true);
  const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms));
  const commandesPassees = [];
  let position = 0;

  // Crée une ligne de sortie. Chaque morceau est [texte, classe] et passe par textContent.
  function ligne(morceaux, classe) {
    const element = document.createElement('span');
    element.className = 'ligne' + (classe ? ' ' + classe : '');
    (Array.isArray(morceaux) ? morceaux : [[morceaux]]).forEach(([texte, classeMorceau, lien]) => {
      let morceau;
      if (lien) {
        morceau = document.createElement('a');
        morceau.href = lien;
        if (/^https:/.test(lien)) morceau.rel = 'noopener noreferrer';
      } else {
        morceau = document.createElement('span');
      }
      if (classeMorceau) morceau.className = classeMorceau;
      morceau.textContent = texte;
      element.append(morceau);
    });
    historique.append(element);
    return element;
  }

  function invite(commande) {
    const element = document.createElement('span');
    element.className = 'ligne';
    const prompt = document.createElement('span');
    prompt.className = 'invite';
    prompt.textContent = 'ilyes@portfolio:~$ ';
    const texte = document.createElement('span');
    texte.textContent = commande;
    element.append(prompt, texte);
    historique.append(element);
  }

  function defilerEnBas() { ecran.scrollTop = ecran.scrollHeight; }

  function aller(cible) {
    const element = document.querySelector(cible);
    if (element) element.scrollIntoView({ behavior: mouvement() ? 'smooth' : 'auto' });
  }

  // Liste fermée des commandes reconnues.
  const commandes = {
    help: () => {
      ligne('Commandes disponibles :', 'info');
      [
        ['whoami', 'qui suis-je ?'], ['alternance', 'mon alternance en cours'], ['competences', 'mes langages'],
        ['projets', 'aller aux projets'], ['cv', 'afficher mon CV'], ['veille', 'mes deux veilles'],
        ['github', 'mon profil GitHub'], ['contact', 'me contacter'], ['theme', 'changer jour / nuit'],
        ['date', 'date et heure'], ['clear', 'effacer l’écran']
      ].forEach(([nom, description]) => ligne([['  ' + nom.padEnd(12), 'succes'], [description, 'discret']]));
      return 'Liste des commandes affichée.';
    },
    whoami: () => {
      ligne('Ilyes Hamouchti, 21 ans — développeur fullstack en formation.');
      ligne('BTS SIO à l’IPSSI (2025 → 2027) · Organisé · Autonome · Créatif', 'discret');
      return 'Ilyes Hamouchti, développeur fullstack en formation.';
    },
    alternance: () => {
      ligne([['[EN COURS] ', 'succes'], ['Contrat d’apprentissage — La Poste Groupe']]);
      ligne('Poste : gestionnaire processus national');
      ligne('Période : septembre 2026 → juin 2027', 'discret');
      ligne('Rythme : 1 semaine en entreprise / 1 semaine en formation', 'discret');
      return 'Alternance en cours à La Poste Groupe, gestionnaire processus national.';
    },
    competences: () => {
      ligne('front  : html5  css3  javascript  react', 'info');
      ligne('back   : nodejs  php  java  sql', 'info');
      ligne('méthode: merise  git  jira  ms-project', 'info');
      return 'Compétences affichées.';
    },
    projets: () => { ligne('→ Ouverture de la section projets…', 'discret'); aller('#projets'); return 'Section projets.'; },
    cv: () => {
      ligne('→ Ouverture de cv-ilyes-hamouchti.pdf…', 'discret');
      document.querySelector('[data-cv-ouvrir]')?.click();
      return 'Ouverture du CV.';
    },
    veille: () => {
      ligne([['Veille n°1 · React   → ', 'info'], ['veille-react.html', '', 'veille-react.html']]);
      ligne([['Veille n°2 · Node.js → ', 'info'], ['veille-nodejs.html', '', 'veille-nodejs.html']]);
      return 'Deux veilles : React et Node.js.';
    },
    github: () => {
      ligne([['→ ', 'discret'], ['github.com/ilyes-hamouchti', '', 'https://github.com/ilyes-hamouchti']]);
      return 'Lien vers mon profil GitHub.';
    },
    contact: () => {
      ligne([['e-mail   : ', 'discret'], ['ilyes.hamouchti@gmail.com', '', 'mailto:ilyes.hamouchti@gmail.com']]);
      ligne([['linkedin : ', 'discret'], ['linkedin.com/in/ilyes-hamouchti', '', 'https://www.linkedin.com/in/ilyes-hamouchti/']]);
      return 'Coordonnées affichées.';
    },
    theme: () => {
      document.querySelector('.bouton-theme')?.click();
      ligne('Thème modifié ✓', 'succes');
      return 'Thème modifié.';
    },
    date: () => {
      const texte = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date());
      ligne(texte);
      return texte;
    },
    clear: () => { historique.replaceChildren(); intro.hidden = true; return 'Écran effacé.'; },
    sudo: () => {
      ligne('[sudo] accès refusé : ce portfolio est en lecture seule 🔒', 'erreur');
      ligne('Bien essayé. Mais vous pouvez toujours me recruter : tapez contact', 'discret');
      return 'Accès refusé.';
    }
  };
  // Quelques synonymes.
  Object.assign(commandes, {
    aide: commandes.help, '?': commandes.help, ls: commandes.help, skills: commandes.competences,
    compétences: commandes.competences, projects: commandes.projets, cls: commandes.clear,
    hack: commandes.sudo, 'rm': commandes.sudo, su: commandes.sudo, mail: commandes.contact
  });

  function executer(brut) {
    const texte = brut.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60);
    if (!texte) return;
    invite(texte);
    commandesPassees.push(texte);
    position = commandesPassees.length;
    const nom = texte.split(/\s+/)[0].toLowerCase();
    const action = Object.prototype.hasOwnProperty.call(commandes, nom) ? commandes[nom] : null;
    let message;
    if (action) {
      message = action();
    } else {
      ligne([['commande introuvable : ', 'erreur'], [nom]]);
      ligne('Tapez help pour voir les commandes.', 'discret');
      message = 'Commande introuvable. Tapez help.';
    }
    if (annonce) annonce.textContent = message || '';
    defilerEnBas();
  }

  function activerSaisie() {
    saisie.hidden = false;
    if (aide) aide.hidden = false;
    defilerEnBas();
    champ.addEventListener('keydown', (evenement) => {
      if (evenement.key === 'Enter') {
        evenement.preventDefault();
        executer(champ.value);
        champ.value = '';
      } else if (evenement.key === 'ArrowUp' && commandesPassees.length) {
        evenement.preventDefault();
        position = Math.max(0, position - 1);
        champ.value = commandesPassees[position];
      } else if (evenement.key === 'ArrowDown' && commandesPassees.length) {
        evenement.preventDefault();
        position = Math.min(commandesPassees.length, position + 1);
        champ.value = commandesPassees[position] || '';
      } else if (evenement.key === 'Tab' && champ.value) {
        // Complétion automatique simple.
        const debut = champ.value.toLowerCase();
        const trouve = Object.keys(commandes).find((nom) => nom.startsWith(debut));
        if (trouve) { evenement.preventDefault(); champ.value = trouve; }
      }
    });
    // Un clic dans l'écran place le curseur dans le champ (sauf sur un lien).
    ecran.addEventListener('click', (evenement) => {
      if (!(evenement.target instanceof Element) || evenement.target.closest('a')) return;
      if (window.getSelection && String(window.getSelection())) return;
      champ.focus({ preventScroll: true });
    });
  }

  // Animation de frappe de l'introduction.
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

  taper();
})();
