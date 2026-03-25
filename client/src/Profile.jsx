import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from './api';
import { usePlayer } from './PlayerContext';
import { useAuth } from './AuthContext';
import { User, Play, Heart, Music, ListMusic } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tracks');
  const { playTrack } = usePlayer();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get(`/users/${id}`);
        setProfile(data);
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка профиля...</div>;
  if (!profile) return <div className="text-center py-20 text-red-500">Профиль не найден</div>;

  const displayTracks = activeTab === 'tracks' ? profile.tracks : profile.likedTracks;

  return (
    <div className="py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-8 mb-12">
        <div className="w-40 h-40 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shadow-2xl border-4 border-gray-800">
          <User size={64} className="text-gray-400" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Профиль</span>
          <h1 className="text-6xl font-black mt-1 mb-4">{profile.username}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>{profile.tracks.length} треков</span>
            <span>•</span>
            <span>Регистрация: {new Date(profile.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-800 mb-8 pb-1">
        <button 
          onClick={() => setActiveTab('tracks')}
          className={`flex items-center gap-2 pb-3 font-bold transition-all relative ${activeTab === 'tracks' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Music size={18} /> Мои треки
          {activeTab === 'tracks' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
        </button>
        <button 
          onClick={() => setActiveTab('likes')}
          className={`flex items-center gap-2 pb-3 font-bold transition-all relative ${activeTab === 'likes' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
        >
          <Heart size={18} /> Избранное
          {activeTab === 'likes' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
        </button>
      </div>

      {/* Track List */}
      <div className="space-y-1">
        {displayTracks.length === 0 ? (
          <div className="text-center py-12 bg-gray-900/20 rounded-xl border border-dashed border-gray-800">
            <ListMusic size={48} className="mx-auto text-gray-700 mb-4" />
            <p className="text-gray-500">Здесь пока ничего нет</p>
          </div>
        ) : (
          displayTracks.map((track, idx) => (
            <div 
              key={track.id}
              className="group flex items-center gap-4 p-2 rounded-md hover:bg-white/10 transition cursor-pointer"
              onClick={() => playTrack(track)}
            >
              <div className="w-8 text-center text-gray-500 group-hover:text-white">{idx + 1}</div>
              <div className="w-10 h-10 bg-gray-800 rounded flex items-center justify-center relative overflow-hidden">
                <Play size={16} className="opacity-0 group-hover:opacity-100 transition absolute z-10" />
                <Music size={16} className="group-hover:opacity-20" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{track.title}</div>
                <div className="text-xs text-gray-400 hover:underline">{track.author.username}</div>
              </div>
              <div className="flex items-center gap-6 pr-4">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Heart size={14} fill={track.likedBy?.some(u => u.id === currentUser?.id) ? 'currentColor' : 'none'} className={track.likedBy?.some(u => u.id === currentUser?.id) ? 'text-primary' : ''} />
                  {track.likedBy?.length || 0}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(track.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Profile;
