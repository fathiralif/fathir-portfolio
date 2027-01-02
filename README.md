# fathir-portfolio

Repositori website portofolio pribadi **Fathir Alif** — mahasiswa Teknik Informatika Universitas Sriwijaya dengan fokus pada *machine learning*, *computer vision*, dan *data engineering*.

**Status:** Dalam Pengembangan  
**Repositori:** [`fathiralif/fathir-portfolio`](https://github.com/fathiralif/fathir-portfolio)

---

## Ringkasan

Repositori ini menyimpan *source code* dan dokumentasi untuk website portofolio pribadi saya. Website ini dirancang sebagai pusat dokumentasi proyek perangkat lunak, publikasi riset, catatan teknis, dan perjalanan akademik.

## Rencana Bagian Website

- **Tentang Saya** — Latar belakang akademik di Fakultas Ilmu Komputer, Universitas Sriwijaya, beserta fokus utama di *applied machine learning*, OCR, dan *computer vision*.
- **Proyek Pilihan** — Pembahasan detail arsitektur pipeline, eksperimen, dan hasil dari proyek-proyek teknis.
- **Riset** — Ringkasan serta referensi publikasi ilmiah dan seminar akademik.
- **Program & Sertifikasi** — Program mentorship, pelatihan teknis, dan kredensial pilihan.
- **Kontak** — Tautan langsung untuk kolaborasi, diskusi riset, dan peluang kerja sama.

## Proyek & Riset yang Akan Ditampilkan

### Deteksi Tahun Produksi Meteran Listrik (`Deteksi-tahun-produksi-meteran-pln`)
Proyek kolaborasi pipeline *computer vision* dan OCR otomatis untuk mendeteksi serta merekam tahun produksi dari sekitar ~350.000 foto meteran listrik ke dalam spreadsheet Excel terstruktur.
- **Repositori:** [`Gorlock3/Deteksi-tahun-produksi-meteran-pln`](https://github.com/Gorlock3/Deteksi-tahun-produksi-meteran-pln)
- **Teknologi:** Python, OpenCV, EasyOCR, PaddleOCR (`paddle.inference`), PyTorch, NumPy, Pillow, openpyxl

### Studi Komparasi Peramalan Harga Ayam (*Time-Series Forecasting*, 2026)
Penelitian yang dievaluasi melalui *peer review* dengan membandingkan performa arsitektur **SARIMAX**, **Random Forest**, **LSTM**, dan **GRU**, diterima untuk publikasi dan presentasi pada **8th Annual Research Seminar** (Fakultas Ilmu Komputer, Universitas Sriwijaya, November 2026).

## Program & Kredensial Pilihan

- **ASEAN Ahead Cross-Country Peer Mentorship (angkatan 2027)** — Terpilih dari 140 peserta
- **Getting Started with Data** — IBM SkillsBuild (Oktober 2026)
- **AI Career Readiness Program** — ASEAN Digital Academy (September 2026)
- **GCI World (angkatan April 2026)** — Program *data science* dan *machine learning*, Matsuo-Iwasawa Laboratory, The University of Tokyo

## Tech Stack Utama

| Kategori | Teknologi & Tools |
| :--- | :--- |
| **Bahasa & Runtime** | Python 3.13 |
| **Computer Vision & OCR** | OpenCV, EasyOCR, PaddleOCR (`paddle.inference`), Pillow |
| **Deep Learning & Data** | PyTorch, torchvision, NumPy, openpyxl |
| **Platform & Workflow** | Git, GitHub, Linux (Ubuntu / WSL 2), Google Colab, Streamlit Community Cloud |

## Roadmap Pengembangan

- [x] Membuat repositori `fathir-portfolio`
- [ ] Menentukan *framework frontend* dan konsep animasi/layout
- [ ] Membangun halaman responsif untuk Tentang, Proyek, dan Riset
- [ ] Menambahkan visual proyek, metrik hasil, dan tautan repositori
- [ ] Menambahkan tautan kontak (GitHub, LinkedIn, email)
- [ ] *Deploy* website dan menghubungkan custom domain
Accessibility & Motion
- Animations prioritize GPU-composited properties (`transform` and `opacity`) to keep scrolling smooth across devices.
- Respects `prefers-reduced-motion` preferences so motion-sensitive visitors get a clean, static reading flow.

## Pembuat

**Fathir Alif**  
Teknik Informatika — Fakultas Ilmu Komputer, Universitas Sriwijaya  
GitHub: [@fathiralif](https://github.com/fathiralif) · Email: [fathiralifdev@gmail.com](mailto:fathiralifdev@gmail.com)

---

## Architecture Notes
- Static client-side build for fast initial load and minimal hosting overhead.
- Phased rollouts focusing on responsive layout, lightweight motion, and project showcases.

## Roadmap
- [x] Initial repository setup and core layout
- [ ] Interactive animations and motion tuning
- [ ] Case study previews and final performance pass
