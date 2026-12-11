# Approfondissement du projet Suivi des badges, 11 décembre 2026

- Fiche `projet-suivi-badges.html` : ajout d’une chronologie détaillée, d’une galerie de six captures réelles prises dans Teams le 11/12, d’une section « Recette et incidents » (audit en production, quatre anomalies, causes et corrections) et d’un tableau des compétences BTS SIO mobilisées.
- Captures réelles recadrées (barre latérale Teams, en-tête et photo de profil retirés) et pixellisées : noms, prénoms, initiales, nom de la liste, auteurs des fichiers. Aucun compteur réel de la liste n’est publié. Images ré-encodées sans métadonnées.
- Page ouverte dans Chromium à 375 et 1440 pixels : aucune erreur console, aucune image manquante, aucun débordement horizontal.

# Vérifications du projet Power BI et de la démo des badges, 8 décembre 2026

- Nouvelle fiche `projet-powerbi-sites.html` (carte 06 sur l’accueil, entrée dans `sitemap.xml`, image de partage `og-powerbi-sites.jpg`) ; chaîne « Projet suivant » : badges → Power BI → Simmu-Impôt. Liens vers les deux projets ajoutés dans la carte de l’alternance.
- Sept pages (accueil et six fiches) ouvertes dans Chromium à 320, 768 et 1440 pixels, thèmes sombre et clair : 42 contrôles sans erreur console, sans violation de la CSP (Trusted Types compris), sans ressource manquante ni débordement horizontal.
- Démo des badges : trois vues, « Badge remis » (5 → 4 à remettre, annonce accessible), message d’alerte Teams, téléchargement réel de `Badges_2026-11.csv`, réinitialisation. Données fictives uniquement.
- Explorateur Power BI : clic sur un visuel, Précédent/Suivant, flèches du clavier ; segment simulé (type choisi à pleine opacité, autres à 0,12).
- Le fichier `.pbix` n’est pas publié ; ses identifiants internes n’apparaissent pas dans le site. Les données du modèle (compressées) n’ont pas été lues : la page montre des formes de démonstration, sans valeurs réelles.

# Vérifications du projet Suivi des badges d’accueil, 8 décembre 2026

- Nouvelle fiche `projet-suivi-badges.html`, carte 05 sur l’accueil, entrée dans `sitemap.xml` (9 adresses) ; le bouton « Projet suivant » de la fiche ATLAS mène à cette fiche, qui mène à Simmu-Impôt.
- Page ouverte dans Chromium à 375 et 1440 pixels : aucune erreur console, aucun débordement horizontal.
- Données personnelles et de l’entreprise : photos d’écran recadrées et floutées (noms, prénoms, initiales, commentaires, adresses, logos, avatars, identifiants d’environnement) ; illustrations reconstituées avec des noms fictifs ; aucun nom d’entreprise, de site ou de collaborateur dans la page, les sources et le PDF (recherche texte vérifiée). Images ré-encodées sans métadonnées ; métadonnées du PDF limitées au titre et à l’auteur.
- Dossier PDF (25 pages) relu page par page après génération.

# Passage à la racine du domaine, 4 décembre 2026

- Le dépôt `portfolio` devient `ilyes-hamouchti.github.io` : le site passe de `https://ilyes-hamouchti.github.io/portfolio/` à `https://ilyes-hamouchti.github.io/`.
- Adresses canoniques, Open Graph, données structurées, `sitemap.xml`, `robots.txt`, `security.txt`, liens vers le dépôt et image de partage de l’accueil mis à jour.
- Les anciennes adresses `/portfolio/…` sont renvoyées vers la même page à la racine par `404.html` et `js/redirection.js` (testé localement, puis en ligne : `/portfolio/projet-atlas.html` mène bien à `/projet-atlas.html`).
- En ligne : `https://ilyes-hamouchti.github.io/` sert l’accueil avec la carte ATLAS ; `sitemap.xml` (8 adresses, `application/xml`) et `robots.txt` répondent à la racine.
- Google Search Console : propriété `https://ilyes-hamouchti.github.io/` validée par fichier (`google79aca5839c868286.html`, à ne pas supprimer), plan du site envoyé, indexation demandée pour l’accueil et la page ATLAS.
- CV publié : lien « Portfolio » mis à jour vers `https://ilyes-hamouchti.github.io/` et lien LinkedIn en https ; toujours sans téléphone ni adresse postale (seule la ville est indiquée), rendu identique.
- Bing Webmaster Tools : site validé par la balise `msvalidate.01` de l’accueil (à ne pas supprimer, elle est générée par le script SEO), plan du site envoyé.

