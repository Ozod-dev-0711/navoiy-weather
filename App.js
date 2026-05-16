import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl,
  SafeAreaView, Platform, Dimensions, ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// ─── Joylashuvlar ─────────────────────────────────────────────────────────────
const LOCATIONS = [
  { name: 'Navoiy',     lat: 40.0842, lon: 65.3792 },
  { name: 'Karmana',   lat: 40.1417, lon: 65.3617 },
  { name: 'Zarafshon', lat: 41.5667, lon: 64.2000 },
  { name: 'Uchquduq',  lat: 42.1500, lon: 63.5500 },
  { name: 'Nurota',    lat: 40.5597, lon: 65.6894 },
  { name: 'Konimex',   lat: 40.2333, lon: 63.8500 },
];

// ─── WMO Kod → Ma'lumot ───────────────────────────────────────────────────────
function wmoInfo(code, isDay = true) {
  if (code === 0)         return { icon: isDay ? '☀️' : '🌙', text: "Ochiq" };
  if (code <= 2)          return { icon: '⛅', text: "Qisman bulutli" };
  if (code === 3)         return { icon: '☁️', text: "Bulutli" };
  if (code <= 49)         return { icon: '🌫️', text: "Tumanski" };
  if (code <= 55)         return { icon: '🌦️', text: "Mayda yomg'ir" };
  if (code <= 65)         return { icon: '🌧️', text: "Yomg'ir" };
  if (code <= 77)         return { icon: '❄️', text: "Qor" };
  if (code <= 82)         return { icon: '🌧️', text: "Kuchli yomg'ir" };
  if (code <= 86)         return { icon: '🌨️', text: "Qorli yomg'ir" };
  if (code <= 99)         return { icon: '⛈️', text: "Momaqaldiroq" };
  return { icon: '🌡️', text: "Noma'lum" };
}

// Gradient ranglar ob-havoga qarab
function getBgColors(code, isDay) {
  if (!isDay) return ['#0C1445', '#1a1a5e', '#0C1445'];
  if (code === 0) return ['#2980D9', '#3a9bd5', '#1a6baf'];
  if (code <= 2)  return ['#3a7bd5', '#4a90d9', '#2d6abc'];
  if (code <= 3)  return ['#546E8A', '#607D8B', '#455A64'];
  if (code >= 50 && code <= 67) return ['#37474F', '#455A64', '#263238'];
  if (code >= 70 && code <= 79) return ['#546E8A', '#78909C', '#455A64'];
  if (code >= 80) return ['#1C2833', '#2C3E50', '#1a252f'];
  return ['#2980D9', '#3a9bd5', '#1a6baf'];
}

// ─── Open-Meteo API ───────────────────────────────────────────────────────────
const DAYS_UZ = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'];
const MONTHS_UZ = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];

async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?` +
    `latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,` +
    `wind_speed_10m,weather_code,is_day,precipitation` +
    `&hourly=temperature_2m,weather_code,precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset` +
    `&timezone=Asia%2FTashkent&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('API xatosi');
  return res.json();
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function HourItem({ time, code, temp, isNow, isDay }) {
  const info = wmoInfo(code, isDay);
  return (
    <View style={[styles.hourItem, isNow && styles.hourItemNow]}>
      <Text style={styles.hourTime}>{isNow ? 'Hozir' : time}</Text>
      <Text style={styles.hourIcon}>{info.icon}</Text>
      <Text style={styles.hourTemp}>{Math.round(temp)}°</Text>
    </View>
  );
}

