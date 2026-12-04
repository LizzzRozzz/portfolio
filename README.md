# Portfolio Elise Rauzier

Site du portfolio (direction « Immersive »), en Vue 3 + Vite : accueil et 7 études de cas.

## Où sont les textes, images et couleurs

- **Textes de l'accueil, profil, contact** : `content/site.json`
- **Études de cas** (une par fichier) : `content/projects/*.json`
- **Images** : `public/images/`
- **Couleurs** : `src/features/portfolio/theme.css` (une ligne par couleur)

Tout cela se modifie aussi sans code depuis l'espace **/admin**.

## Mettre en ligne sur Netlify (gratuit, avec l'espace /admin)

1. Pousser ce dossier sur le dépôt GitHub https://github.com/LizzzRozzz/portfolio (branche `main`).
2. (Déjà fait) `public/admin/config.yml` pointe sur `LizzzRozzz/portfolio`.
3. Sur [netlify.com](https://netlify.com) : *Add new site → Import an existing project → GitHub*, choisir le dépôt. Les réglages sont lus dans `netlify.toml` : cliquer *Deploy*.
4. Activer la connexion à /admin :
   - Sur GitHub : *Settings → Developer settings → OAuth Apps → New OAuth App*.
     Homepage URL : l'adresse du site Netlify. Callback URL : `https://api.netlify.com/auth/done`.
     Copier le *Client ID* et générer un *Client secret*.
   - Sur Netlify : *Site configuration → Access & security → OAuth → Install provider → GitHub*, coller les deux valeurs.
5. Ouvrir `https://ton-site.netlify.app/admin` → *Login with GitHub*. Chaque modification enregistrée met le site à jour en 1 à 2 minutes.

## Lancer en local

```bash
npm install
npm run dev          # le site sur http://localhost:5173
npx decap-server     # (dans un 2e terminal) pour tester /admin en local
```
