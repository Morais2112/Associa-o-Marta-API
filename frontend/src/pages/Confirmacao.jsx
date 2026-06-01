import { Link } from 'react-router-dom';

export default function Confirmacao() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-lg w-full text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          Formulário enviado com sucesso!
        </h1>
        <p className="text-gray-500 mb-8">
          Recebemos suas informações. Nossa equipe irá entrar em contato com você em breve.
          Os casos mais urgentes são priorizados automaticamente.
        </p>

        <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-800 mb-8">
          <strong>Lembre-se:</strong> Em caso de perigo imediato, ligue <strong>190</strong> (Polícia)
          ou <strong>180</strong> (Central da Mulher).
        </div>

        <Link
          to="/"
          className="inline-block bg-purple-700 hover:bg-purple-800 text-white font-semibold px-8 py-3 rounded-xl transition-colors duration-200"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
