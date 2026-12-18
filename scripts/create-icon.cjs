const fs = require('node:fs/promises');
const path = require('node:path');
async function main() {
  const root = path.resolve(__dirname, '..');
  const source = path.join(root, 'assets', 'logo.png');
  const target = path.join(root, 'assets', 'norsk-sv.ico');
  const { default: pngToIco } = await import('png-to-ico');
  const icon = await pngToIco(source);
  await fs.writeFile(target, icon);
  console.log('Ícone do Norsk SV criado em assets/norsk-sv.ico.');
}

main().catch((error) => {
  console.error('Não foi possível criar o ícone do aplicativo:', error);
  process.exitCode = 1;
});
