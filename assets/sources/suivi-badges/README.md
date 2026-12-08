# Suivi des badges d’accueil – sources

Code du projet [Suivi des badges d’accueil](https://ilyes-hamouchti.github.io/projet-suivi-badges.html) : mise en forme JSON de vues SharePoint, colonnes calculées et formules de deux flux Power Automate. Dossier complet : [`assets/docs/Dossier-projet-suivi-badges.pdf`](../../docs/Dossier-projet-suivi-badges.pdf).

Les fichiers sont anonymisés : aucune adresse de site, aucun nom d’entreprise ni de collaborateur. La couleur bleue propre à l’entreprise est appelée « Bleu institutionnel ».

| Fichier | Où le coller | Rôle |
| --- | --- | --- |
| `vue-tous-les-elements.json` | Vue « Tous les éléments », disposition Liste, Mode avancé | Lignes enrichies : liseré d’urgence, avatar par statut, emplacement du badge, actions en un clic |
| `vue-cartes-galerie.json` | Vue « Cartes à remettre », disposition Galerie, Mode avancé | Cartes aux couleurs des porte-badges, compteur J+n, frise, tuiles Avec moi / À l’accueil |
| `vue-statistiques-groupee.json` | Vue « Statistiques », regroupée, Mode avancé | Bandeaux de groupe avec compteur et barre |
| `colonnes-calculees.txt` | Paramètres de la liste > Créer une colonne > Calculée | État remise, Délai, Mois, Couleur badge, bornes du mois et filtre mensuel |
| `flux-archive-mensuelle.txt` | Power Automate, flux planifié | CSV du mois écoulé chaque 1er du mois |
| `flux-alerte-badges.txt` | Power Automate, flux planifié | Message Teams quotidien sur les badges en attente depuis plus de 7 jours |

## Noms internes utilisés

`Title` (Nom), `field_0` (Date création), `field_2` (Prénom), `field_3` (Statut), `field_5` (Remise), `field_6` (HotBox proposée), `field_7` (HotBox remise le), `field_8` (Commentaires), `remisle` (Remis le), `EmplacementBadge`, `CouleurBadge`. Pour une autre liste, remplacer ces noms par ceux de la liste (Paramètres de la liste > colonne > fin de l’adresse `Field=`).

## Références

- [Mise en forme des vues SharePoint](https://learn.microsoft.com/sharepoint/dev/declarative-customization/view-formatting)
- [Cartes personnalisées en disposition Galerie](https://learn.microsoft.com/sharepoint/dev/declarative-customization/view-gallery-formatting)
- [Exemples PnP List Formatting](https://pnp.github.io/List-Formatting/)
- [Fonctions d’expression Power Automate / Logic Apps](https://aka.ms/logicexpressions)
