/*
 * CV dynamique.
 * - « Afficher » ouvre une fenêtre façon terminal : journal de chargement,
 *   progression réelle, puis apparition du document avec un balayage.
 * - « Télécharger » remplit le bouton au fil du téléchargement, puis confirme.
 * Sans JavaScript (ou si le chargement échoue), les liens restent de simples
 * liens vers le PDF : le CV est toujours accessible.
 */
(() => {
  'use strict';
  const CHEMIN = 'assets/documents/cv-ilyes-hamouchti.pdf';
  const APERCU = 'assets/documents/cv-apercu.jpg';
  const NOM_FICHIER = 'CV-Ilyes-Hamouchti.pdf';
  const dialogue = document.getElementById('cv-dialogue');
  const effets = window.PortfolioEffets;
  const mouvement = () => (effets ? effets.mouvementAutorise() : true);
  const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms));
  let fichierEnMemoire = null; // Blob du PDF, réutilisé une fois chargé.

  // Charge le PDF en suivant la progression. On vérifie le type reçu
  // pour ne jamais proposer autre chose qu'un PDF.
  async function chargerPdf(surProgression) {
    if (fichierEnMemoire) { surProgression(1, fichierEnMemoire.size); return fichierEnMemoire; }
    if (location.protocol === 'file:' || !window.fetch) throw new Error('chargement local');
    const reponse = await fetch(CHEMIN, { credentials: 'same-origin', cache: 'no-cache' });
    if (!reponse.ok) throw new Error('HTTP ' + reponse.status);
    const type = reponse.headers.get('content-type') || '';
    if (type && !type.includes('pdf') && !type.includes('octet-stream')) throw new Error('type inattendu');
    const total = Number(reponse.headers.get('content-length')) || 0;
    if (!reponse.body || !total) {
      const blob = await reponse.blob();
      surProgression(1, blob.size);
      return (fichierEnMemoire = new Blob([blob], { type: 'application/pdf' }));
    }
    const lecteur = reponse.body.getReader();
    const morceaux = [];
    let recu = 0;
    for (;;) {
      const { done, value } = await lecteur.read();
      if (done) break;
      morceaux.push(value);
      recu += value.length;
      surProgression(Math.min(1, recu / total), recu);
    }
    const blob = new Blob(morceaux, { type: 'application/pdf' });
    // Signature d'un fichier PDF : il commence par « %PDF ».
    const debut = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...debut) !== '%PDF') throw new Error('fichier invalide');
    return (fichierEnMemoire = blob);
  }

  const ko = (octets) => Math.round(octets / 1024) + ' Ko';
  const barreTexte = (ratio) => {
    const plein = Math.round(ratio * 20);
    return '[' + '█'.repeat(plein) + '░'.repeat(20 - plein) + '] ' + String(Math.round(ratio * 100)).padStart(3) + ' %';
  };

  /* ---------- Téléchargement animé ---------- */
  async function telecharger(bouton) {
    if (bouton.getAttribute('aria-busy') === 'true') return;
    const texte = bouton.querySelector('.bouton-cv-texte');
    const remplissage = bouton.querySelector('.remplissage');
    const statut = document.querySelector('.cv-statut');
    const texteInitial = texte ? texte.textContent : '';
    const anime = mouvement();
    bouton.setAttribute('aria-busy', 'true');
    const afficher = (ratio) => {
      if (remplissage) remplissage.style.setProperty('--progression', ratio.toFixed(3));
      if (texte) texte.textContent = 'Téléchargement ' + Math.round(ratio * 100) + ' %';
    };
    try {
      const debut = performance.now();
      const blob = await chargerPdf((ratio) => afficher(ratio * (anime ? 0.85 : 1)));
      // Fichier léger : on laisse la progression visible un court instant.
      if (anime) {
        const reste = 900 - (performance.now() - debut);
        for (let r = 0.85; r <= 1.001 && reste > 0; r += 0.05) { afficher(r); await attendre(reste / 4); }
      }
      afficher(1);
      const url = URL.createObjectURL(blob);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = NOM_FICHIER;
      document.body.append(lien);
      lien.click();
      lien.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      if (texte) texte.textContent = '✓ CV téléchargé';
      if (statut) statut.textContent = '> ' + NOM_FICHIER + ' enregistré (' + ko(blob.size) + ') ✓';
    } catch {
      // Repli : téléchargement classique par le navigateur.
      if (texte) texte.textContent = texteInitial;
      window.location.href = CHEMIN;
    } finally {
      setTimeout(() => {
        bouton.removeAttribute('aria-busy');
        if (remplissage) remplissage.style.setProperty('--progression', '0');
        if (texte) texte.textContent = texteInitial;
      }, 2600);
    }
  }

  /* ---------- Affichage dans une fenêtre ---------- */
  async function ouvrir() {
    const journal = dialogue.querySelector('.cv-journal');
    const zone = dialogue.querySelector('.cv-document');
    zone.replaceChildren();
    zone.classList.add('chargement');
    zone.classList.remove('balayage');
    journal.textContent = '';
    dialogue.showModal();
    document.documentElement.style.overflow = 'hidden';
    const anime = mouvement();
    const ecrire = (texte, classe) => {
      const span = document.createElement('span');
      if (classe) span.className = classe;
      span.textContent = texte + '\n';
      journal.append(span);
      return span;
    };

    ecrire('$ open ~/documents/cv-ilyes-hamouchti.pdf');
    const ligneProgression = ecrire(barreTexte(0));
    // Le PDF s'affiche si le navigateur sait le lire ; sinon l'aperçu image.
    const lecteurPdf = navigator.pdfViewerEnabled === true && window.matchMedia('(min-width: 700px)').matches;
    try {
      const debut = performance.now();
      const blob = await chargerPdf((ratio) => { ligneProgression.textContent = barreTexte(ratio * 0.9) + '\n'; });
      if (anime) {
        for (let r = 0.9; r <= 1.001; r += 0.05) {
          ligneProgression.textContent = barreTexte(Math.min(1, r)) + '\n';
          await attendre(Math.max(40, (700 - (performance.now() - debut)) / 3));
        }
      }
      ligneProgression.textContent = barreTexte(1) + '\n';
      ecrire('✓ Signature PDF vérifiée · ' + ko(blob.size) + ' · rendu en cours…', 'ok');
    } catch {
      ligneProgression.textContent = barreTexte(1) + '\n';
      ecrire('✓ Document prêt', 'ok');
    }
    if (!dialogue.open) return;

    let visuel;
    if (lecteurPdf) {
      visuel = document.createElement('iframe');
      visuel.src = CHEMIN + '#view=FitH';
      visuel.title = 'CV d’Ilyes Hamouchti (PDF)';
    } else {
      visuel = document.createElement('img');
      visuel.src = APERCU;
      visuel.width = 900;
      visuel.height = 1271;
      visuel.alt = 'CV d’Ilyes Hamouchti : développeur fullstack, alternance La Poste Groupe, formations, compétences et langues.';
    }
    zone.append(visuel);
    const reveler = () => {
      zone.classList.remove('chargement');
      if (anime) zone.classList.add('balayage');
    };
    visuel.addEventListener('load', reveler, { once: true });
    setTimeout(reveler, 1500); // au cas où l'événement load ne serait pas émis
  }

  function fermer() {
    if (dialogue.open) dialogue.close();
  }

  document.addEventListener('click', (evenement) => {
    const cible = evenement.target instanceof Element ? evenement.target : null;
    if (!cible) return;
    const boutonTelecharger = cible.closest('[data-cv-telecharger]');
    if (boutonTelecharger && location.protocol !== 'file:' && window.fetch && window.Blob) {
      evenement.preventDefault();
      telecharger(boutonTelecharger);
      return;
    }
    const boutonOuvrir = cible.closest('[data-cv-ouvrir]');
    if (boutonOuvrir && dialogue && typeof dialogue.showModal === 'function') {
      evenement.preventDefault();
      ouvrir();
    }
  });

  if (dialogue) {
    dialogue.querySelector('.cv-fermer')?.addEventListener('click', fermer);
    // Clic sur le fond assombri : fermeture.
    dialogue.addEventListener('click', (evenement) => { if (evenement.target === dialogue) fermer(); });
    dialogue.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      dialogue.querySelector('.cv-document').replaceChildren();
    });
  }

  // Lien direct depuis une autre page : index.html#cv-ouvrir ouvre le CV.
  if (location.hash === '#cv-ouvrir' && dialogue) {
    document.getElementById('cv')?.scrollIntoView();
    ouvrir();
  }
})();
