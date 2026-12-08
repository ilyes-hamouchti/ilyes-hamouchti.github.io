# Portfolio Ilyes Hamouchti

Site personnel en HTML et CSS, avec des composants React pour la navigation et les commandes d’animation. Il s’ouvre directement dans un navigateur : aucune installation ou compilation n’est nécessaire pour consulter ou modifier le portfolio. React 19.3.0 et React DOM 19.3.0 sont déjà inclus localement dans le dossier livré.

## État de cette version

Version « terminal » du 30 novembre 2026 : thème sombre néon avec terminal interactif, effet glitch, pluie de code animée, CV dynamique (affichage et téléchargement animés), dépôts GitHub en direct, citation tech du jour et deux veilles technologiques séparées (React et Node.js). L’alternance en cours à La Poste Groupe et le nouveau CV IPSSI sont intégrés.

## Ouvrir le site

Ouvrir `index.html` par un double-clic. Garder les fichiers et dossiers ensemble. Les pages, les images et les styles utilisent des chemins relatifs, compatibles avec un dossier GitHub Pages nommé `portfolio`.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil (terminal), à propos et CV, parcours et alternance, compétences, projets, dépôts GitHub, veilles, citation, contact |
| `veille.html` | Page commune des deux veilles et méthode de veille |
| `veille-react.html` | Veille n°1 : React (front-end), couleur cyan |
| `veille-nodejs.html` | Veille n°2 : Node.js (back-end), couleur verte |
| `projet-simmu-impot.html` | Fiche détaillée de Simmu-Impôt |
| `projet-eyes-contact.html` | Fiche détaillée d’EYE’s.Contact |
| `projet-veille-recrutement.html` | Fiche détaillée de la veille et des candidatures automatisées |
| `projet-atlas.html` | Fiche détaillée d’ATLAS avec sa vue 3D interactive, des extraits de code et les compétences BTS SIO |
| `projet-suivi-badges.html` | Fiche détaillée du suivi des badges d’accueil (SharePoint, Teams, Power Automate) ; sources dans `assets/sources/suivi-badges/`, dossier PDF dans `assets/docs/` ; démonstration interactive (`js/badges-demo.js`) |
| `projet-powerbi-sites.html` | Projet 06 : tableau de bord Power BI des sites, réalisé en alternance, décortiqué visuel par visuel avec un explorateur interactif (`js/powerbi.js`) |
| `mentions-legales.html` | Informations de publication, données et sécurité |
| `css/style.css` | Couleurs du mode nuit, mise en page et version mobile |
| `css/animations.css` | Apparitions, survols et réduction des mouvements |
| `css/theme.css` | Palette jour, bouton soleil/lune et fondu entre les thèmes |
| `css/terminal.css` | Thème terminal : terminal, glitch, CV, GitHub, jauges, veilles, citation |
| `css/projets.css` | Démo du suivi des badges, explorateur Power BI, tableaux lisibles en fiches sur mobile |
| `css/atlas3d.css` | Vue 3D d’ATLAS, extraits de code et tableau des compétences de la fiche ATLAS |
| `js/securite.js` | Protections : anti-clickjacking, liens externes sécurisés |
| `js/navigation.js` | Composants React Navigation et BoutonAnimations, menu mobile et section active |
| `js/animations.js` | Hook React useMouvements : apparitions, activation et pause |
| `js/theme.js` | Thème initial, hook React useTheme et mémorisation du choix |
| `js/effets.js` | Barre de lecture, pluie de code, glitch, titres décodés, jauges, halo |
| `js/terminal.js` | Terminal-assistant de l’accueil (ilyes.sh) : commandes, questions en français, audit de sécurité en direct |
| `js/cv.js` | Affichage du CV dans une fenêtre et téléchargement avec progression |
| `js/github.js` | Dépôts publics chargés depuis l’API GitHub |
| `js/citation.js` | Citation tech du jour |
| `js/badges-demo.js` | Démo du suivi des badges : vues, compteur J+n, remise en un clic, simulation des flux (alerte Teams, archive CSV téléchargeable) |
| `js/powerbi.js` | Explorateur du rapport Power BI : choix d’un visuel, explication associée, simulation du segment |
| `js/atlas3d.js` | Scène 3D d’ATLAS (three.js) : modules en orbite, ordres simulés, fiche du module choisi ; se met en pause avec le bouton « Animations » |
| `js/vendor/` | Bibliothèques React et three.js r128 (avec ses commandes d’orbite) et leurs licences MIT ; ne pas modifier leur code minifié |
| `scripts/` et `package.json` | Outils facultatifs pour reconstruire la bibliothèque React locale |
| `assets/images/` | Photo de profil, captures des projets et favicon SVG |
| `assets/docs/` | Dossiers de projet en PDF (veille et candidatures, ATLAS) |
| `assets/documents/` | CV en PDF (`cv-ilyes-hamouchti.pdf`) et son aperçu (`cv-apercu.jpg`) |
| `.well-known/security.txt` | Contact pour signaler un problème de sécurité |

