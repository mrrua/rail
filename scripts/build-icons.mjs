// Draws every app icon from one design: tracks running to an amber signal lamp.
// Run `node scripts/build-icons.mjs` after changing it. Uses the sharp that Next.js installs.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const LAMP = "#f5b02e";
const RAIL = "#f5f7fa";

/** `small` drops detail that turns to mush in a browser tab. */
function art({ small = false } = {}) {
  const ties = small
    ? [[300, 30, 150], [392, 42, 218]]
    : [[262, 13, 92], [304, 18, 128], [356, 24, 170], [420, 31, 222]];
  const tieShapes = ties
    .map(([y, height, width]) =>
      `<rect x="${256 - width}" y="${y}" width="${width * 2}" height="${height}" rx="${height / 2}" fill="${RAIL}" fill-opacity="${small ? 0.6 : 0.5}"/>`)
    .join("");
  const top = small ? 22 : 14;
  const bottom = small ? 64 : 44;
  const rail = (side) => {
    const x = (offset) => 256 + side * offset;
    return `<path d="M${x(30)} 214L${x(30 + top)} 214L${x(134 + bottom)} 474L${x(134)} 474Z" fill="${RAIL}" stroke="${RAIL}" stroke-width="10" stroke-linejoin="round"/>`;
  };
  return `${tieShapes}${rail(-1)}${rail(1)}
  ${small ? "" : `<circle cx="256" cy="136" r="128" fill="url(#glow)"/>`}
  <circle cx="256" cy="136" r="${small ? 92 : 72}" fill="${LAMP}"/>
  ${small ? "" : `<circle cx="256" cy="136" r="38" fill="#ffd98a"/>`}`;
}

function svg({ radius = 0, scale = 1, small = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#435976"/><stop offset="1" stop-color="#1f2c3d"/></linearGradient>
    <radialGradient id="glow"><stop offset=".5" stop-color="${LAMP}" stop-opacity=".45"/><stop offset="1" stop-color="${LAMP}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="512" height="512" rx="${radius}" fill="url(#sky)"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -262)">
  ${art({ small })}
  </g>
</svg>
`;
}

const png = (source, size, opaque = false) => {
  const image = sharp(Buffer.from(source), { density: 300 }).resize(size, size);
  return (opaque ? image.flatten({ background: "#1f2c3d" }) : image).png().toBuffer();
};

const rounded = svg({ radius: 112, scale: 0.84 });
const tab = svg({ radius: 112, scale: 0.94, small: true });
// Phones cut their own shape, so these fill the square. iOS paints transparency black.
const apple = svg({ scale: 0.8 });
// Android may crop to a circle 80% as wide as the icon.
const maskable = svg({ scale: 0.66 });

await writeFile("public/icon.svg", tab);
await writeFile("public/favicon.png", await png(tab, 32));
await writeFile("public/apple-touch-icon.png", await png(apple, 180, true));
for (const size of [192, 512]) {
  await writeFile(`public/icons/icon-${size}.png`, await png(rounded, size));
  await writeFile(`public/icons/maskable-${size}.png`, await png(maskable, size, true));
}

// favicon.ico: a small directory, then one PNG per size.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(tab, size)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(sizes[i], at);
  header.writeUInt8(sizes[i], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(image.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...images]));
