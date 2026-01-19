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

    const { plano } = await req.json()
    const authHeader = req.headers.get('Authorization')!
    const { data: { user } } = await supabaseClient.auth.getUser(authHeader.replace('Bearer ', ''))

    const { data: perfil } = await supabaseClient
      .from('perfis')
      .select('empresa_id')
      .eq('id', user?.id)
      .single()

    // 1. Buscar dados do plano
    const { data: planoData } = await supabaseClient
      .from('planos')
      .select('*')
      .eq('nome', plano)
      .single()

    // 2. Criar preferência no Mercado Pago
    const mpToken = Deno.env.get('MP_ACCESS_TOKEN')
    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mpToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        items: [
          {
            title: `Gestão Caixa - Plano ${plano}`,
            unit_price: Number(planoData.preco),
            quantity: 1,
            currency_id: 'BRL'
          }
        ],
        external_reference: `${perfil.empresa_id}:${planoData.id}`,
        notification_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/mp-webhook`,
        back_urls: {
          success: 'https://seusite.com/dashboard',
          pending: 'https://seusite.com/dashboard',
          failure: 'https://seusite.com/dashboard'
        },
        auto_return: 'approved'
      })
    })

    const pref = await response.json()

    return new Response(JSON.stringify({ init_point: pref.init_point }), {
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