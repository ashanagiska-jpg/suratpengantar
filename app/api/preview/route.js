import { GoogleGenerativeAI } from '@google/generative-ai';
import pdfParse from 'pdf-parse';

export const runtime = 'nodejs';
export const maxDuration = 60; // seconds (Pro plan)

const EXTRACTION_PROMPT = `
Kamu adalah asisten yang ahli membaca dokumen Litmas / Surat Permintaan dari Balai Pemasyarakatan atau Kepolisian Indonesia.

Tugasmu: Baca teks dokumen di bawah ini, lalu ekstrak data berikut dalam format JSON murni (tanpa markdown, tanpa penjelasan tambahan).

Field yang harus diekstrak:
{
  "nama_klien": "nama lengkap anak/klien",
  "nomor_register_litmas": "nomor register litmas jika ada, contoh Reg.I.A/2025/01",
  "jenis_perkara": "jenis perkara singkat, contoh: Pencurian / Penganiayaan",
  "pasal": "pasal yang disangkakan, contoh: Pasal 476 KUHP",
  "jabatan_tujuan": "jabatan penerima surat pengantar, contoh: Kepala Kepolisian Sektor Rambang Lubai",
  "alamat_tujuan": "kota/kecamatan tujuan, contoh: Rambang Lubai",
  "nomor_surat_permintaan": "nomor surat permintaan dari penyidik, contoh: B/1/I/2026/Reskrim",
  "tanggal_surat_permintaan": "tanggal surat permintaan jika ada",
  "nama_kepala_bapas": "nama Kepala Bapas jika disebutkan, default: Herlan Suherman",
  "tanggal_surat": "tanggal pembuatan surat pengantar, format: 22 Januari 2026. Jika tidak ada, gunakan tanggal hari ini dalam bahasa Indonesia"
}

Aturan:
- Jika data tidak ditemukan, isi dengan string kosong ""
- Jangan mengarang data
- Output HANYA JSON valid, tidak boleh ada teks lain

Berikut isi dokumen:
`;

async function extractText(file) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith('.pdf')) {
    const data = await pdfParse(buffer);
    return data.text;
  }
  if (name.endsWith('.txt')) {
    return buffer.toString('utf-8');
  }
  // Fallback for other types
  return buffer.toString('utf-8');
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json({ error: 'GEMINI_API_KEY belum diset di Environment Variables Vercel' }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const nomorSurat = formData.get('nomorSurat') || '';

    if (!file) {
      return Response.json({ error: 'File wajib diupload' }, { status: 400 });
    }

    let documentText = await extractText(file);
    if (documentText.length > 35000) {
      documentText = documentText.substring(0, 35000);
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // Model: gunakan gemini-3.5-flash atau gemini-3.0-flash sesuai ketersediaan
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const result = await model.generateContent(EXTRACTION_PROMPT + documentText);
    let cleanJson = result.response.text().trim()
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    let extracted;
    try {
      extracted = JSON.parse(cleanJson);
    } catch (e) {
      return Response.json({
        error: 'Gemini gagal menghasilkan data valid. Coba lagi.',
        raw: result.response.text()
      }, { status: 500 });
    }

    extracted.nomor_surat = nomorSurat;

    return Response.json({ success: true, data: extracted });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
