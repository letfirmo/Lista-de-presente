export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function isDemoModeAllowed(): boolean {
  return (
    process.env.ENABLE_DEMO_MODE === 'true' ||
    process.env.NODE_ENV !== 'production'
  );
}

export function shouldUseDemoFallback(requireAdmin = false): boolean {
  const configured = requireAdmin
    ? isSupabaseAdminConfigured()
    : isSupabaseConfigured();

  if (configured) {
    return false;
  }

  if (isDemoModeAllowed()) {
    return true;
  }

  const missingVars = requireAdmin
    ? 'NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY'
    : 'NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY';

  const message = `Configuração do Supabase ausente em produção (${missingVars}). Fallback para demoStore bloqueado em produção sem ENABLE_DEMO_MODE=true.`;
  console.error(`[CRITICAL CONFIG ERROR] ${message}`);
  throw new Error(message);
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Configuração pública do Supabase ausente. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  }

  return { url, anonKey };
}

export function getSupabaseServiceRoleKey(): string {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error(
      'Chave administrativa do Supabase ausente. Defina SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  return serviceRoleKey;
}