Le header et le footer sont présents dans chaque page HTML pour que les liens restent disponibles sans JavaScript. Modifier leurs liens dans toutes les pages lorsqu’ils changent. React lit les liens de l’en-tête dans ce HTML, puis rend la navigation interactive avec le même composant sur les cinq pages. Le contenu principal et le footer restent en HTML.

## Modifier un texte

Ouvrir le fichier HTML concerné dans un éditeur, rechercher une phrase visible puis modifier le texte entre ses balises. Conserver les identifiants comme `id="projets"` : les liens de navigation les utilisent. Enregistrer en UTF-8 pour conserver les accents.

Un titre principal utilise `<h1>`. Les grandes sections utilisent `<h2>` et leurs sous-parties `<h3>`. Les textes sont dans des `<p>`. Une liste utilise `<ul>` ou `<ol>` et des `<li>`.

## Changer les couleurs

Les variables placées au début de `css/style.css` contrôlent les couleurs du mode nuit : `--fond`, `--surface`, `--texte`, `--texte-secondaire`, `--accent` et `--bordure`. Leurs valeurs pour le mode jour sont dans `css/theme.css`. Les couleurs du glitch sont `--glitch-1` et `--glitch-2`. Modifier les deux palettes en conservant un contraste suffisant pour les textes.

Les polices utilisent celles de l’appareil du visiteur. Il n’y a aucun téléchargement de polices depuis un service tiers. Le rendu typographique peut légèrement varier selon le système.

## Ajouter un projet

1. Dupliquer une fiche de projet et lui donner un nom simple, par exemple `projet-bibliotheque.html`.
2. Modifier le `<title>`, la description, le titre principal et le contenu. Expliquer l’objectif, le contexte, les fonctions réellement présentes et la contribution personnelle.
3. Ajouter une capture dans `assets/images/`, avec un nom sans espace ni accent.
4. Remplacer le chemin de l’image et son texte `alt`. Indiquer ses dimensions réelles avec `width` et `height`.
5. Dans `index.html`, dupliquer un `<article class="projet-apercu">` et corriger ses deux liens.
6. Ajouter seulement les liens de dépôt ou de démonstration qui existent. Ne pas remplacer un lien manquant par `href="#"`.

## Montrer le vrai rendu du rapport Power BI

`projet-powerbi-sites.html` reconstitue le rapport à partir de la structure du fichier `.pbix` (positions, champs, couleurs, filtres), sans les données de l’entreprise. Pour montrer le rendu réel :

1. Ouvrir le rapport dans Power BI, masquer ou flouter les informations internes, puis faire une capture de la page entière.
2. L’enregistrer en JPEG sous `assets/images/powerbi-rapport.jpg` (environ 1600 pixels de large).
3. Dans `projet-powerbi-sites.html`, ajouter juste après le bloc `<div class="pbi-cadre">…</div>` :
   `<figure class="grand-visuel"><img src="assets/images/powerbi-rapport.jpg" alt="Capture du rapport Power BI réel" width="1600" height="900" loading="lazy"><figcaption>Rendu réel du rapport (informations internes masquées).</figcaption></figure>`
   en remplaçant `width` et `height` par les dimensions exactes de l’image.
4. Pour changer aussi l’aperçu de l’accueil, remplacer `assets/images/powerbi-apercu.jpg` et corriger `width` et `height` dans `index.html`.

