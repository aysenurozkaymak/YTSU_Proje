const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors'); // Mobil bağlantı hatalarını önlemek için eklendi

const app = express();
const port = 3000;

// --- MIDDLEWARE ---
app.use(cors());
app.use(bodyParser.json());

// --- VERİTABANI BAĞLANTISI ---
const db = new sqlite3.Database('./ytsu_proje.db', (err) => {
    if (err) console.error("Veritabanı hatası:", err.message);
    else console.log("YTSU SQLite Veritabanı Aktif.");
});

// --- YARDIMCI ALGORİTMALAR (Özgün Değer) ---

/**
 * Porsiyonlama Algoritması: Malzemeleri hedef kişi sayısına göre matematiksel olarak oranlar.
 */
const porsiyonla = (malzemeler, baz, hedef) => {
    const oran = hedef / baz;
    return malzemeler.map(m => ({
        malzeme_adi: m.malzeme_adi,
        miktar: (m.miktar * oran).toFixed(2),
        birim: m.birim
    }));
};

/**
 * Tasarruf Hesaplayıcı: Yapılan yemek başına önlenen gıda atığını simüle eder.
 */
let toplamTasarrufKg = 0;

// --- ENDPOINT'LER (API UÇ NOKTALARI) ---

// 1. Tüm Tariflerin Kısa Listesi (Ana Ekran İçin)
app.get('/tarifler', (req, res) => {
    db.all("SELECT id, tarif_adi, baz_porsiyon FROM tarifler", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 2. Detaylı Tarif ve Porsiyon Hesaplama
app.get('/tarif/:id', (req, res) => {
    const { id } = req.params;
    const { kisi, seviye } = req.query;

    db.get("SELECT * FROM tarifler WHERE id = ?", [id], (err, tarif) => {
        if (!tarif) return res.status(404).json({ error: "Tarif bulunamadı." });

        db.all("SELECT * FROM malzemeler WHERE tarif_id = ?", [id], (err, malzemeler) => {
            if (err) return res.status(500).json({ error: err.message });

            const hedefKisi = parseInt(kisi) || tarif.baz_porsiyon;
            const hesaplanmisMalzemeler = porsiyonla(malzemeler, tarif.baz_porsiyon, hedefKisi);

            // Seviye Bazlı Açıklama Seçimi
            let nasilYapilir = tarif.aciklama_orta;
            if (seviye === 'baslangic') nasilYapilir = tarif.aciklama_baslangic;
            if (seviye === 'profesyonel') nasilYapilir = tarif.aciklama_profesyonel;

            res.json({
                id: tarif.id,
                isim: tarif.tarif_adi,
                kisi_sayisi: hedefKisi,
                seviye: seviye || 'orta',
                malzemeler: hesaplanmisMalzemeler,
                nasil_yapilir: nasilYapilir,
                kompost_bilgisi: tarif.kompost_rehberi || "Mutfak atıklarını kompost kutusuna eklemeyi unutmayın!"
            });
        });
    });
});

// 3. Akıllı Chatbot ve Kompost Asistanı
app.post('/api/chatbot', (req, res) => {
    const { mesaj } = req.body;
    if (!mesaj) return res.status(400).json({ error: "Mesaj boş olamaz." });
    
    const soru = mesaj.toLowerCase();
    let cevap = "Harika bir soru! Bu konuda öğrenmeye devam ediyorum ama şimdilik mutfak atıklarını komposta dönüştürmeni önerebilirim.";

    if (soru.includes("kompost") || soru.includes("atık")) {
        cevap = "YTSU Kuralı: 1 birim yeşil (mutfak atığı) için 3 birim kahverengi (kuru yaprak, karton) eklemelisin.";
    } else if (soru.includes("domates")) {
        cevap = "Domates kabukları kompost için harika bir azot kaynağıdır. Çöpe değil, komposta!";
    } else if (soru.includes("yumurta")) {
        cevap = "Yumurta kabuklarını ezerek komposta eklersen kalsiyum oranını artırırsın.";
    }

    res.json({
        cevap: cevap,
        bot_adi: "YTSU Asistan",
        zaman: new Date().toLocaleTimeString()
    });
});

// 4. Tasarruf Kaydı (Sürdürülebilirlik Takibi)
app.post('/api/tasarruf-kaydet', (req, res) => {
    const { kisi } = req.body;
    const kazanilan = (parseInt(kisi) * 0.15).toFixed(2); // Kişi başı 150gr atık tasarrufu varsayımı
    toplamTasarrufKg += parseFloat(kazanilan);

    res.json({
        toplam: toplamTasarrufKg.toFixed(2),
        mesaj: `Bu yemekle ${kazanilan} kg gıdayı israftan kurtardın!`,
        puan: Math.floor(toplamTasarrufKg * 10)
    });
});

// --- SUNUCU BAŞLATMA ---
app.listen(port, () => {
    console.log(`------------------------------------------`);
    console.log(`🚀 YTSU Backend Sunucusu Hazır!`);
    console.log(`📍 Port: ${port}`);
    console.log(`📱 Emülatör: http://10.0.2.2:${port}`);
    console.log(`------------------------------------------`);
});