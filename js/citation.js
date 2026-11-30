/*
 * Citation tech du jour.
 * La liste est intégrée au site plutôt que chargée depuis un service tiers :
 * aucune dépendance externe, aucune donnée de visite transmise, et la politique
 * de sécurité (CSP) reste stricte. La citation change chaque jour ; le bouton
 * « Une autre » permet d'en parcourir d'autres.
 */
(() => {
  'use strict';
  const figure = document.getElementById('citation');
  if (!figure) return;
  const citations = [
    ['Les programmes doivent être écrits pour être lus par des humains, et seulement accessoirement pour être exécutés par des machines.', 'Harold Abelson', 'Programs must be written for people to read, and only incidentally for machines to execute.'],
    ['N’importe quel idiot peut écrire du code qu’un ordinateur comprend. Les bons programmeurs écrivent du code que les humains comprennent.', 'Martin Fowler', 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.'],
    ['La simplicité est une condition préalable de la fiabilité.', 'Edsger W. Dijkstra', 'Simplicity is prerequisite for reliability.'],
    ['Les tests peuvent montrer la présence de bugs, jamais leur absence.', 'Edsger W. Dijkstra', 'Program testing can be used to show the presence of bugs, but never to show their absence.'],
    ['Parler ne coûte rien. Montrez-moi le code.', 'Linus Torvalds', 'Talk is cheap. Show me the code.'],
    ['L’optimisation prématurée est la source de tous les maux.', 'Donald Knuth', 'Premature optimization is the root of all evil.'],
    ['Fais-le marcher, fais-le bien, puis fais-le vite.', 'Kent Beck', 'Make it work, make it right, make it fast.'],
    ['Il n’y a que deux choses difficiles en informatique : l’invalidation du cache et le nommage des choses.', 'Phil Karlton', 'There are only two hard things in Computer Science: cache invalidation and naming things.'],
    ['La sécurité est un processus, pas un produit.', 'Bruce Schneier', 'Security is a process, not a product.'],
    ['Le code, c’est comme l’humour : quand on doit l’expliquer, c’est qu’il est mauvais.', 'Cory House', 'Code is like humor. When you have to explain it, it’s bad.'],
    ['Le logiciel, c’est comme l’entropie : difficile à saisir, il ne pèse rien, et il obéit au deuxième principe de la thermodynamique — il ne fait qu’augmenter.', 'Norman Augustine', 'Software is like entropy: It is difficult to grasp, weighs nothing, and obeys the Second Law of Thermodynamics; i.e., it always increases.'],
    ['Le Web est plus une création sociale que technique.', 'Tim Berners-Lee', 'The Web is more a social creation than a technical one.']
  ];
  const bloc = figure.querySelector('blockquote');
  const legende = figure.querySelector('figcaption');
  const bouton = figure.querySelector('.citation-autre');

  // Numéro du jour : la même citation pour tous les visiteurs pendant une journée.
  const maintenant = new Date();
  const jour = Math.floor((Date.UTC(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate()) - Date.UTC(maintenant.getFullYear(), 0, 0)) / 86400000);
  let index = jour % citations.length;

  function afficher() {
    const [texte, auteur, original] = citations[index];
    bloc.textContent = texte;
    const source = document.createElement('span');
    source.className = 'citation-original';
    source.lang = 'en';
    source.textContent = original;
    legende.replaceChildren(document.createTextNode('— ' + auteur), source);
  }

  afficher();
  if (bouton) {
    bouton.hidden = false;
    bouton.addEventListener('click', () => {
      index = (index + 1) % citations.length;
      afficher();
    });
  }
})();
