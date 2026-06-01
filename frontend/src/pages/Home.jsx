import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <header className="bg-purple-800 text-white py-4 px-6 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <span className="text-purple-800 font-bold text-lg">AM</span>
          </div>
          <span className="font-semibold text-lg">Associação Marta</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16 text-center">
        <div className="mb-8">
          <span className="inline-block bg-purple-100 text-purple-800 text-sm font-medium px-4 py-1 rounded-full mb-6">
            Sistema de Triagem Inteligente
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Você não está sozinha.
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
            A Associação Marta oferece apoio gratuito e sigiloso a mulheres em situação de
            vulnerabilidade. Preencha o formulário abaixo para que possamos entender sua situação
            e priorizar o seu atendimento.
          </p>
          <Link
            to="/formulario"
            className="inline-block bg-purple-700 hover:bg-purple-800 text-white font-semibold px-10 py-4 rounded-xl text-lg transition-colors duration-200 shadow-md"
          >
            Solicitar Atendimento
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="font-semibold text-gray-900 mb-2">Sigilo Total</h3>
            <p className="text-gray-500 text-sm">
              Suas informações são protegidas e utilizadas somente pela equipe da associação.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">⚡</div>
            <h3 className="font-semibold text-gray-900 mb-2">Atendimento Rápido</h3>
            <p className="text-gray-500 text-sm">
              Nossa triagem inteligente prioriza os casos mais urgentes automaticamente.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">💜</div>
            <h3 className="font-semibold text-gray-900 mb-2">Apoio Gratuito</h3>
            <p className="text-gray-500 text-sm">
              Todos os serviços da Associação Marta são completamente gratuitos.
            </p>
          </div>
        </div>

        <div className="mt-16 bg-purple-700 text-white rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-3">Precisa de ajuda urgente?</h2>
          <p className="text-purple-200 mb-4">
            Em caso de perigo imediato, ligue para:
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-lg font-bold">
            <span className="bg-white text-purple-800 px-6 py-2 rounded-full">
              180 — Central da Mulher
            </span>
            <span className="bg-white text-purple-800 px-6 py-2 rounded-full">
              190 — Polícia Militar
            </span>
          </div>
        </div>
      </main>

      <footer className="text-center text-gray-400 text-sm py-8 mt-8">
        © 2024 Associação Marta. Todos os direitos reservados.
      </footer>
    </div>
  );
}
