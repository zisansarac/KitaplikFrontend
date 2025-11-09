// src/App.tsx
import KitapListesi from './components/KitapListesi';
import './App.css'; 
import { useAuth } from './AuthContext';
import Login from './components/Login';

function App() {
  const { isAuthenticated, username, logout } = useAuth();

  return (
    <div className="App">
      {isAuthenticated ? (
        // Giriş yaptıysa:
        <div>
          <header style={{ padding: '10px', background: '#333', color: 'white', display: 'flex', justifyContent: 'space-between' }}>
            <span>Hoş Geldin, **{username}**!</span>
            <button onClick={logout} style={{ padding: '5px 10px', cursor: 'pointer' }}>Çıkış Yap</button>
          </header>
          <KitapListesi />
        </div>
      ) : (
        // Giriş yapmadıysa:
        <Login />
      )}
    </div>
  );
}

export default App;