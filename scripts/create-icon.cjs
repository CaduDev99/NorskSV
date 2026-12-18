const fs = require('node:fs/promises');
const path = require('node:path');
const { PNG } = require('pngjs');
async function main() {
  const root = path.resolve(__dirname, '..');
  const source = path.join(root, 'assets', 'logo.png');
  const target = path.join(root, 'assets', 'norsk-sv.ico');
  const { default: pngToIco } = await import('png-to-ico');
  const png = PNG.sync.read(await fs.readFile(source));
  let left = png.width, top = png.height, right = 0, bottom = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] > 8) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  const padding = Math.round(Math.max(right - left + 1, bottom - top + 1) * 0.035);
  left = Math.max(0, left - padding); top = Math.max(0, top - padding);
  right = Math.min(png.width - 1, right + padding); bottom = Math.min(png.height - 1, bottom + padding);
  const size = Math.max(right - left + 1, bottom - top + 1);
  const square = new PNG({ width: size, height: size });
  const offsetX = Math.floor((size - (right - left + 1)) / 2);
  const offsetY = Math.floor((size - (bottom - top + 1)) / 2);
  for (let y = top; y <= bottom; y++) {
    const from = (y * png.width + left) * 4;
    const to = ((y - top + offsetY) * size + offsetX) * 4;
    png.data.copy(square.data, to, from, from + (right - left + 1) * 4);
  }
  const cropped = path.join(root, 'assets', '.norsk-sv-icon-source.png');
  await fs.writeFile(cropped, PNG.sync.write(square));
  const icon = await pngToIco(cropped);
  await fs.writeFile(target, icon);
  await fs.unlink(cropped);
  console.log('Ícone do Norsk SV criado em assets/norsk-sv.ico.');
}

main().catch((error) => {
  console.error('Não foi possível criar o ícone do aplicativo:', error);
  process.exitCode = 1;
});
