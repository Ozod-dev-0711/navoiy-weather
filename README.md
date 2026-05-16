# 📱 Navoiy Ob-havo — iPhone Weather uslubi

**Haqiqiy ma'lumot** — Open-Meteo API (bepul, API key kerak emas!)

---

## ✅ Eng oson yo'l: Expo Go (5 daqiqa)

### 1-qadam: Node.js o'rnating
👉 https://nodejs.org dan LTS versiyani yuklab o'rnating

### 2-qadam: Terminalda (cmd / PowerShell)
```bash
# Expo o'rnating
npm install -g expo-cli

# Loyiha papkasiga kiring
cd navoiy-weather

# Paketlarni o'rnating
npm install

# Ilovani ishga tushiring
npx expo start
```

### 3-qadam: Telefoningizda
1. **Expo Go** ni o'rnating:
   - Android: Play Store → "Expo Go"
   - iPhone: App Store → "Expo Go"
2. Expo Go ni oching → "Scan QR Code"
3. Terminal ekranidagi QR kodni skanerlang
4. ✅ Ilova telefoningizda ochiladi!

---

## 📦 APK yasash (Android)

```bash
# EAS o'rnating
npm install -g eas-cli

# Expo hisobiga kiring (bepul): https://expo.dev
eas login

# eas.json fayli yarating
echo '{"build":{"preview":{"android":{"buildType":"apk"}}}}' > eas.json

# Build boshlang
eas build --platform android --profile preview
```
→ https://expo.dev saytida tayyor APK ni yuklab oling!

---

## 🌍 Qo'shilgan joylashuvlar
| Shahar | Koordinatalar |
|--------|---------------|
| Navoiy | 40.08°N, 65.38°E |
| Karmana | 40.14°N, 65.36°E |
| Zarafshon | 41.57°N, 64.20°E |
| Uchquduq | 42.15°N, 63.55°E |
| Nurota | 40.56°N, 65.69°E |
| Konimex | 40.23°N, 63.85°E |

### Yangi shahar qo'shish:
`App.js` faylida `LOCATIONS` massiviga qo'shing:
```js
{ name: 'Shahar nomi', lat: 00.0000, lon: 00.0000 },
```

---

## 🛠 Texnik ma'lumot
- **Framework:** React Native + Expo
- **API:** Open-Meteo (https://open-meteo.com) — bepul, API key kerak emas
- **Ma'lumotlar:** Haqiqiy meteorologik ma'lumotlar (NOAA, ECMWF, DWD)
- **Yangilanish:** Har soatda

## ❓ Muammolar
- `npm install` ishlamasa: `npm install --legacy-peer-deps`
- QR ko'rinmasa: `npx expo start --tunnel`
- Android emulyator: `npx expo start --android`
