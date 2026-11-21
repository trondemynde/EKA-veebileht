# KLEEPS

**Eesti punase nimestiku putukate kogumisalbum.** Kaheksa haruldast putukat, kaheksa QR-koodi, üks A4 kleepsuleht ja taskusuurune digitaalne kogu.

> Demo: kogu ja konto hoitakse brauseri `localStorage`-is. See ei ole ametlik kaitsekorralduslik rakendus.

![KLEEPS avaleht](docs/preview-home.png)

![KLEEPS kleepsuleht](docs/preview-stickers.png)

## Mis sees on?

- **QR-skanner** — kaamera, pildifaili üleslaadimine ja koodi käsitsi sisestamine.
- **Liigilehed** — illustratsioon, punase nimestiku staatus, lugu, elupaik, abistamisjuhised ja „loe ette“.
- **Kogu** — 8 liiki, kogumise edenemine, kogutud/kogumata filtrid.
- **Interaktiivne kaart** — üldistatud leiualad, staatusfiltrid, „leia mind“ ja valitud liigi paneel.
- **Kleebised** — A4 printimiseks mõeldud 2 × 4 kleepsuleht koos QR-koodidega.
- **Konto** — demo-login ja registreerimine lokaalselt; külaliskogu liidetakse kontoga.
- **Info** — projekt, andmeallikad, privaatsus ja KKK.

## Käivitamine

Nõuded: Node.js 22+ ja npm.

```bash
npm install
npm run dev
```

Ava terminalis näidatud aadress. Kaamera töötab `localhost`-il ja HTTPS-il.
Telefoniga katsetamiseks kasuta HTTPS-d (nt Netlify) või HTTPS-tunnelit — lihtsalt LAN-i HTTP-aadressilt kaamera ei avane.

Tootmisbuild:

```bash
npm run build
npm run preview
```

`dist/` on staatiline leht — serverit ei ole vaja.

## Kiire deploy

### 1. Netlify Drop (kõige kiirem)

```bash
npm run build
```

Ava [app.netlify.com/drop](https://app.netlify.com/drop) ja lohista `dist` kaust sinna. Saad kohe HTTPS-lingi, kus kaamera töötab.

### 2. Vercel

```bash
npm run build
npx vercel --prod
```

Või impordi repo Vercelis. Framework: **Vite**, build command: `npm run build`, output: `dist`.

### 3. GitHub Pages

```bash
VITE_BASE=/repo-nimi/ npm run build
```

Windows PowerShellis:

```powershell
$env:VITE_BASE="/repo-nimi/"; npm run build
```

Seejärel avalda `dist/` GitHub Pagesi kaudu. HashRouter tähendab, et eraldi serverireegleid ei ole vaja.

### QR-koodid ja avalik aadress

Kleebiste QR-koodid genereeritakse **lehe avamise aadressilt**. Kui prindid kleepsulehe enne deploy’d, sisesta lehel **Kleebised → Avaliku lehe aadress** oma tulevane Netlify/Vercel URL ja vajuta „Salvesta“. Seejärel prindi.

Soovi korral saab aadressi ette anda buildi ajal:

```bash
VITE_PUBLIC_URL=https://sinu-demo.netlify.app npm run build
```

Windows PowerShellis:

```powershell
$env:VITE_PUBLIC_URL="https://sinu-demo.netlify.app"; npm run build
```

Kontrolli enne printimist nupuga **Testi koodi**, et QR avaks telefonis õige lehe.

## Kuidas demod näidata

1. Ava **Kleebised**, sisesta avalik URL ja prindi / salvesta PDF.
2. Telefoniga skaneeri mõni kleeps → avaneb liik ja see lisatakse kogusse.
3. Ava **Kogu** — näed edenemist ja kogutud liike.
4. Ava **Kaart** — vali punkt või kasuta otselinki `#/kaart?liik=mustlaik-apollo`.
5. **Profiil → Proovi demokontoga** — näita kontot ja kogu.

Kaamera jaoks on vaja turvalist konteksti. Kui kaamera puudub, töötab samal lehel **Laadi pilt** ja **koodi käsitsi sisestamine** (nt `KLEEPS-03`).

## Andmed ja pildid

Liikide nimed, kategooriad ja taust on koostatud avalikest allikatest:

- [Eesti punane nimestik](https://kliimaministeerium.ee/eesti-punane-nimestik) — Kliimaministeerium
- [eElurikkus](https://elurikkus.ee) — liikide andmebaas ja vaatlused
- [Eesti putukate punane nimestik](https://et.wikipedia.org/wiki/Eesti_putukate_punane_nimestik) — Vikipeedia ülevaade

Kaardipõhi: [OpenStreetMap](https://www.openstreetmap.org/copyright). Kõik putukailustratsioonid on selle projekti jaoks loodud originaalvektorgraafika. Kirjatüübid: Fraunces ja Space Grotesk.

**Asukohad on meelega üldistatud.** Täpseid leiukohti ei näidata, et mitte kahjustada haruldaste liikide elupaiku. Demos ei ole päris leiukohti.

## Tehniline

- React 19 + TypeScript + Vite
- `react-router-dom` HashRouter (staatiline deploy ilma rewrite’ideta)
- `leaflet` + OpenStreetMap
- `jsqr` + `BarcodeDetector` (kui brauser toetab)
- `qrcode` QR-koodide genereerimiseks
- `lucide-react` ikoonid
- Kohalik demo-auth: `localStorage` + SHA-256 (Web Crypto)
- Kaamera: `getUserMedia`, eeldab HTTPS-i või localhosti.

```
src/
  components/   # Layout, kaardid, illustratsioonid, UI
  data/         # 8 liigi sisu
  lib/          # auth, salvestus, QR, toast
  pages/        # avaleht, kogu, kaart, skanner, kleepsuleht, liik, profiil, info
```

### Päris toote jaoks

See demo ei sisalda serverit. Päris kasutuseks oleks vaja:

- serveripoolset autentimist ja andmebaasi (nt Supabase / Postgres),
- sisuhaldust liikide ja asukohtade jaoks,
- tegelikke, kaitsealuseid leiukohti ainult volitatud vaatajatele,
- privaatsus- ja küpsiseteksti vastavalt kasutusele.

## Skriptid

```bash
npm run dev        # arendusserver
npm run build      # typecheck + production build
npm run preview    # vaata dist/ kausta
npm run typecheck  # TypeScript
```

## Litsents ja kasutus

Demoprojekt EKA kursuse jaoks, 2026. Illustratsioonid ja kood on projekti jaoks loodud. Andmete ja kaardipõhja kasutamisel järgi nende allikate litsentse ja viitamistavasid.
