# Modèles 3D (.glb) — Studio 3D SavagePartsShop

Le configurateur `#/studio-3d` fonctionne dès maintenant avec un châssis 3D modulaire généré en Three.js, et est **déjà prêt à charger automatiquement vos vrais modèles `.glb` (compressés Draco)** dès que vous les déposez ici.

## Comment activer un vrai scooter `.glb` (Phase 2)

1. Exportez votre scooter depuis **Blender** au format **glTF Binary (`.glb`)** avec compression **Draco** (objectif : 2 à 5 Mo).
2. Déposez le fichier dans `models/scooters/`, par exemple :
   - `models/scooters/yamaha-aerox-50.glb`
   - `models/scooters/mbk-booster-apres-2004.glb`
   - `models/scooters/yamaha-jog-rr.glb`
   - `models/scooters/mbk-stunt-yamaha-slider.glb`
3. Dans Blender, nommez les objets/empties des zones interchangeables avec ces identifiants exacts pour que le Studio 3D puisse masquer la pièce d'origine et ancrer la pièce CNC sélectionnée :
   - `slot_fork` (fourche avant)
   - `slot_clamp` (té / colonne de direction)
   - `slot_disc` (disque de frein avant)
   - `slot_caliper` (étrier avant)
   - `slot_wheel_front` (jante avant)
   - `slot_shock` (amortisseur arrière)
   - `slot_master` (maître-cylindre guidon)
   - `slot_hose` (durite de frein avant)
4. Enregistrez le chemin dans `models/manifest.json` :
   ```json
   {
     "version": 1,
     "scooters": {
       "yamaha-aerox-50": "models/scooters/yamaha-aerox-50.glb"
     },
     "parts": {}
   }
   ```
   Dès le rechargement de `#/studio-3d`, le Studio charge automatiquement votre `.glb` !
