/**
 * Script local para crear el primer Administrador general en Supabase.
 * Ejecutar con:
 *   node --experimental-strip-types scripts/create-first-admin.ts
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY en el entorno o .env.local.
 */

import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function generateStrongPassword(length = 16): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%*_-';
  const all = upper + lower + digits + symbols;
  const bytes = randomBytes(length);
  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ];
  for (let i = 4; i < length; i++) {
    chars.push(all[bytes[i] % all.length]);
  }
  return chars.join('');
}

async function main() {
  loadEnvFile(resolve(process.cwd(), '.env.local'));
  loadEnvFile(resolve(process.cwd(), '.env'));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    console.error(
      'Error: define NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY antes de ejecutar.'
    );
    process.exit(1);
  }

  const rl = createInterface({ input, output });
  try {
    const fullName = (await rl.question('Nombre completo del Administrador general: ')).trim();
    const email = (await rl.question('Correo electrónico: ')).trim().toLowerCase();

    if (fullName.length < 2 || !email.includes('@')) {
      console.error('Error: nombre o correo inválido.');
      process.exit(1);
    }

    const tempPassword = generateStrongPassword(16);
    const admin = createClient(url, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: userRes, error: createErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    });

    if (createErr || !userRes.user) {
      console.error('Error al crear usuario en Auth:', createErr?.message ?? 'desconocido');
      process.exit(1);
    }

    const { error: profileErr } = await admin.from('staff_profiles').insert({
      user_id: userRes.user.id,
      full_name: fullName,
      role: 'admin_general',
      is_active: true,
      must_change_password: true,
    });

    if (profileErr) {
      await admin.auth.admin.deleteUser(userRes.user.id);
      console.error('Error al crear staff_profile:', profileErr.message);
      process.exit(1);
    }

    console.log('\nAdministrador general creado correctamente.');
    console.log('Guarda estas credenciales (se muestran una sola vez):');
    console.log(`  Correo:     ${email}`);
    console.log(`  Contraseña: ${tempPassword}`);
    console.log('  Deberás cambiar la contraseña al iniciar sesión por primera vez.\n');
  } finally {
    rl.close();
  }
}

main();

