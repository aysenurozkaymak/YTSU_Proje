import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, FlatList, Alert } from 'react-native';

export default function App() {
  const [mesaj, setMesaj] = useState('');
  const [cevap, setCevap] = useState('Merhaba! Ben YTSU Asistan. Bugün ne pişiriyoruz?');
  const [tarifler, setTarifler] = useState([]);
  const [seciliTarif, setSeciliTarif] = useState(null);
  const [kompostModu, setKompostModu] = useState(false);
  const [toplamTasarruf, setToplamTasarruf] = useState(0);
  
  const [kisiSayisi, setKisiSayisi] = useState('2');
  const [seviye, setSeviye] = useState('baslangic');

  const API_URL = 'http://10.0.2.2:3000';

  useEffect(() => {
    fetchTarifler();
  }, []);

  const fetchTarifler = () => {
    fetch(`${API_URL}/tarifler`)
      .then(res => res.json())
      .then(data => setTarifler(data))
      .catch(err => console.log("Hata: ", err));
  };

  const tarifDetayGetir = async (id) => {
    try {
      const res = await fetch(`${API_URL}/tarif/${id}?kisi=${kisiSayisi}&seviye=${seviye}`);
      const data = await res.json();
      setSeciliTarif(data);
    } catch (err) {
      Alert.alert("Hata", "Tarif detayları sunucudan alınamadı.");
    }
  };

  const botlaKonus = async () => {
    if (!mesaj) return;
    try {
      const response = await fetch(`${API_URL}/api/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: mesaj }),
      });
      const data = await response.json();
      setCevap(data.cevap);
      setMesaj('');
    } catch (error) {
      setCevap("Bot şu an çevrimdışı...");
    }
  };

  const tasarrufKaydet = async () => {
    try {
      const response = await fetch(`${API_URL}/api/tasarruf-kaydet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kisi: kisiSayisi }),
      });
      const data = await response.json();
      setToplamTasarruf(data.toplam);
      Alert.alert("Tebrikler!", data.mesaj);
    } catch (error) {
      console.log("Tasarruf kaydedilemedi.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>YTSU MUTFAK</Text>
        <View style={styles.tasarrufBadge}>
          <Text style={styles.tasarrufText}>🌍 Kurtarılan: {toplamTasarruf} kg</Text>
        </View>
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity 
          style={[styles.navBtn, !kompostModu && styles.activeNav]} 
          onPress={() => {setKompostModu(false); setSeciliTarif(null);}}>
          <Text style={styles.navBtnText}>TARİFLER</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, kompostModu && styles.activeNav]} 
          onPress={() => setKompostModu(true)}>
          <Text style={styles.navBtnText}>KOMPOST</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentArea}>
        {kompostModu ? (
          <ScrollView style={styles.section}>
            <Text style={styles.subTitle}>Sürdürülebilirlik Rehberi</Text>
            <Text style={styles.infoText}>• Yeşil Atık: Sebze meyve kabukları (Azot kaynağı)</Text>
            <Text style={styles.infoText}>• Kahverengi Atık: Dal, kağıt, karton (Karbon kaynağı)</Text>
            <Text style={styles.infoText}>• Oran: 1 Birim Yeşil / 3 Birim Kahverengi</Text>
          </ScrollView>
        ) : !seciliTarif ? (
          <FlatList
            data={tarifler}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.tarifKart} onPress={() => tarifDetayGetir(item.id)}>
                <Text style={styles.tarifAd}>{item.tarif_adi}</Text>
                <Text style={styles.tarifOk}>İncele →</Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <ScrollView>
            <TouchableOpacity onPress={() => setSeciliTarif(null)}>
              <Text style={styles.backBtn}>← Geri Dön</Text>
            </TouchableOpacity>
            <Text style={styles.detayBaslik}>{seciliTarif.isim}</Text>
            <View style={styles.badgeRow}>
              <Text style={styles.badge}>{seciliTarif.kisi_sayisi || '2'} Kişilik</Text>
              {/* Hatanın düzeltildiği yer: Veri varsa büyük harf yap, yoksa boş bırak */}
              <Text style={styles.badge}>{seciliTarif.seviye ? seciliTarif.seviye.toUpperCase() : 'SEVİYE'}</Text>
            </View>
            
            <Text style={styles.label}>Malzemeler:</Text>
            {seciliTarif.malzemeler && seciliTarif.malzemeler.map((m, i) => (
              <Text key={i} style={styles.item}>• {m.miktar} {m.birim} {m.malzeme_adi}</Text>
            ))}
            
            <Text style={styles.label}>Hazırlanış:</Text>
            <Text style={styles.description}>{seciliTarif.nasil_yapilir}</Text>

            <TouchableOpacity style={styles.doneBtn} onPress={tasarrufKaydet}>
              <Text style={styles.doneBtnText}>BU YEMEĞİ YAPTIM ✅</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>

      <View style={styles.chatSection}>
        <Text style={styles.botText}>{cevap}</Text>
        <View style={styles.inputRow}>
          <TextInput 
            style={styles.input} 
            placeholder="Asistana sor..." 
            value={mesaj} 
            onChangeText={setMesaj} 
          />
          <TouchableOpacity style={styles.sendBtn} onPress={botlaKonus}>
            <Text style={styles.sendBtnText}>SOR</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20, paddingTop: 40 },
  headerContainer: { alignItems: 'center', marginBottom: 15 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#2e7d32' },
  tasarrufBadge: { backgroundColor: '#e8f5e9', padding: 5, borderRadius: 15, marginTop: 5 },
  tasarrufText: { color: '#2e7d32', fontWeight: 'bold', fontSize: 12 },
  navRow: { flexDirection: 'row', marginBottom: 15 },
  navBtn: { flex: 1, padding: 10, backgroundColor: '#ccc', borderRadius: 8, marginHorizontal: 5, alignItems: 'center' },
  activeNav: { backgroundColor: '#4caf50' },
  navBtnText: { color: '#fff', fontWeight: 'bold' },
  contentArea: { flex: 1 },
  subTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  infoText: { fontSize: 14, marginBottom: 8, color: '#444' },
  tarifKart: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', elevation: 2 },
  tarifAd: { fontSize: 16, fontWeight: 'bold' },
  tarifOk: { color: '#4caf50' },
  detayBaslik: { fontSize: 20, fontWeight: 'bold', color: '#1b5e20' },
  badgeRow: { flexDirection: 'row', marginVertical: 5 },
  badge: { backgroundColor: '#c8e6c9', padding: 4, borderRadius: 5, marginRight: 5, fontSize: 12 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15 },
  item: { fontSize: 14, marginVertical: 2 },
  description: { fontSize: 14, color: '#333', lineHeight: 20, marginTop: 5 },
  backBtn: { color: '#666', marginBottom: 5 },
  doneBtn: { backgroundColor: '#2e7d32', padding: 15, borderRadius: 10, marginTop: 20, alignItems: 'center' },
  doneBtnText: { color: '#fff', fontWeight: 'bold' },
  chatSection: { borderTopWidth: 1, borderColor: '#eee', paddingTop: 10 },
  botText: { fontStyle: 'italic', color: '#555', marginBottom: 5, fontSize: 13 },
  inputRow: { flexDirection: 'row' },
  input: { flex: 1, height: 40, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 10, backgroundColor: '#fff' },
  sendBtn: { backgroundColor: '#2e7d32', padding: 10, marginLeft: 5, borderRadius: 8, justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontWeight: 'bold' }
});