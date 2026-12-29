import type { Localized } from '../i18n/languages';

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  year: number;
  /** Keterangan singkat, misalnya masa berlaku atau kategori penghargaan. */
  note?: Localized;
  /** Path relatif terhadap folder public/. Kosongkan jika gambarnya tidak ada; wajib untuk tiga yang pertama. */
  image?: string;
  /** Tombol verifikasi hanya tampil jika diisi. */
  verificationUrl?: string;
}

/** Tiga yang pertama tampil di bingkai 3D. */
export const CERTIFICATES: Certificate[] = [
  {
    id: 'unity-vr-developer',
    title: 'Unity Certified User: VR Developer',
    issuer: 'Unity',
    year: 2024,
    note: {
      en: 'Valid Nov 2024 - Nov 2027',
      id: 'Berlaku Nov 2024 - Nov 2027',
      zh: '有效期：2024年11月 - 2027年11月',
      ar: 'صالحة من نوفمبر 2024 إلى نوفمبر 2027',
    },
    image: '/certificates/unity-vr-developer.webp',
    verificationUrl:
      'https://www.credly.com/badges/da0e46a8-c0e4-41ac-8163-25659aadc3e3/linked_in_profile',
  },
  {
    id: 'auggie-award-2016',
    title: 'Auggie Award 2016: Best Campaign',
    issuer: 'Augmented World Expo (AWE)',
    year: 2016,
    note: {
      en: 'For the Dutch Lady Flying Farm app (Android and iOS) at Augmented Reality & Co., with programming as the main contribution.',
      id: 'Untuk aplikasi Dutch Lady Flying Farm (Android dan iOS) di Augmented Reality & Co., dengan kontribusi utama pada pemrograman.',
      zh: '获奖作品为 Augmented Reality & Co. 的 Dutch Lady Flying Farm 应用（Android 和 iOS），主要负责编程。',
      ar: 'عن تطبيق Dutch Lady Flying Farm (Android وiOS) في Augmented Reality & Co.، وكانت المساهمة الرئيسية في البرمجة.',
    },
    image: '/certificates/auggie-award-2016.webp',
    verificationUrl:
      'https://medium.com/awe-blog/2016-auggie-award-winners-1b5ce4ef0307',
  },
  {
    id: 'smarties-apac-2015',
    title: 'The Smarties APAC 2015: Gold & Silver',
    issuer: 'The Smarties APAC',
    year: 2015,
    note: {
      en: 'Gold: Cross Media / Cross Mobile Integration. Silver: Most Engaging Mobile Creative. For the Dutch Lady app at Augmented Reality & Co.',
      id: 'Gold: Cross Media / Cross Mobile Integration. Silver: Most Engaging Mobile Creative. Untuk aplikasi Dutch Lady di Augmented Reality & Co.',
      zh: '金奖：Cross Media / Cross Mobile Integration。银奖：Most Engaging Mobile Creative。获奖作品为 Augmented Reality & Co. 的 Dutch Lady 应用。',
      ar: 'ذهبية: Cross Media / Cross Mobile Integration. فضية: Most Engaging Mobile Creative. عن تطبيق Dutch Lady في Augmented Reality & Co.',
    },
    image: '/certificates/smarties-apac-2015.webp',
    verificationUrl:
      'https://player.vimeo.com/video/143684949',
  },
  {
    id: 'yolo-custom-object-detection',
    title: 'Computer Vision: YOLO Custom Object Detection with Colab GPU',
    issuer: 'Udemy',
    year: 2021,
    image: '/certificates/yolo-custom-object-detection.webp',
    verificationUrl: 'https://ude.my/UC-dd2da912-5d08-4c3b-af83-5d646ab4fcad',
  },
  {
    id: 'yolo-v3-custom-data',
    title: 'Training YOLO v3 for Objects Detection with Custom Data',
    issuer: 'Udemy',
    year: 2020,
    image: '/certificates/yolo-v3-custom-data.webp',
    verificationUrl: 'https://ude.my/UC-4439ae21-23e8-40c1-b59d-65f4d8e471a5',
  },
  {
    id: 'unitedbyhcl-hackathon',
    title: 'Final 10 #unitedbyHCL Hackathon, Old Trafford, UK',
    issuer: 'HackerEarth',
    year: 2017,
    note: {
      en: 'Certificate of excellence',
      id: 'Sertifikat keunggulan',
      zh: '优秀证书',
      ar: 'شهادة تميّز',
    },
    image: '/certificates/unitedbyhcl-hackathon.webp',
    verificationUrl:
      'https://drive.google.com/file/d/0B2h4p-6sVhjceU0zVlJkaUtxQkU/view?resourcekey=0-PnFPA9K1rQng12UbRVnOQA',
  },
  {
    id: 'lsp-junior-programmer',
    title: 'Junior Programmer',
    issuer: 'Lembaga Sertifikasi Profesi Telematika',
    year: 2014,
    note: {
      en: 'Valid Feb 2014 - Feb 2016',
      id: 'Berlaku Feb 2014 - Feb 2016',
      zh: '有效期：2014年2月 - 2016年2月',
      ar: 'صالحة من فبراير 2014 إلى فبراير 2016',
    },
  },
];
