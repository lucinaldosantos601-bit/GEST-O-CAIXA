
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle,
  CreditCard,
  Banknote,
  Smartphone,
  AlertCircle,
  Store
} from 'lucide-react';
import { Produto, Caixa } from '../types';

const POS: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Produto[]>([]);
  const [cart, setCart] = useState<{ product: Produto; quantity: number }[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'dinheiro' | 'pix' | 'cartao'>('dinheiro');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [caixaAberto, setCaixaAberto] = useState<boolean | null>(null);

  useEffect(() => {
    checkCaixa();
    loadProducts();
  }, []);

  async function checkCaixa() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: empresaId } = await supabase.rpc('minha_empresa_id');
    
    const { data: currentCaixa } = await supabase
      .from('caixa')
      .select('status')
      .eq('empresa_id', empresaId)
      .eq('user_id', user.id)
      .eq('status', 'aberto')
      .maybeSingle();

    setCaixaAberto(!!currentCaixa);
  }

  async function loadProducts() {
    const { data } = await supabase.from('produtos').select('*').order('nome');
    if (data) setProducts(data);
  }

  const filteredProducts = products.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.codigo?.includes(searchTerm)
  );

  const addToCart = (product: Produto) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.product.id !== id));
  };

  const total = cart.reduce((acc, item) => acc + (item.product.preco * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);

    try {
      const { data: empresaId } = await supabase.rpc('minha_empresa_id');

      // 2. Create Venda
      const { data: venda, error: vendaErr } = await supabase
        .from('vendas')
        .insert({
          empresa_id: empresaId,
          total: total,
          pagamento: paymentMethod,
        })
        .select()
        .single();

      if (vendaErr) throw vendaErr;

      // 3. Create Itens
      const itens = cart.map(item => ({
        empresa_id: empresaId,
        venda_id: venda.id,
        produto_id: item.product.id,
        nome_produto: item.product.nome,
        quantidade: item.quantity,
        preco_unit: item.product.preco,
        subtotal: item.product.preco * item.quantity
      }));

      const { error: itensErr } = await supabase.from('itens_venda').insert(itens);
      if (itensErr) throw itensErr;

      // 4. Update Stock
      for (const item of cart) {
        await supabase
          .from('produtos')
          .update({ estoque: item.product.estoque - item.quantity })
          .eq('id', item.product.id);
      }

      setSuccess(true);
      setCart([]);
      setTimeout(() => setSuccess(false), 3000);

    } catch (err) {
      console.error(err);
      alert('Erro ao processar venda');
    } finally {
      setLoading(false);
    }
  };

  if (caixaAberto === false) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-gray-50">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 max-w-md">
          <div className="bg-amber-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Store className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Caixa Fechado</h2>
          <p className="text-gray-600 mb-8">
            Você não pode realizar vendas enquanto o seu caixa estiver fechado. Por favor, abra o caixa para continuar.
          </p>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('changeView', { detail: 'caixa' }))}
            className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold text-lg hover:bg-green-700 transition shadow-xl shadow-green-200"
          >
            Ir para Abrir Caixa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-hidden">
      {/* Product Selection Area */}
      <div className="flex-1 flex flex-col p-6 bg-gray-50 border-r border-gray-200">
        <header className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShoppingCart className="text-green-600" />
            PDV - Frente de Caixa
          </h2>
          <div className="relative mt-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Pesquisar produto por nome ou código..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-10">
          {filteredProducts.map(product => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition group text-left"
            >
              <div className="aspect-square bg-gray-50 rounded-xl mb-3 flex items-center justify-center group-hover:bg-green-50 transition">
                <Package className="w-10 h-10 text-gray-300 group-hover:text-green-500" />
              </div>
              <h3 className="font-bold text-gray-800 truncate leading-tight">{product.nome}</h3>
              <p className="text-xs text-gray-500 mt-1">Estoque: {product.estoque}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-green-700 font-bold">R$ {product.preco.toFixed(2)}</span>
                <div className="bg-green-600 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cart & Checkout Area */}
      <div className="w-full lg:w-96 bg-white shadow-2xl flex flex-col z-10">
        <div className="p-6 border-b flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800">Carrinho</h3>
          <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
            {cart.reduce((a, b) => a + b.quantity, 0)} itens
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
              <ShoppingCart className="w-16 h-16 stroke-1" />
              <p className="text-sm font-medium">O carrinho está vazio</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-gray-800 line-clamp-1">{item.product.nome}</h4>
                  <p className="text-xs text-gray-500">R$ {item.product.preco.toFixed(2)} un.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 hover:bg-gray-200 rounded text-gray-600">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 hover:bg-gray-200 rounded text-gray-600">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item.product.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Payment & Action */}
        <div className="p-6 border-t bg-gray-50/50 space-y-4">
          <div className="flex items-center justify-between text-lg">
            <span className="font-semibold text-gray-600">Total</span>
            <span className="text-3xl font-black text-green-700">R$ {total.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'dinheiro', label: 'Dinheiro', icon: Banknote },
              { id: 'pix', label: 'PIX', icon: Smartphone },
              { id: 'cartao', label: 'Cartão', icon: CreditCard },
            ].map(m => {
              const Icon = m.icon;
              const isSelected = paymentMethod === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`
                    flex flex-col items-center gap-1.5 p-3 rounded-xl border transition
                    ${isSelected 
                      ? 'border-green-600 bg-green-50 text-green-700' 
                      : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">{m.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className={`
              w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition shadow-lg
              ${success ? 'bg-green-100 text-green-700' : 'bg-green-600 text-white hover:bg-green-700 active:scale-95'}
              ${(loading || cart.length === 0) && !success ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {loading ? 'Processando...' : success ? <><CheckCircle /> Venda Concluída</> : 'Finalizar Venda'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Package: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);

export default POS;
