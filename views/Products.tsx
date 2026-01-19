
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Package, Plus, Search, Edit2, Trash2, X, AlertCircle } from 'lucide-react';
import { Produto } from '../types';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentProduct, setCurrentProduct] = useState<Partial<Produto>>({
    nome: '', preco: 0, estoque: 0, codigo: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const { data } = await supabase.from('produtos').select('*').order('nome');
    if (data) setProducts(data);
    setLoading(false);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: empresaId } = await supabase.rpc('minha_empresa_id');
      
      const payload = { ...currentProduct, empresa_id: empresaId };
      
      let error;
      if (currentProduct.id) {
        ({ error } = await supabase.from('produtos').update(payload).eq('id', currentProduct.id));
      } else {
        ({ error } = await supabase.from('produtos').insert(payload));
      }

      if (error) throw error;
      setShowModal(false);
      setCurrentProduct({ nome: '', preco: 0, estoque: 0, codigo: '' });
      loadProducts();
    } catch (err) {
      alert('Erro ao salvar produto');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este produto?')) return;
    const { error } = await supabase.from('produtos').delete().eq('id', id);
    if (error) alert('Erro ao excluir');
    else loadProducts();
  };

  const filtered = products.filter(p => p.nome.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Produtos</h2>
          <p className="text-gray-500 mt-1">Gerencie seu catálogo e estoque.</p>
        </div>
        <button 
          onClick={() => { setCurrentProduct({nome: '', preco: 0, estoque: 0, codigo: ''}); setShowModal(true); }}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-green-700 transition shadow-lg shadow-green-200"
        >
          <Plus className="w-5 h-5" /> Novo Produto
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input 
          type="text"
          placeholder="Buscar por nome ou código..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-green-500 outline-none transition"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Produto</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Código</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Preço</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Estoque</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-gray-50/50 transition">
                <td className="px-6 py-4 font-semibold text-gray-900">{p.nome}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{p.codigo || '-'}</td>
                <td className="px-6 py-4 text-green-700 font-bold">R$ {Number(p.preco).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${p.estoque <= 5 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {p.estoque} un
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => { setCurrentProduct(p); setShowModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold">{currentProduct.id ? 'Editar' : 'Novo'} Produto</h3>
              <button onClick={() => setShowModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Nome</label>
                  <input required className="w-full p-3 rounded-xl border border-gray-200" value={currentProduct.nome} onChange={e => setCurrentProduct({...currentProduct, nome: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Preço (R$)</label>
                  <input required type="number" step="0.01" className="w-full p-3 rounded-xl border border-gray-200" value={currentProduct.preco} onChange={e => setCurrentProduct({...currentProduct, preco: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Estoque Inicial</label>
                  <input required type="number" className="w-full p-3 rounded-xl border border-gray-200" value={currentProduct.estoque} onChange={e => setCurrentProduct({...currentProduct, estoque: Number(e.target.value)})} />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Código de Barras / SKU</label>
                  <input className="w-full p-3 rounded-xl border border-gray-200" value={currentProduct.codigo} onChange={e => setCurrentProduct({...currentProduct, codigo: e.target.value})} />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold shadow-lg shadow-green-100">
                {loading ? 'Salvando...' : 'Salvar Produto'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
