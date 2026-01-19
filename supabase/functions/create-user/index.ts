
// Fix: Added declaration for Deno to resolve the "Cannot find name 'Deno'" error in TypeScript environments
declare const Deno: any;

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { email, senha, nome, role } = await req.json()
    
    // 1. Obter usuário que está chamando (verificar se é admin ou master)
    const authHeader = req.headers.get('Authorization')!
    const { data: { user: adminUser } } = await supabaseClient.auth.getUser(authHeader.replace('Bearer ', ''))
    
    const { data: adminProfile } = await supabaseClient
      .from('perfis')
      .select('empresa_id, role')
      .eq('id', adminUser?.id)
      .single()

    const isAuthorized = adminProfile?.role === 'admin' || adminProfile?.role === 'master' || adminUser?.email === 'lucinaldosantos601@gmail.com';

    if (!isAuthorized) {
      throw new Error('Não autorizado')
    }

    // 2. Criar usuário no Auth
    const { data: newUser, error: createErr } = await supabaseClient.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
      user_metadata: { nome }
    })

    if (createErr) throw createErr

    // 3. Criar perfil vinculado à mesma empresa
    const { error: profileErr } = await supabaseClient
      .from('perfis')
      .insert({
        id: newUser.user.id,
        empresa_id: adminProfile.empresa_id,
        nome,
        role: role || 'user',
        ativo: true
      })

    if (profileErr) throw profileErr

    return new Response(JSON.stringify({ success: true, user: newUser.user }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
