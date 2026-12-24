# Carte des centres de santé du Tchad (COMPAMED)

Carte web interactive, sans clé ni abonnement. Page principale : `index.html`.

## Ajouter un contact ou un centre
Ouvrir `centres.js`, cliquer sur le crayon (Edit) dans GitHub, puis « Commit changes ».
- Contact : remplir `"tel"` et `"email"` sur la ligne du centre.
- Nouveau centre : copier une ligne, changer les valeurs, garder la virgule à la fin.
- `"approx": true` affiche « Position approximative ».

## Intégrer la carte dans un site
```html
<iframe src="https://VOTRE-COMPTE.github.io/carte-sante-tchad/" title="Carte des centres de santé du Tchad" style="width:100%;height:700px;border:0" loading="lazy"></iframe>
```

## Sources
Ministère de la Santé Publique du Tchad (2020) ; © OpenStreetMap contributors.
