import { readFileSync, writeFileSync } from 'node:fs';

const files = ['dist/contato.html', 'dist/politica-de-privacidade.html'];
const address = 'contato@shimenawa.com';

function protect(html) {
  const parts = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi);
  return parts
    .map((part, index) => (index % 2 === 1 ? part : protectRegion(part)))
    .join('');
}

function protectRegion(region) {
  const chunks = region.split(/(<!--email_off-->[\s\S]*?<!--\/email_off-->)/g);
  return chunks
    .map((chunk) => {
      if (chunk.startsWith('<!--email_off-->')) return chunk;
      return chunk.replaceAll(address, `<!--email_off-->${address}<!--/email_off-->`);
    })
    .join('');
}

for (const file of files) {
  const before = readFileSync(file, 'utf8');
  const after = protect(before);
  if (!after.includes('<!--email_off-->') || !after.includes(address)) {
    throw new Error(`${file}: o endereço ficou ilegível ou sem email_off.`);
  }
  const outside = after.split(/<script\b[^>]*>[\s\S]*?<\/script>/gi).join('');
  if (outside.includes(address) && !outside.includes(`<!--email_off-->${address}<!--/email_off-->`) && !/<!--email_off-->[\s\S]*contato@shimenawa\.com[\s\S]*<!--\/email_off-->/.test(outside)) {
    throw new Error(`${file}: ainda há e-mail fora de email_off.`);
  }
  if (after !== before) writeFileSync(file, after);
  console.log(`${file}: email_off ok`);
}