Ne pas publier le fichier `.pbix` : il contient les données de l’entreprise. Un lien « Publier sur le web » de Power BI rend le rapport public pour tout le monde ; ne l’utiliser qu’avec l’accord écrit de l’entreprise.

## Compléter une veille

Les deux veilles sont séparées : `veille-react.html` pour React et `veille-nodejs.html` pour Node.js. Dans la bonne page, dupliquer un `<article class="journal-article">`. Renseigner le titre, le statut, la date de publication, la date de consultation, le résumé personnel, l’intérêt pour la formation et le lien direct vers la source. Mettre ensuite à jour le nombre d’entrées affiché sur les cartes de `veille.html`.

Comparer la date de l’article et la version de la documentation. Une proposition d’exercice reste « À essayer » jusqu’à sa réalisation effective. Ne pas modifier la date de consultation d’une entrée sans retourner lire la source.

## Changer la photo de profil

1. Préparer une photo en portrait (format 3:4 conseillé, par exemple 900 × 1200 pixels), en JPEG.
2. **Supprimer sa localisation** : sur Windows, clic droit sur le fichier → Propriétés → Détails → « Supprimer les propriétés et les informations personnelles ». Sur iPhone, désactiver « Position » dans les options avant de partager. Une photo de téléphone contient sinon les coordonnées GPS du lieu de prise de vue.
3. La nommer exactement `ilyes-hamouchti.jpeg` et remplacer le fichier existant dans `assets/images/`.
4. Si les proportions sont différentes de 900 × 1200, ouvrir `index.html`, rechercher `ilyes-hamouchti.jpeg` et corriger `width` et `height` avec les dimensions réelles. Le cadrage se règle dans `css/style.css` avec `object-position` dans la règle `.portrait img` (par exemple `center 30%` pour remonter le visage).

Pour utiliser un autre nom de fichier, modifier simplement l’attribut `src` de cette même balise `<img>`.

## Remplacer le CV

Remplacer `assets/documents/cv-ilyes-hamouchti.pdf` par le nouveau PDF en gardant **le même nom** : les boutons n’ont pas besoin d’être modifiés. Mettre aussi à jour l’aperçu `assets/documents/cv-apercu.jpg` (une capture de la première page, 900 pixels de large) et la date « version novembre 2026 » dans la section `id="cv"` de `index.html`.

« Afficher le CV » ouvre une fenêtre façon terminal : journal de chargement, barre de progression réelle, vérification que le fichier est bien un PDF, puis apparition du document avec un balayage. Le PDF est affiché si le navigateur sait le lire ; sinon l’aperçu image est montré, avec les boutons « Nouvel onglet » et « Télécharger ». « Télécharger » remplit le bouton au fil du téléchargement puis confirme l’enregistrement. Sans JavaScript ou en ouvrant le site par double-clic, ces boutons restent de simples liens vers le PDF. L’adresse `index.html#cv-ouvrir` ouvre directement le CV.

## Le terminal, les API et les effets

- **Terminal-assistant (ilyes.sh 2.0)** : il tape la présentation écrite dans le HTML, puis devient un assistant qu’on peut interroger de deux façons, sans aucune bibliothèque ni serveur :
  - **en commandes** : `help`, `whoami`, `alternance`, `formation`, `experiences`, `competences [nom]`, `projets`, `ouvre <projet>`, `github`, `veille`, `cv`, `contact`, `ls`, `cat <fichier>`, `cd <section>`, `neofetch`, `history`, `date`, `theme`, `animations`, `citation`, `echo`, `clear` ;
  - **en français** : « tu fais quoi en alternance ? », « quel est ton niveau en React ? », « comment te contacter ? ». Les questions sont comprises localement par mots-clés, avec une tolérance aux fautes de frappe (distance de Damerau-Levenshtein) et un « vouliez-vous dire… ? ». Les réponses sont lues dans la page elle-même (compétences et niveaux, projets, parcours, veilles, citation) : quand le HTML change, l’assistant suit ;
  - **côté sécurité** : `scan` audite la page en direct (HTTPS, CSP, scripts tiers, clickjacking, Trusted Types, formulaires, cookies, liens externes) et donne un score, `csp` affiche la politique, `hash <texte>` calcule une empreinte SHA-256 et `motdepasse [n]` génère un mot de passe sans biais, tous deux avec l’API Web Crypto. `hack` simule une attaque, dont une vraie tentative d’injection `innerHTML` que Trusted Types refuse ;
  - **ergonomie** : réponses écrites progressivement (une touche affiche tout), indicateur de réflexion, suggestions cliquables, autocomplétion fantôme (Tab ou →), historique ↑ ↓, Ctrl+L efface, Ctrl+C interrompt, Échap vide la ligne. Tout fonctionne au clavier, les réponses sont annoncées aux lecteurs d’écran et les animations respectent la réduction des mouvements ;
  - **vie privée** : rien de ce qui est tapé ne quitte le navigateur (pas d’IA en ligne, pas de journal). Pour ajouter une commande, compléter l’objet `C` ; pour une question, ajouter une entrée à `INTENTIONS` dans `js/terminal.js`.
