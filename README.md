# Surat Pengantar Litmas Otomatis (Vercel Ready)

Website otomatisasi pembuatan **Surat Pengantar Litmas** menggunakan **Gemini AI**.

Template mengikuti Google Doc Bapas Kelas II Lahat.

## Fitur

- Upload file Litmas / Surat Permintaan (PDF)
- Gemini AI membaca & mengekstrak data otomatis
- Generate file Word (.docx) siap download
- Nomor surat diisi manual (karena Anda sudah punya sistem penomoran)
- Siap deploy ke Vercel

## Cara Deploy ke Vercel

### 1. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

### 2. Deploy di Vercel
1. Buka [vercel.com](https://vercel.com) → Import project dari GitHub
2. Framework Preset: **Next.js**
3. Tambahkan Environment Variable:
   - Name: `GEMINI_API_KEY`
   - Value: API Key dari [Google AI Studio](https://aistudio.google.com/apikey)
4. Klik **Deploy**

### 3. Selesai
Website akan tersedia di `https://nama-project.vercel.app`

## Model Gemini

Saat ini menggunakan **`gemini-2.0-flash`**.

Jika ingin ganti model (misalnya `gemini-1.5-flash` atau yang lebih baru), edit di:
- `app/api/preview/route.js`
- `app/api/generate/route.js`

Cari baris:
```js
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
```

## Development Lokal

```bash
npm install
# Buat file .env.local
echo "GEMINI_API_KEY=your_api_key_here" > .env.local
npm run dev
```

Buka http://localhost:3000

## Catatan Penting

- API Key disimpan di Environment Variables Vercel (aman, tidak terlihat di frontend)
- File maksimal disarankan < 8–10 MB
- Timeout Vercel Hobby: 10 detik → sebaiknya upgrade ke Pro jika sering timeout
- Model `gemini-2.0-flash` cepat dan murah
