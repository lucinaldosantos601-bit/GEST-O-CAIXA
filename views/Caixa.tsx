
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Store, Lock, Unlock, DollarSign, Calendar, Clock, ChevronRight, AlertCircle, X, AlertTriangle } from 'lucide-react';
import { Caixa as CaixaType } from '../types';

const Caixa: React.FC = () => {
  const [caixa, setCaixa] = useState<CaixaType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [vendasNoCaixa, setVendasNoCaixa] = useState<{ total: number; count: number; por_pagamento: any }>({
    total: 0,
    count: 0,
    por_pagamento: {}
  });

  useEffect(() => {
    loadCaixa();
  }, []);

  async function loadCaixa() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: empresaId } = await supabase.rpc('minha_empresa_id');
      
      if (!user) return;

      // Buscar o caixa mais recente DESTE usuário nesta empresa
      const { data, error } = await supabase
        .from('caixa')
        .select('*')
        .eq('empresa_id', empresaId)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setCaixa(data);
        if (data.status === 'aberto') {
          // Calcular vendas desde a abertura deste caixa específico
          const { data: vendas } = await supabase
            .from('vendas')
            .select('total, pagamento')
            .eq('empresa_id', empresaId)
            .gte('data_hora', data.aberto_em);

          if (vendas) {
            const totals = vendas.reduce((acc, v) => {
              acc.total += Number(v.total);
              acc.count += 1;
              acc.por_pagamento[v.pagamento] = (acc.por_pagamento[v.pagamento] || 0) + Number(v.total);
              return acc;
            }, { total: 0, count: 0, por_pagamento: {} as any });
            setVendasNoCaixa(totals);
          }
        }
      } else {
        setCaixa(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleAbrirCaixa = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: empresaId } = await supabase.rpc('minha_empresa_id');
      
      if (!user) throw new Error("Usuário não autenticado");

      const { error } = await supabase
        .from('caixa')
        .insert({
          empresa_id: empresaId,
          user_id: user.id,
          status: 'aberto',
          aberto_em: new Date().toISOString(),
          total_vendas: 0
        });
      
      if (error) {
        if (error.code === '23505') {
          alert('Você já possui um caixa aberto. Feche o caixa atual antes de abrir um novo.');
        } else {
          throw error;
        }
      }
      loadCaixa();
    } catch (err) {
      console.error(err);
      alert('Erro ao abrir caixa');
    } finally {
      setLoading(false);
    }
  };

  const handleFecharCaixa = async () => {
    if (!caixa?.id) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('caixa')
        .update({
          status: 'fechado',
          fechado_em: new Date().toISOString(),
          total_vendas: vendasNoCaixa.total
        })
        .eq('id', caixa.id);
      
      if (error) throw error;
      
      setShowCloseModal(false);
      loadCaixa();
    } catch (err) {
      console.error(err);
      alert('Erro ao fechar caixa');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !caixa) return <div className="p-8">Carregando informações do seu caixa...</div>;

  const isAberto = caixa?.status === 'aberto';

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Store className="text-green-600 w-8 h-8" />
          Meu Caixa
        </h2>
        <p className="text-gray-500 mt-1">Gerencie seu turno de trabalho e vendas.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`p-8 rounded-[2rem] border-2 transition-all ${isAberto ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isAberto ? 'bg-green-600 text-white' : 'bg-gray-400 text-white'}`}>
              {isAberto ? 'Aberto' : 'Fechado'}
            </span>
            {isAberto ? <Unlock className="text-green-600" /> : <Lock className="text-gray-400" />}
          </div>
          <h3 className="text-gray-500 font-medium text-sm">Meu Status</h3>
          <p className="text-2xl font-black text-gray-900 mt-1">{isAberto ? 'Turno Ativo' : 'Turno Encerrado'}</p>
        </div>

        {isAberto && (
          <>
            <div className="p-8 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
              <h3 className="text-gray-500 font-medium text-sm">Minhas Vendas (Hoje)</h3>
              <p className="text-2xl font-black text-green-700 mt-1">R$ {vendasNoCaixa.total.toFixed(2)}</p>
              <p className="text-xs text-gray-400 mt-1">{vendasNoCaixa.count} vendas registradas</p>
            </div>
            <div className="p-8 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
              <h3 className="text-gray-500 font-medium text-sm">Início do Turno</h3>
              <p className="text-lg font-bold text-gray-900 mt-1">
                {new Date(caixa.aberto_em!).toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-500">
                às {new Date(caixa.aberto_em!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl">
        {!isAberto ? (
          <div className="text-center space-y-6">
            <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-10 h-10 text-gray-300" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">Turno de caixa fechado</h4>
              <p className="text-gray-500 max-w-sm mx-auto mt-2">Você precisa abrir seu caixa para começar a registrar vendas no PDV.</p>
            </div>
            <button 
              onClick={handleAbrirCaixa}
              disabled={loading}
              className="px-10 py-5 bg-green-600 text-white rounded-2xl font-bold text-lg hover:bg-green-700 transition shadow-xl shadow-green-200"
            >
              {loading ? 'Processando...' : 'Abrir Meu Caixa'}
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h4 className="text-xl font-bold text-gray-900 mb-6">Resumo de Recebimentos</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { id: 'dinheiro', label: 'Dinheiro', color: 'bg-green-50 text-green-700' },
                  { id: 'pix', label: 'PIX', color: 'bg-blue-50 text-blue-700' },
                  { id: 'cartao', label: 'Cartão', color: 'bg-purple-50 text-purple-700' }
                ].map(method => (
                  <div key={method.id} className={`p-4 rounded-2xl border border-gray-100 ${method.color}`}>
                    <p className="text-xs font-bold uppercase mb-1">{method.label}</p>
                    <p className="text-lg font-bold">R$ {(vendasNoCaixa.por_pagamento[method.id] || 0).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> Atualizado em tempo real</div>
              </div>
              <button 
                onClick={() => setShowCloseModal(true)}
                disabled={loading}
                className="px-8 py-4 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition flex items-center gap-2"
              >
                Encerrar Turno e Fechar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom Confirmation Modal */}
      {showCloseModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[200] p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden scale-in">
            <div className="p-8 text-center">
              <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Encerrar Turno?</h3>
              <p className="text-gray-500 mt-4 leading-relaxed">
                Você está prestes a fechar o seu caixa. <br/>
                O total de <strong>R$ {vendasNoCaixa.total.toFixed(2)}</strong> será registrado no seu relatório de fechamento.
              </p>
            </div>

            <div className="p-8 bg-gray-50 flex flex-col gap-3">
              <button 
                onClick={handleFecharCaixa}
                disabled={loading}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold text-lg hover:bg-red-700 transition shadow-lg shadow-red-200 flex items-center justify-center gap-2"
              >
                {loading ? 'Fechando...' : 'Sim, Encerrar Turno'}
              </button>
              <button 
                onClick={() => setShowCloseModal(false)}
                disabled={loading}
                className="w-full py-4 bg-white border border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-100 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Caixa;
