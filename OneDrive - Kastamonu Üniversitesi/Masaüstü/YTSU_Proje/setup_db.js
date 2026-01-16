const sqlite3 = require('sqlite3').verbose();

// Veritabanı dosyasını oluştur (Dosyada SQLite belirtilmişti)
const db = new sqlite3.Database('./ytsu_proje.db');

db.serialize(() => {
    // 1. TARİFLER TABLOSU (Kişiselleştirilmiş deneyim için)
    db.run(`CREATE TABLE IF NOT EXISTS tarifler (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tarif_adi TEXT,
        baz_porsiyon INTEGER,
        aciklama_baslangic TEXT, -- Başlangıç seviyesi için detaylı
        aciklama_orta TEXT,      -- Orta seviye için hızlı
        aciklama_profesyonel TEXT -- Teknik detaylı
    )`);

    // 2. MALZEMELER TABLOSU (Porsiyon algoritması için)
    db.run(`CREATE TABLE IF NOT EXISTS malzemeler (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tarif_id INTEGER,
        malzeme_adi TEXT,
        miktar REAL,
        birim TEXT,
        FOREIGN KEY(tarif_id) REFERENCES tarifler(id)
    )`);

    // 3. KOMPOST REHBERİ TABLOSU (SKH 12 Sürdürülebilirlik için)
    db.run(`CREATE TABLE IF NOT EXISTS kompost_rehberi (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        atik_turu TEXT,
        sinif TEXT, -- Yeşil (Azot) veya Kahverengi (Karbon)
        ipucu TEXT
    )`);

    console.log("Tablolar başarıyla oluşturuldu.");

    // ÖRNEK VERİ EKLEME (Dosyadaki örneklere göre)
    const tarifEkle = db.prepare(`INSERT INTO tarifler (tarif_adi, baz_porsiyon, aciklama_baslangic, aciklama_orta, aciklama_profesyonel) VALUES (?,?,?,?,?)`);
    tarifEkle.run("Domatesli Makarna", 2, "Makarnayı 8-10 dk haşlayın, domatesi rendeleyin...", "Makarnayı haşla, sosla ye.", "Al dente makarna, domates concasse sos ile...");
    tarifEkle.finalize();

    const kompostEkle = db.prepare(`INSERT INTO kompost_rehberi (atik_turu, sinif, ipucu) VALUES (?,?,?)`);
    kompostEkle.run("Domates Kabuğu", "Yeşil Atık", "Yüksek azot içerir, nem dengesini korur.");
    kompostEkle.run("Kuru Yaprak", "Kahverengi Atık", "Karbon kaynağıdır, 1:3 oranında ekleyin.");
    kompostEkle.finalize();

    console.log("Örnek veriler yüklendi.");
});

db.close();