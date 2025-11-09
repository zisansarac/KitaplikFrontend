import React from 'react';
import KitapEkleFormu from './KitapEkleFormu';
import DuzenlemeFormu from './DuzenlemeFormu';
import { useAuth } from '../AuthContext'; // Token ve kimlik durumu için

// API'den gelecek Kitap verisinin tipini TypeScript ile tanımlıyoruz.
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
    const [yenileTrigger, setYenileTrigger] = React.useState(0);
    const [duzenlenenKitapId, setDuzenlenenKitapId] = React.useState<number | null>(null);

    // KULLANICI VE TOKEN BİLGİLERİNİ ÇEKME
    const { token, isAuthenticated } = useAuth();

    const API_URL = "http://localhost:5193/api/Kitaplar"; 

    // YARDIMCI FONKSİYON: Yetkili istekler için Header'ı oluşturur.
    const getAuthHeaders = (contentType: boolean = true): Record<string, string> => {
        const headers: Record<string, string> = {};
        
        if (contentType) {
            headers['Content-Type'] = 'application/json';
        }
        
        // Eğer token varsa, Bearer şemasını ekle
        if (token) {
            headers['Authorization'] = `Bearer ${token}`; 
        }
        return headers;
    };

    // Component yüklendiğinde ve yenileTrigger değiştiğinde çalışır.
    React.useEffect(() => {
        const verileriCek = async () => {
            try {
                // GET isteği yetkisiz olduğu için sadece bu şekilde yeterlidir.
                const response = await fetch(API_URL); 
                
                if (!response.ok) {
                    throw new Error(`HTTP hatası! Durum kodu: ${response.status}`);
                }
                
                const veri: Kitap[] = await response.json();
                setKitaplar(veri);
                
            } catch (error) {
                setHata("Veri çekilemedi. API çalışıyor mu? CORS hatası olabilir mi?");
                console.error("Veri Çekme Hatası:", error);

            } finally {
                setYukleniyor(false);
            }
        };

        verileriCek(); 
    }, [yenileTrigger]); 

    // Yeni kitap eklendiğinde listeyi yenileme fonksiyonu
    const listeyiYenile = () => {
        setYenileTrigger(prev => prev + 1); 
    };

    // -------------------------------------------------------------------
    // DELETE İşlemi (Yetkili)
    // -------------------------------------------------------------------
    const kitabiSil = async (kitapId: number) => {
        // GÜVENLİK KONTROLÜ: Giriş yapmamışsa engelle
        if (!isAuthenticated) {
             alert('Silme işlemi için giriş yapmalısınız!');
             return; 
        }
        
        if (!window.confirm(`ID'si ${kitapId} olan kitabı silmek istediğinizden emin misiniz?`)) {
            return; 
        }

        const deleteUrl = `${API_URL}/${kitapId}`; 

        try {
            const response = await fetch(deleteUrl, {
                method: 'DELETE',
                headers: getAuthHeaders(false), // DELETE body göndermez, sadece yetki başlığı yeterli
            });
            
            if (response.status === 401 || response.status === 403) {
                throw new Error('Yetkiniz yok. Lütfen doğru hesapla giriş yapın.');
            }

            if (!response.ok) {
                throw new Error('Silme işlemi başarısız oldu.');
            }
            
            setYenileTrigger(prev => prev + 1); 

        } catch (error) {
            alert('Silme sırasında hata oluştu: ' + (error as Error).message);
            console.error('Silme Hatası:', error);
        }
    };

    // -------------------------------------------------------------------
    // PUT İşlemi (Yetkili)
    // -------------------------------------------------------------------
    const kitabiGuncelle = async(guncelKitap: Kitap) => {
        // GÜVENLİK KONTROLÜ: Giriş yapmamışsa engelle
        if (!isAuthenticated) {
            alert('Güncelleme işlemi için giriş yapmalısınız!');
            return; 
        }

        const updateUrl = `${API_URL}/${guncelKitap.id}`; 
        
        try {
            const response = await fetch(updateUrl, {
                method: 'PUT',
                headers: getAuthHeaders(), // Hem Content-Type hem Authorization gönderilir
                body: JSON.stringify(guncelKitap), 
            });

            if (response.status === 401 || response.status === 403) {
                 throw new Error('Yetkiniz yok. Lütfen doğru hesapla giriş yapın.');
            }

            if(!response.ok) {
                throw new Error('Güncelleme işlemi başarısız oldu.');
            }
            
            // Başarılı güncelleme sonrası formu kapat ve listeyi yenile
            setDuzenlenenKitapId(null); 
            setYenileTrigger(prev => prev + 1);
        } catch (error) {
            alert ('Güncelleme sırasında bir hata oluştu: ' + (error as Error).message);
            console.error('Güncelleme Hatası:', error);
        }
    };


    if (yukleniyor) return <div>Yükleniyor...</div>;
    if (hata) return <div>Hata: {hata}</div>;

    // ... (JSX kısmı, düzenleme ve silme butonları burada) ...
    return (
        <div style={{ padding: '20px' }}>
            
            {/* Ekleme formu sadece giriş yapıldıysa gösterilmeli */}
            {isAuthenticated && <KitapEkleFormu onKitapEklendi={listeyiYenile} />}

            <h1>Kitap Listesi</h1>
            
            {kitaplar.map((kitap) => (
                <div key={kitap.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '15px' }}>
                    
                    {/* Kitaplar üzerinde düzenleme/silme butonları sadece yetki varsa görünür */}
                    {duzenlenenKitapId === kitap.id ? (
                        <DuzenlemeFormu 
                            kitap={kitap} 
                            onGuncelle={kitabiGuncelle}
                            onKapat={() => setDuzenlenenKitapId(null)} 
                        />
                    ) : (
                        <>
                            <h3>{kitap.baslik}</h3>
                            <p>Yazar: {kitap.yazar}</p>
                            <p>Sayfa: {kitap.sayfaSayisi}</p>

                            {/* Giriş yapıldıysa butonları göster */}
                            {isAuthenticated && (
                                <>
                                    <button 
                                        onClick={() => setDuzenlenenKitapId(kitap.id)} 
                                        style={{ backgroundColor: 'blue', color: 'white', marginRight: '10px' }}
                                    >
                                        Düzenle
                                    </button>
                                    <button 
                                        onClick={() => kitabiSil(kitap.id)} 
                                        style={{ backgroundColor: 'red', color: 'white' }}
                                    >
                                        Sil
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>
            ))}
        </div>
    );
};

export default KitapListesi;