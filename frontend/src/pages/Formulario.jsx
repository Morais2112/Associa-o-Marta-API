import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const campoBooleano = ({ label, name, value, onChange, descricao }) => (
  <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-purple-50 transition-colors">
    <input
      type="checkbox"
      name={name}
      checked={value}
      onChange={onChange}
      className="mt-0.5 w-5 h-5 accent-purple-700 rounded"
    />
    <div>
      <span className="font-medium text-gray-800">{label}</span>
      {descricao && <p className="text-sm text-gray-500 mt-0.5">{descricao}</p>}
    </div>
  </label>
);

export default function Formulario() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const [form, setForm] = useState({
    nome: '',
    telefone: '',
    email: '',
    descricao: '',
    violenciaFisica: false,
    ameaca: false,
    dependentes: false,
    conviveAgressor: false,
    dependenciaFinanceira: false,
  });

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');

    if (!form.nome.trim() || !form.telefone.trim()) {
      setErro('Nome e telefone são obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/triagem', form);
      navigate('/confirmacao');
    } catch {
      setErro('Ocorreu um erro ao enviar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-purple-800 text-white py-4 px-6 flex items-center gap-3 shadow-md">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center">
            <span className="text-purple-800 font-bold">AM</span>
          </div>
          <span className="font-semibold">Associação Marta</span>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Formulário de Triagem</h1>
          <p className="text-gray-500">
            Preencha com atenção. Suas informações são sigilosas e protegidas por lei.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">

          {/* Dados pessoais */}
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Dados Pessoais
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Seu nome completo"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefone para contato <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="telefone"
                  value={form.telefone}
                  onChange={handleChange}
                  placeholder="(31) 99999-9999"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  E-mail (opcional)
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="seu@email.com"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Situação */}
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Sua Situação
            </h2>
            <div className="space-y-3">
              {campoBooleano({
                label: 'Sofreu violência física',
                name: 'violenciaFisica',
                value: form.violenciaFisica,
                onChange: handleChange,
                descricao: 'Agressões físicas, tapas, chutes, empurrões, etc.',
              })}
              {campoBooleano({
                label: 'Recebeu ameaças',
                name: 'ameaca',
                value: form.ameaca,
                onChange: handleChange,
                descricao: 'Ameaças com ou sem uso de arma.',
              })}
              {campoBooleano({
                label: 'Possui dependentes',
                name: 'dependentes',
                value: form.dependentes,
                onChange: handleChange,
                descricao: 'Filhos ou outras pessoas que dependem de você.',
              })}
              {campoBooleano({
                label: 'Convive com o agressor',
                name: 'conviveAgressor',
                value: form.conviveAgressor,
                onChange: handleChange,
                descricao: 'Você mora ou tem contato frequente com a pessoa agressora.',
              })}
              {campoBooleano({
                label: 'Dependência financeira do agressor',
                name: 'dependenciaFinanceira',
                value: form.dependenciaFinanceira,
                onChange: handleChange,
                descricao: 'Você depende financeiramente da pessoa agressora.',
              })}
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição da situação (opcional)
            </label>
            <textarea
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              rows={4}
              placeholder="Conte com suas palavras o que está acontecendo..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
          </div>

          {/* LGPD */}
          <div className="bg-purple-50 rounded-xl p-4 text-sm text-gray-600">
            <strong className="text-purple-800">Proteção de dados:</strong> Suas informações são
            tratadas de acordo com a Lei Geral de Proteção de Dados (LGPD) e serão acessadas
            apenas pela equipe da Associação Marta.
          </div>

          {erro && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm">
              {erro}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800 disabled:bg-purple-400 text-white font-semibold py-4 rounded-xl transition-colors duration-200 text-lg"
          >
            {loading ? 'Enviando...' : 'Enviar Formulário'}
          </button>
        </form>
      </main>
    </div>
  );
}
