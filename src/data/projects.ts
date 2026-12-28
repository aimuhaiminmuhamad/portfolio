import type { Localized } from '../i18n/languages';
import type { DeviceId } from './waypoints';

export interface Project {
  id: string;
  title: string;
  description: Localized;
  year: number;
  techStack: string[];
  /** Link share Google Drive (".../view?usp=sharing"); modal mengubahnya ke "/preview". */
  googleDriveUrl: string;
  /** Opsional, mis. '/thumbnails/nama.jpg' di folder public/. Jika kosong, dipakai thumbnail video dari Drive. */
  thumbnail?: string;
}

// DATA DUMMY: ganti isi proyek dan setiap REPLACE_WITH_FILE_ID sebelum website dipublikasikan.
const PLACEHOLDER_DRIVE_URL =
  'https://drive.google.com/file/d/REPLACE_WITH_FILE_ID/view?usp=sharing';

export const PROJECTS: Record<DeviceId, Project[]> = {
  kinect: [
    {
      id: 'kinect-motion-wall',
      title: 'Interactive Motion Wall',
      description: {
        en: 'An interactive projection wall that turns visitors\' movements into real-time particles and visuals.',
        id: 'Dinding proyeksi interaktif yang mengubah gerakan pengunjung menjadi partikel dan visual real-time.',
        zh: '互动投影墙，将参观者的动作实时转化为粒子与视觉效果。',
        ar: 'جدار عرض تفاعلي يحوّل حركة الزوار إلى جسيمات ومؤثرات بصرية فورية.',
      },
      year: 2024,
      techStack: ['Kinect v2', 'Unity', 'C#', 'VFX Graph'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'kinect-body-tracking-dance',
      title: 'Body-Tracking Dance',
      description: {
        en: 'A dance game that matches the player\'s poses to the choreography through skeletal tracking.',
        id: 'Game tari yang mencocokkan pose pemain dengan koreografi melalui skeletal tracking.',
        zh: '舞蹈游戏，通过骨骼追踪将玩家姿势与编舞进行匹配。',
        ar: 'لعبة رقص تطابق وضعيات اللاعب مع الرقصة عبر تتبّع الهيكل العظمي.',
      },
      year: 2023,
      techStack: ['Azure Kinect', 'Unity', 'Body Tracking SDK'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
    },
    {
      id: 'kinect-touchless-exhibition',
      title: 'Touchless Exhibition',
      description: {
        en: 'Touch-free navigation of exhibition content using hand and body gestures.',
        id: 'Navigasi konten pameran tanpa sentuhan menggunakan gestur tangan dan tubuh.',
        zh: '使用手势和身体动作，无接触浏览展览内容。',
        ar: 'تصفّح محتوى المعارض دون لمس باستخدام إيماءات اليد والجسم.',
      },
      year: 2022,
      techStack: ['Kinect v2', 'TouchDesigner', 'Python'],
      googleDriveUrl: PLACEHOLDER_DRIVE_URL,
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
