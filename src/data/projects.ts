import type { Localized } from '../i18n/languages';
import type { DeviceId } from './waypoints';

export interface Project {
  id: string;
  title: string;
  description: Localized;
  /** Kosongkan jika tahunnya belum pasti. */
  year?: number;
  techStack: string[];
  /** Link share Google Drive (".../view?usp=sharing"); modal mengubahnya ke "/preview". */
  googleDriveUrl: string;
  /** Opsional, mis. '/thumbnails/nama.jpg' di folder public/. Jika kosong, dipakai thumbnail video dari Drive. */
  thumbnail?: string;
}

// Kinect sudah berisi proyek asli. Node lain masih DATA DUMMY: ganti isi proyek dan setiap REPLACE_WITH_FILE_ID sebelum website dipublikasikan.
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
      googleDriveUrl: 'https://drive.google.com/file/d/1sUGsZsH8KCqnrJYbyJ9XkZRkFvvnLKS1/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1S0GnW0ZBVF2yQvU2l8HKjnn9A9FGCp0F/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1Y3a4_OcK6yIqugtVeJsnQ5qPF9QLPgns/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1e4ZwmVOZf6M18o2GJ_KVanJqsP_AjKUD/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1EDcabnTFiHlZjpFQmrSg4HJsUu-Fry9q/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1RCIq1t7ohi5pGz5otJIY_AxQYaIcTtGP/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1hesdVA-dM_XkMXXcEUolsd2vBHHatX_G/view',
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
      googleDriveUrl: 'https://drive.google.com/file/d/1ja7tbVade9KebkgDVh3UVcK3bIwDKWfZ/view',
    },
  ],
  leap_motion: [
    {
      id: 'leap-gestural-3d-ui',
      title: 'Gestural 3D UI',
      description: {
        en: 'A 3D interface controlled with mid-air pinch, grab, and swipe gestures.',
        id: 'Antarmuka 3D yang dikendalikan dengan gestur pinch, grab, dan swipe di udara.',
        zh: '通过空中捏合、抓取和滑动手势控制的 3D 界面。',
        ar: 'واجهة ثلاثية الأبعاد يتم التحكم بها بإيماءات القرص والإمساك والسحب في الهواء.',
      },
      year: 2024,
      techStack: ['Leap Motion', 'Three.js', 'TypeScript'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'leap-surgical-sim',
      title: 'Zero-Touch Surgical Sim',
      description: {
        en: 'A surgical procedure simulation with hand tracking for contact-free training.',
        id: 'Simulasi prosedur bedah dengan hand tracking untuk latihan tanpa kontak fisik.',
        zh: '基于手部追踪的手术流程模拟，用于无接触训练。',
        ar: 'محاكاة لإجراءات جراحية بتتبّع اليد للتدريب دون تلامس.',
      },
      year: 2023,
      techStack: ['Leap Motion', 'Unity', 'C#'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'leap-audio-reactive',
      title: 'Audio-Reactive Visuals',
      description: {
        en: 'Generative visuals that react to music and can be shaped directly with finger movements.',
        id: 'Visual generatif yang merespons musik dan dapat dibentuk langsung dengan gerakan jari.',
        zh: '随音乐变化的生成式视觉，可直接用手指动作塑形。',
        ar: 'مرئيات توليدية تتفاعل مع الموسيقى ويمكن تشكيلها مباشرة بحركة الأصابع.',
      },
      year: 2022,
      techStack: ['Leap Motion', 'TouchDesigner', 'GLSL'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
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
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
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
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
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
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  interactive_table: [
    {
      id: 'table-multi-touch-object',
      title: 'Multi-Touch Object Table',
      description: {
        en: 'A multi-touch table that recognises physical objects and displays information around them.',
        id: 'Meja multi-touch yang mengenali objek fisik dan menampilkan informasi di sekelilingnya.',
        zh: '多点触控桌，可识别实物并在其周围显示信息。',
        ar: 'طاولة متعددة اللمس تتعرّف على الأجسام المادية وتعرض المعلومات حولها.',
      },
      year: 2024,
      techStack: ['Unity', 'TUIO', 'Object Recognition'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'table-tangible-maps',
      title: 'Fiducial/TUIO Tangible Maps',
      description: {
        en: 'An interactive map explored by moving and rotating pucks with fiducial markers.',
        id: 'Peta interaktif yang dieksplorasi dengan memindahkan dan memutar puck ber-marker fiducial.',
        zh: '通过移动和旋转带有基准标记的圆盘来探索的互动地图。',
        ar: 'خريطة تفاعلية تُستكشف بتحريك وتدوير أقراص تحمل علامات مرجعية.',
      },
      year: 2023,
      techStack: ['reacTIVision', 'TUIO', 'Mapbox', 'TypeScript'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'table-museum-tabletop',
      title: 'Museum Tabletop',
      description: {
        en: 'An educational museum table for exploring artefact collections collaboratively.',
        id: 'Meja edukasi museum untuk menjelajahi koleksi artefak secara kolaboratif.',
        zh: '博物馆教育互动桌，可多人协作探索文物藏品。',
        ar: 'طاولة تعليمية للمتاحف لاستكشاف مجموعات القطع الأثرية بشكل تعاوني.',
      },
      year: 2022,
      techStack: ['Unity', 'C#', 'Multi-Touch'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  desktop: [
    {
      id: 'desktop-webxr-showcase',
      title: 'WebXR Showcase',
      description: {
        en: 'A gallery of VR and AR experiences that run directly in the browser with no installation.',
        id: 'Galeri pengalaman VR dan AR yang berjalan langsung di browser tanpa instalasi.',
        zh: 'VR 与 AR 体验展示库，无需安装，直接在浏览器中运行。',
        ar: 'معرض لتجارب الواقع الافتراضي والمعزّز تعمل مباشرة في المتصفح دون تثبيت.',
      },
      year: 2025,
      techStack: ['WebXR', 'React Three Fiber', 'TypeScript'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'desktop-3d-interactive-web',
      title: '3D Interactive Web',
      description: {
        en: 'A 3D product website with scroll-driven camera animation and custom shaders.',
        id: 'Website produk 3D dengan animasi kamera berbasis scroll dan shader kustom.',
        zh: '3D 产品网站，具有滚动驱动的镜头动画和自定义着色器。',
        ar: 'موقع منتجات ثلاثي الأبعاد بحركة كاميرا مرتبطة بالتمرير ومظلّلات مخصّصة.',
      },
      year: 2024,
      techStack: ['Three.js', 'GSAP', 'GLSL'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'desktop-app-engines',
      title: 'Desktop App Engines',
      description: {
        en: 'Desktop applications for managing content and devices in interactive installations.',
        id: 'Aplikasi desktop untuk mengelola konten dan perangkat pada instalasi interaktif.',
        zh: '用于管理互动装置内容和设备的桌面应用程序。',
        ar: 'تطبيقات سطح مكتب لإدارة المحتوى والأجهزة في الأعمال التفاعلية.',
      },
      year: 2023,
      techStack: ['Electron', 'React', 'Node.js'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  mobile: [
    {
      id: 'mobile-ar-product-visualizer',
      title: 'AR Product Visualizer',
      description: {
        en: 'An AR app for placing true-to-scale products in the user\'s room.',
        id: 'Aplikasi AR untuk menempatkan produk berskala nyata di ruangan pengguna.',
        zh: 'AR 应用，可将真实比例的产品放置在用户房间中。',
        ar: 'تطبيق واقع معزّز لوضع المنتجات بحجمها الحقيقي في غرفة المستخدم.',
      },
      year: 2024,
      techStack: ['Unity', 'AR Foundation', 'ARCore', 'ARKit'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'mobile-ar-filters',
      title: 'Mobile AR Filters',
      description: {
        en: 'A collection of interactive AR face filters for social media campaigns.',
        id: 'Kumpulan filter wajah AR interaktif untuk kampanye media sosial.',
        zh: '面向社交媒体活动的互动 AR 人脸滤镜合集。',
        ar: 'مجموعة فلاتر وجه تفاعلية بالواقع المعزّز لحملات التواصل الاجتماعي.',
      },
      year: 2023,
      techStack: ['Face Tracking', 'Lens Studio', 'Blender'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'mobile-companion-apps',
      title: 'Companion Apps',
      description: {
        en: 'Companion apps for controlling installations and saving visitors\' interaction results.',
        id: 'Aplikasi pendamping untuk mengontrol instalasi dan menyimpan hasil interaksi pengunjung.',
        zh: '配套应用，用于控制装置并保存参观者的互动成果。',
        ar: 'تطبيقات مرافقة للتحكم في الأعمال التفاعلية وحفظ نتائج تفاعل الزوار.',
      },
      year: 2022,
      techStack: ['React Native', 'WebSocket', 'Firebase'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  vr: [
    {
      id: 'vr-museum-tour',
      title: 'Virtual Reality Museum Tour',
      description: {
        en: 'A virtual museum tour with 3D artefacts that can be picked up and examined up close.',
        id: 'Tur museum virtual dengan artefak 3D yang dapat diambil dan diamati dari dekat.',
        zh: '虚拟博物馆之旅，可拿起 3D 文物近距离观察。',
        ar: 'جولة في متحف افتراضي بقطع أثرية ثلاثية الأبعاد يمكن التقاطها وتأملها عن قرب.',
      },
      year: 2025,
      techStack: ['Meta Quest', 'Unity', 'XR Interaction Toolkit'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'vr-immersive-architecture',
      title: 'Immersive Architecture',
      description: {
        en: 'A 1:1 scale architectural walkthrough with real-time material and lighting changes.',
        id: 'Walkthrough arsitektur skala 1:1 dengan penggantian material dan pencahayaan real-time.',
        zh: '1:1 比例的建筑漫游，可实时更换材质和灯光。',
        ar: 'جولة معمارية بمقياس 1:1 مع تغيير المواد والإضاءة في الوقت الفعلي.',
      },
      year: 2024,
      techStack: ['Meta Quest', 'Unreal Engine', 'Blender'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'vr-games',
      title: 'VR Games',
      description: {
        en: 'VR game prototypes with hand tracking and physics-based interaction.',
        id: 'Prototipe game VR dengan hand tracking dan interaksi berbasis fisika.',
        zh: 'VR 游戏原型，具有手部追踪和基于物理的交互。',
        ar: 'نماذج أولية لألعاب واقع افتراضي بتتبّع اليد وتفاعل قائم على الفيزياء.',
      },
      year: 2023,
      techStack: ['Meta Quest', 'Unity', 'C#'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  hololens: [
    {
      id: 'hololens-assembly-guide',
      title: 'MR Assembly Guide',
      description: {
        en: 'An assembly guide with holographic instructions anchored to the real machine.',
        id: 'Panduan perakitan dengan instruksi hologram yang menempel pada mesin asli.',
        zh: '装配指南，全息说明直接附着在真实机器上。',
        ar: 'دليل تجميع بتعليمات هولوغرافية مثبّتة على الآلة الحقيقية.',
      },
      year: 2022,
      techStack: ['HoloLens 2', 'Unity', 'MRTK'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'hololens-product-hologram',
      title: 'Holographic Product Demo',
      description: {
        en: 'A life-size 3D product presentation that can be rotated and dissected with hand gestures.',
        id: 'Presentasi produk 3D skala nyata yang bisa diputar dan dibedah dengan gestur tangan.',
        zh: '真实比例的 3D 产品演示，可用手势旋转和拆解。',
        ar: 'عرض منتجات ثلاثي الأبعاد بالحجم الحقيقي يمكن تدويره وتفكيكه بإيماءات اليد.',
      },
      year: 2021,
      techStack: ['HoloLens 2', 'Unity', 'C#'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'hololens-remote-assist',
      title: 'Spatial Remote Assist',
      description: {
        en: 'Remote collaboration with spatial annotations in the user\'s environment.',
        id: 'Kolaborasi jarak jauh dengan anotasi spasial di lingkungan pengguna.',
        zh: '远程协作，可在用户环境中添加空间标注。',
        ar: 'تعاون عن بُعد مع ملاحظات مكانية في بيئة المستخدم.',
      },
      year: 2020,
      techStack: ['HoloLens 2', 'Azure', 'WebRTC'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
  interactive_wall: [
    {
      id: 'wall-lidar-touch',
      title: 'LiDAR Touch Wall',
      description: {
        en: 'A projection wall that recognises touches from many people through 2D LiDAR scanning.',
        id: 'Dinding proyeksi yang mengenali sentuhan banyak orang melalui pemindaian LiDAR 2D.',
        zh: '投影墙，通过 2D LiDAR 扫描识别多人触摸。',
        ar: 'جدار عرض يتعرّف على لمسات عدة أشخاص عبر مسح LiDAR ثنائي الأبعاد.',
      },
      year: 2024,
      techStack: ['LiDAR 2D', 'Unity', 'TUIO'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'wall-brand-story',
      title: 'Interactive Brand Story',
      description: {
        en: 'A company story wall that reveals content when visitors touch the illustrations.',
        id: 'Dinding cerita perusahaan yang membuka konten saat pengunjung menyentuh ilustrasi.',
        zh: '企业故事墙，参观者触摸插画即可展开内容。',
        ar: 'جدار يروي قصة الشركة ويكشف المحتوى عند لمس الزوار للرسومات.',
      },
      year: 2023,
      techStack: ['LiDAR 2D', 'Unity', 'C#'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'wall-kids-playground',
      title: 'Digital Playground Wall',
      description: {
        en: 'An interactive ball-throwing game that detects impact points on the wall.',
        id: 'Permainan lempar bola interaktif dengan deteksi titik benturan di dinding.',
        zh: '互动投球游戏，可检测球在墙面上的撞击点。',
        ar: 'لعبة تفاعلية لرمي الكرات تكتشف نقاط الاصطدام على الجدار.',
      },
      year: 2022,
      techStack: ['LiDAR 2D', 'TouchDesigner', 'UDP'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
  ],
};
