import { useState, useEffect } from 'react';
import api from './api';
import { Play, Pause, Heart, MessageSquare } from 'lucide-react';
import { usePlayer } from './PlayerContext';
import { useAuth } from './AuthContext';
import { Link, useLocation } from 'react-router-dom';

const Home = () => {
  const [tracks, setTracks] = useState([]);
  const [filteredTracks, setFilteredTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    fetchTracks();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search')?.toLowerCase();
    const isFavorites = location.pathname === '/favorites';

    let result = [...tracks];

    if (search) {
      result = result.filter(t => 
        t.title.toLowerCase().includes(search) || 
        t.author.username.toLowerCase().includes(search)
      );
    }

    if (isFavorites && user) {
      result = result.filter(t => t.likedBy?.some(u => u.id === user.id));
    }

    setFilteredTracks(result);
  }, [location.search, location.pathname, tracks, user]);

  const fetchTracks = async () => {
    try {
      const { data } = await api.get('/tracks');
      setTracks(data);
      setFilteredTracks(data);
    } catch (err) {
      console.error('Error fetching tracks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (e, trackId) => {
    e.stopPropagation();
    if (!user) return alert('Пожалуйста, войдите в аккаунт, чтобы ставить лайки');
    try {
      await api.post(`/tracks/${trackId}/like`);
      fetchTracks();
    } catch (err) {
      console.error('Error liking track:', err);
    }
  };

  const getTitle = () => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) return `Результаты поиска: "${search}"`;
    if (location.pathname === '/favorites') return 'Избранные треки';
    return 'Свежие треки';
  };

  if (loading) return <div className="text-white">Загрузка...</div>;

  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-8">{getTitle()}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredTracks.map((track) => {
          const isCurrent = currentTrack?.id === track.id;
          const isLiked = track.likedBy?.some(u => u.id === user?.id);

          return (
            <div 
              key={track.id} 
              className="bg-gray-900/40 p-4 rounded-lg hover:bg-gray-800/60 transition group cursor-pointer"
              onClick={() => playTrack(track)}
            >
              <div className="relative aspect-square mb-4 bg-gray-800 rounded-md flex items-center justify-center overflow-hidden">
                {/* Track cover or placeholder */}
                <Play size={48} className="text-gray-600 group-hover:scale-110 transition" />
                <button 
                  className={`absolute bottom-2 right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition translate-y-2 group-hover:translate-y-0`}
                >
                  {isCurrent && isPlaying ? <Pause size={24} className="text-black" /> : <Play size={24} className="text-black ml-1" />}
                </button>
              </div>
              <Link to={`/track/${track.id}`} className="block font-bold truncate hover:underline mb-1" onClick={(e) => e.stopPropagation()}>
                {track.title}
              </Link>
              <div className="flex items-center justify-between">
                <Link to={`/profile/${track.author.id}`} className="text-sm text-gray-400 hover:underline hover:text-white transition truncate" onClick={(e) => e.stopPropagation()}>
                  {track.author.username}
                </Link>
                <div className="flex items-center space-x-3">
                  <button onClick={(e) => handleLike(e, track.id)} className={`flex items-center space-x-1 ${isLiked ? 'text-primary' : 'text-gray-400 hover:text-white'} transition`}>
                    <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                    <span className="text-xs">{track.likedBy?.length || 0}</span>
                  </button>
                  <Link to={`/track/${track.id}`} className="text-gray-400 hover:text-white transition">
                    <MessageSquare size={16} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
