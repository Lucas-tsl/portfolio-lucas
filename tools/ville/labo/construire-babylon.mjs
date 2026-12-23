// Construit public/ville/labo/vendor/babylon.js, une version de Babylon.js réduite à ce que le labo utilise.
// Dans un dossier à part : npm i @babylonjs/core@9.40.0 esbuild, puis node construire-babylon.mjs <ce dossier>
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url)), modules = resolve(process.argv[2] ?? '.', 'node_modules'), { build } = createRequire(join(modules, 'x.js'))('esbuild');
await build({
  entryPoints: [join(ici, 'babylon-entree.js')], outfile: resolve(ici, '../../../public/ville/labo/vendor/babylon.js'), bundle: true, minify: true, format: 'esm', nodePaths: [modules], legalComments: 'inline',
  // Babylon embarque chaque shader deux fois : on retire la moitié écrite pour WebGPU
  plugins: [{ name: 'sans-wgsl', setup(b) { b.onLoad({ filter: /ShadersWGSL/ }, () => ({ contents: 'export {}' })); } }],
});