- **API GitHub** : `js/github.js` affiche les dépôts publics les plus récents et le dernier push, sans clé (lecture seule). Les réponses sont gardées 15 minutes dans l’onglet. Si GitHub ne répond pas (limite de 60 requêtes par heure et par visiteur), une sélection de dépôts est affichée.
- **Citation du jour** : la liste est dans `js/citation.js`, sans service tiers, pour garder une politique de sécurité stricte.
- **Effets** : pluie de code, glitch, titres décodés, jauges, halo et barre de lecture sont dans `js/effets.js`. Ils s’arrêtent avec le bouton « Animations Ⅱ », quand l’onglet est masqué, et respectent le réglage « réduire les animations » de l’appareil.

## Sécurité

Le site est statique (ni serveur applicatif, ni base de données, ni formulaire), ce qui supprime la plupart des attaques classiques. En plus :

- chaque page déclare une **politique de sécurité du contenu (CSP)** : seuls les fichiers du site et `api.github.com` sont autorisés ; aucun script en ligne ni `eval` ; aucun formulaire ne peut envoyer de données ; aucun cadre (`frame-src 'none'`) ; **Trusted Types** obligatoires (`require-trusted-types-for 'script'`), ce qui bloque toute écriture de HTML brut par un script ; `upgrade-insecure-requests` force le HTTPS ;
- `js/securite.js` empêche l’affichage du site dans le cadre d’un autre site (clickjacking) et ajoute `noopener noreferrer` aux liens externes ;
- les données venant de GitHub et la saisie du terminal sont insérées uniquement comme du texte (`textContent`), jamais comme du HTML, et les liens reçus sont vérifiés (`https://github.com` uniquement) ;
- le CV téléchargé est contrôlé (type et signature `%PDF`) ;
- aucune clé d’API, aucun cookie, aucun outil de suivi ;
- les métadonnées GPS de la photo ont été supprimées ;
- le CV public ne contient ni adresse postale ni numéro de téléphone (texte réellement retiré du PDF, pas seulement masqué) ;
- **publication par GitHub Actions** (`.github/workflows/pages.yml`) : seuls les pages, `assets`, `css`, `js` et `.well-known` sont mis en ligne ; `README.md`, `VERIFICATIONS.md`, `package.json`, `pnpm-lock.yaml`, `scripts/` et `.gitignore` ne sont plus accessibles depuis le site ;
- les actions GitHub sont **épinglées par empreinte (SHA)** avec des droits minimaux, et **Dependabot** (`.github/dependabot.yml`) surveille actions et paquets npm ;
- `SECURITY.md` et `.well-known/security.txt` indiquent comment signaler une faille (e-mail ou signalement privé GitHub) ;
- dans le dépôt : analyse des secrets, protection à l'envoi, alertes Dependabot, signalement privé des failles, et règle interdisant la suppression ou la réécriture forcée de la branche `main`.

GitHub Pages ne permet pas d’ajouter des en-têtes HTTP : la CSP est donc placée dans une balise `<meta>` de chaque page. **Lors de l’ajout d’une page, copier tout le `<head>` d’une page existante, et l’ajouter si besoin à la liste des fichiers copiés dans `.github/workflows/pages.yml`** (les pages `projet-*.html` et `veille*.html` sont déjà prises en compte). Dans Settings → Pages, la source est « GitHub Actions » et HTTPS est imposé.

