
import React from 'react';
import { Store, CheckCircle2, ShoppingBag, TrendingUp, ShieldCheck, User, Zap, Smartphone, MessageCircle } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onSignUp }) => {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 p-2 rounded-xl shadow-lg shadow-green-100">
              <Store className="text-white w-6 h-6" />
            </div>
            <span className="font-black text-2xl tracking-tighter text-gray-900">Gestão Caixa</span>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={onLogin}
              className="flex items-center gap-2 font-bold text-gray-600 hover:text-green-600 transition"
            >
              <User className="w-5 h-5" /> Entrar
            </button>
            <button 
              onClick={onSignUp}
              className="bg-green-600 text-white px-6 py-2.5 rounded-full font-bold hover:bg-green-700 transition shadow-lg shadow-green-200 hidden sm:block"
            >
              Começar agora
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-bold border border-green-100">
                <Zap className="w-4 h-4 fill-green-600" /> Sistema SaaS para Mercados
              </div>
              <h1 className="text-5xl lg:text-7xl font-black text-gray-900 leading-[1.1] tracking-tighter">
                Sua gestão de vendas <span className="text-green-600">mais rápida e fácil.</span>
              </h1>
              <p className="text-xl text-gray-500 max-w-lg leading-relaxed font-medium">
                Venda em segundos, controle o estoque em tempo real e tenha relatórios detalhados do seu faturamento mensal.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={onSignUp}
                  className="px-10 py-5 bg-green-600 text-white rounded-[2rem] font-black text-xl hover:bg-green-700 transition shadow-2xl shadow-green-200 transform hover:scale-105"
                >
                  Teste Grátis por 7 dias
                </button>
                <div className="flex items-center gap-3 pl-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200">
                        <img src={`https://i.pravatar.cc/150?u=${i}`} alt="user" className="rounded-full" />
                      </div>
                    ))}
                  </div>
                  <p className="text-sm font-bold text-gray-400 leading-tight">
                    +500 mercados <br/> já estão usando.
                  </p>
                </div>
              </div>

              {/* Trust markers */}
              <div className="grid grid-cols-2 gap-6 pt-10 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-green-600 w-6 h-6" />
                  <span className="font-bold text-gray-700">Checkout PIX Integrado</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-green-600 w-6 h-6" />
                  <span className="font-bold text-gray-700">Relatórios Automáticos</span>
                </div>
              </div>
            </div>

            {/* Right Mockup (Inspired by image layout) */}
            <div className="relative animate-in slide-in-from-right duration-700">
              <div className="relative z-20 rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(22,163,74,0.3)] border-8 border-white bg-white">
                <img 
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000" 
                  alt="Mercado moderno" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-900/60 to-transparent flex flex-col justify-end p-10">
                  <h3 className="text-white text-3xl font-black tracking-tight mb-2">Transforme seu mercado em um sucesso.</h3>
                  <p className="text-green-50/80 text-lg font-medium">PDV moderno e intuitivo para o seu negócio.</p>
                </div>
              </div>
              
              {/* Floating Cards (Like the reference image) */}
              <div className="absolute -left-12 top-1/4 z-30 bg-white p-6 rounded-3xl shadow-2xl border border-gray-50 flex items-center gap-4 animate-bounce-slow">
                <div className="bg-blue-100 p-3 rounded-2xl">
                  <TrendingUp className="text-blue-600 w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Vendas de hoje</p>
                  <p className="text-xl font-black text-gray-900">R$ 4.250,00</p>
                </div>
              </div>

              <div className="absolute -right-8 bottom-10 z-30 bg-white p-6 rounded-3xl shadow-2xl border border-gray-50 flex items-center gap-4 animate-bounce-slow delay-700">
                <div className="bg-amber-100 p-3 rounded-2xl">
                  <ShoppingBag className="text-amber-600 w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Estoque baixo</p>
                  <p className="text-xl font-black text-gray-900">3 produtos</p>
                </div>
              </div>

              {/* Background accent */}
              <div className="absolute -top-10 -right-10 w-96 h-96 bg-green-100 rounded-full blur-[100px] -z-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp Floating Button */}
      <a 
        href="https://wa.me/5500000000000" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-10 right-10 z-[100] bg-green-500 text-white p-5 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
      >
        <MessageCircle className="w-8 h-8 fill-white" />
        <span className="absolute -top-2 -right-2 bg-red-500 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white animate-pulse">1</span>
      </a>

      {/* Footer */}
      <footer className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="bg-green-600 p-1.5 rounded-lg">
              <Store className="text-white w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tighter">Gestão Caixa</span>
          </div>
          <p className="text-gray-400 text-sm font-medium">
            © {new Date().getFullYear()} Gestão Caixa. Todos os direitos reservados. <br/>
            Feito para quem ama empreender.
          </p>
        </div>
      </footer>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
