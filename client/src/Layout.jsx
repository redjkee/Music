import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Search, Library, PlusSquare, Heart, User, LogOut, Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useAuth } from './AuthContext';
import { usePlayer } from './PlayerContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { currentTrack, isPlaying, togglePlay, progress, duration, seek } = usePlayer();
  const navigate = useNavigate();

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // For now, we can just navigate or pass state to Home
      // But let's keep it simple: just navigate to search results
      navigate(`/?search=${searchQuery}`);
    }
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-black p-6 flex flex-col space-y-6">
        <Link to="/" className="text-2xl font-bold tracking-tight mb-8">SoundCloud</Link>
        <nav className="flex flex-col space-y-4">
          <Link to="/" className="flex items-center space-x-3 text-gray-400 hover:text-white transition">
            <Home size={24} /> <span>Главная</span>
          </Link>
          <div className="relative group flex items-center space-x-3 text-gray-400 hover:text-white transition cursor-pointer">
            <Search size={24} /> <span>Поиск</span>
          </div>
          <Link to="/library" className="flex items-center space-x-3 text-gray-400 hover:text-white transition">
            <Library size={24} /> <span>Библиотека</span>
          </Link>
        </nav>

        <div className="pt-8 flex flex-col space-y-4">
          <Link to="/upload" className="flex items-center space-x-3 text-gray-400 hover:text-white transition">
            <PlusSquare size={24} /> <span>Загрузить</span>
          </Link>
          <Link to="/favorites" className="flex items-center space-x-3 text-gray-400 hover:text-white transition">
            <Heart size={24} /> <span>Избранное</span>
          </Link>
        </div>

        <div className="mt-auto border-t border-gray-800 pt-6">
          {user ? (
            <div className="flex items-center justify-between">
              <Link to={`/profile/${user.id}`} className="flex items-center space-x-3 group">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center group-hover:bg-gray-600 transition">
                  <User size={18} />
                </div>
                <span className="font-medium truncate max-w-[100px]">{user.username}</span>
              </Link>
              <button onClick={logout} className="text-gray-400 hover:text-red-500 transition">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center space-x-3 text-gray-400 hover:text-white transition">
              <User size={24} /> <span>Войти</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gradient-to-b from-gray-900 to-black overflow-y-auto pb-32">
        <header className="sticky top-0 bg-transparent h-20 flex items-center px-8 z-10">
          <form onSubmit={handleSearch} className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
              <input 
                type="text" 
                placeholder="Поиск треков или исполнителей..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-800/50 border border-transparent focus:bg-gray-800 focus:border-gray-700 rounded-full py-2.5 pl-12 pr-4 text-sm focus:outline-none transition-all"
              />
            </div>
          </form>
        </header>
        <div className="px-8">{children}</div>
      </main>

      {/* Player Bar */}
      {currentTrack && (
        <footer className="fixed bottom-0 left-0 right-0 h-24 bg-black border-t border-gray-800 px-4 flex items-center justify-between z-20">
          <div className="flex items-center space-x-4 w-1/3">
            <div className="w-14 h-14 bg-gray-800 rounded shadow-lg overflow-hidden flex items-center justify-center">
              <Play size={24} className="text-gray-600" />
            </div>
            <div>
              <div className="font-medium text-sm hover:underline cursor-pointer">{currentTrack.title}</div>
              <div className="text-xs text-gray-400 hover:underline cursor-pointer">{currentTrack.author.username}</div>
            </div>
            <Heart size={20} className="text-gray-400 hover:text-primary cursor-pointer transition" />
          </div>

          <div className="flex flex-col items-center w-1/3 space-y-2">
            <div className="flex items-center space-x-6">
              <SkipBack size={20} className="text-gray-400 hover:text-white cursor-pointer" />
              <button 
                onClick={togglePlay}
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition"
              >
                {isPlaying ? <Pause size={20} className="text-black" /> : <Play size={20} className="text-black ml-1" />}
              </button>
              <SkipForward size={20} className="text-gray-400 hover:text-white cursor-pointer" />
            </div>
            
            <div className="w-full flex items-center space-x-2 text-[10px] text-gray-400">
              <span>{formatTime(progress)}</span>
              <div className="flex-1 h-1 bg-gray-800 rounded-full relative group cursor-pointer" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const percent = x / rect.width;
                seek(percent * duration);
              }}>
                <div 
                  className="h-full bg-white group-hover:bg-primary rounded-full transition-colors" 
                  style={{ width: `${(progress / duration) * 100 || 0}%` }}
                ></div>
              </div>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end w-1/3 space-x-4">
            <Volume2 size={20} className="text-gray-400" />
            <div className="w-24 h-1 bg-gray-800 rounded-full">
              <div className="h-full bg-white rounded-full w-2/3"></div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Layout;