function DayRow({ dayName, code, high, low, rainPct }) {
  const info = wmoInfo(code, true);
  const barMax = 40;
  const barFill = Math.max(6, (rainPct / 100) * barMax);
  return (
    <View style={styles.dayRow}>
      <Text style={styles.dayName}>{dayName}</Text>
      <Text style={styles.dayIcon}>{info.icon}</Text>
      <Text style={styles.dayLo}>{Math.round(low)}°</Text>
      <View style={styles.dayBarWrap}>
        <LinearGradient
          colors={['#38bdf8', '#fbbf24']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={[styles.dayBar, { width: barFill }]}
        />
      </View>
      <Text style={styles.dayHi}>{Math.round(high)}°</Text>
    </View>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [locIdx, setLocIdx]     = useState(0);
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]       = useState(null);

  const load = useCallback(async (idx, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else { setLoading(true); setData(null); }
    setError(null);
    try {
      const loc = LOCATIONS[idx];
      const json = await fetchWeather(loc.lat, loc.lon);
      setData(json);
    } catch (e) {
      setError("Internet aloqasi yo'q yoki xatolik.\nQayta urinib ko'ring.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(locIdx); }, [locIdx]);

  // ─── Derived values ────────────────────────────────────────────────────────
  const cur    = data?.current;
  const hourly = data?.hourly;
  const daily  = data?.daily;
  const code   = cur?.weather_code ?? 0;
  const isDay  = cur?.is_day ?? 1;
  const info   = wmoInfo(code, isDay);
  const bgColors = getBgColors(code, isDay);

  // Hourly — only next 24 hours, starting from current hour
  let hourlyItems = [];
  if (hourly) {
    const now = new Date();
    const nowHour = now.getHours();
    const todayStr = now.toISOString().split('T')[0];
    hourlyItems = hourly.time
      .map((t, i) => ({
        time: t,
        temp: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        rain: hourly.precipitation_probability[i],
      }))
      .filter(h => {
        const d = new Date(h.time);
        return d >= now;
      })
      .slice(0, 24);
  }

  // Daily rows
  let dailyRows = [];
  if (daily) {
    dailyRows = daily.time.map((t, i) => {
      const d = new Date(t);
      const name = i === 0 ? 'Bugun' : i === 1 ? 'Ertaga' : DAYS_UZ[d.getDay()];
      return {
        name,
        code: daily.weather_code[i],
        high: daily.temperature_2m_max[i],
        low:  daily.temperature_2m_min[i],
        rain: daily.precipitation_probability_max[i] ?? 0,
      };
    });
  }

  // Date string
  const now2 = new Date();
  const dateStr = `${DAYS_UZ[now2.getDay()]}, ${now2.getDate()} ${MONTHS_UZ[now2.getMonth()]}`;

  return (
    <View style={{ flex: 1, backgroundColor: bgColors[0] }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={bgColors} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={{ flex: 1 }}>
        {/* ── Location tabs ── */}
        <View style={styles.locBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.locScroll}>
            {LOCATIONS.map((loc, i) => (
              <TouchableOpacity
                key={loc.name}
                style={[styles.locChip, i === locIdx && styles.locChipActive]}
                onPress={() => { if (i !== locIdx) setLocIdx(i); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.locChipTxt, i === locIdx && styles.locChipTxtActive]}>
                  {i === locIdx ? '📍 ' : ''}{loc.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Content ── */}
        {loading && (
          <View style={styles.centerWrap}>
            <ActivityIndicator size="large" color="rgba(255,255,255,0.8)" />
            <Text style={styles.loadTxt}>{LOCATIONS[locIdx].name} ob-havosi yuklanmoqda...</Text>
          </View>
        )}

        {error && !loading && (
          <View style={styles.centerWrap}>
            <Text style={{ fontSize: 48 }}>📡</Text>
            <Text style={styles.errTxt}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => load(locIdx)}>
              <Text style={styles.retryTxt}>🔄  Qayta urinish</Text>
            </TouchableOpacity>
          </View>
        )}

        {data && !loading && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => load(locIdx, true)}
                tintColor="rgba(255,255,255,0.8)"
              />
            }
          >
            {/* ── Hero ── */}
            <View style={styles.hero}>
              <Text style={styles.heroCity}>{LOCATIONS[locIdx].name}</Text>
              <Text style={styles.heroDate}>{dateStr}</Text>
              <Text style={styles.heroIcon}>{info.icon}</Text>
              <Text style={styles.heroTemp}>{Math.round(cur.temperature_2m)}°</Text>
              <Text style={styles.heroCond}>{info.text}</Text>
              <Text style={styles.heroFeels}>
                His: {Math.round(cur.apparent_temperature)}°  •  H: {Math.round(dailyRows[0]?.high ?? cur.temperature_2m)}°  P: {Math.round(dailyRows[0]?.low ?? cur.temperature_2m)}°
              </Text>
            </View>

            {/* ── Hourly card ── */}
            <View style={styles.glassCard}>
              <Text style={styles.cardTitle}>⏰  SOATLIK PROGNOZ</Text>
              <View style={styles.divider} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 4 }}>
                {hourlyItems.map((h, i) => {
                  const d = new Date(h.time);
                  const timeStr = `${d.getHours()}:00`;
                  return (
                    <HourItem
                      key={i}
                      time={timeStr}
                      code={h.code}
                      temp={h.temp}
                      isNow={i === 0}
                      isDay={isDay}
                    />
                  );
                })}
              </ScrollView>
            </View>

            {/* ── 7-day card ── */}
            <View style={styles.glassCard}>
              <Text style={styles.cardTitle}>📅  7 KUNLIK PROGNOZ</Text>
              <View style={styles.divider} />
              {dailyRows.map((d, i) => (
                <DayRow
                  key={i}
                  dayName={d.name}
                  code={d.code}
                  high={d.high}
                  low={d.low}
                  rainPct={d.rain}
                />
              ))}
            </View>

            {/* ── Stats card ── */}
            <View style={[styles.glassCard, { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }]}>
              <StatBox icon="💧" label="Namlik"  value={`${cur.relative_humidity_2m}%`} />
              <StatBox icon="💨" label="Shamol"  value={`${Math.round(cur.wind_speed_10m)} km/s`} />
              <StatBox icon="🌧️" label="Yog'in"  value={`${cur.precipitation} mm`} />
              <StatBox icon="🌡️" label="His etish" value={`${Math.round(cur.apparent_temperature)}°`} />
            </View>

            <Text style={styles.credit}>Ma'lumot: Open-Meteo.com • Bepul, haqiqiy ob-havo</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

function StatBox({ icon, label, value }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statVal}>{value}</Text>
      <Text style={styles.statLbl}>{label}</Text>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const GLASS = 'rgba(255,255,255,0.12)';
const GLASS_BORDER = 'rgba(255,255,255,0.20)';
const WHITE = '#FFFFFF';
const WHITE70 = 'rgba(255,255,255,0.70)';
const WHITE50 = 'rgba(255,255,255,0.50)';
const WHITE30 = 'rgba(255,255,255,0.30)';

const styles = StyleSheet.create({
  locBar: {
    paddingTop: Platform.OS === 'android' ? 44 : 0,
    paddingBottom: 6,
  },
  locScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  locChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: WHITE30,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  locChipActive: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: WHITE70,
  },
  locChipTxt: {
    fontSize: 13,
    color: WHITE50,
    fontWeight: '400',
  },
  locChipTxtActive: {
    color: WHITE,
    fontWeight: '600',
  },

  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 30,
  },
  loadTxt: {
    fontSize: 14,
    color: WHITE70,
    textAlign: 'center',
  },
  errTxt: {
    fontSize: 14,
    color: WHITE70,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: WHITE30,
  },
  retryTxt: {
    fontSize: 14,
    color: WHITE,
    fontWeight: '600',
  },

  scroll: {
    paddingBottom: 40,
  },

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 28,
  },
  heroCity: {
    fontSize: 34,
    fontWeight: '300',
    color: WHITE,
    letterSpacing: 0.5,
  },
  heroDate: {
    fontSize: 13,
    color: WHITE70,
    marginTop: 2,
    marginBottom: 16,
  },
  heroIcon: {
    fontSize: 72,
    marginBottom: 4,
  },
  heroTemp: {
    fontSize: 96,
    fontWeight: '200',
    color: WHITE,
    lineHeight: 100,
  },
  heroCond: {
    fontSize: 22,
    fontWeight: '300',
    color: WHITE,
    marginTop: 6,
  },
  heroFeels: {
    fontSize: 14,
    color: WHITE70,
    marginTop: 8,
  },

  // Glass card (iPhone weather style)
  glassCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: GLASS,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: GLASS_BORDER,
    padding: 16,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: WHITE50,
    letterSpacing: 1.0,
    marginBottom: 10,
  },
  divider: {
    height: 0.5,
    backgroundColor: GLASS_BORDER,
    marginBottom: 12,
  },

  // Hourly
  hourItem: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    gap: 6,
    minWidth: 56,
  },
  hourItemNow: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  hourTime: {
    fontSize: 13,
    color: WHITE70,
    fontWeight: '500',
  },
  hourIcon: {
    fontSize: 22,
  },
  hourTemp: {
    fontSize: 15,
    color: WHITE,
    fontWeight: '600',
  },

  // Daily
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.10)',
  },
  dayName: {
    fontSize: 15,
    color: WHITE,
    width: 68,
    fontWeight: '400',
  },
  dayIcon: {
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  dayLo: {
    fontSize: 14,
    color: WHITE50,
    width: 34,
    textAlign: 'right',
    fontWeight: '500',
  },
  dayBarWrap: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  dayBar: {
    height: 4,
    borderRadius: 2,
  },
  dayHi: {
    fontSize: 14,
    color: WHITE,
    width: 34,
    textAlign: 'left',
    fontWeight: '500',
  },

  // Stat boxes
  statBox: {
    width: (width - 32 - 36) / 2 - 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'flex-start',
    gap: 4,
  },
  statIcon: { fontSize: 20 },
  statVal: { fontSize: 22, fontWeight: '300', color: WHITE },
  statLbl: { fontSize: 12, color: WHITE50 },

  credit: {
    textAlign: 'center',
    fontSize: 11,
    color: WHITE30,
    marginTop: 6,
    paddingHorizontal: 20,
  },
});
