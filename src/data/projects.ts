import type { Localized } from '../i18n/languages';
import type { DeviceId } from './waypoints';

export interface Project {
  id: string;
  title: string;
  description: Localized;
  /** Kosongkan jika tahunnya belum pasti. */
  year?: number;
  techStack: string[];
  /** Link share Google Drive atau YouTube; utils/video.ts mengubahnya ke URL iframe. */
  videoUrl: string;
  /** Opsional, mis. '/thumbnails/nama.jpg' di folder public/. Jika kosong, dipakai thumbnail videonya. */
  thumbnail?: string;
}

// Hanya proyek Arduino yang masih DATA DUMMY: ganti isi dan REPLACE_WITH_FILE_ID-nya.
const PLACEHOLDER_DRIVE_URL =
  'https://drive.google.com/file/d/REPLACE_WITH_FILE_ID/view?usp=sharing';

export const PROJECTS: Record<DeviceId, Project[]> = {
  kinect: [
    {
      id: 'kinect-swatch-irony-xlite',
      title: 'Swatch Irony XLite',
      description: {
        en: 'A PC game with skeletal tracking that takes the player\'s photo and sends it by email.',
        id: 'Game PC dengan skeletal tracking yang memotret pemain dan mengirim fotonya lewat email.',
        zh: '采用骨骼追踪的 PC 游戏，可为玩家拍照并通过电子邮件发送。',
        ar: 'لعبة حاسوب بتتبّع الهيكل العظمي تلتقط صورة اللاعب وترسلها بالبريد الإلكتروني.',
      },
      techStack: ['Kinect v1', 'Webcam', 'Skeletal Tracking', 'PC'],
      videoUrl: 'https://drive.google.com/file/d/1sUGsZsH8KCqnrJYbyJ9XkZRkFvvnLKS1/view',
    },
    {
      id: 'kinect-foodpanda-pose-match',
      title: 'FoodPanda Pose Match',
      description: {
        en: 'A pose-matching PC game with skeletal tracking and a Firebase leaderboard.',
        id: 'Game PC mencocokkan pose dengan skeletal tracking dan leaderboard Firebase.',
        zh: '姿势匹配 PC 游戏，采用骨骼追踪，并配有 Firebase 排行榜。',
        ar: 'لعبة حاسوب لمطابقة الوضعيات بتتبّع الهيكل العظمي مع لوحة صدارة على Firebase.',
      },
      techStack: ['Kinect v2', 'Skeletal Tracking', 'Firebase', 'PC'],
      videoUrl: 'https://drive.google.com/file/d/1S0GnW0ZBVF2yQvU2l8HKjnn9A9FGCp0F/view',
    },
    {
      id: 'kinect-army-55-try-on',
      title: 'Army 55 Virtual Try-On',
      description: {
        en: 'A virtual try-on photo booth with skeletal tracking that uploads photos to Firebase Storage.',
        id: 'Photo booth virtual try-on dengan skeletal tracking yang mengunggah foto ke Firebase Storage.',
        zh: '采用骨骼追踪的虚拟试穿拍照亭，照片会上传到 Firebase Storage。',
        ar: 'كشك تصوير للتجربة الافتراضية بتتبّع الهيكل العظمي يرفع الصور إلى Firebase Storage.',
      },
      techStack: ['Kinect v2', 'Skeletal Tracking', 'Firebase Storage', 'PC'],
      videoUrl: 'https://drive.google.com/file/d/1Y3a4_OcK6yIqugtVeJsnQ5qPF9QLPgns/view',
    },
    {
      id: 'kinect-ageman-nusantara',
      title: 'Ageman Nusantara',
      description: {
        en: 'A photo booth for virtually wearing traditional Indonesian dress and headpieces, with photos uploaded to Firebase Storage.',
        id: 'Photo booth untuk mengenakan busana dan hiasan kepala tradisional Indonesia secara virtual, dengan foto diunggah ke Firebase Storage.',
        zh: '可虚拟穿戴印度尼西亚传统服饰与头饰的拍照亭，照片会上传到 Firebase Storage。',
        ar: 'كشك تصوير لارتداء الأزياء وأغطية الرأس الإندونيسية التقليدية افتراضيًا، مع رفع الصور إلى Firebase Storage.',
      },
      techStack: ['Webcam', 'Skeletal Tracking', 'Firebase Storage', 'PC'],
      videoUrl: 'https://drive.google.com/file/d/1e4ZwmVOZf6M18o2GJ_KVanJqsP_AjKUD/view',
    },
    {
      id: 'kinect-pose-estimator',
      title: 'Kinect Pose Estimator',
      description: {
        en: 'A demo that estimates body poses with Kinect v2.',
        id: 'Demo estimasi pose tubuh dengan Kinect v2.',
        zh: '使用 Kinect v2 估计人体姿势的演示。',
        ar: 'عرض تجريبي لتقدير وضعيات الجسم باستخدام Kinect v2.',
      },
      techStack: ['Kinect v2', 'Pose Estimation'],
      videoUrl: 'https://drive.google.com/file/d/1EDcabnTFiHlZjpFQmrSg4HJsUu-Fry9q/view',
    },
    {
      id: 'kinect-silhouette',
      title: 'Kinect Silhouette',
      description: {
        en: 'A demo that shows body silhouettes by removing the background.',
        id: 'Demo yang menampilkan siluet tubuh dengan menghapus latar belakang.',
        zh: '通过去除背景来显示人体剪影的演示。',
        ar: 'عرض تجريبي يُظهر ظلال الجسم عبر إزالة الخلفية.',
      },
      techStack: ['Kinect v2', 'Background Removal'],
      videoUrl: 'https://drive.google.com/file/d/1RCIq1t7ohi5pGz5otJIY_AxQYaIcTtGP/view',
    },
    {
      id: 'kinect-crazy-fish',
      title: 'Crazy Fish',
      description: {
        en: 'A Kinect game controlled with gesture recognition.',
        id: 'Game Kinect yang dikendalikan dengan pengenalan gestur.',
        zh: '通过手势识别控制的 Kinect 游戏。',
        ar: 'لعبة Kinect يتم التحكم بها بالتعرّف على الإيماءات.',
      },
      techStack: ['Kinect v2', 'Gesture Recognition'],
      videoUrl: 'https://drive.google.com/file/d/1hesdVA-dM_XkMXXcEUolsd2vBHHatX_G/view',
    },
    {
      id: 'kinect-fruit-ninja-whack-a-mole',
      title: 'Fruit Ninja & Whack-a-Mole',
      description: {
        en: 'Fruit Ninja and Whack-a-Mole style games played with hand tracking.',
        id: 'Game bergaya Fruit Ninja dan Whack-a-Mole yang dimainkan dengan hand tracking.',
        zh: '通过手部追踪游玩的水果忍者与打地鼠风格游戏。',
        ar: 'ألعاب بأسلوب Fruit Ninja وWhack-a-Mole تُلعب بتتبّع اليد.',
      },
      techStack: ['Kinect v2', 'Hand Tracking'],
      videoUrl: 'https://drive.google.com/file/d/1ja7tbVade9KebkgDVh3UVcK3bIwDKWfZ/view',
    },
  ],
  leap_motion: [
    {
      id: 'leap-mpa-gallery',
      title: 'MPA Gallery Highlight',
      description: {
        en: 'A touch-free gallery for the Maritime and Port Authority of Singapore, controlled with a Leap Motion cursor and swipe gestures.',
        id: 'Galeri tanpa sentuhan untuk Maritime and Port Authority of Singapore, dikendalikan dengan kursor Leap Motion dan gestur swipe.',
        zh: '为新加坡海事及港务管理局打造的无接触展厅，通过 Leap Motion 光标和滑动手势控制。',
        ar: 'معرض دون لمس لهيئة الملاحة البحرية والموانئ في سنغافورة، يتم التحكم به بمؤشر Leap Motion وإيماءات السحب.',
      },
      techStack: ['Leap Motion', 'Firebase', 'QR Code'],
      videoUrl: 'https://www.youtube.com/watch?v=mgwOXMq52uo',
    },
    {
      id: 'leap-mpa-swipe',
      title: 'MPA: 25 Years and Counting',
      description: {
        en: 'The MPA gallery\'s swipe interface, connected to a real-time Firebase database and storage.',
        id: 'Antarmuka swipe galeri MPA yang terhubung ke database real-time dan storage Firebase.',
        zh: 'MPA 展厅的滑动界面，连接 Firebase 实时数据库与存储。',
        ar: 'واجهة السحب لمعرض MPA، متصلة بقاعدة بيانات Firebase الفورية والتخزين.',
      },
      techStack: ['Leap Motion', 'Swipe Gesture', 'Firebase'],
      videoUrl: 'https://drive.google.com/file/d/1iCeXj9dGTl_nsTqqAMRJh3xtVF77T328/view',
    },
    {
      id: 'leap-mpa-photo',
      title: 'MPA Photo Station',
      description: {
        en: 'A photo station that generates a QR code for downloading the photo and connects to a printer.',
        id: 'Stasiun foto yang membuat QR code untuk mengunduh foto dan terhubung ke printer.',
        zh: '拍照站，可生成二维码下载照片，并连接打印机。',
        ar: 'محطة تصوير تنشئ رمز QR لتنزيل الصورة وتتصل بطابعة.',
      },
      techStack: ['Leap Motion', 'QR Code', 'Printer'],
      videoUrl: 'https://drive.google.com/file/d/1MbcrBwBSWA1cgSYyDaN8TN8gGQjiaAgU/view',
    },
  ],
  arduino: [
    {
      id: 'arduino-kinetic-sculpture',
      title: 'Kinetic Sculpture',
      description: {
        en: 'A kinetic sculpture whose array of servo motors moves in response to visitors\' presence.',
        id: 'Patung kinetik dengan rangkaian motor servo yang bergerak mengikuti kehadiran pengunjung.',
        zh: '动态雕塑，由多个舵机驱动，随参观者的到来而运动。',
        ar: 'منحوتة حركية بمجموعة محركات سيرفو تتحرك استجابةً لوجود الزوار.',
      },
      year: 2024,
      techStack: ['Arduino Mega', 'C++', 'Servo', 'Ultrasonic Sensor'],
      videoUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'arduino-sensor-room',
      title: 'Sensor Environment Room',
      description: {
        en: 'An immersive room that changes sound and light based on temperature, distance, and movement.',
        id: 'Ruang imersif yang mengubah suara dan cahaya berdasarkan suhu, jarak, dan gerakan.',
        zh: '沉浸式房间，根据温度、距离和动作改变声音与灯光。',
        ar: 'غرفة غامرة تغيّر الصوت والإضاءة وفق الحرارة والمسافة والحركة.',
      },
      year: 2023,
      techStack: ['Arduino Uno', 'C++', 'PIR', 'DHT22'],
      videoUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'arduino-iot-light',
      title: 'IoT Light Installation',
      description: {
        en: 'An internet-connected LED light installation that visitors control from their smartphones.',
        id: 'Instalasi lampu LED terhubung internet yang dapat dikontrol pengunjung dari smartphone.',
        zh: '联网 LED 灯光装置，参观者可用智能手机控制。',
        ar: 'عمل فني بإضاءة LED متصلة بالإنترنت يتحكم بها الزوار من هواتفهم الذكية.',
      },
      year: 2022,
      techStack: ['ESP32', 'MQTT', 'WS2812B', 'Node.js'],
      videoUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  interactive_table: [
    {
      id: 'table-indonesia-map',
      title: 'Indonesia Map Table',
      description: {
        en: 'An interactive table for exploring a map of Indonesia.',
        id: 'Meja interaktif untuk menjelajahi peta Indonesia.',
        zh: '用于探索印度尼西亚地图的互动桌。',
        ar: 'طاولة تفاعلية لاستكشاف خريطة إندونيسيا.',
      },
      techStack: ['Interactive Table', 'Multi-touch'],
      videoUrl: 'https://drive.google.com/file/d/1xuDFvhd-AhANvnkEZ1hbz71c0qrOfBcR/view',
    },
    {
      id: 'table-indonesia-map-objects',
      title: 'Indonesia Map: Object Markers',
      description: {
        en: 'A screen demo of the Indonesia map, where object markers open information about a region.',
        id: 'Demo layar peta Indonesia, dengan penanda objek yang membuka informasi suatu wilayah.',
        zh: '印度尼西亚地图的屏幕演示，物体标记可打开相应地区的信息。',
        ar: 'عرض على الشاشة لخريطة إندونيسيا، حيث تفتح علامات الأجسام معلومات عن المنطقة.',
      },
      techStack: ['Interactive Table', 'Object Recognition'],
      videoUrl: 'https://drive.google.com/file/d/1O6jcH0qewP1O3phRKVcwgKoOLRigp846/view',
    },
    {
      id: 'table-car-comparison',
      title: 'Car Comparison Table',
      description: {
        en: 'Place two objects on the table to compare the speed, acceleration, handling, and power of two cars.',
        id: 'Letakkan dua objek di meja untuk membandingkan kecepatan, akselerasi, handling, dan tenaga dua mobil.',
        zh: '将两个物体放在桌面上，即可比较两辆汽车的速度、加速、操控和动力。',
        ar: 'ضع جسمين على الطاولة لمقارنة السرعة والتسارع والتحكم والقوة بين سيارتين.',
      },
      techStack: ['Interactive Table', 'Object Recognition'],
      videoUrl: 'https://drive.google.com/file/d/1RcAJaHOlvPYHbqbhGCc87eSQyXZrV63X/view',
    },
    {
      id: 'table-car-comparison-screen',
      title: 'Car Comparison: Screen Demo',
      description: {
        en: 'A screen recording of the car comparison interface.',
        id: 'Rekaman layar antarmuka perbandingan mobil.',
        zh: '汽车对比界面的屏幕录像。',
        ar: 'تسجيل شاشة لواجهة مقارنة السيارات.',
      },
      techStack: ['Interactive Table', 'Object Recognition'],
      videoUrl: 'https://drive.google.com/file/d/1Q5n2W9kyBlGg8koDRmB_7qlnLP7Q-VKy/view',
    },
  ],
  desktop: [
    {
      id: 'pc-pokemon-mondelez',
      title: 'Mondelez Pokémon',
      description: {
        en: 'A touch-screen PC game that takes the player\'s photo and shares it by email.',
        id: 'Game PC layar sentuh yang memotret pemain dan membagikan fotonya lewat email.',
        zh: '触屏 PC 游戏，可为玩家拍照并通过电子邮件分享。',
        ar: 'لعبة حاسوب بشاشة لمس تلتقط صورة اللاعب وتشاركها بالبريد الإلكتروني.',
      },
      techStack: ['PC Game', 'Touch Screen'],
      videoUrl: 'https://drive.google.com/file/d/1wwwwt6YVQDzNVVyw1yqIfaS-6Sg-H4uh/view',
    },
    {
      id: 'pc-coloring-car',
      title: 'Coloring Car Showroom',
      description: {
        en: 'Colour a car on a phone, then send it to the showroom on the big screen.',
        id: 'Warnai mobil dari HP, lalu kirim ke showroom di layar besar.',
        zh: '在手机上为汽车上色，然后发送到大屏幕展厅。',
        ar: 'لوّن سيارة على الهاتف ثم أرسلها إلى صالة العرض على الشاشة الكبيرة.',
      },
      techStack: ['PC', 'Mobile'],
      videoUrl: 'https://drive.google.com/file/d/1nkGtILaHLHv3iiPUKj1I2jx7UOWCg3A_/view',
    },
    {
      id: 'pc-coloring-aquarium',
      title: 'Coloring Aquarium',
      description: {
        en: 'Colour a fish with a marker, then send it into the virtual aquarium.',
        id: 'Warnai ikan dengan marker, lalu kirim ke akuarium virtual.',
        zh: '用标记为鱼上色，然后将它送入虚拟水族馆。',
        ar: 'لوّن سمكة باستخدام العلامة ثم أرسلها إلى حوض الأسماك الافتراضي.',
      },
      techStack: ['PC', 'Marker Tracking'],
      videoUrl: 'https://drive.google.com/file/d/1lDDUvqJmtVpmokVkstAzk9YDx8TE9hVC/view',
    },
    {
      id: 'pc-gucci-video-booth',
      title: 'Gucci Interactive Video Booth',
      description: {
        en: 'An interactive booth that records branded videos for sharing on social media.',
        id: 'Booth interaktif yang merekam video bermerek untuk dibagikan ke media sosial.',
        zh: '互动视频亭，录制品牌视频并分享到社交媒体。',
        ar: 'كشك تفاعلي يسجّل فيديوهات للعلامة التجارية لمشاركتها على وسائل التواصل.',
      },
      techStack: ['Video Booth', 'Social Sharing'],
      videoUrl: 'https://www.youtube.com/watch?v=foFRz9NZLAQ',
    },
    {
      id: 'webgl-army-55-mini-game',
      title: 'Army 55 Mini Game',
      description: {
        en: 'A browser mini game for PC and mobile with API integration.',
        id: 'Mini game browser untuk PC dan mobile yang terintegrasi dengan API.',
        zh: '适用于 PC 和手机浏览器的小游戏，已集成 API。',
        ar: 'لعبة مصغّرة على المتصفح للحاسوب والجوال متكاملة مع API.',
      },
      techStack: ['Unity WebGL', 'C#', 'API'],
      videoUrl: 'https://drive.google.com/file/d/1DedRfYxQUJ7zStQ3ypRxnKKov3DdqH70/view',
    },
    {
      id: 'webgl-army-55-fps',
      title: 'Army 55 FPS',
      description: {
        en: 'A first-person shooter for PC and mobile browsers with API integration.',
        id: 'Game first-person shooter untuk browser PC dan mobile yang terintegrasi dengan API.',
        zh: '适用于 PC 和手机浏览器的第一人称射击游戏，已集成 API。',
        ar: 'لعبة تصويب من منظور الشخص الأول لمتصفحات الحاسوب والجوال متكاملة مع API.',
      },
      techStack: ['Unity WebGL', 'C#', 'API'],
      videoUrl: 'https://drive.google.com/file/d/15khDNKHRrdUWxFfuuweIdiGLfU7lN0qA/view',
    },
    {
      id: 'webgl-govware',
      title: 'GovWare Mini Game',
      description: {
        en: 'A flying mini game for PC and mobile browsers with API integration.',
        id: 'Mini game terbang untuk browser PC dan mobile yang terintegrasi dengan API.',
        zh: '适用于 PC 和手机浏览器的飞行小游戏，已集成 API。',
        ar: 'لعبة طيران مصغّرة لمتصفحات الحاسوب والجوال متكاملة مع API.',
      },
      techStack: ['Unity WebGL', 'C#', 'API'],
      videoUrl: 'https://drive.google.com/file/d/1yEInOuinJra1pmfsOt0I1hEJEIKyHGQg/view',
    },
    {
      id: 'webgl-lacoste',
      title: 'Lacoste x Polaroid Game',
      description: {
        en: 'A browser mini game with a leaderboard and social sharing that sends data from Unity to the web page.',
        id: 'Mini game browser dengan leaderboard dan berbagi ke media sosial, yang mengirim data dari Unity ke halaman web.',
        zh: '带排行榜和社交分享的浏览器小游戏，可将数据从 Unity 发送到网页。',
        ar: 'لعبة مصغّرة على المتصفح بلوحة صدارة ومشاركة اجتماعية ترسل البيانات من Unity إلى صفحة الويب.',
      },
      techStack: ['Unity WebGL', 'C#', 'API'],
      videoUrl: 'https://drive.google.com/file/d/1uHxVV_eJXZMK1qp7u5qB4hMaGrxy4162/view',
    },
    {
      id: 'webgl-wsg-quiz',
      title: 'WSG Multiple Quiz',
      description: {
        en: 'A career quiz for WSG (Singapore) that sends results from Unity to the web page.',
        id: 'Kuis karier untuk WSG (Singapura) yang mengirim hasil dari Unity ke halaman web.',
        zh: '为 WSG（新加坡）制作的职业问答游戏，可将结果从 Unity 发送到网页。',
        ar: 'اختبار مهني لصالح WSG (سنغافورة) يرسل النتائج من Unity إلى صفحة الويب.',
      },
      techStack: ['Unity WebGL', 'C#'],
      videoUrl: 'https://drive.google.com/file/d/1oBEg43ven-MXiOzhyyWmRLeTjmXg4lpw/view',
    },
    {
      id: 'webgl-wsg-link',
      title: 'WSG Link Game',
      description: {
        en: 'A link-connecting game for WSG (Singapore) that runs in PC and mobile browsers.',
        id: 'Game menghubungkan tautan untuk WSG (Singapura) yang berjalan di browser PC dan mobile.',
        zh: '为 WSG（新加坡）制作的连线游戏，可在 PC 和手机浏览器中运行。',
        ar: 'لعبة توصيل لصالح WSG (سنغافورة) تعمل على متصفحات الحاسوب والجوال.',
      },
      techStack: ['Unity WebGL', 'C#'],
      videoUrl: 'https://drive.google.com/file/d/1kMYraZ3nmqMQGl4LvKAxBRp9lOcxTod7/view',
    },
    {
      id: 'webgl-wsg-flip',
      title: 'WSG Flip and Match',
      description: {
        en: 'A card flip-and-match game for WSG (Singapore) that runs in PC and mobile browsers.',
        id: 'Game membalik dan mencocokkan kartu untuk WSG (Singapura) yang berjalan di browser PC dan mobile.',
        zh: '为 WSG（新加坡）制作的翻牌配对游戏，可在 PC 和手机浏览器中运行。',
        ar: 'لعبة قلب البطاقات ومطابقتها لصالح WSG (سنغافورة) تعمل على متصفحات الحاسوب والجوال.',
      },
      techStack: ['Unity WebGL', 'C#'],
      videoUrl: 'https://drive.google.com/file/d/1UYTJQL72megA1mGHJ6r6InE_S_2MeL58/view',
    },
    {
      id: 'webgl-wsg-feedback',
      title: 'WSG Feedback Game',
      description: {
        en: 'A playful feedback form for WSG (Singapore) with API integration.',
        id: 'Formulir umpan balik berbentuk game untuk WSG (Singapura) yang terintegrasi dengan API.',
        zh: '为 WSG（新加坡）制作的游戏化反馈表单，已集成 API。',
        ar: 'نموذج ملاحظات على شكل لعبة لصالح WSG (سنغافورة) متكامل مع API.',
      },
      techStack: ['Unity WebGL', 'C#', 'API'],
      videoUrl: 'https://drive.google.com/file/d/10hAWoB1lN9ba6almjWnmu0vcJIBRf3ru/view',
    },
    {
      id: 'tour-lancome',
      title: 'Lancôme Virtual Tour',
      description: {
        en: 'A virtual tour for Lancôme that opens in the browser.',
        id: 'Virtual tour untuk Lancôme yang dibuka di browser.',
        zh: '为 Lancôme 打造的浏览器虚拟导览。',
        ar: 'جولة افتراضية لصالح Lancôme تُفتح في المتصفح.',
      },
      techStack: ['Virtual Tour', 'Web'],
      videoUrl: 'https://drive.google.com/file/d/1Ir9GmvqqON_Foj-AF3IUU7C2R2DySEGk/view',
    },
    {
      id: 'tour-us-dairy',
      title: 'US Dairy Virtual Tour',
      description: {
        en: 'A virtual tour of the US Dairy facility.',
        id: 'Virtual tour fasilitas US Dairy.',
        zh: 'US Dairy 设施的虚拟导览。',
        ar: 'جولة افتراضية في منشأة US Dairy.',
      },
      techStack: ['Virtual Tour', 'Web'],
      videoUrl: 'https://drive.google.com/file/d/1dXZgqVv75Vv4zd5lL-1O6Y7hNtRcGkOh/view',
    },
    {
      id: 'tour-scasia',
      title: 'SCASIA Virtual Tour',
      description: {
        en: 'A virtual tour with a 3D auditorium for SCASIA.',
        id: 'Virtual tour dengan auditorium 3D untuk SCASIA.',
        zh: '为 SCASIA 打造的虚拟导览，包含 3D 礼堂。',
        ar: 'جولة افتراضية بقاعة ثلاثية الأبعاد لصالح SCASIA.',
      },
      techStack: ['Virtual Tour', 'Web'],
      videoUrl: 'https://drive.google.com/file/d/1lA9hb24dgGhFMJL5CYaZfZXuu81GM1K9/view',
    },
    {
      id: 'yolo-mask-detection',
      title: 'Face Mask & Face Shield Detection',
      description: {
        en: 'Results of a YOLO model trained to detect face masks and face shields.',
        id: 'Hasil model YOLO yang dilatih untuk mendeteksi masker dan face shield.',
        zh: '经训练可检测口罩和面罩的 YOLO 模型的结果。',
        ar: 'نتائج نموذج YOLO مدرَّب على اكتشاف الكمامات وواقيات الوجه.',
      },
      techStack: ['YOLO', 'Deep Learning'],
      videoUrl: 'https://drive.google.com/file/d/1SQ6-22hpj-2VfbaLxt2SfP6-AEwu_jS6/view',
    },
  ],
  mobile: [
    {
      id: 'ar-dutch-lady',
      title: 'Dutch Lady Flying Farm',
      description: {
        en: 'An AR app that won at The Smarties APAC 2015 and the Auggie Awards 2016. Built by a team, with all programming handled by me.',
        id: 'Aplikasi AR pemenang The Smarties APAC 2015 dan Auggie Awards 2016. Dikerjakan bersama tim, dengan seluruh pemrograman saya tangani.',
        zh: '荣获 The Smarties APAC 2015 和 Auggie Awards 2016 的 AR 应用。团队合作完成，全部编程由我负责。',
        ar: 'تطبيق واقع معزّز فاز في The Smarties APAC 2015 وAuggie Awards 2016. أُنجز ضمن فريق وتوليت البرمجة بالكامل.',
      },
      techStack: ['Mobile AR', 'Android', 'iOS'],
      videoUrl: 'https://www.youtube.com/watch?v=zv86MOvEfxc',
    },
    {
      id: 'ar-army-55',
      title: 'Army 55 Singapore AR',
      description: {
        en: 'An AR app with image targets, switchable animations, photo capture, and recording.',
        id: 'Aplikasi AR dengan image target, pergantian animasi, foto, dan perekaman.',
        zh: 'AR 应用，支持图像识别、动画切换、拍照和录制。',
        ar: 'تطبيق واقع معزّز بأهداف صورية وتبديل الحركات والتقاط الصور والتسجيل.',
      },
      techStack: ['Mobile AR', 'Image Target'],
      videoUrl: 'https://drive.google.com/file/d/1VMe05BKEjuUh_aoXkzJSoEBz305p4qW_/view',
    },
    {
      id: 'mobile-lumina',
      title: 'Lumina',
      description: {
        en: 'A 3D car app for customising paint, wheels, and interior.',
        id: 'Aplikasi mobil 3D untuk mengubah cat, velg, dan interior.',
        zh: '3D 汽车应用，可自定义车漆、轮毂和内饰。',
        ar: 'تطبيق سيارات ثلاثي الأبعاد لتخصيص الطلاء والعجلات والمقصورة.',
      },
      techStack: ['Unity', 'Android'],
      videoUrl: 'https://drive.google.com/file/d/1uH3g1HehJDZea82br4jfWyf6r7-6EBTL/view',
    },
    {
      id: 'ar-hilo-coloring',
      title: 'HILO AR Coloring',
      description: {
        en: 'An Android AR colouring app with a mini game.',
        id: 'Aplikasi mewarnai AR di Android dengan mini game.',
        zh: '带小游戏的 Android AR 涂色应用。',
        ar: 'تطبيق تلوين بالواقع المعزّز على Android مع لعبة مصغّرة.',
      },
      techStack: ['Mobile AR', 'Android'],
      videoUrl: 'https://drive.google.com/file/d/1-bmTmrxKZm--SEExVGgtrcq3klIjqFYz/view',
    },
    {
      id: 'ar-atmajaya-brain',
      title: 'Atma Jaya Brain AR',
      description: {
        en: 'An AR brain model for the Atma Jaya museum with switchable shader animations and a mini game.',
        id: 'Model otak AR untuk museum Atma Jaya dengan pergantian animasi shader dan mini game.',
        zh: '为 Atma Jaya 博物馆制作的 AR 大脑模型，带可切换的着色器动画和小游戏。',
        ar: 'نموذج دماغ بالواقع المعزّز لمتحف Atma Jaya مع حركات مظلّلات قابلة للتبديل ولعبة مصغّرة.',
      },
      techStack: ['Mobile AR', 'Marker Tracking', 'Shader'],
      videoUrl: 'https://drive.google.com/file/d/1BdAh_gttObYGfBr_EhtOl0f9WRkVjyW6/view',
    },
    {
      id: 'ar-tini-wini-biti',
      title: 'AR Dunia Main Tini Wini Biti',
      description: {
        en: 'An AR play world with collectable items, fun photos to share, and a Tsum Tsum style game.',
        id: 'Dunia main AR dengan item koleksi, foto seru untuk dibagikan, dan game bergaya Tsum Tsum.',
        zh: 'AR 游乐世界，包含可收集物品、趣味照片分享和 Tsum Tsum 风格游戏。',
        ar: 'عالم لعب بالواقع المعزّز بعناصر قابلة للجمع وصور ممتعة للمشاركة ولعبة بأسلوب Tsum Tsum.',
      },
      techStack: ['Mobile AR', 'Social Sharing'],
      videoUrl: 'https://drive.google.com/file/d/1hi0tCd2dzMc-yvwkOsKfyubovBlfgd56/view',
    },
    {
      id: 'ar-pin',
      title: 'Pin AR',
      description: {
        en: 'Collectable pins that each reveal their own AR content.',
        id: 'Pin koleksi yang masing-masing menampilkan konten AR berbeda.',
        zh: '可收藏徽章，每枚都会呈现独特的 AR 内容。',
        ar: 'دبابيس قابلة للجمع يكشف كل منها عن محتوى واقع معزّز خاص به.',
      },
      techStack: ['Mobile AR', 'Multi Marker'],
      videoUrl: 'https://drive.google.com/file/d/11jmtta-qitehyChtRSie3slZYA69c2cU/view',
    },
    {
      id: 'webar-wayang',
      title: 'WebAR Wayang',
      description: {
        en: 'A museum WebAR experience for viewing wayang puppets with zoom and information pop-ups.',
        id: 'WebAR museum untuk melihat wayang dengan zoom dan popup informasi.',
        zh: '博物馆 WebAR 体验，可缩放观看哇扬皮影并查看信息弹窗。',
        ar: 'تجربة WebAR للمتاحف لمشاهدة دمى الوايانغ مع التكبير ونوافذ المعلومات.',
      },
      techStack: ['Unity', 'WebAR'],
      videoUrl: 'https://drive.google.com/file/d/10gYPkqQd88hvmqEpL8cfAeU_mZMyRFCc/view',
    },
    {
      id: 'mobile-voice-recognition',
      title: 'Voice Recognition Demo',
      description: {
        en: 'A mobile demo that turns speech into answers.',
        id: 'Demo mobile yang mengubah ucapan menjadi jawaban.',
        zh: '将语音转换为答案的移动端演示。',
        ar: 'عرض تجريبي للجوال يحوّل الكلام إلى إجابات.',
      },
      techStack: ['Mobile', 'Voice Recognition'],
      videoUrl: 'https://drive.google.com/file/d/1AtJV4njyhOMbImGwO0Hwns0L6bQem47v/view',
    },
    {
      id: 'mobile-mfs-pronunciation',
      title: 'MFS Pronunciation Assessment',
      description: {
        en: 'A reading app that assesses pronunciation with voice recognition.',
        id: 'Aplikasi membaca yang menilai pelafalan dengan voice recognition.',
        zh: '通过语音识别评估发音的阅读应用。',
        ar: 'تطبيق قراءة يقيّم النطق بالتعرّف على الصوت.',
      },
      techStack: ['Mobile', 'Voice Recognition'],
      videoUrl: 'https://drive.google.com/file/d/10mPBHCrshkDhYEekEMfHrzXASz8LIjIV/view',
    },
    {
      id: 'sparkar-face-split',
      title: 'Face Split Filter',
      description: {
        en: 'A Spark AR filter that splits the face into mixed-up tiles.',
        id: 'Filter Spark AR yang membagi wajah menjadi potongan acak.',
        zh: '将脸部分割成错位拼块的 Spark AR 滤镜。',
        ar: 'فلتر Spark AR يقسّم الوجه إلى مربعات مختلطة.',
      },
      techStack: ['Spark AR', 'Face Tracking'],
      videoUrl: 'https://drive.google.com/file/d/18-hKd5IQtl7MttyQ1aEXdqH98Y8RTOmC/view',
    },
    {
      id: 'sparkar-face-character',
      title: 'Dancing Character Filter',
      description: {
        en: 'A Spark AR filter that places the user\'s face on an animated 3D character.',
        id: 'Filter Spark AR yang memasang wajah pengguna pada karakter 3D animasi.',
        zh: '将用户的脸放到 3D 动画角色上的 Spark AR 滤镜。',
        ar: 'فلتر Spark AR يضع وجه المستخدم على شخصية ثلاثية الأبعاد متحركة.',
      },
      techStack: ['Spark AR', 'Face Tracking'],
      videoUrl: 'https://drive.google.com/file/d/1Da7iIkLDy0tVD8c8b7cnsBb7sWlFbXOJ/view',
    },
  ],
  vr: [
    {
      id: 'vr-jetsurf',
      title: 'VR Jetsurf',
      description: {
        en: 'A VR jetsurf ride connected to a physical jetsurf board through IoT.',
        id: 'Wahana jetsurf VR yang terhubung dengan papan jetsurf fisik melalui IoT.',
        zh: '通过物联网与实体冲浪板相连的 VR 动力冲浪体验。',
        ar: 'تجربة جت سيرف افتراضية متصلة بلوح حقيقي عبر إنترنت الأشياء.',
      },
      techStack: ['Oculus Go', 'IoT'],
      videoUrl: 'https://www.youtube.com/watch?v=SBRjZAIvJdU',
    },
    {
      id: 'vr-hoverboard',
      title: 'VR Hoverboard',
      description: {
        en: 'A VR hoverboard ride connected to a physical hoverboard through IoT.',
        id: 'Wahana hoverboard VR yang terhubung dengan hoverboard fisik melalui IoT.',
        zh: '通过物联网与实体悬浮滑板相连的 VR 体验。',
        ar: 'تجربة هوفربورد افتراضية متصلة بلوح حقيقي عبر إنترنت الأشياء.',
      },
      techStack: ['HTC Vive', 'IoT'],
      videoUrl: 'https://www.youtube.com/watch?v=sSgnEPqULVw',
    },
  ],
  hololens: [
    {
      id: 'hololens-ar-painting',
      title: 'AR Painting',
      description: {
        en: 'Paint in the air with hand gestures, combined with Vuforia image targets.',
        id: 'Melukis di udara dengan gestur tangan, dipadukan dengan image target Vuforia.',
        zh: '用手势在空中绘画，并结合 Vuforia 图像识别。',
        ar: 'الرسم في الهواء بإيماءات اليد مع أهداف Vuforia الصورية.',
      },
      techStack: ['HoloLens v1', 'Vuforia', 'Gesture Tracking'],
      videoUrl: 'https://drive.google.com/file/d/1xJSpLRfDiotyeNYJ0KADIigYz1Hoj7fG/view',
    },
    {
      id: 'hololens-video-player',
      title: 'HoloLens Video Player',
      description: {
        en: 'A demo of a floating video player for HoloLens 2.',
        id: 'Demo pemutar video melayang untuk HoloLens 2.',
        zh: 'HoloLens 2 悬浮视频播放器演示。',
        ar: 'عرض تجريبي لمشغّل فيديو عائم على HoloLens 2.',
      },
      techStack: ['HoloLens 2', 'Unity', 'MRTK'],
      videoUrl: 'https://drive.google.com/file/d/13R7e8FbrSYvG-TLK90KxsU_ptCoGPG_q/view',
    },
  ],
  interactive_wall: [
    {
      id: 'wall-siww',
      title: 'Singapore International Water Week',
      description: {
        en: 'Interactive screens with screen mirroring for Singapore International Water Week.',
        id: 'Layar interaktif dengan screen mirroring untuk Singapore International Water Week.',
        zh: '为新加坡国际水资源周打造的互动屏幕，支持屏幕镜像。',
        ar: 'شاشات تفاعلية مع عكس الشاشة لأسبوع سنغافورة الدولي للمياه.',
      },
      techStack: ['PC', 'Touch Screen', 'Screen Mirroring'],
      videoUrl: 'https://www.youtube.com/watch?v=nVI5LKGAYk8',
    },
    {
      id: 'wall-tuio',
      title: 'Interactive Wall TUIO',
      description: {
        en: 'A projected wall that responds to touch through the TUIO protocol.',
        id: 'Dinding proyeksi yang merespons sentuhan melalui protokol TUIO.',
        zh: '通过 TUIO 协议响应触摸的投影墙。',
        ar: 'جدار عرض يستجيب للمس عبر بروتوكول TUIO.',
      },
      techStack: ['TUIO', 'Projection'],
      videoUrl: 'https://drive.google.com/file/d/13A1OEgjj-k_AjB7OhymBQigi1EopFLBb/view',
    },
  ],
};
