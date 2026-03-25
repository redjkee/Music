import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) {
      setError('Вы должны подтвердить согласие с авторскими правами');
      return;
    }
    try {
      await register(username, password, consent);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-gray-900/60 rounded-xl shadow-2xl border border-gray-800">
      <h2 className="text-3xl font-bold mb-8 text-center tracking-tight">Регистрация</h2>
      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-md mb-6 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Имя пользователя</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none transition"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Пароль</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none transition"
            required
          />
        </div>
        <div className="flex items-start space-x-3 text-sm text-gray-400">
          <input 
            type="checkbox" 
            checked={consent} 
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 w-4 h-4 rounded bg-gray-800 border-gray-700 text-primary focus:ring-primary"
            required
          />
          <label>
            Я подтверждаю, что являюсь правообладателем загружаемого контента или имею лицензию на его распространение (согласно 1225 ГК РФ).
          </label>
        </div>
        <button type="submit" className="w-full bg-primary text-black font-bold py-3 rounded-full hover:scale-105 active:scale-95 transition">Зарегистрироваться</button>
      </form>
      <div className="mt-8 pt-6 border-t border-gray-800 text-center text-sm text-gray-400">
        Уже есть аккаунт? <Link to="/login" className="text-white hover:underline">Войти</Link>
      </div>
    </div>
  );
};

export default Register;
