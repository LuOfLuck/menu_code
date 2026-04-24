import { createClient } from '@supabase/supabase-js';

// Estas variables vienen de las variables de entorno
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Verificar que las variables estén configuradas
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️  Supabase no configurado. Usando localStorage como fallback.\n' +
    'Para usar Supabase, crea un archivo .env con:\n' +
    'VITE_SUPABASE_URL=tu_url\n' +
    'VITE_SUPABASE_ANON_KEY=tu_anon_key'
  );
}

// Crear el cliente de Supabase sin tipos específicos
type Database = any;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Helper para verificar si Supabase está configurado
export const isSupabaseConfigured = (): boolean => {
  return !!supabaseUrl && !!supabaseAnonKey;
};

// Helper para manejar errores de Supabase
export const handleSupabaseError = (error: any): string => {
  if (!error) return 'Error desconocido';
  
  // Errores comunes de autenticación
  if (error.message?.includes('Invalid login credentials')) {
    return 'Email o contraseña incorrectos';
  }
  if (error.message?.includes('Email not confirmed')) {
    return 'Email no confirmado. Revisa tu correo.';
  }
  if (error.message?.includes('User already registered')) {
    return 'El email ya está registrado';
  }
  if (error.message?.includes('Password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres';
  }
  
  return error.message || 'Error en la operación';
};
