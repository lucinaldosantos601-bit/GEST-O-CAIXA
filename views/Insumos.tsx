
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { PackagePlus, Plus, Search, Edit2, Trash2, X } from 'lucide-react';

const Insumos: React.FC = () => {
  const [insumos, setInsumos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [current, setCurrent] = useState<any>({ nome: '', quantidade: 0, valor: 0 });

  useEffect(() => { loadInsumos(); }, []);

  async function loadInsumos() {
    const { data } = await supabase.from('insumos').select('*').order('created_at', { ascending: false });
    if (data) setInsumos(data);
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: empresaId } = await supabase.rpc('minha_empresa_id');
      const payload = { ...current, empresa_id: empresaId };
      if (current.id) await supabase.from('insumos').update(payload).eq('id', current.id);
      else await supabase.from('insumos').insert(payload);
      setShowModal(false);
      loadInsumos();
    } catch (err) { alert('Erro ao salvar'); } finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Insumos e Compras</h2>
          <p className="text-gray-500 mt-1">Registre gastos e reposição de mercadorias.</p>
        </div>
        <button onClick={() => { setCurrent({nome:'', quantidade:0, valor:0}); setShowModal(true); }} className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2">
          <Plus /> Novo Insumo
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Item</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Quantidade</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Valor Gasto</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Data</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {insumos.map(i => (
              <tr key={i.id} className="hover:bg-gray-50/50 transition">
                <td className="px-6 py-4 font-semibold">{i.nome}</td>
                <td className="px-6 py-4">{i.quantidade}</td>
                <td className="px-6 py-4 text-red-600 font-bold">R$ {Number(i.valor).toFixed(2)}</td>
                <td className="px-6 py-4 text-gray-500">{new Date(i.data).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => { setCurrent(i); setShowModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl"><Edit2 className="w-4 h-4"/></button>
                  <button onClick={async () => { if(confirm('Excluir?')) { await supabase.from('insumos').delete().eq('id', i.id); loadInsumos(); } }} className="p-2 text-red-400 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4"/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
            <h3 className="text-xl font-bold mb-6">Registrar Insumo</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div><label className="text-sm font-bold">Nome</label><input required className="w-full p-3 border rounded-xl" value={current.nome} onChange={e=>setCurrent({...current, nome: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-bold">Qtd</label><input required type="number" className="w-full p-3 border rounded-xl" value={current.quantidade} onChange={e=>setCurrent({...current, quantidade: Number(e.target.value)})} /></div>
                <div><label className="text-sm font-bold">Valor (R$)</label><input required type="number" step="0.01" className="w-full p-3 border rounded-xl" value={current.valor} onChange={e=>setCurrent({...current, valor: Number(e.target.value)})} /></div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={()=>setShowModal(false)} className="flex-1 p-3 border rounded-xl font-bold">Cancelar</button>
                <button type="submit" className="flex-1 p-3 bg-green-600 text-white rounded-xl font-bold">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Insumos;
