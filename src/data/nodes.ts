import { sameInAll, type Localized } from '../i18n/languages';
import type { NodeId } from './waypoints';

/** Tujuan fast-travel: semua node kecuali hero. */
export type TravelNodeId = Exclude<NodeId, 'hero'>;

export interface TravelNode {
  id: TravelNodeId;
  label: Localized;
  tagline: Localized;
}

/** Urutan menu HUD; samakan dengan urutan scrollOffset di waypoints.ts. */
export const TRAVEL_NODES: TravelNode[] = [
  {
    id: 'kinect',
    label: sameInAll('Kinect'),
    tagline: {
      en: 'Body tracking & motion installations',
      id: 'Body tracking & instalasi gerak',
      zh: '身体追踪与动作装置',
      ar: 'تتبّع الجسم والأعمال الحركية',
    },
  },
  {
    id: 'leap_motion',
    label: sameInAll('Leap Motion'),
    tagline: {
      en: 'Hand tracking & gestures',
      id: 'Hand tracking & gestur',
      zh: '手部追踪与手势',
      ar: 'تتبّع اليد والإيماءات',
    },
  },
  {
    id: 'arduino',
    label: sameInAll('Arduino'),
    tagline: {
      en: 'Sensors, kinetics & IoT',
      id: 'Sensor, kinetik & IoT',
      zh: '传感器、动态装置与物联网',
      ar: 'المستشعرات والحركة وإنترنت الأشياء',
    },
  },
  {
    id: 'interactive_table',
    label: {
      en: 'Interactive Table',
      id: 'Interactive Table',
      zh: '互动桌',
      ar: 'طاولة تفاعلية',
    },
    tagline: {
      en: 'Tangible UI & object recognition',
      id: 'Tangible UI & object recognition',
      zh: '实体交互与物体识别',
      ar: 'واجهات ملموسة والتعرّف على الأجسام',
    },
  },
  {
    id: 'desktop',
    label: {
      en: 'Desktop',
      id: 'Desktop',
      zh: '桌面端',
      ar: 'سطح المكتب',
    },
    tagline: {
      en: 'WebXR, 3D web & desktop apps',
      id: 'WebXR, web 3D & aplikasi desktop',
      zh: 'WebXR、3D 网页与桌面应用',
      ar: 'WebXR وويب ثلاثي الأبعاد وتطبيقات سطح المكتب',
    },
  },
  {
    id: 'mobile',
    label: {
      en: 'Smartphone',
      id: 'Smartphone',
      zh: '智能手机',
      ar: 'الهاتف الذكي',
    },
    tagline: {
      en: 'AR & companion apps',
      id: 'AR & aplikasi pendamping',
      zh: 'AR 与配套应用',
      ar: 'الواقع المعزّز والتطبيقات المرافقة',
    },
  },
  {
    id: 'vr',
    label: sameInAll('VR'),
    tagline: {
      en: 'Immersive experiences & games',
      id: 'Pengalaman imersif & game',
      zh: '沉浸式体验与游戏',
      ar: 'تجارب غامرة وألعاب',
    },
  },
  {
    id: 'hololens',
    label: sameInAll('HoloLens'),
    tagline: {
      en: 'Mixed Reality & holograms',
      id: 'Mixed Reality & hologram',
      zh: '混合现实与全息影像',
      ar: 'الواقع المختلط والهولوغرام',
    },
  },
  {
    id: 'holo_cube',
    label: {
      en: 'Holographic Cube',
      id: 'Holographic Cube',
      zh: '全息立方体',
      ar: 'مكعّب هولوغرافي',
    },
    tagline: {
      en: 'Floating 3D holographic displays',
      id: 'Display hologram 3D yang melayang',
      zh: '悬浮 3D 全息展示',
      ar: 'عروض هولوغرافية ثلاثية الأبعاد عائمة',
    },
  },
  {
    id: 'interactive_wall',
    label: {
      en: 'Interactive Wall',
      id: 'Interactive Wall',
      zh: '互动墙',
      ar: 'جدار تفاعلي',
    },
    tagline: {
      en: 'Touch wall with a LiDAR sensor',
      id: 'Dinding sentuh dengan sensor LiDAR',
      zh: '配备 LiDAR 传感器的触控墙',
      ar: 'جدار لمس بمستشعر LiDAR',
    },
  },
  {
    id: 'certificates',
    label: {
      en: 'Certificates',
      id: 'Sertifikat',
      zh: '证书',
      ar: 'الشهادات',
    },
    tagline: {
      en: 'Certifications & awards',
      id: 'Sertifikasi & penghargaan',
      zh: '认证与奖项',
      ar: 'الشهادات والجوائز',
    },
  },
  {
    id: 'timeline',
    label: {
      en: 'Career Timeline',
      id: 'Perjalanan Karier',
      zh: '职业历程',
      ar: 'المسيرة المهنية',
    },
    tagline: {
      en: 'Career, education & achievements',
      id: 'Karier, pendidikan & pencapaian',
      zh: '职业、教育与成就',
      ar: 'المسيرة المهنية والتعليم والإنجازات',
    },
  },
  {
    id: 'contact',
    label: {
      en: 'Contact',
      id: 'Kontak',
      zh: '联系我',
      ar: 'تواصل معي',
    },
    tagline: {
      en: 'Have a project in mind? Send me a message.',
      id: 'Punya ide proyek? Kirim pesan ke saya.',
      zh: '有项目想法？给我留言吧。',
      ar: 'لديك فكرة مشروع؟ أرسل لي رسالة.',
    },
  },
];
