# 🚀 Guia per a publicar el Truc Valencià a Google Play Store

El projecte està estructurat com una **Web App d'alt rendiment (PWA + Capacitor Ready)**, la qual cosa et permet publicar-lo a Google Play Store fàcilment amb qualsevol dels dos mètodes oficials de Google.

---

## 🌟 Mètode 1: Utilitzant Capacitor (Recomanat per a màxim control)

Capacitor és l'eina estàndard de la indústria que embolcalla el codi web (HTML/CSS/JS) dins d'un projecte natiu d'Android amb acceleració per maquinari.

### Passos:
1. **Instal·lar dependències** (quan tingues Node.js instal·lat a la màquina o a qualsevol ordinador):
   ```bash
   cd "C:\Users\JOSE CUEVAS\.antigravity\truc"
   npm install
   ```

2. **Crear el projecte d'Android**:
   ```bash
   npx cap add android
   ```
   *Açò generarà automàticament una carpeta `android/` amb un projecte complet d'Android Studio.*

3. **Sincronitzar canvis**:
   ```bash
   npx cap sync
   ```

4. **Obrir a Android Studio**:
   ```bash
   npx cap open android
   ```

5. **Generar el paquet per a Play Store a Android Studio**:
   - Vés a: `Build` > `Generate Signed Bundle / APK...`
   - Tria **Android App Bundle (.aab)** (el format oficial que exigeix Google Play).
   - Crea o selecciona la teua clau de signatura (*Keystore*).
   - Genera el fitxer `.aab` i puja'l a la teua consola de [Google Play Console](https://play.google.com/console).

---

## ⚡ Mètode 2: Utilitzant PWABuilder (El mètode més ràpid, sense codi Android)

Com que el projecte ja té creats **`manifest.webmanifest`**, **`sw.js`** (Service Worker offline) i les icones de 192px i 512px:

1. Puja o allotja el joc en qualsevol allotjament gratuït (per exemple **GitHub Pages**, **Vercel** o **Firebase Hosting**).
2. Entra a [https://www.pwabuilder.com](https://www.pwabuilder.com).
3. Introdueix la URL del teu joc.
4. Fes clic a **"Package for Stores"** > **"Google Play"**.
5. Descarrega directament el fitxer `.aab` signat a punt per a pujar a Google Play Console.

---

## 📱 Proves Prèvies al Mòbil (En temps real)

Per provar-lo ara mateix des del teu mòbil físic:
1. Executa al teu ordinador:
   ```bash
   python serve.py
   ```
2. Entra des del navegador del teu mòbil a la URL que indica la consola (per exemple `http://192.168.18.213:8000`).
3. Al navegador del mòbil, prem **"Afegir a la pantalla d'inici"** (Add to Home screen).
4. El joc s'obrirà a pantalla completa sense barres d'adreces, comportant-se exactament igual que l'aplicació final de Play Store!
