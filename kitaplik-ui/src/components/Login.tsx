// src/components/Login.tsx
import React, { useState } from 'react';
import { useAuth } from '../AuthContext'; // Token ve login fonksiyonu için

const API_URL = "http://localhost:5193/api/Auth/Login"; // Backend Login adresi

const Login: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hata, setHata] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata('');

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json(); // Backend'den gelen yanıtı oku

      if (response.ok) {
        // Başarılı giriş! Token ve kullanıcı adını Context'e kaydet.
        login(data.token, data.username); 
      } else {
        // Hata durumunu göster
        setHata(data.Message || "Giriş başarısız. Lütfen bilgilerinizi kontrol edin.");
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      setHata("Sunucuya bağlanılamadı.");
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', maxWidth: '400px', margin: '50px auto' }}>
      <h2>Giriş Yap</h2>
      {hata && <p style={{ color: 'red' }}>{hata}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Kullanıcı Adı" value={username} onChange={(e) => setUsername(e.target.value)} style={{ display: 'block', margin: '10px 0', padding: '10px', width: '90%' }} />
        <input type="password" placeholder="Parola" value={password} onChange={(e) => setPassword(e.target.value)} style={{ display: 'block', margin: '10px 0', padding: '10px', width: '90%' }} />
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>Giriş</button>
      </form>
    </div>
  );
};

export default Login;