## Référencement (SEO)

Chaque page porte, entre les commentaires `<!-- SEO:debut -->` et `<!-- SEO:fin -->` de son `<head>` : l’adresse canonique, la consigne aux robots, les aperçus de partage (Open Graph et Twitter, image 1200 × 630 dans `assets/images/og-*.jpg`), les icônes et des données structurées schema.org (personne, site, projets, fil d’Ariane) lues par Google. Le titre et la description restent dans les balises `<title>` et `<meta name="description">` de chaque page.

- `sitemap.xml` liste les pages à indexer ; `robots.txt` l’annonce ; `404.html` remplace la page d’erreur de GitHub (non indexée) ; `site.webmanifest` décrit les icônes.
- Pour une nouvelle page : copier son bloc SEO d’une page voisine, changer l’adresse, le titre, la description et l’image, puis l’ajouter à `sitemap.xml`.
- Le site est publié à la racine du domaine, `https://ilyes-hamouchti.github.io/` (dépôt `ilyes-hamouchti.github.io`) : `robots.txt` et `sitemap.xml` y sont lus directement par les moteurs. Le plan du site est aussi déclaré dans **Google Search Console** (validation par le fichier `google79aca5839c868286.html`) et **Bing Webmaster Tools** (balise `msvalidate.01` de l’accueil) : ne supprimer ni l’un ni l’autre, sinon la propriété n’est plus confirmée.
- Les anciennes adresses `…/portfolio/…` (avant le 4 décembre 2026) arrivent sur `404.html`, dont le script `js/redirection.js` renvoie vers la même page à la racine.

## Comment fonctionne le menu

Le HTML contient tous les liens dès le chargement. Le composant React `Navigation` les reprend, affiche le bouton du menu sur les petits écrans et permet d’afficher ou de masquer les liens.

`useState` conserve l’état ouvert/fermé, puis React met à jour la visibilité et `aria-expanded`, l’état annoncé aux lecteurs d’écran. La touche Échap ferme le menu et redonne le focus au bouton grâce à `useRef`. `useEffect` installe les écouteurs d’événements et les retire lors du démontage. `matchMedia()` adapte le menu à la largeur de l’écran. Un observateur souligne la section en cours de lecture sur l’accueil.

