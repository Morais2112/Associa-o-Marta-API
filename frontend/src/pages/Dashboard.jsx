import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const BADGE = {
  alto:  { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Alto' },
  medio: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Médio' },
  baixo: { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Baixo' },
};

const STATUS_LABEL = {
  pendente:       'Pendente',
  em_atendimento: 'Em Atendimento',
  finalizado:     'Finalizado',
};

const STATUS_BADGE = {
  pendente:       'bg-gray-100 text-gray-600',
  em_atendimento: 'bg-blue-100 text-blue-700',
  finalizado:     'bg-green-100 text-green-700',
};

function BadgeRisco({ nivel }) {
  const b = BADGE[nivel] || BADGE.baixo;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${b.bg} ${b.text}`}>
      {b.label}
    </span>
  );
}

function ModalDetalhes({ caso, onClose, onStatusChange }) {
  const [status, setStatus] = useState(caso.status);
  const [loading, setLoading] = useState(false);

  async function salvar() {
    setLoading(true);
    try {
      await api.put(`/casos/${caso.id}`, { status });
      onStatusChange(caso.id, status);
      onClose();
    } catch {
      alert('Erro ao atualizar status.');
    } finally {
      setLoading(false);
    }
  }

  const fatores = [
    ['Violência física',             caso.violenciaFisica,        10],
    ['Ameaças',                      caso.ameaca,                 10],
    ['Convive com agressor',         caso.conviveAgressor,        8],
    ['Dependentes',                  caso.dependentes,            5],
    ['Dependência financeira',       caso.dependenciaFinanceira,  4],
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 my-auto">
        <div className="flex justify-between items-start mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{caso.nome}</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              {caso.telefone}{caso.email && ` · ${caso.email}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none ml-4 flex-shrink-0"
          >
            &times;
          </button>
        </div>

        <div className="space-y-4 mb-5">
          <div className="flex items-center gap-3">
            <BadgeRisco nivel={caso.nivelRisco} />
            <span className="text-sm text-gray-500">Pontuação: <strong>{caso.pontuacao}</strong></span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[caso.status] || ''}`}>
              {STATUS_LABEL[caso.status] || caso.status}
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Fatores de risco</p>
            <div className="grid grid-cols-1 gap-1.5">
              {fatores.map(([label, val, peso]) => (
                <div
                  key={label}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
                    val ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-400'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{val ? '●' : '○'}</span>
                    {label}
                  </span>
                  {val && <span className="font-semibold text-xs">+{peso} pts</span>}
                </div>
              ))}
            </div>
          </div>

          {caso.descricao && (
            <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-700">
              <p className="font-medium text-gray-900 mb-1 text-xs uppercase tracking-wide">Descrição</p>
              <p className="leading-relaxed">{caso.descricao}</p>
            </div>
          )}

          <p className="text-xs text-gray-400">
            Registrado em: {new Date(caso.criadoEm).toLocaleString('pt-BR')}
          </p>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Atualizar Status</p>
          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="pendente">Pendente</option>
              <option value="em_atendimento">Em Atendimento</option>
              <option value="finalizado">Finalizado</option>
            </select>
            <button
              onClick={salvar}
              disabled={loading || status === caso.status}
              className="bg-purple-700 hover:bg-purple-800 disabled:bg-gray-300 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartaoMobile({ caso, onSelect }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-semibold text-gray-900">{caso.nome}</p>
          <p className="text-sm text-gray-500">{caso.telefone}</p>
        </div>
        <BadgeRisco nivel={caso.nivelRisco} />
      </div>
      <div className="flex items-center justify-between mt-3">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[caso.status] || ''}`}>
          {STATUS_LABEL[caso.status] || caso.status}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">
            {new Date(caso.criadoEm).toLocaleDateString('pt-BR')}
          </span>
          <button
            onClick={() => onSelect(caso)}
            className="text-sm text-purple-700 font-medium hover:text-purple-900"
          >
            Ver detalhes
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [casos, setCasos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selecionado, setSelecionado] = useState(null);
  const [filtros, setFiltros] = useState({ prioridade: '', status: '', data: '' });
  const [paginacao, setPaginacao] = useState({ pagina: 1, totalPaginas: 1, total: 0 });
  const [resumo, setResumo] = useState({ alto: 0, medio: 0, baixo: 0 });

  const buscarCasos = useCallback(async (pagina = 1) => {
    setLoading(true);
    try {
      const params = { page: pagina, pageSize: 10 };
      if (filtros.prioridade) params.prioridade = filtros.prioridade;
      if (filtros.status) params.status = filtros.status;
      if (filtros.data) params.data = filtros.data;

      const { data } = await api.get('/casos', { params });
      setCasos(data.dados);
      setPaginacao({ pagina: data.pagina, totalPaginas: data.totalPaginas, total: data.total });

      // Resumo só sem filtros para refletir totais reais
      if (!filtros.prioridade && !filtros.status && !filtros.data) {
        const [alto, medio, baixo] = await Promise.all([
          api.get('/casos', { params: { prioridade: 'alto', pageSize: 1 } }),
          api.get('/casos', { params: { prioridade: 'medio', pageSize: 1 } }),
          api.get('/casos', { params: { prioridade: 'baixo', pageSize: 1 } }),
        ]);
        setResumo({
          alto:  alto.data.total,
          medio: medio.data.total,
          baixo: baixo.data.total,
        });
      }
    } catch {
      alert('Erro ao carregar casos.');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { buscarCasos(1); }, [buscarCasos]);

  function handleStatusChange(id, novoStatus) {
    setCasos((prev) => prev.map((c) => c.id === id ? { ...c, status: novoStatus } : c));
  }

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  function mudarPagina(nova) {
    if (nova < 1 || nova > paginacao.totalPaginas) return;
    buscarCasos(nova);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-purple-800 text-white py-4 px-4 md:px-6 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-purple-800 font-bold text-sm">AM</span>
          </div>
          <span className="font-semibold truncate hidden sm:block">Associação Marta — Painel</span>
          <span className="font-semibold truncate sm:hidden">Painel</span>
        </div>
        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          <span className="text-purple-200 text-sm hidden lg:block">{admin?.nome}</span>
          <Link
            to="/admin/logs"
            className="bg-purple-700 hover:bg-purple-600 text-sm px-3 py-2 rounded-lg transition-colors hidden sm:block"
          >
            Logs
          </Link>
          <button
            onClick={handleLogout}
            className="bg-purple-700 hover:bg-purple-600 text-sm px-3 md:px-4 py-2 rounded-lg transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {/* Cards de resumo */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
          {[
            { label: 'Alto Risco',  valor: resumo.alto,  bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200' },
            { label: 'Médio Risco', valor: resumo.medio, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
            { label: 'Baixo Risco', valor: resumo.baixo, bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
          ].map((card) => (
            <div key={card.label} className={`${card.bg} border ${card.border} rounded-2xl p-4 md:p-5`}>
              <p className={`text-2xl md:text-3xl font-bold ${card.text}`}>{card.valor}</p>
              <p className="text-gray-600 text-xs md:text-sm mt-1">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Filtros</h2>
          <div className="flex flex-wrap gap-2 md:gap-3">
            <select
              value={filtros.prioridade}
              onChange={(e) => setFiltros((f) => ({ ...f, prioridade: e.target.value }))}
              className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 min-w-0"
            >
              <option value="">Todas as prioridades</option>
              <option value="alto">Alto</option>
              <option value="medio">Médio</option>
              <option value="baixo">Baixo</option>
            </select>

            <select
              value={filtros.status}
              onChange={(e) => setFiltros((f) => ({ ...f, status: e.target.value }))}
              className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 min-w-0"
            >
              <option value="">Todos os status</option>
              <option value="pendente">Pendente</option>
              <option value="em_atendimento">Em Atendimento</option>
              <option value="finalizado">Finalizado</option>
            </select>

            <input
              type="date"
              value={filtros.data}
              onChange={(e) => setFiltros((f) => ({ ...f, data: e.target.value }))}
              className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 min-w-0"
            />

            {(filtros.prioridade || filtros.status || filtros.data) && (
              <button
                onClick={() => setFiltros({ prioridade: '', status: '', data: '' })}
                className="text-sm text-red-500 hover:text-red-700 px-2 py-2"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Lista — tabela no desktop, cards no mobile */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-semibold text-gray-900 text-sm md:text-base">
              Casos ({paginacao.total})
            </h2>
            <button
              onClick={() => buscarCasos(paginacao.pagina)}
              className="text-sm text-purple-700 hover:text-purple-900 font-medium"
            >
              Atualizar
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-400">Carregando casos...</div>
          ) : casos.length === 0 ? (
            <div className="py-16 text-center text-gray-400">Nenhum caso encontrado.</div>
          ) : (
            <>
              {/* Tabela — visível só em telas médias+ */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                    <tr>
                      <th className="px-6 py-3 text-left">Nome</th>
                      <th className="px-6 py-3 text-left">Telefone</th>
                      <th className="px-6 py-3 text-left">Prioridade</th>
                      <th className="px-6 py-3 text-left">Status</th>
                      <th className="px-6 py-3 text-left">Data</th>
                      <th className="px-6 py-3 text-left">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {casos.map((caso) => (
                      <tr key={caso.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{caso.nome}</td>
                        <td className="px-6 py-4 text-gray-600">{caso.telefone}</td>
                        <td className="px-6 py-4"><BadgeRisco nivel={caso.nivelRisco} /></td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[caso.status] || ''}`}>
                            {STATUS_LABEL[caso.status] || caso.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400">
                          {new Date(caso.criadoEm).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => setSelecionado(caso)}
                            className="text-purple-700 hover:text-purple-900 font-medium text-sm"
                          >
                            Ver detalhes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cards — visíveis só em mobile */}
              <div className="md:hidden divide-y divide-gray-50 px-4 py-2 space-y-3">
                {casos.map((caso) => (
                  <CartaoMobile key={caso.id} caso={caso} onSelect={setSelecionado} />
                ))}
              </div>

              {/* Paginação */}
              {paginacao.totalPaginas > 1 && (
                <div className="px-4 md:px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-sm text-gray-500">
                    Página {paginacao.pagina} de {paginacao.totalPaginas}
                  </p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => mudarPagina(1)}
                      disabled={paginacao.pagina === 1}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      «
                    </button>
                    <button
                      onClick={() => mudarPagina(paginacao.pagina - 1)}
                      disabled={paginacao.pagina === 1}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() => mudarPagina(paginacao.pagina + 1)}
                      disabled={paginacao.pagina === paginacao.totalPaginas}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      Próxima
                    </button>
                    <button
                      onClick={() => mudarPagina(paginacao.totalPaginas)}
                      disabled={paginacao.pagina === paginacao.totalPaginas}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      »
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Link para logs em mobile (está escondido no header) */}
        <div className="sm:hidden mt-4 text-center">
          <Link to="/admin/logs" className="text-sm text-purple-700 font-medium hover:text-purple-900">
            Ver registro de atividades (Logs)
          </Link>
        </div>
      </main>

      {selecionado && (
        <ModalDetalhes
          caso={selecionado}
          onClose={() => setSelecionado(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
