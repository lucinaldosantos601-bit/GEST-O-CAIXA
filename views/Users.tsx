
import React, { useState, useEffect } from 'react';
import { supabase, callEdgeFunction } from '../services/supabase';
import { UserPlus, UserMinus, Shield, ShieldAlert, Trash2, Power, Crown } from 'lucide-react';
import { Perfil } from '../types';

const Users: React.FC = () => {
  const [users, setUsers] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ nome: '', email: '', senha: '', role: 'user' as 'user' | 'admin' });

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const { data } = await supabase.from('perfis').select('*');
      if (data) setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await callEdgeFunction('create-user', newUser);
      alert('Usuário criado com sucesso!');
      setShowModal(false);
      setNewUser({ nome: '', email: '', senha: '', role: 'user' });
      loadUsers();
    } catch (err: any) {
      alert(err.message || 'Erro ao criar usuário');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (user: Perfil) => {
    try {
      const { error } = await supabase
        .from('perfis')
        .update({ ativo: !user.ativo })
        .eq('id', user.id);
      
      if (error) throw error;
      loadUsers();
    } catch (err) {
      console.error(err);
      alert('Erro ao atualizar status');
    }
  };

  const removeUser = async (userId: string) => {
    if (!confirm('Tem certeza que deseja remover este usuário?')) return;
    try {
      await callEdgeFunction('remove-user', { userId });
      loadUsers();
    } catch (err) {
      console.error(err);
      alert('Erro ao remover usuário');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Gerenciar Equipe</h2>
          <p className="text-gray-500 mt-1">Adicione ou remova funcionários e administradores.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-green-700 transition shadow-lg shadow-green-200"
        >
          <UserPlus className="w-5 h-5" />
          Novo Funcionário
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cargo</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 font-bold">
                      {user.nome.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-gray-900">{user.nome}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 text-sm">
                    {user.role === 'master' ? (
                      <span className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 rounded-md font-bold">
                        <Crown className="w-3.5 h-3.5" /> Engenheiro Master
                      </span>
                    ) : user.role === 'admin' ? (
                      <span className="flex items-center gap-1.5 text-purple-600 bg-purple-50 px-2 py-1 rounded-md font-medium">
                        <Shield className="w-3.5 h-3.5" /> Administrador
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-1 rounded-md font-medium">
                        Funcionário
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${user.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {user.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-5 text-right space-x-2">
                  <button 
                    onClick={() => toggleStatus(user)}
                    title={user.ativo ? 'Desativar' : 'Ativar'}
                    disabled={user.role === 'master'}
                    className={`p-2 rounded-lg transition ${user.role === 'master' ? 'opacity-20 cursor-not-allowed' : (user.ativo ? 'text-amber-500 hover:bg-amber-50' : 'text-green-500 hover:bg-green-50')}`}
                  >
                    <Power className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => removeUser(user.id)}
                    disabled={user.role === 'master'}
                    className={`p-2 transition ${user.role === 'master' ? 'opacity-20 cursor-not-allowed text-gray-400' : 'text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg'}`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden scale-in">
            <div className="p-8 border-b bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900">Adicionar Funcionário</h3>
              <p className="text-gray-500 text-sm mt-1">Crie as credenciais para o novo membro.</p>
            </div>
            <form onSubmit={handleCreateUser} className="p-8 space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Nome Completo</label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                  placeholder="Ex: João Silva"
                  value={newUser.nome}
                  onChange={e => setNewUser({...newUser, nome: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Email Profissional</label>
                <input 
                  required
                  type="email"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                  placeholder="joao@empresa.com"
                  value={newUser.email}
                  onChange={e => setNewUser({...newUser, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Senha Provisória</label>
                <input 
                  required
                  type="password"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                  placeholder="Mínimo 6 caracteres"
                  value={newUser.senha}
                  onChange={e => setNewUser({...newUser, senha: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Nível de Acesso</label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                  value={newUser.role}
                  onChange={e => setNewUser({...newUser, role: e.target.value as any})}
                >
                  <option value="user">Funcionário (PDV e Produtos)</option>
                  <option value="admin">Administrador (Tudo + Equipe)</option>
                </select>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-200"
                >
                  {loading ? 'Salvando...' : 'Salvar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
