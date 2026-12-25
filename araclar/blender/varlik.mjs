// Blender çıktısını siteye uygun hale getirir: gltfpack + webp. node varlik.mjs <ev-klasoru> <hedef>
import sharp from 'sharp'; import fs from 'node:fs'; import { execSync } from 'node:child_process';
const [, , K, H] = process.argv; fs.mkdirSync(H, { recursive: true });
execSync(`npx --yes gltfpack -i "${K}/ev.glb" -o "${H}/ev.glb" -c -kn -km -kv -ke -vpf -vtf`, { stdio: 'inherit' });
fs.copyFileSync(`${K}/olcek.json`, `${H}/olcek.json`);
await Promise.all(['sabah', 'aksam', 'gece', 'alt', 'ust'].flatMap((m) => ['kabuk', 'esya'].flatMap((p) => [['', 3072, 82], ['-k', 1536, 80]].map(([e, b, q]) => sharp(`${K}/${m}_${p}.png`).removeAlpha().resize(b, b, { withoutEnlargement: true }).webp({ quality: q, effort: 4, smartSubsample: true }).toFile(`${H}/${m}_${p}${e}.webp`)))));
console.log(fs.readdirSync(H).map((f) => `${f} ${Math.round(fs.statSync(`${H}/${f}`).size / 1024)}KB`).join('\n'));
