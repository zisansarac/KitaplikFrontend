// src/components/DuzenlemeFormu.tsx
import React from 'react';

// API modelini tekrar tanımla
interface Kitap {
    id: number;
    baslik: string;
    yazar: string;
    sayfaSayisi: number;
}

interface DuzenlemeFormuProps {
    kitap: Kitap;
    onGuncelle: (guncelKitap: Kitap) => void;
    onKapat: () => void;
}

const DuzenlemeFormu: React.FC<DuzenlemeFormuProps> = ({ kitap, onGuncelle, onKapat }) => {
    // Formun başlangıç değerlerini mevcut kitaptan al.
    const [baslik, setBaslik] = React.useState(kitap.baslik);
    const [yazar, setYazar] = React.useState(kitap.yazar);
    const [sayfaSayisi, setSayfaSayisi] = React.useState(kitap.sayfaSayisi.toString());

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const sayfaSayisiInt = parseInt(sayfaSayisi);
        if (isNaN(sayfaSayisiInt)) {
            alert("Sayfa sayısı geçerli bir sayı olmalıdır.");
            return;
        }

        // Güncellenmiş objeyi oluştur
        const guncelKitap: Kitap = {
            ...kitap, // ID'yi ve diğer değişmeyen alanları koru
            baslik: baslik,
            yazar: yazar,
            sayfaSayisi: sayfaSayisiInt,
        };

        // Üst Component'ten gelen güncelleme fonksiyonunu çağır
        onGuncelle(guncelKitap);
        onKapat(); // Formu kapat
    };

    return (
        <form onSubmit={handleSubmit} style={{ border: '1px dotted orange', padding: '10px' }}>
            <h4>Kitabı Düzenle (ID: {kitap.id})</h4>
            <input type="text" value={baslik} onChange={(e) => setBaslik(e.target.value)} style={{ margin: '5px' }} />
            <input type="text" value={yazar} onChange={(e) => setYazar(e.target.value)} style={{ margin: '5px' }} />
            <input type="number" value={sayfaSayisi} onChange={(e) => setSayfaSayisi(e.target.value)} style={{ margin: '5px' }} />
            
            <br />
            <button type="submit" style={{ backgroundColor: 'green', color: 'white', margin: '5px' }}>Kaydet</button>
            <button type="button" onClick={onKapat} style={{ margin: '5px' }}>İptal</button>
        </form>
    );
};

export default DuzenlemeFormu;