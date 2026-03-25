import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-gray-900/60 rounded-xl shadow-2xl border border-gray-800">
      <h2 className="text-3xl font-bold mb-8 text-center tracking-tight">Вход в систему</h2>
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
        <button type="submit" className="w-full bg-primary text-black font-bold py-3 rounded-full hover:scale-105 active:scale-95 transition">Войти</button>
      </form>
      <div className="mt-8 pt-6 border-t border-gray-800 text-center text-sm text-gray-400">
        Нет аккаунта? <Link to="/register" className="text-white hover:underline">Зарегистрироваться</Link>
      </div>
    </div>
  );
};

export default Login;
