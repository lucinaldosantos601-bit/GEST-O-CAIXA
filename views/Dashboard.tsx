
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users as UsersIcon, 
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area 
} from 'recharts';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    vendasHoje: 0,
    totalMensal: 0,
    countProdutos: 0,
    vendasPorDia: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const today = new Date();
        today.setHours(0,0,0,0);

        // Fetch today's sales
        const { data: vendasHoje } = await supabase
          .from('vendas')
          .select('total')
          .gte('data_hora', today.toISOString());

        const totalHoje = vendasHoje?.reduce((acc, curr) => acc + Number(curr.total), 0) || 0;

        // Fetch products count
        const { count: prodCount } = await supabase
          .from('produtos')
          .select('*', { count: 'exact', head: true });

        // Mock chart data (in a real app, query aggregation)
        const mockChartData = [
          { name: 'Seg', total: 4000 },
          { name: 'Ter', total: 3000 },
          { name: 'Qua', total: 2000 },
          { name: 'Qui', total: 2780 },
          { name: 'Sex', total: 1890 },
          { name: 'Sáb', total: 2390 },
          { name: 'Dom', total: 3490 },
        ];

        setStats({
          vendasHoje: totalHoje,
          totalMensal: totalHoje * 22, // Simulação
          countProdutos: prodCount || 0,
          vendasPorDia: mockChartData,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) return <div className="p-8">Carregando métricas...</div>;

  return (
    <div className="space-y-8 p-6 lg:p-10">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
        <p className="text-gray-500 mt-1">Bem-vindo de volta! Aqui está um resumo do seu negócio.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Vendas de Hoje" 
          value={`R$ ${stats.vendasHoje.toFixed(2)}`} 
          icon={<DollarSign className="w-6 h-6 text-green-600" />}
          trend="+12%"
          trendUp={true}
        />
        <StatCard 
          label="Produtos em Estoque" 
          value={stats.countProdutos.toString()} 
          icon={<ShoppingBag className="w-6 h-6 text-blue-600" />}
        />
        <StatCard 
          label="Vendas no Mês" 
          value={`R$ ${stats.totalMensal.toLocaleString()}`} 
          icon={<TrendingUp className="w-6 h-6 text-purple-600" />}
          trend="+5%"
          trendUp={true}
        />
        <StatCard 
          label="Clientes Atendidos" 
          value="124" 
          icon={<UsersIcon className="w-6 h-6 text-amber-600" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6 text-gray-800">Faturamento Semanal</h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.vendasPorDia}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800">Alertas de Estoque</h3>
            <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-1 rounded-full">3 críticos</span>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition duration-200">
                <div className="bg-red-100 p-2 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">Arroz Tio João 5kg</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Apenas 2 unidades restantes</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 text-sm font-semibold text-green-600 hover:bg-green-50 rounded-xl transition">
            Ver todo o estoque
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; icon: React.ReactNode; trend?: string; trendUp?: boolean }> = ({ label, value, icon, trend, trendUp }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 bg-gray-50 rounded-xl">
        {icon}
      </div>
      {trend && (
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${trendUp ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {trend}
        </span>
      )}
    </div>
    <p className="text-sm font-medium text-gray-500">{label}</p>
    <h4 className="text-2xl font-bold text-gray-900 mt-1">{value}</h4>
  </div>
);

export default Dashboard;
