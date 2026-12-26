import { continueRender, delayRender, staticFile } from 'remotion';

// Recursive complète (axe CASL), absente de @remotion/google-fonts sous cette forme
const attente = delayRender('Police Recursive');
new FontFace('Recursive Ghosty', `url(${staticFile('fonts/recursive-latin-full-normal.woff2')})`, { weight: '300 1000' })
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(attente);
  });
