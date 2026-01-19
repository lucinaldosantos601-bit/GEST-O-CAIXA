
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { History, Lock, Unlock, User, Calendar, DollarSign, Ban } from 'lucide-react';

const CaixaHistory: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoading(true);
    try {
      // Buscamos os caixas e fazemos um join com perfis para saber quem abriu
      const { data, error } = await supabase
        .from('caixa')
        .select(`
          *,
          perfil:perfis!caixa_user_id_fkey(nome)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHistory(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const forceClose = async (id: string) => {
    if (!confirm('Tem certeza que deseja forçar o fechamento deste caixa? O funcionário será desconectado do turno atual.')) return;
    
    try {
      const { error } = await supabase
        .from('caixa')
        .update({
          status: 'fechado',
          fechado_em: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      alert('Caixa encerrado com sucesso.');
      loadHistory();
    } catch (err) {
      alert('Erro ao fechar caixa.');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <History className="text-green-600 w-8 h-8" />
            Gestão de Turnos (Caixa)
          </h2>
          <p className="text-gray-500 mt-1">Histórico completo de aberturas e fechamentos de caixa.</p>
        </div>
        <button 
          onClick={loadHistory}
          className="text-sm font-bold text-green-600 hover:bg-green-50 px-4 py-2 rounded-xl transition"
        >
          Atualizar Lista
        </button>
      </header>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Funcionário</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Abertura</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fechamento</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Carregando histórico...</td></tr>
              ) : history.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Nenhum registro encontrado.</td></tr>
              ) : (
                history.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-gray-900">{item.perfil?.nome || 'Sistema'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.status === 'aberto' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.status === 'aberto' ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {item.status === 'aberto' ? 'Aberto' : 'Fechado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex flex-col">
                        <span>{new Date(item.aberto_em).toLocaleDateString()}</span>
                        <span className="text-xs text-gray-400">{new Date(item.aberto_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.fechado_em ? (
                        <div className="flex flex-col">
                          <span>{new Date(item.fechado_em).toLocaleDateString()}</span>
                          <span className="text-xs text-gray-400">{new Date(item.fechado_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-900">R$ {Number(item.total_vendas).toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.status === 'aberto' && (
                        <button 
                          onClick={() => forceClose(item.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition group relative"
                          title="Forçar Fechamento"
                        >
                          <Ban className="w-5 h-5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CaixaHistory;
