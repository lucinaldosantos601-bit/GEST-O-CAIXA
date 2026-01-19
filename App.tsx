
import React, { useState, useEffect } from 'react';
import { supabase, isConfigured, callEdgeFunction } from './services/supabase';
import { Perfil, SubscriptionStatus } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import POS from './views/POS';
import Users from './views/Users';
import Subscription from './views/Subscription';
import Caixa from './views/Caixa';
import Products from './views/Products';
import Insumos from './views/Insumos';
import SalesHistory from './views/SalesHistory';
import CaixaHistory from './views/CaixaHistory';
import LandingPage from './views/LandingPage';
import { Menu, AlertTriangle, ShieldCheck, LogIn, UserPlus, Loader2, Clock, Store } from 'lucide-react';

const DEV_EMAIL = 'lucinaldosantos601@gmail.com';

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [subStatus, setSubStatus] = useState<SubscriptionStatus | null>(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [showLanding, setShowLanding] = useState(true); // Controle da Landing Page

  // Form states
  const [formData, setFormData] = useState({
    nomeEmpresa: '',
    nomeUsuario: '',
    email: '',
    senha: ''
  });

  useEffect(() => {
    const handleViewChange = (e: any) => {
      if (e.detail) setActiveView(e.detail);
    };
    window.addEventListener('changeView', handleViewChange);
    return () => window.removeEventListener('changeView', handleViewChange);
  }, []);

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) setShowLanding(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) setShowLanding(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && isConfigured) {
      loadProfileAndSub();
    } else if (!session) {
      setLoading(false);
    }
  }, [session]);

  async function loadProfileAndSub() {
    setLoading(true);
    try {
      if (session.user.email === DEV_EMAIL) {
        setSubStatus({ ativa: true, vence_em: '2099-12-31T23:59:59Z' });
      }

      const { data: profile, error: profileErr } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (session.user.email === DEV_EMAIL) {
        setPerfil({
          id: session.user.id,
          empresa_id: profile?.empresa_id || '00000000-0000-0000-0000-000000000000',
          nome: profile?.nome || 'Engenheiro Master',
          role: profile?.role || 'master',
          ativo: true,
          created_at: profile?.created_at || new Date().toISOString()
        });
      } else {
        if (profileErr && profileErr.code !== 'PGRST116') throw profileErr;

        if (profile) {
          if (!profile.ativo) {
            alert('Sua conta está inativa. Entre em contato com o administrador.');
            await supabase.auth.signOut();
            return;
          }
          setPerfil(profile);

          const { data: subData, error: subErr } = await supabase.rpc('status_assinatura');
          if (subErr) throw subErr;
          
          if (subData && subData.length > 0) {
            setSubStatus(subData[0]);
          }
        }
      }
    } catch (err) {
      console.error("Error loading profile/subscription:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setPerfil(null);
    setSubStatus(null);
    setShowLanding(true);
    setFormData({ nomeEmpresa: '', nomeUsuario: '', email: '', senha: '' });
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    
    try {
      if (isSignUp) {
        await callEdgeFunction('signup', {
          nomeEmpresa: formData.nomeEmpresa,
          nomeUsuario: formData.nomeUsuario,
          email: formData.email,
          senha: formData.senha
        });
        
        const { error: loginErr } = await supabase.auth.signInWithPassword({ 
          email: formData.email, 
          password: formData.senha 
        });
        if (loginErr) throw loginErr;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ 
          email: formData.email, 
          password: formData.senha 
        });
        if (error) throw error;
      }
    } catch (err: any) {
      alert(err.message || 'Erro na autenticação. Verifique os dados.');
    } finally {
      setAuthLoading(false);
    }
  };

  const getDaysRemaining = () => {
    if (!subStatus?.vence_em) return 0;
    const now = new Date();
    const expiry = new Date(subStatus.vence_em);
    const diff = expiry.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
  };

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl max-w-lg">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-6" />
          <h1 className="text-2xl font-bold">Atenção</h1>
          <p className="text-gray-500 mt-2">Variáveis de ambiente do Supabase não configuradas.</p>
        </div>
      </div>
    );
  }

  // Se não estiver logado
  if (!session) {
    if (showLanding) {
      return (
        <LandingPage 
          onLogin={() => { setShowLanding(false); setIsSignUp(false); }} 
          onSignUp={() => { setShowLanding(false); setIsSignUp(true); }} 
        />
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-green-600 p-5 rounded-3xl shadow-xl shadow-green-100 mb-6 transition-transform hover:scale-110">
              {isSignUp ? <UserPlus className="w-10 h-10 text-white" /> : <LogIn className="w-10 h-10 text-white" />}
            </div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Gestão Caixa</h1>
            <p className="text-gray-500 mt-2 font-medium text-center">
              {isSignUp ? 'Teste grátis por 7 dias. Sem compromisso.' : 'Seja bem-vindo de volta ao seu painel.'}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleAuth}>
            {isSignUp && (
              <>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Empresa</label>
                  <input 
                    type="text" required placeholder="Nome do seu negócio"
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all"
                    value={formData.nomeEmpresa}
                    onChange={e => setFormData({...formData, nomeEmpresa: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Seu Nome</label>
                  <input 
                    type="text" required placeholder="Como podemos te chamar?"
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all"
                    value={formData.nomeUsuario}
                    onChange={e => setFormData({...formData, nomeUsuario: e.target.value})}
                  />
                </div>
              </>
            )}
            
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Email</label>
              <input 
                type="email" required placeholder="exemplo@email.com"
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Senha</label>
              <input 
                type="password" required placeholder="••••••••"
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all"
                value={formData.senha}
                onChange={e => setFormData({...formData, senha: e.target.value})}
              />
            </div>
            
            <button 
              disabled={authLoading}
              className="w-full py-5 bg-green-600 text-white rounded-2xl font-black text-lg hover:bg-green-700 transition shadow-xl shadow-green-200 active:scale-95 flex items-center justify-center gap-2 mt-4"
            >
              {authLoading ? <Loader2 className="animate-spin" /> : (isSignUp ? 'Criar Conta e Iniciar Teste' : 'Login')}
            </button>
          </form>
          
          <div className="mt-10 pt-8 border-t border-gray-100 text-center flex flex-col gap-4">
            <p className="text-sm text-gray-500 font-medium">
              {isSignUp ? 'Já tem uma empresa?' : 'Ainda não tem conta?'} 
              <button onClick={() => setIsSignUp(!isSignUp)} className="text-green-600 font-black hover:underline ml-1">
                {isSignUp ? 'Fazer Login' : 'Cadastre-se agora'}
              </button>
            </p>
            <button onClick={() => setShowLanding(true)} className="text-xs text-gray-400 font-bold uppercase hover:text-gray-600 transition tracking-widest">
              Voltar para a página inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-bold text-gray-500 animate-pulse">Sincronizando...</p>
        </div>
      </div>
    );
  }

  if (!subStatus?.ativa && session.user.email !== DEV_EMAIL) {
    return <Subscription isBlocked />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'caixa': return <Caixa />;
      case 'produtos': return <Products />;
      case 'insumos': return <Insumos />;
      case 'pdv': return <POS />;
      case 'historico': return <SalesHistory />;
      case 'caixa-gestao': return (perfil?.role === 'admin' || perfil?.role === 'master') ? <CaixaHistory /> : <Dashboard />;
      case 'usuarios': return (perfil?.role === 'admin' || perfil?.role === 'master') ? <Users /> : <Dashboard />;
      case 'assinatura': return <Subscription />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar 
        perfil={perfil} 
        activeView={activeView} 
        setActiveView={setActiveView} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50">
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition">
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-green-600 p-1.5 rounded-lg">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900 uppercase tracking-tighter">Gestão Caixa</span>
          </div>
          <div className="w-10"></div>
        </header>

        {subStatus && getDaysRemaining() <= 7 && (
          <div className="bg-amber-50 border-b border-amber-100 px-6 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-800 text-sm font-bold">
              <Clock className="w-4 h-4" />
              Sua assinatura expira em {getDaysRemaining()} {getDaysRemaining() === 1 ? 'dia' : 'dias'}.
            </div>
            <button onClick={() => setActiveView('assinatura')} className="text-xs font-black uppercase text-amber-700 hover:underline">
              Renovar Agora
            </button>
          </div>
        )}

        {session.user.email === DEV_EMAIL && (
          <div className="bg-green-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            MODO MASTER ATIVO
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
