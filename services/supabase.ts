
import { createClient } from '@supabase/supabase-js';

// These environment variables are assumed to be present in the execution context.
// Falls back to the keys provided by the user if the environment variables are not set.
const supabaseUrl = process.env.SUPABASE_URL || 'https://dxkvsnbymrrjtstfphyy.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'sb_publishable_54Jyd55gF5h4qV_6m4hA5w_fjrnb9PZ';

// Robust check to determine if we have valid credentials
export const isConfigured = 
  !!supabaseUrl && 
  !!supabaseAnonKey && 
  !supabaseUrl.includes('your-project-url') &&
  supabaseUrl.startsWith('https://');

// Initialize the Supabase client
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder'
);

/**
 * Helper to call Supabase Edge Functions with error handling and logging
 */
export async function callEdgeFunction(name: string, payload: any = {}) {
  if (!isConfigured) {
    throw new Error("Supabase não está configurado adequadamente. Verifique as credenciais.");
  }

  const { data: { session } } = await supabase.auth.getSession();
  
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token || supabaseAnonKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Edge Function Error (${name}):`, errorText);
      throw new Error(errorText || `Erro na função: ${name}`);
    }

    return response.json();
  } catch (err) {
    console.error(`Fetch exception in ${name}:`, err);
    throw new Error("Erro de rede ou conexão ao servidor. Verifique sua internet.");
  }
}
