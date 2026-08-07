# Registon Jizzax filiali — Web sayt

O'quvchi, support teacher va admin uchun 3 panelli ta'lim markazi platformasi. Node.js + Express + EJS (ko'p sahifali) + Socket.io (jonli bildirishnoma) + Three.js (3D bosh sahifa animatsiyasi) + Chart.js (statistika).

## Ishga tushirish (lokal)

```bash
npm install
npm run dev
```

Brauzerda oching: http://localhost:3000

Birinchi ishga tushirishda demo ma'lumotlar avtomatik yaratiladi (`src/db/seed.js`):

| Rol | Login | Parol |
|---|---|---|
| Admin | `admin` | `admin123` |
| Support teacher | `malika` | `support123` |
| Support teacher | `jasur` | `support123` |
| O'quvchi | `dilnoza` | `student123` |
| O'quvchi | `aziz` | `student123` |

Ma'lumotlar `data/*.json` fayllarida saqlanadi (fayl asosidagi baza — alohida DB server shart emas). Boshqatdan tozalab boshlash uchun `data/` papkasidagi fayllarni o'chiring va serverni qayta ishga tushiring.

## Loyihaning tuzilishi

```
src/
  server.js          — asosiy server, marshrutlar ulanadi
  db/                — fayl-baza (JSON) va seed skripti
  middleware/auth.js — login va rol tekshiruvi
  routes/            — public, auth, student, support, admin marshrutlari
  sockets/           — jonli bildirishnoma (Socket.io)
  views/             — EJS sahifalar (public, student, support, admin)
public/              — CSS, JS, logo
```

## Bepul onlayn joylashtirish — Render.com (tavsiya etiladi)

**Diqqat: GitHub Pages bu loyiha uchun ishlamaydi** — GitHub Pages faqat statik HTML/CSS/JS saytlarni serve qiladi, unda Node.js server, login tizimi va baza ishlay olmaydi. Buning o'rniga **Render.com** dan foydalaning — Node.js ilovalarini bepul (`Free` tarif) joylashtiradi va kredit karta so'ramaydi.

1. **GitHub'da repozitoriya yarating** (github.com → New repository → nomi masalan `registon-jizzax`, Public yoki Private, boshqa fayl qo'shmasdan yarating)
2. **Loyihani shu repozitoriyaga yuklang** (loyiha papkasida, terminalda):
   ```bash
   git init
   git add .
   git commit -m "Registon Jizzax filiali sayti"
   git branch -M main
   git remote add origin https://github.com/<sizning-username>/registon-jizzax.git
   git push -u origin main
   ```
3. **Render.com'da hisob oching** (render.com → Sign up, GitHub bilan kirish qulay)
4. **New + → Web Service → GitHub repozitoriyangizni tanlang**. Loyihada `render.yaml` fayli bor — Render buni avtomatik o'qib, sozlamalarni (build/start command, plan: free) o'zi to'ldiradi. Faqat "Apply"/"Create" tugmasini bosing.
5. Bir necha daqiqadan so'ng Render sizga doimiy manzil beradi: `https://registon-jizzax.onrender.com` (yoki shunga o'xshash) — shu havola istalgan telefon, istalgan joydan ochiladi.

**Muhim eslatma (bepul tarif cheklovi):** Bepul Render xizmatida fayl tizimi doimiy emas — agar ilova qayta ishga tushsa (masalan uzoq vaqt foydalanilmagandan keyin "uxlab qolsa" va uyg'onsa, yoki siz yangi o'zgarish joylasangiz), `data/` papkadagi ma'lumotlar (yangi ro'yxatdan o'tganlar, arizalar) tozalanib, faqat demo hisoblar (`seed.js`) qayta tiklanadi. Bugungi ko'rgazma va boshlang'ich foydalanish uchun bu muammo emas, lekin real mijozlar bilan doimiy ishlatishni boshlaganingizda quyidagilardan birini qiling:
- Render'da pullik "Persistent Disk" ulash, yoki
- Bazani PostgreSQL/MySQL kabi haqiqiy bazaga o'tkazish (`src/db/store.js` shu joyni almashtirish kerak bo'ladi) — kerak bo'lsa shuni ham qilib beraman.

## Arzon serverga (VPS) joylashtirish — muqobil variant

Ilova oddiy Node.js ilovasi — native (C++) bog'liqliklar yo'q, shuning uchun istalgan arzon VPS yoki hosting'da (Hostinger, Timeweb, DigitalOcean, Render, Railway va h.k.) muammosiz ishlaydi.

1. **Serverga Node.js o'rnating** (v18+): `curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -` va `sudo apt install -y nodejs` (Ubuntu/Debian uchun)
2. **Loyihani serverga yuklang** — `git` orqali yoki `scp`/FTP bilan fayllarni ko'chiring
3. **Bog'liqliklarni o'rnating:** `npm install --omit=dev`
4. **`.env` faylini yarating** (`.env.example` asosida) va `SESSION_SECRET` ni almashtiring
5. **Ilovani ishga tushiring:**
   - Sinov uchun: `npm start`
   - Doimiy ishlashi uchun `pm2` tavsiya etiladi:
     ```bash
     npm install -g pm2
     pm2 start src/server.js --name registon-jizzax
     pm2 save
     pm2 startup
     ```
6. **Domenni ulash:** Nginx orqali reverse proxy sozlang (80/443 portidan 3000-portga yo'naltirish) va `certbot` bilan bepul SSL sertifikat o'rnating.

Agar tayyor platforma (Render.com yoki Railway.app) ishlatmoqchi bo'lsangiz: repozitoriyni ulang, "Start command" sifatida `npm start`, "Build command" sifatida `npm install` ko'rsating — boshqa sozlash shart emas (baza fayl asosida ishlaydi).

**Eslatma:** Fayl asosidagi baza (`data/*.json`) hozirgi bosqich uchun eng tez yechim. Agar kelajakda foydalanuvchilar soni ko'payib, bir nechta server nusxasida ishlashi kerak bo'lsa, `src/db/store.js`ni haqiqiy bazaga (PostgreSQL/MySQL) o'tkazish tavsiya etiladi.
