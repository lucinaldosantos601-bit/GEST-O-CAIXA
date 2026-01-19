// Fix: Added declaration for Deno to resolve the "Cannot find name 'Deno'" error in TypeScript environments
declare const Deno: any;

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  try {
    const body = await req.json()
    const paymentId = body.data?.id

    if (body.type === 'payment' && paymentId) {
      // 1. Consultar pagamento no Mercado Pago
      const mpToken = Deno.env.get('MP_ACCESS_TOKEN')
      const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: { 'Authorization': `Bearer ${mpToken}` }
      })
      const payment = await mpRes.json()

      if (payment.status === 'approved') {
        const [empresa_id, plano_id] = payment.external_reference.split(':')

        // 2. Verificar se já processamos esse ID
        const { data: existing } = await supabaseClient
          .from('pagamentos')
          .select('id')
          .eq('mp_payment_id', paymentId.toString())
          .maybeSingle()

        if (!existing) {
          // 3. Registrar pagamento
          await supabaseClient.from('pagamentos').insert({
            empresa_id,
            plano_id,
            mp_payment_id: paymentId.toString(),
            status: 'aprovado',
            valor: payment.transaction_amount
          })

          // 4. Lógica de Renovação de Assinatura
          const { data: plano } = await supabaseClient.from('planos').select('dias').eq('id', plano_id).single()
          const { data: currentSub } = await supabaseClient
            .from('assinaturas')
            .select('vence_em')
            .eq('empresa_id', empresa_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()

          let dataInicio = new Date()
          if (currentSub && new Date(currentSub.vence_em) > new Date()) {
            dataInicio = new Date(currentSub.vence_em)
          }

          const dataVencimento = new Date(dataInicio)
          dataVencimento.setDate(dataVencimento.getDate() + plano.dias)

          await supabaseClient.from('assinaturas').insert({
            empresa_id,
            plano_id,
            status: 'ativa',
            inicio_em: new Date().toISOString(),
            vence_em: dataVencimento.toISOString()
          })
        }
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400 })
  }
})