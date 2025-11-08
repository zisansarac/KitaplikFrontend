import React from 'react';

// props ile Service'i çağıracak fonksiyonu alıyoruz.

interface KitapEkleFormuProps {
    onKitapEklendi: () => void; // yeni kitap eklendiğinde listeyi yenilemek için
}

const API_URL = "http://localhost:5193/api/Kitaplar";

const KitapEkleFormu : React.FC<KitapEkleFormuProps> = ({ onKitapEklendi }) => {
    const [baslik, setBaslik] = React.useState('');
    const [yazar, setYazar] = React.useState('');
    const [sayfaSayisi, setSayfaSayisi] = React.useState('');
    const [ekleniyor, setEkleniyor] = React.useState(false);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!baslik.trim() || !yazar.trim() || !sayfaSayisi.trim()) return;

        // String'i güvenli bir şekilde sayıya çeviriyoruz.
    const sayfaSayisiInt = parseInt(sayfaSayisi); 
    if (isNaN(sayfaSayisiInt)) {
        alert("Lütfen Sayfa Sayısı için geçerli bir sayı girin.");
        return;
    }

      setEkleniyor(true);
      // Yeni Kitap Objesi (API Modeline uygun olmalı!)
      const yeniKitap = {
        baslik,
        yazar,
        // SayfaSayisi ve Id, API tarafından atanabilir, ancak basitçe ekleyelim:
        sayfaSayisi: sayfaSayisiInt 
      };

      try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json', // Gönderdiğimiz verinin tipi JSON
            },
            body: JSON.stringify(yeniKitap),
            // JavaScript objesini JSON string'e dönüştür
        });

        if(!response.ok) {
            throw new Error('Kitap eklenirken hata oluştu');
        }

        // başarılı olursa formu sıfırla ve listeyi güncelleme fonksiyonunu çağır:
        setBaslik('');
        setYazar('');
        setSayfaSayisi('');
        onKitapEklendi();
      } catch (error) {
        console.error('Kitap Ekleme Hatası:', error);
        alert('Kitap eklenemedi: '+ (error as Error).message);
      } finally {
        setEkleniyor(false);
      }
    };

    return(
        <form onSubmit={handleSubmit} style={{ margin: '20px 0', border: '1px solid #ddd', padding: '15px' }}>
      <h2>Yeni Kitap Ekle</h2>
      <input
        type="text"
        placeholder="Kitap Başlığı"
        value={baslik}
        onChange={(e) => setBaslik(e.target.value)}
        disabled={ekleniyor}
        style={{ padding: '8px', margin: '5px', width: '200px' }}
      />
      <input
        type="text"
        placeholder="Yazar Adı"
        value={yazar}
        onChange={(e) => setYazar(e.target.value)}
        disabled={ekleniyor}
        style={{ padding: '8px', margin: '5px', width: '200px' }}
      />
      <input
        type="number" // Sayısal klavye açılmasını sağlar
        placeholder="Sayfa Sayısı"
        value={sayfaSayisi}
        onChange={(e) => setSayfaSayisi(e.target.value)} // Input değeri string döner
        disabled={ekleniyor}
        style={{ padding: '8px', margin: '5px', width: '200px' }}
      />
      <button 
        type="submit" 
        disabled={ekleniyor}
        style={{ padding: '8px 15px', margin: '5px' }}
      >
        {ekleniyor ? 'Ekleniyor...' : 'Kitabı Ekle'}
      </button>
    </form>
    );
};

export default KitapEkleFormu;