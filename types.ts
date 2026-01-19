
export interface Empresa {
  id: string;
  nome: string;
  created_at: string;
}

export interface Perfil {
  id: string;
  empresa_id: string;
  nome: string;
  role: 'admin' | 'user' | 'master';
  ativo: boolean;
  created_at: string;
}

export interface Produto {
  id: string;
  empresa_id: string;
  nome: string;
  codigo?: string;
  preco: number;
  estoque: number;
  created_at: string;
}

export interface Caixa {
  id: string;
  empresa_id: string;
  user_id: string;
  status: 'aberto' | 'fechado';
  aberto_em: string | null;
  fechado_em: string | null;
  total_vendas: number;
  created_at: string;
}

export interface Venda {
  id: string;
  empresa_id: string;
  data_hora: string;
  total: number;
  pagamento: 'dinheiro' | 'pix' | 'cartao';
}

export interface ItemVenda {
  id: string;
  empresa_id: string;
  venda_id: string;
  produto_id: string | null;
  nome_produto: string;
  quantidade: number;
  preco_unit: number;
  subtotal: number;
}

export interface SubscriptionStatus {
  ativa: boolean;
  vence_em: string | null;
}
