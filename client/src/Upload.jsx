import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import { Upload as UploadIcon, Music, CheckCircle } from 'lucide-react';

const Upload = () => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Пожалуйста, выберите аудиофайл');
    
    setLoading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('track', file);

    try {
      await api.post('/tracks/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <h1 className="text-4xl font-bold mb-10 tracking-tight flex items-center gap-3">
        <UploadIcon size={32} className="text-primary" /> Загрузка трека
      </h1>
      
      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-md mb-8 text-sm">{error}</div>}

      <form onSubmit={handleUpload} className="space-y-8 bg-gray-900/40 p-8 rounded-2xl border border-gray-800">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-3">Название трека</label>
          <input 
            type="text" 
            placeholder="Название вашего шедевра..."
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none transition"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-3">Аудиофайл (mp3, wav, до 50MB)</label>
          <div className="relative group">
            <input 
              type="file" 
              accept="audio/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              required
            />
            <div className={`w-full h-40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${file ? 'border-primary bg-primary/5' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-800/40'}`}>
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle size={40} className="text-primary" />
                  <span className="text-white font-medium">{file.name}</span>
                  <span className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
              ) : (
                <>
                  <Music size={40} className="text-gray-500 mb-2 group-hover:text-gray-400 transition" />
                  <span className="text-gray-400">Выберите или перетащите файл</span>
                </>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Загрузка...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <button type="submit" className="w-full bg-primary text-black font-bold py-4 rounded-full hover:scale-105 active:scale-95 transition shadow-lg shadow-primary/20">
            Опубликовать
          </button>
        )}
      </form>
    </div>
  );
};

export default Upload;