# Vérifications du référencement, 4 décembre 2026

- Neuf pages : titre unique, description unique, adresse canonique, Open Graph et Twitter avec image 1200 × 630 ; mentions légales et page 404 non indexées.
- Données structurées JSON-LD analysées sans erreur sur les neuf pages (WebSite, ProfilePage, Person, WebPage, CollectionPage, Article, CreativeWork, SoftwareSourceCode, BreadcrumbList). Elles n’entraînent aucune violation de la politique de sécurité (CSP), le navigateur ne les exécutant pas.
- `sitemap.xml` (8 adresses) valide ; manifeste et icônes servis (HTTP 200) ; page 404 testée sous `/portfolio/`.
- Contrôle Chromium de toutes les pages à 320, 768 et 1440 pixels : aucune erreur, aucun débordement.

# Vérifications du projet ATLAS, 4 décembre 2026

- Les neuf pages ont été ouvertes dans Chromium à 320, 768 et 1440 pixels (27 contrôles) : aucune erreur console, aucune violation de la politique de sécurité (CSP, Trusted Types) et aucun débordement horizontal. Tous les liens locaux pointent vers un fichier existant.
- Fiche ATLAS : la scène 3D s’affiche (WebGL) sur ordinateur et sur téléphone ; le clic sur un module, sur une étiquette ou sur une étape du parcours met à jour la fiche. Sur petit écran, seule l’étiquette du module choisi est affichée pour rester lisible.
- Bouton « Animations » : présent seulement sur l’accueil et la fiche ATLAS. Sur la fiche ATLAS, la scène bouge avant la pause, reste figée pendant la pause (deux captures identiques) et repart après « Reprendre ».
- Thème jour : la scène garde ses couleurs sombres d’origine, comme une capture ; le reste de la page suit le thème.
- three.js r128 et ses commandes d’orbite sont servis depuis `js/vendor/` (aucun CDN), avec la licence MIT. Le script de la scène n’utilise pas `innerHTML`.
- Captures de l’application ATLAS : données de démonstration fictives produites par l’intégration continue d’ATLAS ; les écrans qui montrent des réglages internes ou des journaux (risque, paramètres, serveur, intelligence) ne sont pas publiés. Métadonnées des images supprimées.
- Dossier PDF (19 pages) relu page par page après génération.
- Revue sécurité et données personnelles avant publication :
  - aucun secret, aucune adresse privée ni aucun chemin local dans les pages, les scripts, les images et le PDF ; images ré-encodées sans métadonnées ; métadonnées du PDF limitées au titre et à l’auteur ;
  - three.js r128 : non concerné par CVE-2020-28496 (corrigée en 0.125) ; CVE-2022-0177 a été retirée par son émetteur. La scène ne lit aucune donnée venant de l’extérieur ;
  - contenus ATLAS filtrés : données fictives, pas de réglages internes, de journaux, d’adresse de serveur ni de solde réel ; le dépôt ATLAS reste privé ;
  - mentions légales complétées : bibliothèques locales (React, three.js), adresse IP reçue par l’hébergeur GitHub Pages, captures ATLAS fictives.
- Non testé ici : Safari iOS et Firefox réels, et la publication sur GitHub Pages.

# Vérifications de la version « terminal », 30 novembre 2026

