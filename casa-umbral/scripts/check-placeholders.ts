/**
 * Verifica que no existan placeholders [PENDIENTE: ...] en site.config.ts
 * cuando INDEXING=on (producción real).
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function main() {
  if (process.env.INDEXING !== 'on') {
    console.log('[check-placeholders] INDEXING != on: modo demo permitido.');
    return;
  }

  const configPath = resolve(process.cwd(), 'src/site.config.ts');
  const content = readFileSync(configPath, 'utf8');
  const matches = content.match(/\[PENDIENTE[^\]]*\]/g);

  if (matches && matches.length > 0) {
    console.error(
      'Error de build: INDEXING=on pero aún quedan placeholders sin completar en src/site.config.ts:'
    );
    for (const m of matches) {
      console.error(`  - ${m}`);
    }
    process.exit(1);
  }

  console.log('[check-placeholders] Todos los datos de producción están completos.');
}

main();

