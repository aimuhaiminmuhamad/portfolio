import type { Period } from '../i18n/formatPeriod';
import type { Localized } from '../i18n/languages';
import { CERTIFICATES } from './certificates';

export type MilestoneKind = 'work' | 'education' | 'publication' | 'certificate' | 'award';

export interface Milestone {
  id: string;
  kind: MilestoneKind;
  /** Label navigasi timeline. */
  year: number;
  period: Period;
  title: string;
  organization: string;
  location?: string;
  highlights: Localized[];
  /** Link publikasi, kredensial, atau institusi; tombol hanya tampil jika diisi. */
  url?: string;
}

/** Satu pekerjaan (jalur atas) beserta pencapaian yang dimulai selama masa itu (jalur bawah). */
export interface CareerChapter {
  job: Milestone | null;
  /** Minimal satu; tiap item menjadi satu perhentian kamera. */
  items: Milestone[];
}

/** Judul, penerbit, dan link diambil dari certificates.ts agar cukup diubah di satu tempat. */
function fromCertificate(id: string, kind: 'certificate' | 'award', start: string): Milestone {
  const certificate = CERTIFICATES.find((item) => item.id === id);
  if (!certificate) throw new Error(`Sertifikat "${id}" tidak ada di certificates.ts`);
  const { title, issuer, year, note, verificationUrl } = certificate;
  return {
    id,
    kind,
    year,
    period: { start },
    title,
    organization: issuer,
    highlights: note ? [note] : [],
    url: verificationUrl,
  };
}

