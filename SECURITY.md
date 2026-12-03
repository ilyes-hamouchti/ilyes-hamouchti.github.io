# Politique de sécurité

## Signaler une faille

Si vous trouvez un problème de sécurité sur ce portfolio, merci de **ne pas ouvrir de ticket public**.

- Utilisez le bouton **« Report a vulnerability »** de l'onglet *Security* de ce dépôt (signalement privé GitHub),
- ou écrivez à ilyes.hamouchti@gmail.com.

Merci de décrire la page concernée, les étapes pour reproduire le problème et son impact. Je réponds sous 7 jours et je vous tiens informé de la correction.

## Périmètre

Le site https://ilyes-hamouchti.github.io/portfolio/ et le code de ce dépôt. Le site est statique : pas de serveur applicatif, pas de base de données, pas de formulaire, pas de cookie.

## Mesures en place

- Politique de sécurité du contenu (CSP) stricte sur chaque page, Trusted Types, aucun script en ligne.
- Protection contre l'affichage dans un cadre externe (clickjacking).
- Données externes insérées uniquement comme du texte.
- Publication par GitHub Actions : seuls les fichiers du site sont mis en ligne.
- Actions épinglées par empreinte, mises à jour surveillées par Dependabot.
- Analyse des secrets et protection à l'envoi activées sur le dépôt.
- Aucune donnée personnelle sensible publiée (le CV public ne contient ni adresse postale ni téléphone).
