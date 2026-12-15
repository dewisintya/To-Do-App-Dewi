import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KUNCI = 'ruang-teduh-data-v1';
const WARNA = {
  cream: '#FAF6F0',
  beige: '#E6D5C3',
  sand: '#D8C3A5',
  caramel: '#A47551',
  espresso: '#4A3525',
  muted: '#8D7866',
  line: '#E9DED2',
  white: '#FFFCF8',
  green: '#71816A',
};

const VIBE = {
  Fokus: 'Satu hal dalam satu waktu. Kamu sedang membangun sesuatu yang berarti.',
  Santai: 'Tak perlu terburu-buru. Ritmemu sendiri sudah cukup baik.',
  'Pelan-pelan': 'Langkah kecil tetap langkah maju. Ambil jeda jika perlu.',
};

const DURASI = [
  { label: '10m', menit: 10 },
  { label: '30m', menit: 30 },
  { label: '1j', menit: 60 },
];

function formatWaktu(menit) {
  const jam = Math.floor(menit / 60);
  const sisaMenit = menit % 60;
  if (jam && sisaMenit) return `${jam}j ${sisaMenit}m`;
  if (jam) return `${jam}j`;
  return `${sisaMenit}m`;
}

function formatTanggal(timestamp) {
  return new Date(timestamp).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [judulBaru, setJudulBaru] = useState('');
  const [catatanBaru, setCatatanBaru] = useState('');
  const [durasiBaru, setDurasiBaru] = useState(null);
  const [tugas, setTugas] = useState([]);
  const [vibe, setVibe] = useState('Fokus');
  const [gentle, setGentle] = useState(false);
  const [filter, setFilter] = useState('Semua');
  const [riwayatTerbuka, setRiwayatTerbuka] = useState(false);
  const [siap, setSiap] = useState(false);
  const [editId, setEditId] = useState(null);
  const [judulEdit, setJudulEdit] = useState('');
  const [undoData, setUndoData] = useState(null);

  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) {
          const tersimpan = JSON.parse(data);
          setTugas(Array.isArray(tersimpan.tugas) ? tersimpan.tugas : []);
          setVibe(tersimpan.vibe || 'Fokus');
          setGentle(Boolean(tersimpan.gentle));
        } else {
          const lama = await AsyncStorage.getItem('daftar-tugas');
          if (lama) setTugas(JSON.parse(lama));
        }
      } catch (e) {
        console.log('Gagal memuat data', e);
      } finally {
        setSiap(true);
      }
    }
    muat();
  }, []);

  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify({ tugas, vibe, gentle })).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, vibe, gentle, siap]);

  useEffect(() => {
    if (!undoData) return undefined;
    const timer = setTimeout(() => setUndoData(null), 6500);
    return () => clearTimeout(timer);
  }, [undoData]);

  function tambah() {
    const bersih = judulBaru.trim();
    if (bersih === '') return;
    const baru = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      judul: bersih,
      catatan: catatanBaru.trim(),
      durasi: durasiBaru,
      selesai: false,
      prioritas: false,
      selesaiPada: null,
    };
    setTugas((sebelumnya) => [baru, ...sebelumnya]);
    setJudulBaru('');
    setCatatanBaru('');
    setDurasiBaru(null);
  }

  function centang(id) {
    setTugas((sebelumnya) => sebelumnya.map((t) => {
      if (t.id !== id) return t;
      const selesai = !t.selesai;
      return { ...t, selesai, prioritas: selesai ? false : t.prioritas, selesaiPada: selesai ? Date.now() : null };
    }));
  }

  function konfirmasiHapus(item) {
    Alert.alert('Hapus tugas ini?', 'Tugas ini akan dipindahkan dari daftar harianmu.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => {
        setTugas((sebelumnya) => sebelumnya.filter((t) => t.id !== item.id));
        setUndoData({ items: [item], message: 'Tugas dihapus' });
      } },
    ]);
  }

  function hapusSelesai() {
    const selesai = tugas.filter((t) => t.selesai);
    if (!selesai.length) return;
    Alert.alert('Rapikan yang sudah tuntas?', `${selesai.length} tugas selesai akan dipindahkan dari daftar.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus yang selesai', style: 'destructive', onPress: () => {
        setTugas((sebelumnya) => sebelumnya.filter((t) => !t.selesai));
        setUndoData({ items: selesai, message: `${selesai.length} tugas tuntas dihapus` });
      } },
    ]);
  }

  function urungkan() {
    if (!undoData) return;
    setTugas((sebelumnya) => {
      const idAda = new Set(sebelumnya.map((t) => t.id));
      const pulihkan = undoData.items.filter((t) => !idAda.has(t.id));
      return [...pulihkan, ...sebelumnya];
    });
    setUndoData(null);
  }

  function ubahPrioritas(item) {
    if (item.selesai) return;
    if (!item.prioritas && tugas.filter((t) => t.prioritas && !t.selesai).length >= 3) {
      Alert.alert('Top 3 sudah penuh', 'Selesaikan atau lepaskan satu bookmark dulu, lalu pilih prioritas berikutnya.');
      return;
    }
    setTugas((sebelumnya) => sebelumnya.map((t) => t.id === item.id ? { ...t, prioritas: !t.prioritas } : t));
  }

  function mulaiEdit(item) {
    setEditId(item.id);
    setJudulEdit(item.judul);
  }

  function simpanEdit() {
    const bersih = judulEdit.trim();
    if (!bersih) return;
    setTugas((sebelumnya) => sebelumnya.map((t) => t.id === editId ? { ...t, judul: bersih } : t));
    setEditId(null);
  }

  const hariIni = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const aktif = tugas.filter((t) => !t.selesai);
  const selesai = tugas.filter((t) => t.selesai).sort((a, b) => (b.selesaiPada || 0) - (a.selesaiPada || 0));
  const top3 = aktif.filter((t) => t.prioritas).length;
  const persentase = tugas.length ? Math.round((selesai.length / tugas.length) * 100) : 0;
  const menitTersisa = aktif.reduce((total, item) => total + (item.durasi || 0), 0);
  const filterTugas = useMemo(() => tugas.filter((item) => {
    if (filter === 'Belum selesai') return !item.selesai;
    if (filter === 'Selesai') return item.selesai;
    return true;
  }), [filter, tugas]);
  const labelStatus = gentle
    ? { 'Belum selesai': 'Menunggu giliran', Selesai: 'Sudah tuntas' }
    : { 'Belum selesai': 'Belum selesai', Selesai: 'Selesai' };

  function renderTugas(item) {
    const warnaBookmark = item.selesai ? WARNA.green : item.prioritas ? WARNA.caramel : WARNA.beige;
    return (
      <View key={item.id} style={styles.kartuTugas}>
        <View style={[styles.bookmark, { backgroundColor: warnaBookmark }]} />
        <TouchableOpacity style={[styles.centang, item.selesai && styles.centangTerpilih]} onPress={() => centang(item.id)} accessibilityLabel={item.selesai ? 'Tandai belum selesai' : 'Tandai selesai'}>
          <Text style={[styles.centangTeks, item.selesai && styles.centangAktif]}>{item.selesai ? '✓' : ''}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.isiTugas} onLongPress={() => mulaiEdit(item)} delayLongPress={350} activeOpacity={0.75}>
          <Text style={[styles.judulTugas, item.selesai && styles.judulTuntas]}>{item.judul}</Text>
          {!!item.catatan && <Text style={styles.catatan}>{item.catatan}</Text>}
          <View style={styles.metaTugas}>
            <Text style={[styles.statusTugas, item.selesai && styles.statusTuntas]}>{item.selesai ? labelStatus.Selesai : labelStatus['Belum selesai']}</Text>
            {!!item.durasi && <Text style={styles.tagDurasi}>◷ {DURASI.find((d) => d.menit === item.durasi)?.label || `${item.durasi}m`}</Text>}
            {item.selesai && item.selesaiPada && <Text style={styles.waktuSelesai}>{formatTanggal(item.selesaiPada)}</Text>}
          </View>
          <Text style={styles.petunjukEdit}>Tekan lama untuk mengedit</Text>
        </TouchableOpacity>
        <View style={styles.aksiTugas}>
          <TouchableOpacity onPress={() => ubahPrioritas(item)} style={styles.bookmarkButton} accessibilityLabel={item.prioritas ? 'Lepas prioritas' : 'Jadikan prioritas'}>
            <Text style={[styles.bookmarkIkon, item.prioritas && styles.bookmarkDipilih]}>{item.prioritas ? '♥' : '♡'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => konfirmasiHapus(item)} style={styles.hapusButton} accessibilityLabel="Hapus tugas">
            <Text style={styles.hapusIkon}>×</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.konten} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.headerAtas}>
            <View style={styles.logoKecil}><Text style={styles.logoTeks}>rt.</Text></View>
            <Text style={styles.tanggal}>{hariIni}</Text>
          </View>
          <Text style={styles.eyebrow}>RUANG KECIL UNTUK HARI INI</Text>
          <Text style={styles.judul}>Ruang{'\n'}Teduh<Text style={styles.titik}>.</Text></Text>
          <Text style={styles.subjudul}>{VIBE[vibe]}</Text>

          <View style={styles.vibeBaris}>
            <Text style={styles.labelKecil}>VIBE HARI INI</Text>
            <View style={styles.pilVibe}>
              {Object.keys(VIBE).map((nama) => (
                <TouchableOpacity key={nama} style={[styles.pilVibeItem, vibe === nama && styles.pilVibeAktif]} onPress={() => setVibe(nama)}>
                  <Text style={[styles.pilVibeTeks, vibe === nama && styles.pilVibeTeksAktif]}>{nama}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressAtas}>
              <View>
                <Text style={styles.progressJudul}>Ritme hari ini</Text>
                <Text style={styles.progressInfo}>{selesai.length} dari {tugas.length} tugas sudah tuntas</Text>
              </View>
              <Text style={styles.persen}>{persentase}%</Text>
            </View>
            <View style={styles.progressLatar}><View style={[styles.progressIsi, { width: `${persentase}%` }]} /></View>
            {tugas.length > 0 && aktif.length === 0 && <Text style={styles.apresiasi}>Semua selesai. Semoga ada ruang untuk bernapas juga. ✨</Text>}
            <View style={styles.progressBawah}>
              <Text style={styles.infoRingkas}>{aktif.length} {gentle ? 'menunggu giliran' : 'tersisa'}</Text>
              <Text style={styles.infoRingkas}>◷ {menitTersisa ? `${formatWaktu(menitTersisa)} estimasi` : 'atur waktumu'}</Text>
            </View>
          </View>

          <View style={styles.modeBaris}>
            <View style={styles.modeSalin}>
              <Text style={styles.modeIkon}>☼</Text>
              <View><Text style={styles.modeJudul}>Hari Tenang</Text><Text style={styles.modeInfo}>Bahasa yang lebih lembut</Text></View>
            </View>
            <TouchableOpacity onPress={() => setGentle((aktifSekarang) => !aktifSekarang)} style={[styles.switch, gentle && styles.switchAktif]} accessibilityRole="switch" accessibilityState={{ checked: gentle }}>
              <View style={[styles.switchBulat, gentle && styles.switchBulatAktif]} />
            </TouchableOpacity>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.labelKecil}>TULIS SATU HAL</Text>
            <TextInput style={styles.inputJudul} value={judulBaru} onChangeText={setJudulBaru} placeholder="Apa yang ingin kamu bereskan?" placeholderTextColor="#B4A292" returnKeyType="done" onSubmitEditing={tambah} />
            <TextInput style={styles.inputCatatan} value={catatanBaru} onChangeText={setCatatanBaru} placeholder="Catatan kecil (opsional, satu baris)" placeholderTextColor="#B4A292" maxLength={70} returnKeyType="done" />
            <View style={styles.formBawah}>
              <View style={styles.durasiPilihan}>
                {DURASI.map((item) => <TouchableOpacity key={item.label} style={[styles.durasiPill, durasiBaru === item.menit && styles.durasiDipilih]} onPress={() => setDurasiBaru(durasiBaru === item.menit ? null : item.menit)}><Text style={[styles.durasiTeks, durasiBaru === item.menit && styles.durasiTeksDipilih]}>{item.label}</Text></TouchableOpacity>)}
              </View>
              <TouchableOpacity style={styles.tombolTambah} onPress={tambah}><Text style={styles.teksTambah}>Tambah <Text style={styles.plus}>＋</Text></Text></TouchableOpacity>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <View><Text style={styles.sectionEyebrow}>DAFTAR HARIAN</Text><Text style={styles.sectionJudul}>Pelan, tapi jalan</Text></View>
            <View style={styles.top3Badge}><Text style={styles.top3Ikon}>♥</Text><Text style={styles.top3Teks}>TOP 3  {top3}/3</Text></View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBaris}>
            {['Semua', 'Belum selesai', 'Selesai'].map((nama) => {
              const label = nama === 'Semua' ? 'Semua' : labelStatus[nama];
              return <TouchableOpacity key={nama} onPress={() => setFilter(nama)} style={[styles.filterPill, filter === nama && styles.filterAktif]}><Text style={[styles.filterTeks, filter === nama && styles.filterTeksAktif]}>{label}</Text></TouchableOpacity>;
            })}
          </ScrollView>

          <View style={styles.daftar}>
            {filterTugas.length ? filterTugas.map(renderTugas) : (
              <View style={styles.kosongCard}><Text style={styles.kosongIkon}>✿</Text><Text style={styles.kosongJudul}>{filter === 'Semua' ? 'Mulai dari satu hal kecil' : 'Belum ada tugas di sini'}</Text><Text style={styles.kosongTeks}>Tidak perlu menyelesaikan semuanya sekaligus.</Text></View>
            )}
          </View>

          <View style={styles.riwayatHeader}>
            <View><Text style={styles.sectionEyebrow}>JEJAK KECILMU</Text><Text style={styles.riwayatJudul}>Riwayat tuntas <Text style={styles.jumlahRiwayat}>· {selesai.length}</Text></Text></View>
            <TouchableOpacity style={styles.lihatRiwayat} onPress={() => setRiwayatTerbuka((terbuka) => !terbuka)}><Text style={styles.lihatRiwayatTeks}>{riwayatTerbuka ? 'Tutup −' : 'Lihat ＋'}</Text></TouchableOpacity>
          </View>
          {riwayatTerbuka && (selesai.length ? selesai.map(renderTugas) : <Text style={styles.riwayatKosong}>Tugas yang selesai akan tersimpan di sini.</Text>)}

          <TouchableOpacity style={[styles.hapusSelesai, !selesai.length && styles.hapusSelesaiNonaktif]} onPress={hapusSelesai} disabled={!selesai.length}>
            <Text style={[styles.hapusSelesaiTeks, !selesai.length && styles.hapusSelesaiTeksNonaktif]}>⌫  Hapus yang selesai</Text>
          </TouchableOpacity>

          <View style={styles.penutup}><View style={styles.garisPenutup} /><Text style={styles.penutupTeks}>Hari yang baik bukan yang sempurna, melainkan yang dijalani dengan lembut.</Text><Text style={styles.penutupOrnamen}>✳</Text></View>
        </ScrollView>
      </KeyboardAvoidingView>

      {!!undoData && <View style={styles.undoBar}><Text style={styles.undoPesan}>{undoData.message}</Text><TouchableOpacity onPress={urungkan}><Text style={styles.undoTombol}>Urungkan</Text></TouchableOpacity><TouchableOpacity onPress={() => setUndoData(null)}><Text style={styles.undoTutup}>×</Text></TouchableOpacity></View>}

      <Modal visible={editId !== null} transparent animationType="fade" onRequestClose={() => setEditId(null)}>
        <View style={styles.modalLatar}><View style={styles.modalKartu}><Text style={styles.modalEyebrow}>SEDIKIT PENYESUAIAN</Text><Text style={styles.modalJudul}>Ubah judul tugas</Text><TextInput style={styles.modalInput} value={judulEdit} onChangeText={setJudulEdit} autoFocus selectTextOnFocus returnKeyType="done" onSubmitEditing={simpanEdit} /><View style={styles.modalAksi}><TouchableOpacity onPress={() => setEditId(null)} style={styles.modalBatal}><Text style={styles.modalBatalTeks}>Batal</Text></TouchableOpacity><TouchableOpacity onPress={simpanEdit} style={styles.modalSimpan}><Text style={styles.modalSimpanTeks}>Simpan</Text></TouchableOpacity></View></View></View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WARNA.cream },
  flex: { flex: 1 },
  konten: { paddingHorizontal: 22, paddingTop: Platform.OS === 'ios' ? 62 : 42, paddingBottom: 48 },
  headerAtas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 27 },
  logoKecil: { width: 38, height: 38, borderRadius: 19, backgroundColor: WARNA.espresso, alignItems: 'center', justifyContent: 'center' },
  logoTeks: { color: WARNA.cream, fontSize: 16, fontWeight: '700', letterSpacing: -1 },
  tanggal: { color: WARNA.muted, fontSize: 12, textTransform: 'capitalize', letterSpacing: 0.3 },
  eyebrow: { color: WARNA.caramel, fontSize: 10, fontWeight: '700', letterSpacing: 2.2, marginBottom: 8 },
  judul: { color: WARNA.espresso, fontSize: 49, lineHeight: 50, fontWeight: '700', letterSpacing: -2.2 },
  titik: { color: WARNA.caramel },
  subjudul: { color: WARNA.muted, fontSize: 14, lineHeight: 21, marginTop: 12, maxWidth: 310 },
  vibeBaris: { marginTop: 26, marginBottom: 19 },
  labelKecil: { color: WARNA.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1.7 },
  pilVibe: { flexDirection: 'row', backgroundColor: '#F0E8DE', borderRadius: 14, padding: 4, marginTop: 10 },
  pilVibeItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 11 },
  pilVibeAktif: { backgroundColor: WARNA.espresso },
  pilVibeTeks: { color: WARNA.muted, fontSize: 11, fontWeight: '600' },
  pilVibeTeksAktif: { color: WARNA.cream },
  progressCard: { backgroundColor: WARNA.espresso, borderRadius: 20, padding: 19, marginBottom: 15 },
  progressAtas: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressJudul: { color: WARNA.cream, fontSize: 15, fontWeight: '600' },
  progressInfo: { color: '#C9B6A4', fontSize: 11, marginTop: 4 },
  persen: { color: '#E8C9A9', fontSize: 24, fontWeight: '600' },
  progressLatar: { height: 6, backgroundColor: '#695342', borderRadius: 4, marginTop: 17, overflow: 'hidden' },
  progressIsi: { height: 6, backgroundColor: '#D9B18D', borderRadius: 4 },
  progressBawah: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  infoRingkas: { color: '#D0BBA7', fontSize: 10 },
  apresiasi: { color: '#F2D8B9', fontSize: 11, marginTop: 12, lineHeight: 16 },
  modeBaris: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: WARNA.line, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 20, backgroundColor: '#FCF9F5' },
  modeSalin: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  modeIkon: { color: WARNA.caramel, fontSize: 20 },
  modeJudul: { color: WARNA.espresso, fontSize: 12, fontWeight: '700' },
  modeInfo: { color: WARNA.muted, fontSize: 10, marginTop: 3 },
  switch: { width: 43, height: 25, borderRadius: 13, padding: 3, backgroundColor: WARNA.beige, justifyContent: 'center' },
  switchAktif: { backgroundColor: WARNA.caramel },
  switchBulat: { width: 19, height: 19, borderRadius: 10, backgroundColor: WARNA.white },
  switchBulatAktif: { alignSelf: 'flex-end' },
  formCard: { backgroundColor: WARNA.white, borderRadius: 19, borderWidth: 1, borderColor: WARNA.line, padding: 16, marginBottom: 28 },
  inputJudul: { color: WARNA.espresso, fontSize: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: WARNA.line },
  inputCatatan: { color: WARNA.espresso, fontSize: 11, paddingVertical: 10 },
  formBawah: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  durasiPilihan: { flexDirection: 'row', gap: 6 },
  durasiPill: { borderWidth: 1, borderColor: WARNA.line, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 10 },
  durasiDipilih: { backgroundColor: '#EFE2D3', borderColor: WARNA.sand },
  durasiTeks: { color: WARNA.muted, fontSize: 10, fontWeight: '600' },
  durasiTeksDipilih: { color: WARNA.espresso },
  tombolTambah: { backgroundColor: WARNA.caramel, borderRadius: 11, paddingVertical: 10, paddingHorizontal: 15 },
  teksTambah: { color: '#FFF9F2', fontSize: 11, fontWeight: '700' },
  plus: { fontSize: 13 },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 },
  sectionEyebrow: { color: WARNA.caramel, fontSize: 9, fontWeight: '700', letterSpacing: 1.7 },
  sectionJudul: { color: WARNA.espresso, fontSize: 21, fontWeight: '600', marginTop: 4, letterSpacing: -0.5 },
  top3Badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1E6DA', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, gap: 5 },
  top3Ikon: { color: WARNA.caramel, fontSize: 10 },
  top3Teks: { color: WARNA.espresso, fontSize: 9, fontWeight: '700', letterSpacing: 0.7 },
  filterBaris: { gap: 8, paddingBottom: 14 },
  filterPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: WARNA.line, backgroundColor: '#FCF9F5' },
  filterAktif: { backgroundColor: WARNA.espresso, borderColor: WARNA.espresso },
  filterTeks: { color: WARNA.muted, fontSize: 10, fontWeight: '600' },
  filterTeksAktif: { color: WARNA.cream },
  daftar: { gap: 9 },
  kartuTugas: { flexDirection: 'row', alignItems: 'stretch', backgroundColor: WARNA.white, borderRadius: 15, borderWidth: 1, borderColor: WARNA.line, overflow: 'hidden', minHeight: 91 },
  bookmark: { width: 4 },
  centang: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.4, borderColor: WARNA.sand, marginLeft: 13, marginTop: 17, alignItems: 'center', justifyContent: 'center' },
  centangTerpilih: { backgroundColor: WARNA.green, borderColor: WARNA.green },
  centangAktif: { color: WARNA.white, fontSize: 12, fontWeight: '700' },
  centangTeks: { color: 'transparent' },
  isiTugas: { flex: 1, paddingVertical: 14, paddingHorizontal: 10 },
  judulTugas: { color: WARNA.espresso, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  judulTuntas: { color: '#9B8B7B', textDecorationLine: 'line-through' },
  catatan: { color: WARNA.muted, fontSize: 10, marginTop: 4 },
  metaTugas: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7, marginTop: 7 },
  statusTugas: { color: WARNA.caramel, fontSize: 9, fontWeight: '600' },
  statusTuntas: { color: WARNA.green },
  tagDurasi: { color: WARNA.muted, fontSize: 9, backgroundColor: '#F5EEE6', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8 },
  waktuSelesai: { color: '#A79788', fontSize: 8 },
  petunjukEdit: { color: '#B6A797', fontSize: 8, marginTop: 5 },
  aksiTugas: { justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, paddingRight: 11 },
  bookmarkButton: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center' },
  bookmarkIkon: { color: '#BBAA99', fontSize: 17 },
  bookmarkDipilih: { color: WARNA.caramel },
  hapusButton: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center' },
  hapusIkon: { color: '#B09E8E', fontSize: 20, fontWeight: '300' },
  kosongCard: { alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: WARNA.sand, borderRadius: 16, paddingVertical: 25, paddingHorizontal: 16 },
  kosongIkon: { color: WARNA.caramel, fontSize: 21, marginBottom: 7 },
  kosongJudul: { color: WARNA.espresso, fontSize: 13, fontWeight: '600' },
  kosongTeks: { color: WARNA.muted, fontSize: 10, marginTop: 5 },
  riwayatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 30, marginBottom: 13 },
  riwayatJudul: { color: WARNA.espresso, fontSize: 17, fontWeight: '600', marginTop: 4 },
  jumlahRiwayat: { color: WARNA.muted, fontWeight: '400' },
  lihatRiwayat: { borderWidth: 1, borderColor: WARNA.line, borderRadius: 15, paddingHorizontal: 11, paddingVertical: 7 },
  lihatRiwayatTeks: { color: WARNA.caramel, fontSize: 10, fontWeight: '600' },
  riwayatKosong: { color: WARNA.muted, fontSize: 11, padding: 12, textAlign: 'center' },
  hapusSelesai: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 17, marginTop: 20, borderRadius: 20, borderWidth: 1, borderColor: '#D8C7B7' },
  hapusSelesaiNonaktif: { borderColor: '#E9E1D8' },
  hapusSelesaiTeks: { color: WARNA.caramel, fontSize: 10, fontWeight: '600' },
  hapusSelesaiTeksNonaktif: { color: '#BDAF9F' },
  penutup: { alignItems: 'center', marginTop: 34, paddingHorizontal: 20 },
  garisPenutup: { width: 33, height: 1, backgroundColor: WARNA.sand, marginBottom: 14 },
  penutupTeks: { color: WARNA.muted, textAlign: 'center', fontSize: 11, lineHeight: 18, fontStyle: 'italic' },
  penutupOrnamen: { color: WARNA.caramel, marginTop: 10, fontSize: 13 },
  undoBar: { position: 'absolute', bottom: 19, left: 18, right: 18, backgroundColor: WARNA.espresso, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 13, elevation: 7, shadowColor: '#3D2B1F', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  undoPesan: { color: WARNA.cream, fontSize: 11, flex: 1 },
  undoTombol: { color: '#E8C7A5', fontSize: 11, fontWeight: '700' },
  undoTutup: { color: '#C7B6A6', fontSize: 19, paddingHorizontal: 2 },
  modalLatar: { flex: 1, backgroundColor: 'rgba(43, 31, 22, 0.42)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalKartu: { width: '100%', backgroundColor: WARNA.cream, borderRadius: 21, padding: 22 },
  modalEyebrow: { color: WARNA.caramel, fontSize: 9, fontWeight: '700', letterSpacing: 1.5 },
  modalJudul: { color: WARNA.espresso, fontSize: 21, fontWeight: '600', marginTop: 6, marginBottom: 18 },
  modalInput: { borderWidth: 1, borderColor: WARNA.line, backgroundColor: WARNA.white, borderRadius: 11, padding: 12, fontSize: 13, color: WARNA.espresso },
  modalAksi: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 18 },
  modalBatal: { paddingVertical: 10, paddingHorizontal: 15 },
  modalBatalTeks: { color: WARNA.muted, fontSize: 11, fontWeight: '600' },
  modalSimpan: { backgroundColor: WARNA.espresso, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 17 },
  modalSimpanTeks: { color: WARNA.cream, fontSize: 11, fontWeight: '700' },
});
