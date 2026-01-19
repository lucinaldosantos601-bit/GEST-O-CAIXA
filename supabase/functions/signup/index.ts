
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

    const { nomeEmpresa, nomeUsuario, email, senha } = await req.json()

    // 1. Criar Empresa
    const { data: empresa, error: empresaErr } = await supabaseClient
      .from('empresas')
      .insert({ nome: nomeEmpresa })
      .select()
      .single()

    if (empresaErr) throw empresaErr

    // 2. Criar Usuário no Auth
    const { data: authData, error: authErr } = await supabaseClient.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
      user_metadata: { nome: nomeUsuario }
    })

    if (authErr) throw authErr

    // 3. Criar Perfil Admin
    const { error: profileErr } = await supabaseClient
      .from('perfis')
      .insert({
        id: authData.user.id,
        empresa_id: empresa.id,
        nome: nomeUsuario,
        role: 'admin',
        ativo: true
      })

    if (profileErr) throw profileErr

    // 4. Ativar Plano Trial (7 dias) via RPC
    const { error: trialErr } = await supabaseClient.rpc('criar_trial', { empresa: empresa.id })
    
    if (trialErr) console.warn("Erro ao criar trial, mas conta foi criada:", trialErr.message)

    return new Response(JSON.stringify({ success: true }), {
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