- Les sept pages ont été ouvertes dans Chromium à 320, 768 et 1440 pixels : aucune erreur console, aucune violation de la politique de sécurité (CSP) et aucun débordement horizontal.
- Terminal : frappe de l’introduction, commandes `help`, `alternance`, `sudo …` et commande inconnue vérifiées. Une saisie `<img src=x onerror=alert(1)>` est affichée comme du texte, sans exécution.
- API GitHub (réponses simulées) : cartes, date relative et dernier push affichés. Une description contenant du HTML reste du texte ; un dépôt avec un lien `javascript:` est écarté. En cas de refus de GitHub (limite de requêtes), la sélection de secours s’affiche.
- CV : téléchargement réel vérifié (fichier `CV-Ilyes-Hamouchti.pdf`, 439 Ko, progression puis confirmation). La fenêtre d’affichage s’ouvre, montre le journal et la progression, affiche l’aperçu, et se ferme avec Échap.
- Thème jour et thème nuit, veilles React (cyan) et Node.js (vert) contrôlés sur ordinateur et sur mobile.
- Photo de profil réduite à 900 × 1200 pixels ; ses métadonnées (dont les coordonnées GPS) ont été supprimées.
- Non testé ici : le lecteur PDF intégré (absent du navigateur de test, qui affiche l’aperçu image), Safari iOS et Firefox réels, et la publication sur GitHub Pages.

# Vérifications de l’aperçu, mises à jour le 17 septembre 2026

Cette version est un aperçu à compléter avant publication. La réalisation du portfolio et la mise à jour du CV ne sont pas encore terminées.

## Vérifié

- Mode jour/nuit : fondu de 0,8 seconde observé avec une couleur de fond intermédiaire et les deux icônes partiellement visibles ; état final clair et disparition de la classe de transition confirmés.
- Choix retrouvé après rechargement de l’accueil et sur la page de veille. L’activation au clavier conserve le focus. En mode réduit, le changement est immédiat. Les clics alternés rapides conduisent au dernier mode demandé.
- Les cinq pages ont été vérifiées dans les deux thèmes à 320, 480, 960 et 1440 pixels : 40 contrôles sans débordement horizontal ni erreur console. Le bouton conserve une cible de 44 × 44 pixels sur petit écran ; le menu et Échap fonctionnent toujours.
- Palette jour : contrastes mesurés de 13,42:1 pour le texte principal, 6,36:1 pour le texte secondaire sur sa surface, 6,91:1 pour le bouton principal et 6,13:1 pour les notes. Les paires vérifiées dépassent 4,5:1 dans les deux thèmes.
- Après intégration React : les composants sont rendus sur les cinq pages, avec six liens de navigation, à 320, 768 et 1440 pixels. Aucun débordement horizontal ni message console n’a été relevé.
- Le menu React s’ouvre et se ferme ; Échap restitue le focus au bouton. Un clic vers les projets ferme le menu mobile et conserve l’ancre correcte. Les sections « Projets » puis « Parcours » sont signalées par `aria-current="location"` lors de leur consultation.
- Le mode réduit initial, l’activation volontaire, la pause stable de l’orbite et la reprise ont été vérifiés de nouveau avec les états React.
- Les fichiers applicatifs passent le contrôle syntaxique Node.js. La préparation locale du fichier React de production réussit ; les licences React, React DOM et Scheduler sont incluses.
- Ajout du 17 septembre : mouvement orbital observé dans le navigateur, pause vérifiée par deux lectures de position identiques et reprise confirmée.
- La préférence de réduction des mouvements est active dans le navigateur de test : l’orbite est immobile au chargement, puis démarre après activation volontaire avec « Animer ».
- L’apparition d’un aperçu de projet a été observée pendant le défilement : l’animation CSS `apparition` est déclenchée sur le bloc visible.
- Après ajout des animations, les cinq pages ont été contrôlées de nouveau à 320, 768 et 1440 pixels, sans débordement horizontal ni erreur console. Le menu mobile et sa fermeture avec Échap ont également été revérifiés. L’accueil animé à 320 pixels et l’en-tête à 960 pixels restent dans la largeur disponible.
- Les cinq pages conservent leur contenu en HTML. React 19.3.0 et React DOM 19.3.0 sont intégrés localement pour la navigation et les commandes d’animation, après autorisation de l’utilisateur. Aucun moteur 3D ou canvas n’est utilisé.
- Les fichiers et les ancres des liens locaux existent. Aucun lien local ne pointe vers une page manquante.
- Chaque page possède un seul titre principal et un seul élément `main`. Les titres suivent une hiérarchie cohérente et les références des régions accessibles existent.
- Les cinq pages ont été ouvertes dans le navigateur avec des fenêtres de 320, 768 et 1440 pixels de largeur. Aucun débordement horizontal n’a été mesuré.
- L’accueil et la veille ont été inspectés visuellement sur mobile ; l’accueil et les aperçus de projets sur ordinateur.
- Les captures de Simmu-Impôt et d’EYE’s.Contact se chargent dans le nouveau portfolio. Les pages de détails les utilisent également.
- Le menu mobile s’ouvre, annonce son état avec `aria-expanded`, se ferme avec Échap et rend le focus au bouton.
- Le lien « Aller au contenu » amène le focus au contenu principal après ajout de `tabindex="-1"` sur `main`.
- La syntaxe du JavaScript est valide. Aucune erreur console n’a été relevée pendant le contrôle de la veille.
- Dans la palette nuit initiale, les associations principales sur le fond général dépassent 9:1 ; sur la surface claire, le texte secondaire reste à 8:1. Le bouton principal nuit conserve un contraste de 11,43:1.
- Aucun formulaire, script chargé depuis un service tiers, police distante ou outil de suivi n’est ajouté au site. React et ses licences sont livrés dans le dossier local.
- Les liens de la veille renvoient aux sources officielles consultées le 16 septembre 2026. Les articles précisent leurs dates et leurs statuts.

