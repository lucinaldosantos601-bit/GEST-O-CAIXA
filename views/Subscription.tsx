
import React, { useState } from 'react';
import { callEdgeFunction } from '../services/supabase';
import { CreditCard, CheckCircle2, Star, Zap, ShieldCheck, Gift } from 'lucide-react';

const Subscription: React.FC<{ isBlocked?: boolean }> = ({ isBlocked = false }) => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (plano: 'mensal' | 'anual') => {
    setLoading(plano);
    try {
      const { init_point } = await callEdgeFunction('create-checkout', { plano });
      if (init_point) {
        window.location.href = init_point;
      }
    } catch (err) {
      console.error(err);
      alert('Não foi possível gerar o pagamento. Tente novamente em instantes.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gray-50 p-6 ${isBlocked ? 'bg-green-600' : ''}`}>
      <div className={`max-w-4xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 ${isBlocked ? 'border-none' : ''}`}>
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Side: Info */}
          <div className="p-10 lg:p-16 flex flex-col justify-center bg-green-50/50">
            {isBlocked ? (
              <div className="bg-red-100 text-red-700 px-4 py-2 rounded-xl text-sm font-bold mb-8 flex items-center gap-2 w-fit">
                <Zap className="w-4 h-4" /> Assinatura Vencida
              </div>
            ) : (
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm font-bold mb-8 flex items-center gap-2 w-fit">
                <Gift className="w-4 h-4" /> Plano Trial Ativo
              </div>
            )}
            
            <h2 className="text-4xl font-black text-gray-900 leading-tight">Mantenha seu negócio rodando.</h2>
            <p className="text-gray-600 mt-6 text-lg leading-relaxed">
              Assine um de nossos planos e continue com acesso ilimitado ao sistema de gestão que mais cresce no Brasil.
            </p>
            
            <ul className="mt-10 space-y-4">
              {[
                'Vendas e PDV Ilimitados',
                'Controle de Estoque Inteligente',
                'Multi-usuários e Permissões',
                'Suporte via WhatsApp 24/7',
                'Relatórios Mensais em PDF'
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-3 text-gray-700 font-medium">
                  <CheckCircle2 className="text-green-600 w-6 h-6 shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-12 p-6 bg-white rounded-2xl border border-green-100 shadow-sm flex items-center gap-4">
              <ShieldCheck className="w-12 h-12 text-green-600" />
              <div>
                <p className="font-bold text-gray-900">Checkout Seguro</p>
                <p className="text-sm text-gray-500">Seu pagamento é processado via Mercado Pago.</p>
              </div>
            </div>
          </div>

          {/* Right Side: Plans */}
          <div className="p-10 lg:p-16 flex flex-col justify-center bg-white space-y-6">
            <h3 className="text-xl font-bold text-gray-800 text-center mb-4">Escolha seu plano</h3>
            
            {/* Mensal */}
            <div className="relative group">
              <button 
                onClick={() => handleSubscribe('mensal')}
                disabled={!!loading}
                className="w-full p-8 rounded-3xl border-2 border-gray-100 hover:border-green-500 transition-all text-left bg-white shadow-sm hover:shadow-xl hover:-translate-y-1"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-gray-900 text-xl">Mensal</h4>
                    <p className="text-gray-500 mt-1">Flexibilidade total</p>
                  </div>
                  <CreditCard className="text-gray-300 group-hover:text-green-500 w-8 h-8 transition" />
                </div>
                <div className="mt-8 flex items-baseline gap-1">
                  <span className="text-gray-400 font-medium">R$</span>
                  <span className="text-4xl font-black text-gray-900">39,90</span>
                  <span className="text-gray-400 font-medium">/mês</span>
                </div>
                <div className="mt-6 w-full py-4 bg-gray-50 group-hover:bg-green-600 group-hover:text-white rounded-2xl text-center font-bold transition">
                  {loading === 'mensal' ? 'Processando...' : 'Assinar Mensal'}
                </div>
              </button>
            </div>

            {/* Anual */}
            <div className="relative group">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 bg-green-600 text-white text-[10px] uppercase font-black px-4 py-1.5 rounded-full shadow-lg">
                2 Meses Grátis
              </div>
              <button 
                onClick={() => handleSubscribe('anual')}
                disabled={!!loading}
                className="w-full p-8 rounded-3xl border-2 border-green-600 bg-green-50/30 transition-all text-left shadow-lg hover:shadow-2xl hover:-translate-y-1"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-gray-900 text-xl">Anual</h4>
                    <p className="text-green-700 mt-1 flex items-center gap-1 font-semibold">
                      <Star className="w-4 h-4 fill-green-600" /> Economia de 15%
                    </p>
                  </div>
                  <Zap className="text-green-600 w-8 h-8" />
                </div>
                <div className="mt-8 flex items-baseline gap-1">
                  <span className="text-gray-400 font-medium">R$</span>
                  <span className="text-4xl font-black text-gray-900">399,90</span>
                  <span className="text-gray-400 font-medium">/ano</span>
                </div>
                <div className="mt-6 w-full py-4 bg-green-600 text-white rounded-2xl text-center font-bold shadow-lg shadow-green-200 transition">
                  {loading === 'anual' ? 'Processando...' : 'Assinar com Desconto'}
                </div>
              </button>
            </div>
            
            <p className="text-center text-xs text-gray-400 mt-4">
              Ao assinar, você concorda com nossos termos de uso.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscription;