La fonction `h(...)` est un nom court pour `React.createElement(...)`. Par exemple, `h('button', { onClick: action }, 'Ouvrir')` crée un bouton. Cette écriture sans JSX permet de modifier directement les composants JavaScript et d’actualiser la page sans outil de compilation. Les composants sont raccordés à l’en-tête avec `createRoot`. Voir les documentations officielles de [createElement](https://react.dev/reference/react/createElement) et de [l’intégration progressive de React](https://react.dev/learn/add-react-to-an-existing-project).

## Comment fonctionnent les animations

L’accueil affiche une pluie de caractères dessinée dans un `<canvas>` derrière le titre et le terminal. Elle n’est dessinée que lorsque l’accueil est visible, à environ 18 images par seconde. Les durées des autres mouvements se modifient dans `css/animations.css` et `css/terminal.css`, avec les règles `animation` et `@keyframes`.

Les titres de l’accueil arrivent successivement. Un `IntersectionObserver` ajoute la classe `revele` quand une section entre dans l’écran. Cette classe lance une courte apparition, puis disparaît à la fin du mouvement. Chaque bloc n’est animé qu’une fois par chargement. Le texte reste accessible sans JavaScript ; aucune section n’attend un script pour devenir lisible.

Le bouton « Animations Ⅱ » met les mouvements en pause, puis « Reprendre ▷ » les relance. Il n’apparaît que sur les pages qui ont une animation continue à arrêter : l’accueil (pluie de code, glitch) et la fiche ATLAS (scène 3D). Une page qui ajoute une animation continue doit porter l’attribut `data-animation-continue` (ou la classe `animation-continue`) pour que le bouton s’affiche. Lorsque l’appareil demande de réduire les mouvements, le site commence sans animation. Le bouton « Animer ▷ » permet alors de les activer volontairement pour la page courante. Ce choix ne modifie aucun réglage de l’appareil et n’est pas enregistré. Les mouvements continus sont aussi suspendus quand l’onglet passe en arrière-plan.

Les boutons se soulèvent légèrement au survol, les captures des projets s’agrandissent doucement et les liens du menu se soulignent progressivement. Le mode réduit et la pause suppriment ces transitions. Le hook React `useMouvements` conserve l’état des commandes ; le CSS réalise les animations. Seule la fiche ATLAS utilise une boucle de rendu (three.js) : elle ne calcule rien quand la scène est hors de l’écran, et elle suit la pause, l’onglet masqué et la préférence « réduire les animations ».

## Bibliothèque React locale

Le petit script `js/theme.js` est chargé avant les styles pour appliquer le thème mémorisé dès le premier affichage. Ensuite, les scripts différés sont chargés dans cet ordre : `js/vendor/react-portfolio.js`, `js/animations.js`, puis `js/navigation.js`. Conserver cet ordre dans les cinq pages. Le fichier du dossier `vendor` contient les bibliothèques minifiées ; les autres contiennent le code modifiable du portfolio. Aucun CDN, police distante ou service de suivi n’est appelé.

Pour changer uniquement les textes, les styles ou les composants, modifier leurs fichiers et actualiser le navigateur. Ne pas lancer de commande npm.

Pour reconstruire la bibliothèque locale, **seulement en cas de mise à jour de React**, installer Node.js et pnpm, puis exécuter `pnpm install --frozen-lockfile`, suivi de `pnpm run vendor`. Les versions et leurs dépendances sont fixées dans `package.json` et `pnpm-lock.yaml`. Cette opération facultative nécessite Internet pour télécharger les paquets. `pnpm run check` vérifie la syntaxe des trois fichiers applicatifs.

## Mode jour et mode nuit

Le bouton rond soleil/lune dans l’en-tête change le thème sur toutes les pages. Son libellé accessible et son infobulle annoncent le mode vers lequel il bascule. Il fonctionne au clic, au toucher et avec Entrée ou Espace au clavier.

Le fond, les textes, les bordures et l’illustration changent progressivement de couleur pendant 0,8 seconde. Le soleil laisse place à la lune avec une rotation et un fondu. Le changement reste immédiat lorsque les animations sont en pause ou que l’appareil demande de réduire les mouvements ; le bouton « Animer » permet une activation volontaire des animations.

Le mode nuit est le choix initial. La préférence est enregistrée dans `localStorage` sous la clé `portfolio-ilyes-theme` pour la retrouver après rechargement ou en changeant de page. Seules les valeurs `jour` et `nuit` sont stockées, sans envoi vers un serveur. Si le stockage est bloqué, le bouton fonctionne pour la page courante. Les mentions légales décrivent cette préférence locale.

Les chemins CSS et JavaScript portent un suffixe de version `?v=terminal-…` (par exemple `?v=terminal-2` pour le terminal) pour éviter de réutiliser les anciens fichiers du cache. Si une future modification semble absente malgré une actualisation, changer ce suffixe dans les sept pages.

## Préparer GitHub Pages

Après finalisation des informations, copier le contenu de ce dossier à la racine du dépôt `ilyes-hamouchti.github.io` en conservant l’arborescence. Le fichier `.nojekyll` indique que les fichiers doivent être servis directement. Aucune compilation ni commande npm n’est nécessaire.

Avant de remplacer le site en ligne, conserver une copie du dépôt actuel. Après publication, ouvrir le site depuis un téléphone, essayer les liens des projets, l’adresse e-mail, le profil LinkedIn et le téléchargement du CV. Les comportements du logiciel de messagerie et du lecteur PDF dépendent de l’appareil.

## Captures et sources

Les captures proviennent du projet Simmu-Impôt fourni et de la version publique d’EYE’s.Contact, consultée le 16 septembre 2026. La seconde montre l’en-tête et la présentation ; deux autres images manquent dans la version du projet en ligne. Le nouveau portfolio ne modifie pas les dépôts de ces projets.

Les sources de veille et les sources juridiques sont liées dans leurs pages respectives. Le guide informatique Gringer n’est pas encore intégré : son contexte et la contribution personnelle restent à confirmer.
