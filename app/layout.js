export const metadata = {
  title: 'Pembuat Surat Pengantar Litmas Otomatis',
  description: 'Otomatisasi Surat Pengantar Litmas Bapas Kelas II Lahat menggunakan Gemini AI',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f1f5f9' }}>
        {children}
      </body>
    </html>
  );
}
