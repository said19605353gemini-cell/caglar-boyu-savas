# ⚔️ Çağlar Boyu Savaş — Online WebRTC Kale Savaşı

Firebase Firestore (oda listesi ve WebRTC sinyalizasyonu) + WebRTC P2P (`RTCDataChannel`) ile çalışan, sıfır backend gerektiren ve doğrudan **GitHub Pages** üzerinde barındırılabilen online kale savaşı oyunu.

## 🚀 Özellikler
- **5 Farklı Çağ:** Taş Devri, Orta Çağ, Rönesans, Modern Çağ, Gelecek Çağı
- **Odalar & P2P Bağlantı:** Oda kur, 6 haneli kodu paylaş veya açık odalardan birine katıl
- **Tek Oyunculu Bot Modu:** Firebase kurulumu yapmadan da hemen test edilebilir
- **Kule & Özel Güç:** Kaleye savunma kulesi ekleme ve Meteor Yağmuru özel gücü

## 🔧 Kurulum (Firebase + GitHub Pages)
1. [Firebase Console](https://console.firebase.google.com/) üzerinden yeni bir proje oluşturun.
2. **Firestore Database** oluşturun (başlangıç için *Test Mode* seçebilirsiniz).
3. Proje ayarlarından bir **Web App** ekleyin ve verilen `firebaseConfig` bilgilerini `firebase-config.js` dosyasının içine yapıştırın.
4. Projeyi bir GitHub reposuna yükleyin (`git push`).
5. GitHub repo ayarlarından **Settings > Pages > Branch: main** seçerek sitenizi yayınlayın.
