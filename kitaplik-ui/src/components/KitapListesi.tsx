import React from 'react';
import KitapEkleFormu from './KitapEkleFormu';
import DuzenlemeFormu from './DuzenlemeFormu';


// API den gelecek Kitap verisinin tipini TypeScript ile tanımlıyoruz.
interface Kitap {
    id: number;
    baslik: string;
    yazar: string;
    sayfaSayisi: number;
}

const KitapListesi: React.FC = () => {
  const [kitaplar, setKitaplar] = React.useState<Kitap[]>([]);
  const [yukleniyor, setYukleniyor] = React.useState(true);
  const [hata, setHata] = React.useState<string | null>(null);
  // Yeni State: Listeyi ne zaman yenileyeceğimizi belirten bir tetikleyici
  const [yenileTrigger, setYenileTrigger] = React.useState(0);
  
  // YENİ STATE: Düzenlenen kitabın ID'sini tutar. null ise hiçbir şey düzenlenmiyor.
    const [duzenlenenKitapId, setDuzenlenenKitapId] = React.useState<number | null>(null);

  // API'mizin adresi (dotnet run ile konsolda gördüğünüz adres)
  const API_URL = "http://localhost:5193/api/Kitaplar"; 

  // Component yüklendiğinde (mount edildiğinde) bir kez çalışır.
  React.useEffect(() => {
    // Asenkron veri çekme fonksiyonu
    const verileriCek = async () => {
      try {
        // 1. Backend API'mize GET isteği at
        const response = await fetch(API_URL);
        
        // Hata kontrolü (HTTP 200 OK değilse)
        if (!response.ok) {
          throw new Error(`HTTP hatası! Durum kodu: ${response.status}`);
        }
        
        // 2. Yanıt gövdesini JSON formatında oku
        const veri: Kitap[] = await response.json();
        
        // 3. State'i güncelleyerek Component'in yeniden çizilmesini sağla
        setKitaplar(veri);
        
      } catch (error) {
        // Herhangi bir ağ hatası veya JSON hatasını yakala
        setHata("Veri çekilemedi. API çalışıyor mu? CORS hatası olabilir mi?");
        console.error("Veri Çekme Hatası:", error);

      } finally {
        // İşlem bittiğinde yükleniyor durumunu kapat
        setYukleniyor(false);
      }
    };

    verileriCek(); // Fonksiyonu hemen çağır
  }, [yenileTrigger]); 
  // Artık sadece mount'ta değil, trigger değiştiğinde de çalışır!

  // KitapEkleFormu'ndan çağrılacak yenileme fonksiyonu
  const listeyiYenile = () => {
    // Tetikleyici state'ini artırarak useEffect'i tekrar çalıştırmaya zorla
    setYenileTrigger(prev => prev + 1); 
  };

  const kitabiSil = async (kitapId: number) => {
    // Silme işlemine başlamadan önce kullanıcıdan onay alalım.
    if (!window.confirm(`ID'si ${kitapId} olan kitabı silmek istediğinizden emin misiniz?`)) {
        return; 
    }

    const deleteUrl = `${API_URL}/${kitapId}`; // Rota: /api/Kitaplar/{id}

    try {
        const response = await fetch(deleteUrl, {
            method: 'DELETE', // DELETE metodunu kullanıyoruz
        });

        if (!response.ok) {
            // API'den 204 No Content yanıtı gelmelidir. 404 (NotFound) gelirse hata fırlatılır.
            throw new Error('Silme işlemi başarısız oldu.');
        }

        // Başarılı silme sonrası listeyi yenile.
        // Bu, verilerin veritabanından silindiğini gösterir.
        setYenileTrigger(prev => prev + 1); 

    } catch (error) {
        alert('Silme sırasında hata oluştu: ' + (error as Error).message);
        console.error('Silme Hatası:', error);
    }
};

// Güncelleme işlemi: 
const kitabiGuncelle = async(guncelKitap: Kitap) => {
    const updateUrl = `${API_URL}/${guncelKitap.id}`; 
    // Rota: /api/Kitaplar/{id}

    try {
        const response = await fetch(updateUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(guncelKitap), // Guncellenmiş objeyi gönder
        });

        if(response.status === 400) {
            // Hata kodu 400 (Bad Request) ise
            throw new Error('Gonderilen veride eksik veya hatalı bilgi var');
        }

        if(!response.ok) {
            // Başarısız güncelleme 204 No Content döndürmelidir.
            throw new Error('Güncelleme işlemi başarısız oldu.');
        }

        // Başarılı güncelleme sonrası listeyi yenile.
        setYenileTrigger(prev => prev + 1);
    } catch (error) {
        alert ('Guncelleme sırasında bir hata oluştu: ' + (error as Error).message);
        console.error('Guncelleme Hatası:', error);
    }
};


  // ... if (yukleniyor) ve if (hata) kontrolleri ...
  if (yukleniyor) return <div>Yükleniyor...</div>;
  if (hata) return <div>Hata: {hata}</div>;

  // Kitapların listelenmesi (burası aynı kalır)
  return (
    <div style={{ padding: '20px' }}>
      
      {/* 1. Ekleme Formunu göster */}
      <KitapEkleFormu onKitapEklendi={listeyiYenile} />

      {/* 2. Liste Başlığı */}
      <h1>Kitap Listesi (React)</h1>

      {/* 3. Listeleme */}
      {/* map: JavaScript ile listeyi dönüp her eleman için JSX oluşturur. */}
      {kitaplar.map((kitap) => (
    <div key={kitap.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '15px' }}>
        
        {/* Kontrol: Bu kitap düzenleniyor mu? */}
        {duzenlenenKitapId === kitap.id ? (
            
            // Eğer düzenleniyorsa: Düzenleme Formu Component'i (Aşağıdaki Adım 4'te yazacağız)
            <DuzenlemeFormu 
                kitap={kitap} 
                onGuncelle={kitabiGuncelle}
                onKapat={() => setDuzenlenenKitapId(null)} // Formu kapatma fonksiyonu
            />

        ) : (
            
            // Eğer düzenlenmiyorsa: Normal Kart
            <>
                <h3>{kitap.baslik}</h3>
                <p>Yazar: {kitap.yazar}</p>
                <p>Sayfa: {kitap.sayfaSayisi}</p>

                {/* DÜZENLE BUTONU */}
                <button 
                    onClick={() => setDuzenlenenKitapId(kitap.id)} 
                    style={{ backgroundColor: 'blue', color: 'white', marginRight: '10px' }}
                >
                    Düzenle
                </button>
                
                {/* SİL BUTONU (eski kodunuzdan gelen) */}
                <button 
                    onClick={() => kitabiSil(kitap.id)} 
                    style={{ backgroundColor: 'red', color: 'white' }}
                >
                    Sil
                </button>
            </>
        )}
    </div>
))}
    </div>
  );
};

export default KitapListesi;

