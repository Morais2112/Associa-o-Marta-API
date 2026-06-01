import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export default function Logs() {
  const { admin } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paginacao, setPaginacao] = useState({ pagina: 1, totalPaginas: 1, total: 0 });

  const buscarLogs = useCallback(async (pagina = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/logs', { params: { page: pagina, pageSize: 20 } });
      setLogs(data.dados);
      setPaginacao({ pagina: data.pagina, totalPaginas: data.totalPaginas, total: data.total });
    } catch {
      alert('Erro ao carregar logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { buscarLogs(1); }, [buscarLogs]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-purple-800 text-white py-4 px-6 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center">
            <span className="text-purple-800 font-bold text-sm">AM</span>
          </div>
          <span className="font-semibold">Associação Marta — Logs</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-purple-200 text-sm hidden md:block">{admin?.nome}</span>
          <Link
            to="/admin/dashboard"
            className="bg-purple-700 hover:bg-purple-600 text-sm px-4 py-2 rounded-lg transition-colors"
          >
            Voltar ao Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Registro de Atividades</h1>
            <p className="text-gray-500 text-sm mt-1">
              {paginacao.total} {paginacao.total === 1 ? 'registro' : 'registros'} no total
            </p>
          </div>
          <button
            onClick={() => buscarLogs(paginacao.pagina)}
            className="text-sm text-purple-700 hover:text-purple-900 font-medium"
          >
            Atualizar
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-gray-400">Carregando logs...</div>
          ) : logs.length === 0 ? (
            <div className="py-16 text-center text-gray-400">Nenhum registro encontrado.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                    <tr>
                      <th className="px-6 py-3 text-left">Usuário</th>
                      <th className="px-6 py-3 text-left">Ação</th>
                      <th className="px-6 py-3 text-left whitespace-nowrap">Data / Hora</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-gray-700 font-medium whitespace-nowrap">
                          {log.usuario}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{log.acao}</td>
                        <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                          {new Date(log.criadoEm).toLocaleString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {paginacao.totalPaginas > 1 && (
                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Página {paginacao.pagina} de {paginacao.totalPaginas}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => buscarLogs(paginacao.pagina - 1)}
                      disabled={paginacao.pagina === 1}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() => buscarLogs(paginacao.pagina + 1)}
                      disabled={paginacao.pagina === paginacao.totalPaginas}
                      className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
                    >
                      Próxima
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