## Réalisé dans le code, sans essai complet sur un appareil réel

- Le passage à chaud entre les préférences de mouvement de l’appareil et la suspension des animations dans un onglet masqué sont prévus dans le code, sans essai dédié. Les réglages du système n’ont pas été modifiés pendant les tests.
- Le HTML conserve les liens de navigation visibles en l’absence de JavaScript. Le navigateur de test n’a pas été placé dans un mode JavaScript désactivé.
- Les chemins sont relatifs pour un hébergement GitHub Pages sous `/portfolio/`. Le nouveau site n’a pas été publié et la vérification après déploiement reste à faire.
- L’affichage sur téléphone et tablette a été contrôlé par dimensions de fenêtre. Les essais sur Safari iOS, Firefox, un téléphone réel et avec un lecteur d’écran restent à réaliser.
- Les tests du navigateur ont utilisé le serveur local. L’ouverture par double-clic n’a pas fait l’objet d’un essai distinct ; les scripts classiques locaux, sans modules ni requêtes réseau applicatives, sont prévus pour cet usage.
- Le repli lorsque le navigateur interdit le stockage local est prévu avec `try/catch`, sans modification des paramètres de stockage du navigateur de test.

## Informations nécessaires pour terminer

- Entreprise, poste, dates, missions et rythme de la nouvelle alternance ; option SLAM ou SISR.
- Contexte, période, contribution personnelle, difficultés et apprentissages de Simmu-Impôt, EYE’s.Contact et du guide Gringer.
- Confirmation de la version du projet EYE’s.Contact et liens supplémentaires éventuels.
- E-mail, ville, période de l’activité d’animateur et traitement de l’âge sur le CV.
- Coordonnées et choix de confidentialité pour finaliser les mentions légales.
- Validation du profil LinkedIn à utiliser : le CV et l’ancien site contiennent deux adresses différentes.

## Points particuliers

Le CV IPSSI actualisé n’a pas encore été créé, car les informations d’alternance manquent. Aucun ancien CV n’est joint ni proposé au téléchargement.

La version publique d’EYE’s.Contact contient deux images manquantes et plusieurs liens de maquette. Le nouveau portfolio utilise une capture de son en-tête et de sa présentation, et signale ces limites dans la fiche. Les dépôts des projets n’ont pas été modifiés.

Le calcul de Simmu-Impôt n’a pas fait l’objet d’une validation fiscale. La fiche décrit le prototype et son barème ancien ; elle ne le présente pas comme un service de calcul d’impôt actuel.

Les boutons e-mail, LinkedIn et de téléchargement du CV seront vérifiés une fois les informations confirmées et le PDF actualisé ajouté.
