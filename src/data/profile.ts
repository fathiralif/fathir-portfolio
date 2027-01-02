export type Locale = 'en' | 'id';

export interface LocalizedText {
  readonly en: string;
  readonly id: string;
}

export interface ProfileLink {
  readonly id: string;
  readonly label: LocalizedText;
  readonly value: string;
  readonly href: string;
}

export interface ArchiveStat {
  readonly value: string;
  readonly label: LocalizedText;
  readonly note: LocalizedText;
}

export interface PipelineStage {
  readonly code: string;
  readonly title: LocalizedText;
  readonly environment: string;
  readonly stack: readonly string[];
  readonly summary: LocalizedText;
}

export interface ProjectMetric {
  readonly label: LocalizedText;
  readonly value: string;
}

export interface ProjectTabSpec {
  readonly code: string;
  readonly label: string;
  readonly description: LocalizedText;
}

export interface ProjectEntry {
  readonly id: string;
  readonly catalogNo: string;
  readonly slug: string;
  readonly title: LocalizedText;
  readonly subtitle: LocalizedText;
  readonly period: string;
  readonly status: LocalizedText;
  readonly summary: LocalizedText;
  readonly repository?: {
    readonly label: string;
    readonly href: string;
  };
  readonly metrics: readonly ProjectMetric[];
  readonly stages?: readonly PipelineStage[];
  readonly evaluatedModels?: readonly string[];
  readonly venue?: LocalizedText;
  readonly dashboardTabs?: readonly ProjectTabSpec[];
  readonly stack: readonly string[];
}

export interface CredentialEntry {
  readonly id: string;
  readonly dateLabel: LocalizedText;
  readonly title: LocalizedText;
  readonly organization: string;
  readonly outcome: LocalizedText;
}

export interface ToolItem {
  readonly name: string;
  readonly role: LocalizedText;
}

export interface ToolGroup {
  readonly id: string;
  readonly heading: LocalizedText;
  readonly items: readonly ToolItem[];
}

export interface PortfolioUI {
  readonly skipToContent: LocalizedText;
  readonly languageLabel: LocalizedText;
  readonly nav: {
    readonly projects: LocalizedText;
    readonly credentials: LocalizedText;
    readonly tools: LocalizedText;
    readonly contact: LocalizedText;
  };
  readonly sections: {
    readonly overviewLabel: LocalizedText;
    readonly ledgerLabel: LocalizedText;
    readonly projectsNumber: string;
    readonly projectsTitle: LocalizedText;
    readonly projectsLead: LocalizedText;
    readonly credentialsNumber: string;
    readonly credentialsTitle: LocalizedText;
    readonly credentialsLead: LocalizedText;
    readonly toolsNumber: string;
    readonly toolsTitle: LocalizedText;
    readonly toolsLead: LocalizedText;
    readonly contactNumber: string;
    readonly contactTitle: LocalizedText;
    readonly contactLead: LocalizedText;
  };
  readonly labels: {
    readonly repository: LocalizedText;
    readonly pipelineEvolution: LocalizedText;
    readonly evaluatedModels: LocalizedText;
    readonly venue: LocalizedText;
    readonly dashboardModules: LocalizedText;
    readonly stack: LocalizedText;
    readonly editionNote: LocalizedText;
    readonly academicHome: LocalizedText;
    readonly focusAreas: LocalizedText;
    readonly primaryNavigation: LocalizedText;
    readonly backToTop: LocalizedText;
  };
}

export interface ProfileData {
  readonly identity: {
    readonly fullName: string;
    readonly handle: string;
    readonly repoName: string;
    readonly email: string;
    readonly department: LocalizedText;
    readonly faculty: LocalizedText;
    readonly university: string;
    readonly shortUniversity: string;
    readonly location: LocalizedText;
    readonly headline: LocalizedText;
    readonly bio: LocalizedText;
    readonly focusAreas: readonly LocalizedText[];
    readonly links: readonly ProfileLink[];
  };
  readonly ui: PortfolioUI;
  readonly archiveStats: readonly ArchiveStat[];
  readonly projects: readonly ProjectEntry[];
  readonly credentials: readonly CredentialEntry[];
  readonly toolGroups: readonly ToolGroup[];
  readonly colophon: LocalizedText;
}

