# Setup
1. Back up your current TempLanding.jsx and .css.
2. Install. Check the "react" version in package.json:
   - React 18: npm i three gsap @react-three/fiber@8 @react-three/drei@9
   - React 19: npm i three gsap @react-three/fiber@9 @react-three/drei@10
3. Copy these files where the old TempLanding lives (the font path stays `../Fonts/`).
4. To keep your old page for phones: paste its code into BasicPage.jsx and BasicPage.css,
   and change its import to './BasicPage.css'.

# Your own Blender models
1. Model in low poly, 1 Blender unit = 1 metre. Apply transforms (Ctrl+A).
2. Jet: about 8 units long, origin on the ground under its middle, nose toward -Y.
3. Cockpit: origin at the pilot's eyes, nose toward +Y. Leave out the runway.
4. File > Export > glTF 2.0, format glTF Binary (.glb), keep "+Y Up" ticked.
5. Put it in public/models/ and set the path in landing/config.js, e.g. jet: '/models/jet.glb'.

Nav lights belong to the placeholder jet, so model them into yours.
Hands are SVG art in landing/Overlays.jsx.

# Resume and links
Put files in public/files/ and fill in LINKS in landing/config.js.

# Cockpit model (the whole interior)
- Origin at the pilot's eyes, nose toward +Y. Include panel, consoles, canopy frame and stick.
- Name two flat screen objects exactly ScreenBook (left) and ScreenGame (right), about 0.8 x 0.6.
- Left screen center in Blender: X -0.9, Y 0.9, Z -0.4. Right: X 0.9, same Y and Z. Face them at the origin.
- UV unwrap each screen so it fills the whole UV square.
