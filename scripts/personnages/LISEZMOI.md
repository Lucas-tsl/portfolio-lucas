# Personnages de la ville

`sculpt.py` décrit les volumes (tête, mains, vestes…), `build.py` les maille, les réduit dans Blender et écrit
`public/ville/modeles/personnages.glb`. Pour les modifier :

    pip install bpy numpy scipy scikit-image
    python scripts/personnages/build.py tout

Le squelette (`OS` dans `public/ville/index.html`) doit garder les mêmes articulations que `sculpt.py`.
