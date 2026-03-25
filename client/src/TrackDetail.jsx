import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from './api';
import { usePlayer } from './PlayerContext';
import { useAuth } from './AuthContext';
import { Play, Pause, Heart, MessageSquare, Send, User } from 'lucide-react';

const TrackDetail = () => {
  const { id } = useParams();
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const { user } = useAuth();

  useEffect(() => {
    fetchTrack();
  }, [id]);

  const fetchTrack = async () => {
    try {
      const { data } = await api.get(`/tracks/${id}`);
      setTrack(data);
    } catch (err) {
      console.error('Error fetching track:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return alert('Пожалуйста, войдите в аккаунт');
    try {
      await api.post(`/tracks/${id}/like`);
      fetchTrack();
    } catch (err) {
      console.error('Error liking track:', err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return alert('Пожалуйста, войдите в аккаунт');
    if (!commentText.trim()) return;

    try {
      const { data } = await api.post(`/tracks/${id}/comment`, { content: commentText });
      setTrack(prev => ({ ...prev, comments: [data, ...prev.comments] }));
      setCommentText('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка трека...</div>;
  if (!track) return <div className="text-center py-20 text-red-500">Трек не найден</div>;

  const isCurrent = currentTrack?.id === track.id;
  const isLiked = track.likedBy?.some(u => u.id === user?.id);

  return (
    <div className="py-8 max-w-4xl mx-auto px-4">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        <div className="w-full md:w-64 h-64 bg-gradient-to-br from-primary to-gray-800 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden group">
          <Play size={80} className="text-black/20 group-hover:scale-110 transition duration-500" />
          <button 
            onClick={() => playTrack(track)}
            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300"
          >
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-xl">
              {isCurrent && isPlaying ? <Pause size={32} className="text-black" /> : <Play size={32} className="text-black ml-1" />}
            </div>
          </button>
        </div>
        
        <div className="flex-1 flex flex-col justify-end">
          <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Трек</span>
          <h1 className="text-5xl font-black mb-4 tracking-tight leading-none">{track.title}</h1>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link to={`/profile/${track.author.id}`} className="flex items-center gap-2 hover:underline hover:text-white transition text-gray-400">
              <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center">
                <User size={14} />
              </div>
              {track.author.username}
            </Link>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400">{new Date(track.createdAt).toLocaleDateString()}</span>
            <span className="text-gray-600">•</span>
            <div className="flex items-center gap-1 text-gray-400">
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} className={isLiked ? 'text-primary' : ''} />
              {track.likedBy?.length || 0}
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-8">
            <button 
              onClick={() => playTrack(track)}
              className="px-10 py-4 bg-primary text-black font-black rounded-full hover:scale-105 active:scale-95 transition shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              {isCurrent && isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
              {isCurrent && isPlaying ? 'ПАУЗА' : 'ИГРАТЬ'}
            </button>
            <button 
              onClick={handleLike}
              className={`p-4 rounded-full border border-gray-700 hover:border-white transition group ${isLiked ? 'bg-primary/10 border-primary' : ''}`}
            >
              <Heart size={24} fill={isLiked ? 'currentColor' : 'none'} className={isLiked ? 'text-primary' : 'group-hover:text-white'} />
            </button>
          </div>
        </div>
      </div>

      <hr className="border-gray-800 mb-12" />

      {/* Comments Section */}
      <div className="max-w-2xl">
        <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <MessageSquare size={24} className="text-gray-400" /> Комментарии ({track.comments.length})
        </h3>

        {/* Comment Input */}
        <form onSubmit={handleComment} className="mb-12 flex gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0 flex items-center justify-center">
            <User size={20} className="text-gray-500" />
          </div>
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Добавьте комментарий..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full bg-gray-900 border-b border-gray-700 py-2 focus:border-primary focus:outline-none transition"
            />
            <button type="submit" className="absolute right-0 bottom-2 text-gray-500 hover:text-white transition">
              <Send size={18} />
            </button>
          </div>
        </form>

        {/* Comment List */}
        <div className="space-y-8">
          {track.comments.map(comment => (
            <div key={comment.id} className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0 flex items-center justify-center">
                <User size={20} className="text-gray-500" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-sm text-gray-300">{comment.author.username}</span>
                  <span className="text-[10px] uppercase tracking-wider text-gray-600 font-black">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))}
          {track.comments.length === 0 && (
            <div className="text-center py-8 text-gray-600 text-sm italic">Пока нет комментариев. Будьте первым!</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackDetail;