export const PROFILE: ProfileData = {
  identity: {
    fullName: 'Fathir Alif',
    handle: 'github.com/fathiralif',
    repoName: 'fathir-portfolio',
    email: 'fathiralifdev@gmail.com',
    department: {
      en: 'Informatics Engineering',
      id: 'Teknik Informatika',
    },
    faculty: {
      en: 'Faculty of Computer Science',
      id: 'Fakultas Ilmu Komputer',
    },
    university: 'Universitas Sriwijaya',
    shortUniversity: 'UNSRI',
    location: {
      en: 'South Sumatra, Indonesia',
      id: 'Sumatera Selatan, Indonesia',
    },
    headline: {
      en: 'Applied machine learning, computer vision pipelines, and empirical data engineering.',
      id: 'Applied machine learning, pipeline computer vision, dan data engineering berbasis riset.',
    },
    bio: {
      en: 'Undergraduate researcher and builder studying Informatics Engineering at the Faculty of Computer Science, Universitas Sriwijaya (UNSRI). My work centers on high-volume OCR systems, vision-language fallbacks, comparative time-series modeling, and structured analytical interfaces.',
      id: 'Mahasiswa Teknik Informatika di Fakultas Ilmu Komputer, Universitas Sriwijaya (UNSRI). Fokus saya berada pada sistem OCR berskala besar, pipeline vision-language, peramalan runtun waktu komparatif, serta antarmuka analitik yang terstruktur.',
    },
    focusAreas: [
      { en: 'Applied Machine Learning', id: 'Applied Machine Learning' },
      { en: 'Computer Vision & OCR', id: 'Computer Vision & OCR' },
      { en: 'Data Engineering', id: 'Data Engineering' },
    ],
    links: [
      {
        id: 'github',
        label: { en: 'GitHub', id: 'GitHub' },
        value: 'github.com/fathiralif',
        href: 'https://github.com/fathiralif',
      },
      {
        id: 'repo',
        label: { en: 'Portfolio Repository', id: 'Repositori Portofolio' },
        value: 'fathiralif/fathir-portfolio',
        href: 'https://github.com/fathiralif/fathir-portfolio',
      },
      {
        id: 'email',
        label: { en: 'Email', id: 'Email' },
        value: 'fathiralifdev@gmail.com',
        href: 'mailto:fathiralifdev@gmail.com',
      },
    ],
  },

  ui: {
    skipToContent: {
      en: 'Skip to main content',
      id: 'Langsung ke konten utama',
    },
    languageLabel: {
      en: 'Language selection',
      id: 'Pilihan bahasa',
    },
    nav: {
      projects: { en: 'Projects', id: 'Proyek' },
      credentials: { en: 'Credentials', id: 'Kredensial' },
      tools: { en: 'Tools', id: 'Tools' },
      contact: { en: 'Contact', id: 'Kontak' },
    },
    sections: {
      overviewLabel: {
        en: 'Monograph / Plain-Text Edition',
        id: 'Monograf / Edisi Teks Terbuka',
      },
      ledgerLabel: {
        en: 'Index Figures',
        id: 'Angka Indeks',
      },
      projectsNumber: '01',
      projectsTitle: {
        en: 'Selected Works & Research',
        id: 'Proyek & Riset Pilihan',
      },
      projectsLead: {
        en: 'Documented production pipelines, peer-reviewed modeling research, and structured analytical tooling.',
        id: 'Pipeline produksi terdokumentasi, penelitian pemodelan peer-reviewed, dan aplikasi analitik terstruktur.',
      },
      credentialsNumber: '02',
      credentialsTitle: {
        en: 'Programs & Credentials',
        id: 'Program & Kredensial',
      },
      credentialsLead: {
        en: 'Selected fellowships, mentorship cohorts, coursework, and campus leadership shortlists.',
        id: 'Program pelatihan, kohort mentorship, sertifikasi, dan seleksi organisasi pilihan.',
      },
      toolsNumber: '03',
      toolsTitle: {
        en: 'Core Tools',
        id: 'Perangkat Utama',
      },
      toolsLead: {
        en: 'Primary stack used across vision pipelines, research experiments, interfaces, and daily development environments.',
        id: 'Teknologi inti yang digunakan pada pipeline visi komputer, eksperimen riset, antarmuka web, dan lingkungan kerja harian.',
      },
      contactNumber: '04',
      contactTitle: {
        en: 'Correspondence & Source',
        id: 'Korespondensi & Sumber',
      },
      contactLead: {
        en: 'Open to research discussions, applied ML collaborations, and engineering opportunities.',
        id: 'Terbuka untuk diskusi riset, kolaborasi applied ML, dan peluang rekayasa perangkat lunak.',
      },
    },
    labels: {
      repository: { en: 'Source repository', id: 'Repositori sumber' },
      pipelineEvolution: { en: 'Pipeline evolution', id: 'Evolusi pipeline' },
      evaluatedModels: { en: 'Evaluated models', id: 'Model yang dievaluasi' },
      venue: { en: 'Venue', id: 'Forum publikasi' },
      dashboardModules: { en: 'Dashboard views', id: 'Modul dasbor' },
      stack: { en: 'Stack', id: 'Teknologi' },
      editionNote: {
        en: 'Phase 1 — Accessible archival reading edition',
        id: 'Fase 1 — Edisi baca arsip yang aksesibel',
      },
      academicHome: {
        en: 'Academic affiliation',
        id: 'Afiliasi akademik',
      },
      focusAreas: {
        en: 'Focus areas',
        id: 'Bidang fokus',
      },
      primaryNavigation: {
        en: 'Primary navigation',
        id: 'Navigasi utama',
      },
      backToTop: {
        en: 'Back to top',
        id: 'Kembali ke atas',
      },
    },
  },

  archiveStats: [
    {
      value: '355,488',
      label: { en: 'Field photos in corpus', id: 'Foto lapangan dalam korpus' },
      note: { en: '202612.zip (~20.9 GB, 4 parts)', id: '202612.zip (~20,9 GB, 4 arsip)' },
    },
    {
      value: '4',
      label: { en: 'Forecasting models compared', id: 'Model peramalan dibandingkan' },
      note: { en: 'SARIMAX, RF, LSTM, GRU', id: 'SARIMAX, RF, LSTM, GRU' },
    },
    {
      value: '140',
      label: { en: 'ASEAN Ahead mentorship cohort', id: 'Peserta kohort ASEAN Ahead' },
      note: { en: 'Selected for 2027 peer track', id: 'Terpilih untuk kohort 2027' },
    },
    {
      value: '5',
      label: { en: 'Zomato dashboard modules', id: 'Tab dasbor analitik Zomato' },
      note: { en: 'Overview through ETA prediction', id: 'Overview hingga Prediksi ETA' },
    },
  ],

  projects: [
    {
      id: 'pln-ocr',
      catalogNo: '01.A',
      slug: 'Deteksi-tahun-produksi-meteran-pln',
      title: {
        en: 'Deteksi-tahun-produksi-meteran-pln',
        id: 'Deteksi-tahun-produksi-meteran-pln',
      },
      subtitle: {
        en: 'Two-stage OCR & vision-language cascade for electricity meter production years',
        id: 'Cascade OCR & vision-language dua tahap untuk deteksi tahun produksi meteran listrik',
      },
      period: '2026',
      status: {
        en: 'Collaborative engineering pipeline',
        id: 'Pipeline rekayasa kolaboratif',
      },
      summary: {
        en: 'Automated computer vision pipeline extracting and recording manufacturing years from 355,488 electricity meter photographs into structured Excel outputs. Architected to ingest the 202612.zip archive (~20.9 GB split across 4 archives) by routing clear captures through fast OCR before escalating difficult frames to a quantized vision-language model.',
        id: 'Pipeline computer vision otomatis untuk mengekstrak dan merekam tahun produksi dari 355.488 foto meteran listrik ke dalam berkas Excel terstruktur. Dirancang memproses arsip 202612.zip (~20,9 GB yang dibagi menjadi 4 bagian) dengan menyaring gambar jelas melalui OCR cepat sebelum meneruskan kasus sulit ke model vision-language terkuantisasi.',
      },
      repository: {
        label: 'Gorlock3/Deteksi-tahun-produksi-meteran-pln',
        href: 'https://github.com/Gorlock3/Deteksi-tahun-produksi-meteran-pln',
      },
      metrics: [
        { label: { en: 'Photographs', id: 'Jumlah foto' }, value: '355,488' },
        { label: { en: 'Source archive', id: 'Arsip sumber' }, value: '202612.zip' },
        { label: { en: 'Archive size', id: 'Ukuran arsip' }, value: '~20.9 GB' },
        { label: { en: 'Split volume', id: 'Volume terbagi' }, value: '4' },
        { label: { en: 'Early Colab batch', id: 'Batch Colab awal' }, value: '>10,000 (kloter_1)' },
        { label: { en: 'Compute target', id: 'Target komputasi' }, value: 'Kaggle GPU T4 x2' },
      ],
      stages: [
        {
          code: 'I',
          title: {
            en: 'Initial prototype & Colab batch',
            id: 'Prototipe awal & batch Colab',
          },
          environment: 'pln.py · Google Colab (kloter_1)',
          stack: ['EasyOCR', 'OpenCV', 'openpyxl'],
          summary: {
            en: 'Established the baseline extraction script (pln.py) with OpenCV preprocessing, EasyOCR inference, and structured Excel logging via openpyxl, validated on the kloter_1 Colab batch exceeding 10,000 photos.',
            id: 'Membangun skrip dasar pln.py dengan prapemrosesan OpenCV, inferensi EasyOCR, dan pencatatan Excel menggunakan openpyxl, diuji pada batch Google Colab kloter_1 lebih dari 10.000 foto.',
          },
        },
        {
          code: 'II',
          title: {
            en: 'Two-stage RapidOCR + VLM cascade',
            id: 'Cascade dua tahap RapidOCR + VLM',
          },
          environment: 'Kaggle Notebooks · GPU T4 x2',
          stack: ['RapidOCR', 'Qwen2.5-VL-7B-AWQ', 'OpenCV'],
          summary: {
            en: 'Re-architected into a two-stage cascade pairing RapidOCR for rapid first-pass screening with Qwen2.5-VL-7B-AWQ for hard, occluded, or rotated meter plates across dual T4 GPU notebooks.',
            id: 'Dirancang ulang menjadi cascade dua tahap yang menggabungkan RapidOCR untuk penyaringan cepat tahap pertama dengan Qwen2.5-VL-7B-AWQ untuk foto meteran yang sulit, terhalang, atau miring pada notebook dual GPU T4.',
          },
        },
      ],
      stack: [
        'Python',
        'RapidOCR',
        'Qwen2.5-VL-7B-AWQ',
        'OpenCV',
        'EasyOCR',
        'PaddleOCR',
        'PyTorch',
        'openpyxl',
      ],
    },
    {
      id: 'ars-forecasting',
      catalogNo: '01.B',
      slug: 'time-series-forecasting-ars-unsri-2026',
      title: {
        en: 'Comparative Time-Series Forecasting Study',
        id: 'Studi Komparasi Peramalan Runtun Waktu',
      },
      subtitle: {
        en: 'Peer-reviewed evaluation of statistical, ensemble, and recurrent architectures on chicken price forecasting',
        id: 'Penelitian peer-reviewed yang membandingkan model statistik, ensemble, dan rekuren untuk peramalan harga ayam',
      },
      period: 'Nov 2026',
      status: {
        en: 'Accepted for publication & presentation',
        id: 'Diterima untuk publikasi & presentasi',
      },
      summary: {
        en: 'Evaluates classical statistical modeling against tree-based regression and deep recurrent sequence architectures under a unified comparative benchmark for commodity price forecasting.',
        id: 'Mengevaluasi pemodelan statistik klasik dibandingkan regresi berbasis pohon dan arsitektur sekuensial rekuren dalam kerangka uji komparatif yang seragam untuk peramalan harga komoditas ayam.',
      },
      venue: {
        en: '8th Annual Research Seminar (ARS), Faculty of Computer Science, Universitas Sriwijaya — November 2026',
        id: '8th Annual Research Seminar (ARS), Fakultas Ilmu Komputer, Universitas Sriwijaya — November 2026',
      },
      metrics: [
        { label: { en: 'Forum', id: 'Forum' }, value: 'ARS UNSRI' },
        { label: { en: 'Date', id: 'Tanggal' }, value: 'Nov 2026' },
        { label: { en: 'Models', id: 'Model' }, value: '4' },
      ],
      evaluatedModels: ['SARIMAX', 'Random Forest', 'LSTM', 'GRU'],
      stack: ['Python', 'SARIMAX', 'Random Forest', 'LSTM', 'GRU'],
    },
    {
      id: 'zomato-dashboard',
      catalogNo: '01.C',
      slug: 'zomato-delivery-analytics-dashboard',
      title: {
        en: 'Zomato Delivery Analytics Dashboard',
        id: 'Dasbor Analitik Pengiriman Zomato',
      },
      subtitle: {
        en: 'Multi-view delivery operations dashboard spanning delay drivers, temporal trends, couriers, and ETA estimation',
        id: 'Dasbor analitik operasional pengiriman multi-tab mencakup faktor keterlambatan, pola waktu, kurir, dan prediksi ETA',
      },
      period: '2026',
      status: {
        en: 'Interactive analytics application',
        id: 'Aplikasi analitik interaktif',
      },
      summary: {
        en: 'Organizes delivery performance diagnostics into five focused analytical views—moving from high-level operational health down to delay drivers, temporal patterns, courier and zone distribution, and ETA prediction.',
        id: 'Menyusun diagnostik performa pengiriman ke dalam lima tampilan analitik terfokus—mulai dari ringkasan operasional, faktor keterlambatan, pola waktu, distribusi kurir dan wilayah, hingga prediksi ETA.',
      },
      metrics: [
        { label: { en: 'Views', id: 'Jumlah tab' }, value: '5' },
        { label: { en: 'Domain', id: 'Domain' }, value: 'Delivery ETA' },
      ],
      dashboardTabs: [
        {
          code: '01',
          label: 'Overview',
          description: {
            en: 'Executive summary of delivery performance and operational metrics.',
            id: 'Ringkasan utama performa pengiriman dan metrik operasional.',
          },
        },
        {
          code: '02',
          label: 'Faktor Keterlambatan',
          description: {
            en: 'Breakdown of variables contributing to late deliveries.',
            id: 'Analisis variabel yang berkontribusi terhadap keterlambatan.',
          },
        },
        {
          code: '03',
          label: 'Pola Waktu',
          description: {
            en: 'Temporal distribution of order volume and turnaround behavior.',
            id: 'Distribusi temporal volume pesanan dan durasi pengiriman.',
          },
        },
        {
          code: '04',
          label: 'Kurir & Wilayah',
          description: {
            en: 'Courier performance comparison and regional delivery coverage.',
            id: 'Perbandingan performa kurir dan cakupan wilayah pengiriman.',
          },
        },
        {
          code: '05',
          label: 'Prediksi ETA',
          description: {
            en: 'Estimated time of arrival prediction interface.',
            id: 'Antarmuka prediksi estimasi waktu tiba (ETA).',
          },
        },
      ],
      stack: ['Python', 'Streamlit', 'Data Analytics', 'ETA Modeling'],
    },
  ],

  credentials: [
    {
      id: 'asean-ahead-mentorship',
      dateLabel: { en: '2027 Cohort', id: 'Kohort 2027' },
      title: {
        en: 'ASEAN Ahead Cross-Country Peer Mentorship',
        id: 'ASEAN Ahead Cross-Country Peer Mentorship',
      },
      organization: 'ASEAN Ahead',
      outcome: {
        en: 'Selected among 140 participants for the 2027 cross-country peer mentorship track.',
        id: 'Terpilih dari 140 peserta untuk program mentorship lintas negara angkatan 2027.',
      },
    },
    {
      id: 'ibm-skillsbuild-data',
      dateLabel: { en: 'Oct 2026', id: 'Okt 2026' },
      title: {
        en: 'Getting Started with Data',
        id: 'Getting Started with Data',
      },
      organization: 'IBM SkillsBuild',
      outcome: {
        en: 'Foundational data literacy and applied data workflows credential.',
        id: 'Sertifikasi dasar literasi data dan alur kerja pengolahan data.',
      },
    },
    {
      id: 'asean-ai-readiness',
      dateLabel: { en: 'Sep 2026', id: 'Sep 2026' },
      title: {
        en: 'AI Career Readiness Program',
        id: 'AI Career Readiness Program',
      },
      organization: 'ASEAN Ahead · ASEAN Digital Academy',
      outcome: {
        en: 'Completed applied AI career readiness track ahead of the 2027 peer mentorship selection.',
        id: 'Menyelesaikan program kesiapan karier AI sebelum terpilih ke kohort mentorship 2027.',
      },
    },
    {
      id: 'gci-world-utokyo',
      dateLabel: { en: 'Apr 2026', id: 'Apr 2026' },
      title: {
        en: 'GCI World (April 2026 Cohort)',
        id: 'GCI World (Angkatan April 2026)',
      },
      organization: 'Matsuo-Iwasawa Lab, The University of Tokyo',
      outcome: {
        en: 'Global Consumer Intelligence data science and machine learning cohort.',
        id: 'Program data science dan machine learning Global Consumer Intelligence.',
      },
    },
    {
      id: 'digistar-club-unsri',
      dateLabel: { en: 'Mar 2026', id: 'Mar 2026' },
      title: {
        en: 'Digistar Club UNSRI 2026 Rangers',
        id: 'Digistar Club UNSRI 2026 Rangers',
      },
      organization: 'Digistar Club UNSRI',
      outcome: {
        en: 'Shortlisted for the Rangers interview stage.',
        id: 'Lolos daftar pendek (shortlist) tahap wawancara Rangers.',
      },
    },
  ],

  toolGroups: [
    {
      id: 'vision-ml',
      heading: {
        en: 'Vision, OCR & ML',
        id: 'Visi Komputer, OCR & ML',
      },
      items: [
        {
          name: 'Python',
          role: {
            en: 'Core scripting, modeling, and batch pipeline orchestration',
            id: 'Bahasa utama untuk skrip, pemodelan, dan orkestrasi pipeline',
          },
        },
        {
          name: 'RapidOCR',
          role: {
            en: 'High-throughput stage-one OCR screening on field imagery',
            id: 'Penyaringan OCR tahap pertama berkecepatan tinggi',
          },
        },
        {
          name: 'OpenCV',
          role: {
            en: 'Image preprocessing, cropping, and geometric normalization',
            id: 'Prapemrosesan citra, pemotongan, dan normalisasi geometri',
          },
        },
        {
          name: 'VLM pipelines',
          role: {
            en: 'Quantized vision-language fallback inference (Qwen2.5-VL-7B-AWQ)',
            id: 'Inferensi fallback vision-language terkuantisasi (Qwen2.5-VL-7B-AWQ)',
          },
        },
      ],
    },
    {
      id: 'apps-web',
      heading: {
        en: 'Interfaces & Web',
        id: 'Antarmuka & Web',
      },
      items: [
        {
          name: 'Streamlit',
          role: {
            en: 'Interactive analytical dashboards and model inspection views',
            id: 'Dasbor analitik interaktif dan tampilan evaluasi model',
          },
        },
        {
          name: 'TypeScript',
          role: {
            en: 'Strict typed application architecture and data contracts',
            id: 'Arsitektur aplikasi bertipe ketat dan kontrak data terstruktur',
          },
        },
        {
          name: 'React',
          role: {
            en: 'Component-driven editorial and interactive user interfaces',
            id: 'Antarmuka pengguna editorial dan interaktif berbasis komponen',
          },
        },
      ],
    },
    {
      id: 'environment',
      heading: {
        en: 'Workflow & Systems',
        id: 'Alur Kerja & Sistem',
      },
      items: [
        {
          name: 'Git',
          role: {
            en: 'Version control and collaborative experiment tracking',
            id: 'Kontrol versi dan kolaborasi pelacakan eksperimen',
          },
        },
        {
          name: 'WSL2/Ubuntu',
          role: {
            en: 'Linux-first development runtime for reproducible ML workflows',
            id: 'Lingkungan pengembangan Linux untuk alur kerja ML yang reprodusibel',
          },
        },
      ],
    },
  ],

  colophon: {
    en: 'Typeset in Instrument Serif, Plus Jakarta Sans, and JetBrains Mono. Built as a strict TypeScript single-source archival portfolio.',
    id: 'Disusun dengan Instrument Serif, Plus Jakarta Sans, dan JetBrains Mono. Dibangun sebagai portofolio arsip TypeScript dengan satu sumber data.',
  },
};
