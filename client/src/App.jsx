import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { PlayerProvider } from './PlayerContext';
import Layout from './Layout';
import Home from './Home';
import Login from './Login';
import Register from './Register';
import Upload from './Upload';
import Profile from './Profile';
import TrackDetail from './TrackDetail';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/upload" element={<PrivateRoute><Upload /></PrivateRoute>} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/track/:id" element={<TrackDetail />} />
              <Route path="/favorites" element={<Home />} /> {/* Just show home for now, or filter by liked */}
              <Route path="/search" element={<Home />} /> {/* Add search logic to home later */}
            </Routes>
          </Layout>
        </Router>
      </PlayerProvider>
    </AuthProvider>
  );
}

export default App;
