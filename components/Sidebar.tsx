
import React from 'react';
import { 
  LayoutDashboard, 
  Store, 
  Package, 
  ShoppingCart, 
  History, 
  BarChart3, 
  Users, 
  CreditCard,
  LogOut,
  X,
  Lock,
  Unlock,
  PackagePlus,
  ArrowLeftRight
} from 'lucide-react';
import { Perfil } from '../types';

interface SidebarProps {
  perfil: Perfil | null;
  activeView: string;
  setActiveView: (view: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  perfil, 
  activeView, 
  setActiveView, 
  isOpen, 
  setIsOpen,
  onLogout 
}) => {
  const isAdmin = perfil?.role === 'admin' || perfil?.role === 'master';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'caixa', label: 'Caixa', icon: Store },
    { id: 'pdv', label: 'PDV (Vendas)', icon: ShoppingCart },
    { id: 'produtos', label: 'Produtos', icon: Package },
    { id: 'insumos', label: 'Insumos', icon: PackagePlus },
    { id: 'historico', label: 'Vendas', icon: History }, // Nome mais curto para evitar quebra
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
  ];

  if (isAdmin) {
    menuItems.push(
      { id: 'caixa-gestao', label: 'Gestão Turnos', icon: ArrowLeftRight },
      { id: 'usuarios', label: 'Equipe', icon: Users },
      { id: 'assinatura', label: 'Assinatura', icon: CreditCard }
    );
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-100 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-2.5 rounded-2xl shadow-lg shadow-green-100">
                <Store className="text-white w-6 h-6" />
              </div>
              <span className="font-black text-xl text-gray-900 tracking-tighter">Gestão Caixa</span>
            </div>
            <button 
              className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-xl"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="px-6 mb-4">
            <div className="h-px bg-gray-100 w-full"></div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto scrollbar-hide">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group
                    ${isActive 
                      ? 'bg-green-50 text-green-700 font-bold shadow-sm ring-1 ring-green-100/50' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                  `}
                >
                  <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-green-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="p-4 mt-auto">
            <div className="bg-gray-50/80 rounded-[2rem] p-4 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-white border border-green-100 flex items-center justify-center text-green-700 font-black shadow-sm">
                  {perfil?.nome.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Conta</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{perfil?.nome}</p>
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-[10px] font-black uppercase tracking-wider inline-block mb-3">
                  {perfil?.role}
                </div>
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-600 bg-red-50/50 hover:bg-red-50 transition-colors font-bold text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  Sair do Sistema
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
