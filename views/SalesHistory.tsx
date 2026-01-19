
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { ShoppingBag, Calendar, CreditCard, Banknote, Smartphone, ChevronDown } from 'lucide-react';

const SalesHistory: React.FC = () => {
  const [vendas, setVendas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVendas();
  }, []);

  async function loadVendas() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vendas')
        .select(`
          *,
          itens:itens_venda(*)
        `)
        .order('data_hora', { ascending: false });

      if (error) throw error;
      setVendas(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'pix': return <Smartphone className="w-4 h-4 text-blue-500" />;
      case 'cartao': return <CreditCard className="w-4 h-4 text-purple-500" />;
      default: return <Banknote className="w-4 h-4 text-green-500" />;
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <ShoppingBag className="text-green-600 w-8 h-8" />
          Histórico de Vendas
        </h2>
        <p className="text-gray-500 mt-1">Consulte todas as transações realizadas no PDV.</p>
      </header>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-20 text-gray-400">Carregando vendas...</div>
        ) : vendas.length === 0 ? (
          <div className="text-center py-20 text-gray-400">Nenhuma venda registrada ainda.</div>
        ) : (
          vendas.map(venda => (
            <div key={venda.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <Calendar className="text-gray-400 w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Venda #{venda.id.slice(0, 8)}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(venda.data_hora).toLocaleDateString()} às {new Date(venda.data_hora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl">
                    {getPaymentIcon(venda.pagamento)}
                    <span className="text-xs font-bold uppercase text-gray-600">{venda.pagamento}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase font-bold">Total</p>
                    <p className="text-xl font-black text-green-700">R$ {Number(venda.total).toFixed(2)}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-widest">Itens da Venda</p>
                <div className="space-y-2">
                  {venda.itens?.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700"><span className="font-bold text-gray-400">{item.quantidade}x</span> {item.nome_produto}</span>
                      <span className="font-medium text-gray-900 text-right">R$ {Number(item.subtotal).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SalesHistory;