/** Terbaru lebih dulu: kamera bergerak ke kiri, mundur dalam waktu. */
export const CAREER: CareerChapter[] = [
  {
    job: {
      id: 'arco-head-of-it',
      kind: 'work',
      year: 2022,
      period: { start: '2022-06', end: 'present' },
      title: 'Head of IT',
      organization: 'Augmented Reality & Co.',
      location: 'Jakarta, Indonesia (hybrid)',
      highlights: [
        {
          en: 'Lead and mentor a team of 4 engineers delivering 30+ AR, VR, MR, virtual tour, and interactive projects for B2B clients.',
          id: 'Memimpin dan membimbing 4 engineer dalam 30+ proyek AR, VR, MR, virtual tour, dan interaktif untuk klien B2B.',
          zh: '带领并指导 4 人工程师团队，为 B2B 客户交付 30 多个 AR、VR、MR、虚拟导览和互动项目。',
          ar: 'قيادة وتوجيه فريق من 4 مهندسين لتنفيذ أكثر من 30 مشروعًا في AR وVR وMR والجولات الافتراضية والتطبيقات التفاعلية لعملاء B2B.',
        },
        {
          en: 'Build immersive virtual tours (360° web and Unity WebGL) that open in any browser without installing an app.',
          id: 'Membangun virtual tour imersif (web 360° dan Unity WebGL) yang bisa dibuka dari browser tanpa instalasi.',
          zh: '构建沉浸式虚拟导览（360° 网页和 Unity WebGL），无需安装即可在浏览器中打开。',
          ar: 'بناء جولات افتراضية غامرة (ويب 360° وUnity WebGL) تعمل من أي متصفح دون تثبيت.',
        },
        {
          en: 'Translate client briefs into production-ready architectures spanning AR/VR, IoT devices, SDKs, APIs, and databases.',
          id: 'Menerjemahkan brief klien menjadi arsitektur siap produksi: AR/VR, perangkat IoT, SDK, API, dan database.',
          zh: '将客户需求转化为可投产的架构，涵盖 AR/VR、物联网设备、SDK、API 和数据库。',
          ar: 'تحويل متطلبات العملاء إلى بنى جاهزة للإنتاج تشمل AR/VR وأجهزة إنترنت الأشياء وSDK وAPI وقواعد البيانات.',
        },
        {
          en: 'Establish engineering standards: Git-based workflows, code reviews, and code encryption and obfuscation.',
          id: 'Menetapkan standar engineering: alur kerja Git, code review, serta enkripsi dan obfuscation kode.',
          zh: '制定工程规范：Git 工作流、代码审查，以及代码加密与混淆。',
          ar: 'وضع معايير هندسية: سير عمل Git ومراجعة الشيفرة وتشفيرها وإخفاؤها.',
        },
        {
          en: 'Integrate AI into XR products, such as avatar assistants, object recognition, and RAG.',
          id: 'Mengintegrasikan AI ke produk XR, seperti asisten avatar, object recognition, dan RAG.',
          zh: '将 AI 融入 XR 产品，例如虚拟形象助手、物体识别和 RAG。',
          ar: 'دمج الذكاء الاصطناعي في منتجات XR، مثل المساعد الافتراضي والتعرّف على الأجسام وRAG.',
        },
      ],
    },
    items: [
      fromCertificate('unity-vr-developer', 'certificate', '2024-11'),
    ],
  },
  {
    job: {
      id: 'zodiac-senior-unity',
      kind: 'work',
      year: 2020,
      period: { start: '2020-01', end: '2022-06' },
      title: 'Senior Unity3D Developer (AR, VR, MR, WebGL, Interactive App)',
      organization: 'Zodiac Solutions Pte Ltd',
      location: 'Singapore (remote)',
      highlights: [
        {
          en: 'Developed Unity WebGL games integrated with APIs, React Native, and Firebase.',
          id: 'Mengembangkan game Unity WebGL yang terintegrasi dengan API, React Native, dan Firebase.',
          zh: '开发与 API、React Native 和 Firebase 集成的 Unity WebGL 游戏。',
          ar: 'تطوير ألعاب Unity WebGL متكاملة مع واجهات API وReact Native وFirebase.',
        },
        {
          en: 'Built applications for HoloLens 2, Kinect, Leap Motion, and interactive tables, sliders, and walls.',
          id: 'Membuat aplikasi HoloLens 2, Kinect, Leap Motion, interactive table, slider, dan wall.',
          zh: '开发 HoloLens 2、Kinect、Leap Motion 以及互动桌、互动滑轨屏和互动墙应用。',
          ar: 'بناء تطبيقات HoloLens 2 وKinect وLeap Motion والطاولات والشاشات المنزلقة والجدران التفاعلية.',
        },
        {
          en: 'Developed AR for mobile, web, and PC, including WebAR with 8th Wall and Instagram filters.',
          id: 'Mengembangkan AR untuk mobile, web, dan PC, termasuk WebAR dengan 8th Wall dan filter Instagram.',
          zh: '开发移动端、网页和 PC 端 AR，包括基于 8th Wall 的 WebAR 和 Instagram 滤镜。',
          ar: 'تطوير الواقع المعزّز للجوال والويب والحاسوب، بما في ذلك WebAR عبر 8th Wall وفلاتر Instagram.',
        },
        {
          en: 'Implemented TCP/UDP communication for interactive applications.',
          id: 'Menerapkan komunikasi TCP/UDP untuk aplikasi interaktif.',
          zh: '为互动应用实现 TCP/UDP 通信。',
          ar: 'تنفيذ اتصالات TCP/UDP للتطبيقات التفاعلية.',
        },
      ],
    },
    items: [
      {
        id: 'ijaidm-yolo',
        kind: 'publication',
        year: 2021,
        period: { start: '2021-11-20' },
        title:
          'Real-Time Detection of Face Masked & Face Shield Using YOLO Algorithm with Pre-Trained Model and Darknet',
        organization: 'Indonesian Journal of Artificial Intelligence and Data Mining (IJAIDM)',
        highlights: [
          {
            en: 'A deep learning model that detects face masks and face shields in real time using custom datasets.',
            id: 'Model deep learning untuk mendeteksi masker dan face shield secara real-time dengan dataset kustom.',
            zh: '使用自定义数据集实时检测口罩和面罩的深度学习模型。',
            ar: 'نموذج تعلّم عميق يكتشف الكمامات وواقيات الوجه في الوقت الفعلي باستخدام بيانات مخصّصة.',
          },
          {
            en: 'Uses YOLOv3, YOLOv3-Tiny, YOLOv4, YOLOv4-Tiny, and YOLOv4-Tiny-3l on the Darknet framework.',
            id: 'Menggunakan YOLOv3, YOLOv3-Tiny, YOLOv4, YOLOv4-Tiny, dan YOLOv4-Tiny-3l pada framework Darknet.',
            zh: '在 Darknet 框架上使用 YOLOv3、YOLOv3-Tiny、YOLOv4、YOLOv4-Tiny 和 YOLOv4-Tiny-3l。',
            ar: 'يستخدم YOLOv3 وYOLOv3-Tiny وYOLOv4 وYOLOv4-Tiny وYOLOv4-Tiny-3l على إطار Darknet.',
          },
          {
            en: 'Compares average pooling and max pooling in the YOLO network.',
            id: 'Membandingkan average pooling dan max pooling pada jaringan YOLO.',
            zh: '比较 YOLO 网络中的平均池化与最大池化。',
            ar: 'يقارن بين average pooling وmax pooling في شبكة YOLO.',
          },
          {
            en: 'Authors: Muhamad Muhaimin and Wan Sen Tjong (President University).',
            id: 'Penulis: Muhamad Muhaimin dan Wan Sen Tjong (President University).',
            zh: '作者：Muhamad Muhaimin 与 Wan Sen Tjong（President University）。',
            ar: 'المؤلفان: Muhamad Muhaimin وWan Sen Tjong ‏(President University).',
          },
          {
            en: 'Vol. 4 No. 2, DOI 10.24014/ijaidm.v4i2.14235',
            id: 'Vol. 4 No. 2, DOI 10.24014/ijaidm.v4i2.14235',
            zh: '第 4 卷第 2 期，DOI 10.24014/ijaidm.v4i2.14235',
            ar: 'المجلد 4، العدد 2، DOI 10.24014/ijaidm.v4i2.14235',
          },
        ],
        url: 'https://ejournal.uin-suska.ac.id/index.php/IJAIDM/article/view/14235',
      },
      fromCertificate('yolo-custom-object-detection', 'certificate', '2021-06'),
      fromCertificate('yolo-v3-custom-data', 'certificate', '2020-09'),
    ],
  },
  {
    job: {
      id: 'jababeka-analysis-programmer',
      kind: 'work',
      year: 2018,
      period: { start: '2018-03', end: '2020-01' },
      title: 'Analysis Programmer',
      organization: 'PT. Kawasan Industri Jababeka, Tbk',
      location: 'Cikarang, Indonesia',
      highlights: [
        {
          en: 'Developed a VR virtual tour app for Jababeka Residence.',
          id: 'Mengembangkan aplikasi virtual tour VR untuk Jababeka Residence.',
          zh: '为 Jababeka Residence 开发 VR 虚拟导览应用。',
          ar: 'تطوير تطبيق جولة افتراضية VR لمشروع Jababeka Residence.',
        },
        {
          en: 'Developed a VR virtual tour app for Tanjung Lesung.',
          id: 'Mengembangkan aplikasi virtual tour VR untuk Tanjung Lesung.',
          zh: '为 Tanjung Lesung 开发 VR 虚拟导览应用。',
          ar: 'تطوير تطبيق جولة افتراضية VR لمنطقة Tanjung Lesung.',
        },
        {
          en: 'Analysed data using Elasticsearch and Kibana.',
          id: 'Menganalisis data dengan Elasticsearch dan Kibana.',
          zh: '使用 Elasticsearch 和 Kibana 分析数据。',
          ar: 'تحليل البيانات باستخدام Elasticsearch وKibana.',
        },
      ],
    },
    items: [
      {
        id: 'president-university',
        kind: 'education',
        year: 2019,
        period: { start: '2019', end: '2021' },
        title: 'Master of Science in Information Technology (MSIT), Computer Science',
        organization: 'President University',
        highlights: [
          {
            en: 'GPA 3.67 out of 4.00.',
            id: 'IPK 3,67 dari 4,00.',
            zh: '绩点 3.67（满分 4.00）。',
            ar: 'المعدل التراكمي 3.67 من 4.00.',
          },
          {
            en: 'Fully funded by the Jabar Future Leader Scholarship.',
            id: 'Beasiswa penuh Jabar Future Leader Scholarship.',
            zh: '获 Jabar Future Leader Scholarship 全额奖学金资助。',
            ar: 'منحة كاملة من Jabar Future Leader Scholarship.',
          },
        ],
      },
    ],
  },
  {
    job: {
      id: 'arco-senior-programmer',
      kind: 'work',
      year: 2014,
      period: { start: '2014-04', end: '2018-03' },
      title: 'Senior Programmer AR, VR, MR',
      organization: 'Augmented Reality & Co.',
      location: 'West Jakarta, Indonesia',
      highlights: [
        {
          en: 'Developed AR, VR, and MR applications for Android and iOS using Unity3D and C#.',
          id: 'Mengembangkan aplikasi AR, VR, dan MR untuk Android dan iOS dengan Unity3D dan C#.',
          zh: '使用 Unity3D 和 C# 开发 Android 与 iOS 平台的 AR、VR 和 MR 应用。',
          ar: 'تطوير تطبيقات AR وVR وMR لنظامي Android وiOS باستخدام Unity3D وC#.',
        },
        {
          en: 'Built AR/VR games with Kinect, Leap Motion, HoloLens, Epson BT-300, HTC Vive, and Oculus.',
          id: 'Membuat game AR/VR dengan Kinect, Leap Motion, HoloLens, Epson BT-300, HTC Vive, dan Oculus.',
          zh: '使用 Kinect、Leap Motion、HoloLens、Epson BT-300、HTC Vive 和 Oculus 制作 AR/VR 游戏。',
          ar: 'بناء ألعاب AR/VR باستخدام Kinect وLeap Motion وHoloLens وEpson BT-300 وHTC Vive وOculus.',
        },
        {
          en: 'Researched new AR/VR SDKs and shaped solution ideas for clients.',
          id: 'Melakukan riset SDK AR/VR baru dan merancang ide solusi untuk klien.',
          zh: '研究新的 AR/VR SDK，并为客户构思解决方案。',
          ar: 'البحث في حزم SDK الجديدة لتقنيات AR/VR وابتكار حلول للعملاء.',
        },
      ],
    },
    items: [
      fromCertificate('unitedbyhcl-hackathon', 'certificate', '2017-09'),
      fromCertificate('auggie-award-2016', 'award', '2016'),
      fromCertificate('smarties-apac-2015', 'award', '2015-02'),
    ],
  },
  {
    job: {
      id: 'smartsoftindo-ar-programmer',
      kind: 'work',
      year: 2013,
      period: { start: '2013-10', end: '2014-04' },
      title: 'Augmented Reality Programmer',
      organization: 'PT. Smartsoftindo International',
      location: 'Jakarta, Indonesia',
      highlights: [
        {
          en: 'Developed an educational Augmented Reality book with Unity3D and OpenSpace3D.',
          id: 'Mengembangkan buku edukasi Augmented Reality dengan Unity3D dan OpenSpace3D.',
          zh: '使用 Unity3D 和 OpenSpace3D 开发增强现实教育图书。',
          ar: 'تطوير كتاب تعليمي بالواقع المعزّز باستخدام Unity3D وOpenSpace3D.',
        },
      ],
    },
    items: [
      fromCertificate('lsp-junior-programmer', 'certificate', '2014-02'),
    ],
  },
  {
    job: null,
    items: [
      {
        id: 'unsika',
        kind: 'education',
        year: 2009,
        period: { start: '2009', end: '2013' },
        title: "Bachelor's degree, Computer Engineering",
        organization: 'University of Singaperbangsa Karawang',
        highlights: [
          {
            en: 'GPA 3.21 out of 4.00.',
            id: 'IPK 3,21 dari 4,00.',
            zh: '绩点 3.21（满分 4.00）。',
            ar: 'المعدل التراكمي 3.21 من 4.00.',
          },
        ],
      },
    ],
  },
];

export interface CareerStop {
  job: Milestone | null;
  item: Milestone;
  /** True jika kamera baru memasuki pekerjaan ini. */
  isJobStart: boolean;
}

/** Satu perhentian per item jalur bawah; urutannya sama dengan TIMELINE_STOPS di waypoints.ts. */
export const CAREER_STOPS: CareerStop[] = CAREER.flatMap(({ job, items }) =>
  items.map((item, index) => ({ job, item, isJobStart: index === 0 })),
);
