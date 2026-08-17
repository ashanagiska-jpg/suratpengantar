import { GoogleGenerativeAI } from '@google/generative-ai';
import pdfParse from 'pdf-parse';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
         WidthType, AlignmentType, BorderStyle, VerticalAlign } from 'docx';

export const runtime = 'nodejs';
export const maxDuration = 60;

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
  return buffer.toString('utf-8');
}

async function generateDocx(data) {
  const border = { style: BorderStyle.SINGLE, size: 1, color: '000000' };
  const borders = { top: border, bottom: border, left: border, right: border };

  const doc = new Document({
    styles: {
      default: {
        document: {
          styles: [{ id: 'Normal', run: { font: 'Times New Roman', size: 24 } }]
        }
      }
    },
    sections: [{
      properties: {
        page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } }
      },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 0 },
          children: [new TextRun({ text: 'KEMENTERIAN IMIGRASI DAN PEMASYARAKATAN REPUBLIK INDONESIA', bold: true, size: 22 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 0 },
          children: [new TextRun({ text: 'DIREKTORAT JENDERAL PEMASYARAKATAN', bold: true, size: 22 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 0 },
          children: [new TextRun({ text: 'KANTOR WILAYAH SUMATERA SELATAN', bold: true, size: 22 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 40 },
          children: [new TextRun({ text: 'BALAI PEMASYARAKATAN KELAS II LAHAT', bold: true, size: 22 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 0 },
          children: [new TextRun({ text: 'Jl. Bhayangkara No. 9 Bandar Jaya, Lahat 31414', size: 18 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 60 },
          children: [new TextRun({ text: 'Laman : bapaslahat.kemenkumham.go.id, Pos-el : bapaslahat@ymail.com', size: 18 })]
        }),
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: '000000' } },
          spacing: { after: 40 }
        }),

        new Paragraph({
          alignment: AlignmentType.RIGHT, spacing: { before: 200, after: 200 },
          children: [new TextRun({ text: data.tanggal_surat || '........................', size: 24 })]
        }),

        new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: 'Kepada :', size: 24 })] }),
        new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: `Yth. ${data.jabatan_tujuan || '........................'}`, size: 24 })] }),
        new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: 'Di -', size: 24 })] }),
        new Paragraph({
          spacing: { after: 200 }, indent: { left: 200 },
          children: [new TextRun({ text: data.alamat_tujuan || '........................', size: 24 })]
        }),

        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0 },
          children: [new TextRun({ text: 'SURAT PENGANTAR', bold: true, size: 24 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 200 },
          children: [new TextRun({ text: `NOMOR: ${data.nomor_surat || '........................'}`, bold: true, size: 24 })]
        }),

        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders, width: { size: 8, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER,
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', bold: true, size: 20 })] })] }),
                new TableCell({ borders, width: { size: 52, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER,
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Naskah Dinas Yang Dikirimkan', bold: true, size: 20 })] })] }),
                new TableCell({ borders, width: { size: 15, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER,
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Banyaknya', bold: true, size: 20 })] })] }),
                new TableCell({ borders, width: { size: 25, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER,
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Keterangan', bold: true, size: 20 })] })] }),
              ]
            }),
            new TableRow({
              children: [
                new TableCell({ borders, width: { size: 8, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '1.', size: 20 })] })] }),
                new TableCell({ borders, width: { size: 52, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({
                    children: [
                      new TextRun({ text: 'Laporan Penelitian Kemasyarakatan (Litmas) untuk Sidang Peradilan Anak Berhadapan dengan Hukum An. ', size: 20 }),
                      new TextRun({ text: data.nama_klien || '........................', bold: true, size: 20 }),
                      new TextRun({ text: ', No. Register ', size: 20 }),
                      new TextRun({ text: data.nomor_register_litmas || '........................', bold: true, size: 20 }),
                      new TextRun({ text: ', Perkara ', size: 20 }),
                      new TextRun({ text: data.jenis_perkara || '........................', bold: true, size: 20 }),
                      new TextRun({ text: ` (${data.pasal || '........................'}). An. `, size: 20 }),
                      new TextRun({ text: data.nama_klien || '........................', bold: true, size: 20 }),
                      new TextRun({ text: '.', size: 20 }),
                    ]
                  })] }),
                new TableCell({ borders, width: { size: 15, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '1 (satu)', size: 20 })] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'berkas', size: 20 })] })
                  ] }),
                new TableCell({ borders, width: { size: 25, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ children: [] })] }),
              ]
            }),
          ]
        }),

        new Paragraph({
          spacing: { before: 200, after: 120 },
          children: [new TextRun({
            text: `Dikirim dengan hormat guna memenuhi surat ${data.jabatan_tujuan || '........................'} Nomor : ${data.nomor_surat_permintaan || '........................'} perihal Permintaan Litmas Anak An. ${data.nama_klien || '........................'}`,
            size: 24
          })]
        }),
        new Paragraph({
          spacing: { after: 200 },
          children: [new TextRun({ text: 'Demikian agar dapat dipergunakan sebagaimana mestinya.', size: 24 })]
        }),

        new Paragraph({ spacing: { before: 300 }, children: [] }),
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: 'Kepala,', size: 24 })]
        }),
        new Paragraph({ spacing: { before: 600 }, children: [] }),
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: data.nama_kepala_bapas || '........................', bold: true, underline: {}, size: 24 })]
        }),

        new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: 'Tembusan:', bold: true, size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: '1. Kantor Wilayah Direktorat Jenderal Pemasyarakatan Sumatera Selatan', size: 20 })] }),
        new Paragraph({ indent: { left: 200 }, children: [new TextRun({ text: 'Cq. Kabid Pembimbingan Kemasyarakatan', size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: '2. Arsip', size: 20 })] }),
      ]
    }]
  });

  return await Packer.toBuffer(doc);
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
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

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

    const docxBuffer = await generateDocx(extracted);
    const filename = `Surat_Pengantar_Litmas_${(extracted.nama_klien || 'Hasil').replace(/\s+/g, '_')}.docx`;

    return new Response(docxBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
