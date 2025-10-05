
import type { Model } from './types';

// ===================================
// ===== PRODUCT STUDIO CONSTANTS ====
// ===================================

export const PRODUCT_CONCEPT_CATEGORIES = [
    { id: 'katalog', name: 'Katalog Profesional' },
    { id: 'lifestyle', name: 'Konteks Lifestyle' },
    { id: 'surealis', name: 'Surealis & Artistik' },
];

export const PRODUCT_CONCEPTS: Model[] = [
    // --- Katalog Profesional ---
    { name: 'Latar Putih Bersih', desc: 'Product displayed on a clean, seamless white background with soft, even studio lighting to eliminate harsh shadows, perfect for e-commerce.', category: 'Katalog Profesional' },
    { name: 'Podium Geometris', desc: 'Product placed on a geometric podium (cube, cylinder, or steps) made of concrete or marble, with dramatic single-source lighting creating defined shadows.', category: 'Katalog Profesional' },
    { name: 'Melayang dengan Bayangan', desc: 'Product floating in mid-air against a solid pastel-colored background, with a soft, realistic drop shadow beneath it to give a sense of depth.', category: 'Katalog Profesional' },
    { name: 'Tekstur Mewah', desc: 'Product resting on a luxurious texture like velvet, silk, or dark wood, with soft, directional light highlighting the product and texture details.', category: 'Katalog Profesional' },
    { name: 'Flat Lay Minimalis', desc: 'Top-down "flat lay" shot of the product arranged neatly on a solid color background, with ample negative space. A very clean and modern aesthetic.', category: 'Katalog Profesional' },
    { name: 'Latar Gradien', desc: 'Product shot against a smooth, elegant gradient background (e.g., light gray to white, or a subtle color gradient) with professional studio lighting.', category: 'Katalog Profesional' },

    // --- Konteks Lifestyle ---
    { name: 'Di Meja Kafe', desc: 'Product placed naturally on a bright, sunlit cafe table, next to a cup of coffee and a magazine, evoking a relaxed morning mood.', category: 'Konteks Lifestyle' },
    { name: 'Di Alam Terbuka (Hutan)', desc: 'Product resting on a mossy rock or log in a lush, green forest, with dappled sunlight filtering through the trees.', category: 'Konteks Lifestyle' },
    { name: 'Di Tepi Pantai', desc: 'Product placed on clean white sand, with the gentle blue ocean waves and sky in the background. A fresh and serene beach setting.', category: 'Konteks Lifestyle' },
    { name: 'Di Dalam Air Jernih', desc: 'Product partially or fully submerged in crystal clear water, with ripples and light caustics creating a refreshing and dynamic effect.', category: 'Konteks Lifestyle' },
    { name: 'Di Atas Sutra', desc: 'Product nestled in flowing, luxurious silk fabric, creating soft, elegant lines and a sense of premium quality.', category: 'Konteks Lifestyle' },
    { name: 'Di Meja Kerja Modern', desc: 'Product placed on a modern, minimalist desk next to a sleek laptop, a notebook, and a small plant, conveying productivity and style.', category: 'Konteks Lifestyle' },
    
    // --- Surealis & Artistik ---
    { name: 'Ledakan Bubuk Warna', desc: 'Product at the center of a dynamic, frozen-in-time explosion of colorful powder (like Holi powder), creating a vibrant and energetic scene.', category: 'Surealis & Artistik' },
    { name: 'Cipratan Cairan (Splash)', desc: 'Product emerging from or being hit by a dramatic splash of liquid (water, milk, or a colored liquid), captured with high-speed photography effect.', category: 'Surealis & Artistik' },
    { name: 'Dikelilingi Aura Neon', desc: 'Product surrounded by glowing, abstract neon light shapes and lines against a dark background, giving it a futuristic, cyberpunk feel.', category: 'Surealis & Artistik' },
    { name: 'Skala Ekstrem (Produk Raksasa)', desc: 'The product is depicted as a giant monolith in a realistic landscape, like a skyscraper-sized bottle in a city or a huge watch in a desert.', category: 'Surealis & Artistik' },
    { name: 'Komposisi Deconstructed', desc: 'The product is shown with its components or ingredients floating neatly around it in an "exploded view," showcasing its inner workings or composition.', category: 'Surealis & Artistik' },
    { name: 'Tumbuh dari Alam', desc: 'Product is depicted as if it is naturally growing from a plant or flower, seamlessly integrated with botanical elements.', category: 'Surealis & Artistik' },
];


// ===================================
// ===== PERSONA STUDIO CONSTANTS ====
// ===================================

export const CATEGORIES = [
    { id: 'ekspresi-aksi', name: 'Ekspresi & Aksi' },
    { id: 'interaksi', name: 'Interaksi' },
];

export const MAIN_POSE_CATEGORIES = [
    { id: 'berdiri', name: 'Berdiri' },
    { id: 'duduk', name: 'Duduk' },
    { id: 'tidur', name: 'Tidur' },
];

const rawBackgrounds = [
    { value: 'Air terjun tropis yang deras di tengah hutan lebat', label: 'Alam: Air Terjun Tropis' },
    { value: 'Di bawah permukaan air di Taman Laut Nasional Bunaken, dikelilingi oleh terumbu karang yang hidup dan ikan tropis berwarna-warni', label: 'Alam: Bawah Laut Bunaken' },
    { value: 'Pemandangan dramatis Gunung Bromo saat matahari terbit, dengan cahaya keemasan yang lembut menyinari lanskap dan kabut tipis di lembah. Cinematic golden hour lighting.', label: 'Alam: Gunung Bromo' },
    { value: 'Gurun pasir emas yang luas dengan bukit pasir', label: 'Alam: Gurun Pasir Emas' },
    { value: 'Hutan hujan tropis Borneo yang lebat dan berkabut pada pagi hari, dengan sinar matahari samar-samar menembus kanopi tebal', label: 'Alam: Hutan Hujan Borneo' },
    { value: 'Hutan pinus yang teduh dengan sinar matahari menembus celah daun', label: 'Alam: Hutan Pinus Teduh' },
    { value: 'Pemandangan malam hari di kawah Gunung Ijen, dengan fenomena api biru (blue fire) yang terkenal dan siluet penambang belerang', label: 'Alam: Kawah Ijen Blue Fire' },
    { value: 'Perkebunan teh hijau yang bertingkat di pegunungan', label: 'Alam: Kebun Teh' },
    { value: 'Pantai Pink (Pink Beach) di Pulau Komodo pada siang hari yang cerah, dengan pasir berwarna merah muda unik dan air laut biru', label: 'Alam: Pantai Pink Komodo' },
    { value: 'Pantai pasir putih dengan air laut biru jernih', label: 'Alam: Pantai Pasir Putih' },
    { value: 'Pemandangan ikonik Kepulauan Raja Ampat, dengan gugusan pulau karst hijau di atas air laut biru toska yang sangat jernih', label: 'Alam: Raja Ampat' },
    { value: 'Area persawahan pedesaan yang hijau dan subur', label: 'Alam: Sawah Pedesaan' },
    { value: 'Terasering sawah Tegalalang yang ikonik di Bali pada pagi hari, dengan cahaya lembut dan lapisan-lapisan hijau yang subur', label: 'Alam: Sawah Tegalalang Bali' },
    { value: 'Tebing kapur putih yang dramatis di tepi pantai di Nusa Tenggara Timur, dengan kontras warna laut biru', label: 'Alam: Tebing Kapur NTT' },
    { value: 'Bandara Internasional di Indonesia yang ramai', label: 'Bandara Indonesia' },
    { value: 'Jalanan di komplek perumahan kelas menengah di Indonesia', label: 'Gang Perumahan' },
    { value: 'Interior sebuah butik atau galeri modern dengan dinding yang dihiasi pola batik kontemporer, pencahayaan hangat', label: 'Interior: Batik Modern' },
    { value: 'Interior mobil keluarga modern (MPV) di Indonesia', label: 'Interior: Mobil' },
    { value: 'Di dalam Museum Tekstil Jakarta, dikelilingi oleh koleksi kain tradisional Indonesia yang kaya warna dan corak', label: 'Interior: Museum Tekstil' },
    { value: 'Latar belakang tembok bata ekspos dengan gaya industrial atau loteng, memberikan kesan urban dan kasar', label: 'Interior: Tembok Bata Ekspos' },
    { value: 'Jalanan desa yang asri dengan sawah di sekitarnya', label: 'Jalan Desa' },
    { value: 'Suasana ramai di Jalan Malioboro, Yogyakarta saat sore hari', label: 'Jalan Malioboro' },
    { value: 'Kafe dengan desain interior yang estetik dan pencahayaan alami', label: 'Kafe Estetik' },
    { value: 'Lingkungan kampus universitas modern di Indonesia, dengan gedung-gedung perkuliahan dan taman yang hijau', label: 'Kampus' },
    { value: 'Interior kantor modern yang bersih dan terang, dengan meja kerja dan jendela besar yang menghadap ke kota', label: 'Kantor Modern' },
    { value: 'Suasana ramai pasar terapung di Banjarmasin, dengan perahu-perahu (jukung) yang dipenuhi sayur dan buah-buahan', label: 'Kultur: Pasar Terapung' },
    { value: 'Di depan rumah adat Tongkonan khas Toraja, dengan atap berbentuk perahu dan ukiran detail, berlatar perbukitan hijau', label: 'Kultur: Rumah Adat Toraja' },
    { value: 'Latar belakang abstrak dengan efek bokeh berwarna-warni', label: 'Latar Abstrak Bokeh' },
    { value: 'Area perkemahan di hutan pada malam hari dengan api unggun yang menyala terang di tengah', label: 'Malam: Api Unggun Hutan' },
    { value: 'Atap gedung tinggi saat hujan dengan pemandangan kota', label: 'Malam: Atap Gedung Hujan' },
    { value: 'Gang perkotaan dengan banyak papan lampu neon warna-warni di malam hari, gaya cyberpunk ringan', label: 'Malam: Gang Mural Neon' },
    { value: 'Kawasan jajanan kaki lima di Indonesia pada malam hari, diterangi lampu-lampu pedagang yang ramai', label: 'Malam: Jajanan Kaki Lima' },
    { value: 'Kafe outdoor pada malam hari dengan lampu-lampu gantung', label: 'Malam: Kafe Outdoor' },
    { value: 'Jalanan kota di Indonesia pada malam hari, dengan lampu toko dan kendaraan', label: 'Malam: Pinggir Jalan Kota' },
    { value: 'Rooftop bar dengan pemandangan cityscape malam hari', label: 'Malam: Rooftop Cityscape' },
    { value: 'Taman hiburan pada malam hari dengan lampu-lampu neon yang berwarna-warni', label: 'Malam: Taman Hiburan' },
    { value: 'Jalur pejalan kaki di taman kota yang sepi pada malam hari, diterangi oleh lampion gantung yang hangat', label: 'Malam: Taman Lampion' },
    { value: 'Di dalam sebuah mall modern dan ramai di Indonesia', label: 'Mall Indonesia' },
    { value: 'Taman kota yang hijau dan terawat', label: 'Outdoor (Taman)' },
    { value: 'Pasar tradisional di Indonesia yang ramai dengan penjual dan pembeli', label: 'Pasar Tradisional' },
    { value: 'Latar belakang perkotaan modern dengan gedung-gedung tinggi', label: 'Perkotaan (Urban)' },
    { value: 'Dapur rumah modern dan bersih dengan kitchen island', label: 'Rumah: Dapur Modern' },
    { value: 'Ruang tamu rumah yang nyaman dan estetik', label: 'Rumah: Interior Ruang Tamu' },
    { value: 'Kamar tidur yang nyaman dan rapi dengan jendela besar', label: 'Rumah: Kamar Tidur Nyaman' },
    { value: 'Teras belakang rumah dengan kebun hijau dan kursi santai', label: 'Rumah: Teras Kebun' },
    { value: 'Suasana pagi hari di kompleks Candi Borobudur, dengan stupa-stupa ikonik dan latar belakang pegunungan berkabut', label: 'Sejarah: Candi Borobudur' },
    { value: 'Pelabuhan Sunda Kelapa yang bersejarah, dengan deretan kapal Pinisi kayu yang megah bersandar di dermaga', label: 'Sejarah: Pelabuhan Sunda Kelapa' },
    { value: 'Stasiun kereta api di Indonesia dengan gaya arsitektur kolonial', label: 'Stasiun Indonesia' },
    { value: 'Studio foto dengan latar abu-abu minimalis', label: 'Studio: Abu-abu Minimalis' },
    { value: 'Latar belakang hitam dramatis di studio foto', label: 'Studio: Hitam Dramatis' },
    { value: 'Studio foto profesional dengan properti seperti kursi, lampu, dan tanaman', label: 'Studio: Properti Profesional' },
    { value: 'Latar belakang warna pastel lembut di studio foto', label: 'Studio: Warna Pastel' },
    { value: 'Studio foto dengan latar belakang putih bersih dan pencahayaan lembut', label: 'Studio: Putih Bersih' },
    { value: 'Sebuah lorong atau gang kecil yang khas di Yogyakarta, dengan tembok-tembok berlumut dan suasana artistik', label: 'Urban: Gang Yogyakarta' },
    { value: 'Jalanan di kawasan Kota Tua Jakarta dengan bangunan arsitektur kolonial Belanda yang khas, suasana sore hari', label: 'Urban: Kota Tua Jakarta' },
];

export const BACKGROUND_OPTIONS = [
    ...rawBackgrounds.sort((a, b) => a.label.localeCompare(b.label)),
    { value: 'custom', label: 'Kustom...' }
];

export const BODY_POSES: Model[] = [
    // --- Rotasi (Putaran) ---
    { name: 'Badan Menghadap Belakang (180°)', desc: 'Tubuh sepenuhnya membelakangi kamera.', category: 'badan' },
    { name: 'Badan Menghadap Depan (0°)', desc: 'Tubuh lurus menghadap ke arah kamera, postur netral.', category: 'badan' },
    { name: 'Badan Menghadap Samping Kanan (90°)', desc: 'Tubuh bagian atas memutar 90 derajat ke kanan, menunjukkan profil samping penuh.', category: 'badan' },
    { name: 'Badan Menghadap Samping Kiri (90°)', desc: 'Tubuh bagian atas memutar 90 derajat ke kiri, menunjukkan profil samping penuh.', category: 'badan' },
    { name: 'Badan Memutar 135° ke Kanan', desc: 'Tubuh memutar 135° ke kanan, sebagian besar membelakangi kamera tetapi wajah bisa menoleh.', category: 'badan' },
    { name: 'Badan Memutar 135° ke Kiri', desc: 'Tubuh memutar 135° ke kiri, sebagian besar membelakangi kamera tetapi wajah bisa menoleh.', category: 'badan' },
    { name: 'Badan Memutar 45° ke Kanan', desc: 'Tubuh bagian atas memutar 45 derajat ke kanan, menunjukkan profil tiga perempat.', category: 'badan' },
    { name: 'Badan Memutar 45° ke Kiri', desc: 'Tubuh bagian atas memutar 45 derajat ke kiri, menunjukkan profil tiga perempat.', category: 'badan' },

    // --- Inklinasi (Kemiringan) ---
    { name: 'Badan Condong ke Belakang (Jauh)', desc: 'Tubuh bersandar jauh ke belakang, seperti menghindari sesuatu atau pose dramatis.', category: 'badan' },
    { name: 'Badan Condong ke Belakang (Sedikit)', desc: 'Tubuh bagian atas sedikit bersandar ke belakang, memberi kesan santai.', category: 'badan' },
    { name: 'Badan Condong ke Depan (Jauh/Membungkuk)', desc: 'Tubuh membungkuk jauh ke depan, misalnya bertumpu pada lutut atau meja.', category: 'badan' },
    { name: 'Badan Condong ke Depan (Sedikit)', desc: 'Tubuh bagian atas sedikit condong ke arah depan, memberi kesan dinamis.', category: 'badan' },
    { name: 'Badan Miring ke Kanan', desc: 'Seluruh badan miring ke sisi kanan, menciptakan garis tubuh yang dinamis.', category: 'badan' },
    { name: 'Badan Miring ke Kiri', desc: 'Seluruh badan miring ke sisi kiri, menciptakan garis tubuh yang dinamis.', category: 'badan' },

    // --- Postur Lainnya ---
    { name: 'Bahu Tidak Sejajar', desc: 'Satu bahu sedikit lebih tinggi dari yang lain, menciptakan pose yang lebih natural dan dinamis.', category: 'badan' },
    { name: 'Dada Dibusungkan', desc: 'Pose dengan dada dibusungkan ke depan, menunjukkan kepercayaan diri atau kekuatan.', category: 'badan' },
    { name: 'Pinggul ke Samping (Contrapposto)', desc: 'Berat badan ditumpu pada satu kaki, membuat pinggul menonjol ke samping.', category: 'badan' },
    { name: 'Punggung Melengkung', desc: 'Punggung sedikit melengkung ke dalam atau ke luar, memberi kesan santai atau sedih.', category: 'badan' },
    { name: 'Punggung Tegap', desc: 'Pose dengan punggung yang tegap dan lurus, menunjukkan postur yang baik dan formal.', category: 'badan' },
].sort((a, b) => a.name.localeCompare(b.name));

export const ONE_HAND_POSES: Model[] = [
    { name: 'Cek Arloji', desc: 'Melihat atau menyentuh arloji di pergelangan tangan.', category: 'tangan' },
    { name: 'Fist Pump', desc: 'Kepalan tangan diangkat ke atas sebagai tanda kemenangan atau semangat.', category: 'tangan' },
    { name: 'Gesture "Call Me"', desc: 'Gestur telepon dengan jempol dan kelingking.', category: 'tangan' },
    { name: 'Gesture "Shush"', desc: 'Jari telunjuk diletakkan di depan bibir, meminta keheningan.', category: 'tangan' },
    { name: 'Gesture OK', desc: 'Membuat tanda OK dengan jari.', category: 'tangan' },
    { name: 'Jari di Bibir', desc: 'Satu jari menyentuh bibir, memberikan kesan sensual atau berpikir.', category: 'tangan' },
    { name: 'Jari di Dagu', desc: 'Satu atau beberapa jari menyentuh dagu, memberi kesan berpikir.', category: 'tangan' },
    { name: 'Jari di Pelipis', desc: 'Jari telunjuk diletakkan di pelipis, gestur berpikir keras.', category: 'tangan' },
    { name: 'Jari di Pipi', desc: 'Menyentuh pipi dengan satu atau dua jari.', category: 'tangan' },
    { name: 'Jari Menyilang', desc: 'Menyilangkan jari telunjuk dan tengah, gestur berharap keberuntungan.', category: 'tangan' },
    { name: 'Jempol ke Bawah', desc: 'Memberi tanda jempol ke bawah, menunjukkan ketidaksetujuan.', category: 'tangan' },
    { name: 'Kepalan Tangan di Samping', desc: 'Satu tangan mengepal di samping tubuh, menunjukkan kekuatan.', category: 'tangan' },
    { name: 'Melambai', desc: 'Satu tangan melambai ke arah kamera.', category: 'tangan' },
    { name: 'Memegang Lapel/Kerah', desc: 'Satu tangan memegang kerah jaket atau kemeja, pose elegan.', category: 'tangan' },
    { name: 'Memegang Pipi', desc: 'Satu telapak tangan menutupi atau memegang sebelah pipi.', category: 'tangan' },
    { name: 'Mengetuk Dagu', desc: 'Jari-jari mengetuk dagu dengan ringan, seolah sedang berpikir.', category: 'tangan' },
    { name: 'Mengetuk Jari', desc: 'Jari-jari mengetuk permukaan (meja, paha), menunjukkan ketidaksabaran atau pemikiran.', category: 'tangan' },
    { name: 'Menjentikkan Jari', desc: 'Pose seolah-olah sedang menjentikkan jari.', category: 'tangan' },
    { name: 'Menopang Dagu', desc: 'Telapak tangan menopang dagu dengan siku bertumpu.', category: 'tangan' },
    { name: 'Menunjuk', desc: 'Satu jari menunjuk ke arah tertentu (kamera, samping, atas).', category: 'tangan' },
    { name: 'Meraih ke Depan', desc: 'Satu tangan terulur ke depan seolah meraih sesuatu.', category: 'tangan' },
    { name: 'Perbaiki Dasi/Kerah', desc: 'Satu tangan seolah sedang memperbaiki kerah baju atau dasi.', category: 'tangan' },
    { name: 'Perbaiki Kacamata', desc: 'Satu tangan menyesuaikan posisi kacamata di wajah.', category: 'tangan' },
    { name: 'Punggung Tangan ke Kamera', desc: 'Menunjukkan punggung tangan ke arah kamera.', category: 'tangan' },
    { name: 'Satu Tangan di Saku', desc: 'Satu tangan dimasukkan ke saku celana (depan/belakang).', category: 'tangan' },
    { name: 'Tanda Peace (Satu Tangan)', desc: 'Memberi tanda \'peace\' (dua jari) dengan satu tangan.', category: 'tangan' },
    { name: 'Tangan di Dahi', desc: 'Telapak tangan diletakkan di dahi, bisa menunjukkan pusing, lelah, atau pose dramatis.', category: 'tangan' },
    { name: 'Tangan di Rambut', desc: 'Jari-jari tangan menyisir atau merapikan rambut.', category: 'tangan' },
    { name: 'Telapak Terbuka', desc: 'Tangan terbuka seolah memberi atau menerima sesuatu.', category: 'tangan' },
    { name: 'Thumbs Up', desc: 'Memberi tanda jempol ke atas, menunjukkan persetujuan atau semangat.', category: 'tangan' },
].sort((a, b) => a.name.localeCompare(b.name));

export const TWO_HAND_POSES: Model[] = [
    { name: 'Bertepuk Tangan', desc: 'Pose seolah sedang atau akan bertepuk tangan.', category: 'tangan' },
    { name: 'Frame Wajah dengan Tangan', desc: 'Kedua tangan membentuk bingkai di sekitar wajah.', category: 'tangan' },
    { name: 'Gesture "Rock On"', desc: 'Gestur rock and roll dengan jari telunjuk dan kelingking terangkat, bisa satu atau dua tangan.', category: 'tangan' },
    { name: 'Kedua Tangan di Belakang Kepala', desc: 'Kedua tangan diletakkan di belakang kepala, pose santai.', category: 'tangan' },
    { name: 'Kedua Tangan di Belakang Punggung', desc: 'Kedua tangan digenggam atau disilangkan di belakang punggung.', category: 'tangan' },
    { name: 'Kedua Tangan di Pinggul', desc: 'Kedua tangan diletakkan di pinggul, menunjukkan sikap percaya diri atau menantang.', category: 'tangan' },
    { name: 'Kedua Tangan di Saku', desc: 'Kedua tangan dimasukkan ke saku celana.', category: 'tangan' },
    { name: 'Kedua Tangan Mengepal', desc: 'Kedua tangan mengepal, menunjukkan kekuatan atau kemarahan.', category: 'tangan' },
    { name: 'Kedua Tangan Menutupi Wajah', desc: 'Kedua tangan menutupi sebagian atau seluruh wajah (pose malu atau mengintip).', category: 'tangan' },
    { name: 'Kedua Tangan Terbuka', desc: 'Kedua tangan terbuka ke samping, gestur menyambut atau menunjukkan keterbukaan.', category: 'tangan' },
    { name: 'Membentuk Hati dengan Tangan', desc: 'Jari-jari dari kedua tangan membentuk simbol hati.', category: 'tangan' },
    { name: 'Memegang Topi', desc: 'Kedua tangan memegang tepi topi yang sedang dipakai.', category: 'tangan' },
    { name: 'Menggosok Tangan', desc: 'Kedua tangan saling menggosok, menunjukkan antisipasi atau kedinginan.', category: 'tangan' },
    { name: 'Menggenggam Tangan', desc: 'Kedua tangan saling menggenggam di depan atau belakang tubuh.', category: 'tangan' },
    { name: 'Menyilangkan Lengan di Belakang Punggung', desc: 'Pose formal dengan lengan disilangkan di belakang punggung.', category: 'tangan' },
    { name: 'Pegang Kerah Jaket', desc: 'Satu atau dua tangan memegang kerah jaket atau kemeja, memberi kesan keren.', category: 'tangan' },
    { name: 'Pegang Pergelangan Tangan', desc: 'Satu tangan memegang pergelangan tangan yang lain, bisa di depan atau belakang.', category: 'tangan' },
    { name: 'Tanda Peace', desc: 'Memberi tanda \'peace\' (dua jari) dengan ekspresi ceria, bisa satu atau dua tangan.', category: 'tangan' },
    { name: 'Tangan Berdoa', desc: 'Kedua telapak tangan disatukan di depan dada dalam gestur berdoa atau memohon.', category: 'tangan' },
    { name: 'Tangan Terkatup di Depan', desc: 'Jari-jari kedua tangan saling bertautan di depan tubuh.', category: 'tangan' },
    { name: 'Tangan Terkepal di Depan', desc: 'Kedua tangan terkepal dan disatukan di depan, menunjukkan tekad.', category: 'tangan' },
    { name: 'W-Sign / Gyaru Peace', desc: 'Tanda peace terbalik yang populer dalam budaya pop Jepang (gyaru).', category: 'tangan' },
].sort((a, b) => a.name.localeCompare(b.name));

export const ONE_LEG_POSES: Model[] = [
    { name: 'Berdiri Satu Kaki', desc: 'Menjaga keseimbangan dengan berdiri di atas satu kaki, kaki lainnya diangkat.', category: 'kaki' },
    { name: 'Kaki di Atas Benda', desc: 'Satu kaki diangkat dan diletakkan di atas benda rendah seperti tangga atau bangku.', category: 'kaki' },
    { name: 'Menendang ke Depan (Rendah)', desc: 'Satu kaki diayunkan sedikit ke depan dalam gerakan menendang yang santai.', category: 'kaki' },
    { name: 'Mengetuk Kaki', desc: 'Ujung satu kaki mengetuk lantai, menunjukkan ketidaksabaran atau irama.', category: 'kaki' },
    { name: 'Pose Pohon (Yoga)', desc: 'Telapak satu kaki menempel pada bagian dalam paha atau betis kaki lainnya.', category: 'kaki' },
    { name: 'Satu Kaki di Belakang', desc: 'Berdiri dengan satu kaki diangkat dan ditekuk ke arah belakang (pose flamingo).', category: 'kaki' },
    { name: 'Satu Kaki Maju', desc: 'Satu kaki sedikit melangkah ke depan, seolah akan berjalan.', category: 'kaki' },
    { name: 'Satu Lutut Ditekuk', desc: 'Berdiri dengan satu lutut sedikit ditekuk, memberi kesan santai.', category: 'kaki' },
    { name: 'Tumit Terangkat', desc: 'Berdiri dengan tumit satu kaki sedikit diangkat dari lantai, memberi kesan dinamis.', category: 'kaki' },
    { name: 'Ujung Kaki di Belakang', desc: 'Satu kaki lurus, sementara ujung kaki lainnya menyentuh lantai di belakang tumit.', category: 'kaki' },
].sort((a, b) => a.name.localeCompare(b.name));

export const TWO_LEG_POSES: Model[] = [
    { name: 'Berjinjit', desc: 'Berdiri di ujung jari kedua kaki untuk terlihat lebih tinggi.', category: 'kaki' },
    { name: 'Berlutut Satu Kaki', desc: 'Satu kaki berlutut di lantai, sementara kaki lainnya ditekuk 90 derajat di depan.', category: 'kaki' },
    { name: 'Berlutut Dua Kaki', desc: 'Kedua lutut berada di lantai, tubuh bisa tegak atau condong.', category: 'kaki' },
    { name: 'Duduk Bersila', desc: 'Duduk bersila di lantai.', category: 'kaki' },
    { name: 'Duduk di Tumit', desc: 'Duduk dengan posisi seiza, bertumpu pada tumit.', category: 'kaki' },
    { name: 'Duduk Kaki di Atas Lutut', desc: 'Duduk dengan pergelangan satu kaki diletakkan di atas lutut kaki lainnya.', category: 'kaki' },
    { name: 'Duduk Kaki Kupu-kupu', desc: 'Duduk di lantai dengan kedua telapak kaki saling bertemu dan lutut terbuka ke samping.', category: 'kaki' },
    { name: 'Duduk Selonjor', desc: 'Duduk di lantai dengan kedua kaki lurus ke depan.', category: 'kaki' },
    { name: 'Jongkok Penuh (Squat)', desc: 'Posisi jongkok dalam dengan tumit menapak atau terangkat.', category: 'kaki' },
    { name: 'Kaki Melompat (Jumping Jack)', desc: 'Pose di udara dengan kaki dan tangan terbuka lebar.', category: 'kaki' },
    { name: 'Kaki Menjuntai', desc: 'Duduk di tempat yang tinggi (misal: dermaga, tembok) dengan kedua kaki menjuntai bebas.', category: 'kaki' },
    { name: 'Kaki Menyilang', desc: 'Berdiri atau duduk dengan satu kaki disilangkan di depan yang lain.', category: 'kaki' },
    { name: 'Kaki Menyilang di Pergelangan', desc: 'Berdiri santai dengan pergelangan kaki saling menyilang.', category: 'kaki' },
    { name: 'Kaki Terbuka Lebar', desc: 'Berdiri dengan kaki terbuka selebar bahu atau lebih, menunjukkan stabilitas.', category: 'kaki' },
    { name: 'Kuda-kuda Rendah', desc: 'Posisi atletis dengan kaki terbuka lebar dan lutut ditekuk.', category: 'kaki' },
    { name: 'Lutut Tinggi', desc: 'Pose berjalan di tempat dengan lutut diangkat tinggi, memberi kesan energik.', category: 'kaki' },
    { name: 'Pose Berlari', desc: 'Pose di tengah gerakan berlari, satu kaki di depan dan satu di belakang.', category: 'kaki' },
    { name: 'Pose Lunge', desc: 'Satu kaki melangkah jauh ke depan dan ditekuk, seperti pose pemanasan atlet.', category: 'kaki' },
    { name: 'Pose Penari (Plié)', desc: 'Kaki terbuka dengan tumit berdekatan dan lutut ditekuk ke luar.', category: 'kaki' },
    { name: 'Setengah Jongkok (Half Squat)', desc: 'Posisi di antara berdiri dan jongkok, seperti akan duduk.', category: 'kaki' },
].sort((a, b) => a.name.localeCompare(b.name));

export const SPECIAL_POSES: Model[] = [
    { name: '🚪 Berdiri di Tengah Pintu', desc: 'Subjek berdiri di ambang pintu kaca ganda yang terbuka, menghadap ke arah sinar matahari pagi yang menembus masuk. Natural sunlight streaming through the window, soft directional golden hour light and shadow casting gentle highlights on her chest and torso (front part of body), cinematic sidelighting menciptakan bayangan lembut di lantai kayu dan menonjolkan siluet tubuh yang anggun. Rambut terurai bergelombang ke samping (jika relevan), memberi kontras lembut terhadap dinding latar. Posenya tegap dan elegan: kaki sedikit bertumpu pada satu kaki, kedua tangan bertumpu santai pada kusen pintu, kepala sedikit mendongak dengan mata melihat kamera seolah menikmati hangatnya cahaya (pose ini default, namun jika ada arahan pose lain maka pose ini akan di unprioritas). Pencahayaan ini menambahkan nuansa sinematik, menghadirkan suasana intim, sensual namun tetap tenang. Mood keseluruhan dari adegan ini adalah kombinasi antara keanggunan, kenyamanan domestik, dan rasa percaya diri yang natural.', category: 'pose-spesial' },
    { name: '🎭 Cahaya Dramatis', desc: 'exudes calm confidence and quiet introspection, as if immersed in a moment of serenity. The lighting design emphasizes a cinematic atmosphere-minimalist, striking, and artistic, with a surreal sense of being illuminated by a divine or ethereal source. The mood is elegant, modern, and contemplative, blending fashion portraiture with high-concept editorial style.', category: 'pose-spesial' },
    { name: '💥 Komik A (Latar Saja)', desc: 'Tugas Utama: Pertahankan subjek utama dari foto sumber secara UTUH, termasuk pose, framing, dan komposisi aslinya. JANGAN UBAH POSE subjek. Tugas Anda HANYA menghapus total latar belakang asli dan menggantinya dengan latar baru. Latar belakang baru adalah panel-panel komik yang dinamis (minimal 7 panel, ukuran dan susunan bervariasi) yang menutupi seluruh area di belakang subjek. Setiap panel menampilkan subjek yang sama (dengan pakaian, wajah, dan rambut yang sama), tetapi dalam gaya GREYSCALE dan dengan variasi framing, sudut, dan ekspresi yang berbeda-beda (gunakan close-up, mid-shot, low angle, dll.). Latar belakang asli dipertahankan di dalam setiap panel greyscale tersebut. Hasilnya adalah subjek asli berwarna yang "float" di atas kolase panel komik hitam putih dirinya sendiri.\nGaya: panel komik fotorealistik. Dunia nyata yang tajam dan detail dikisahkan dengan bahasa visual komik. Mood: edgy, energik, aura perlawanan khas anak muda urban. Sketchy atau cartoonish is forbidden', category: 'pose-spesial' },
    { name: '💥 Komik B (Re-Pose)', desc: 'Subjek utama berwarna harus ditampilkan secara menonjol, menempati porsi signifikan dari frame untuk menciptakan kesan volume yang dominan. Subjek berpose di tengah. Detail fotorealistik, tekstur kain, pantulan cahaya pada kulit, dan bayangan realistis. Latar belakang adalah panel-panel komik yang dinamis (minimal 7 panel, ukuran dan susunan bervariasi). Setiap panel menampilkan subjek yang sama dengan pakaian yang sama dan wajah rambut sama (ini super wajib), tetapi dengan variasi framing, sudut, close-up, potongan pakaian, dan ekspresi wajah. Pose tetap statis: menoleh, menunduk, melihat ke samping, tangan di pinggang, setengah profil, tatapan balik, berdiri tegak. Latar belakang asli dipertahankan di setiap panel, memberikan kedalaman, tekstur, dan bayangan. Setiap panel memiliki POV yang berbeda: close-up wajah, mid-shot, full-body, low angle, high angle, three-quarter view, over-the-shoulder crop, body rotated (tampilan samping, melirik ke belakang). Hindari pengulangan pose frontal penuh.\nEfek komik melalui pencahayaan greyscale, cropping tajam, dan ritme visual yang dinamis. Foto subjek "float" diatas panel komik dan menciptakan bayangan atas itu.\nGaya: panel komik fotorealistik. Dunia nyata yang tajam dan detail dikisahkan dengan bahasa visual komik. Mood: edgy, energik, aura perlawanan khas anak muda urban. Sketchy atau cartoonish is forbidden', category: 'pose-spesial' },
    { name: '💥 Komik C (Subjek Tetap)', desc: 'Seorang subjek berpose di tengah. Detail fotorealistik, tekstur kain, pantulan cahaya pada kulit, dan bayangan realistis. Subjek utama tetap dalam komposisi dan posisi aslinya, tidak terpotong atau terbagi.\n\nLatar belakang diubah menjadi panel-panel komik yang dinamis (minimal 7 panel, ukuran dan susunan bervariasi), seolah-olah subjek utama "melayang" di atasnya.\n\nSetiap panel menampilkan subjek yang sama dengan pakaian yang sama, tetapi dengan variasi framing, sudut, close-up, potongan pakaian, dan ekspresi wajah. Pose tetap statis: menoleh, menunduk, melihat ke samping, tangan di pinggang, setengah profil, tatapan balik, berdiri tegak.\n\nLatar belakang asli dipertahankan di setiap panel, memberikan kedalaman, tekstur, dan bayangan.\n\nSetiap panel memiliki POV yang berbeda: close-up wajah, mid-shot, full-body, low angle, high angle, three-quarter view, over-the-shoulder crop, body rotated (tampilan samping, melirik ke belakang). Hindari pengulangan pose frontal penuh.\n\nEfek komik melalui pencahayaan greyscale, cropping tajam, dan ritme visual yang dinamis.\n\nGaya: panel komik fotorealistik. Dunia nyata yang tajam dan detail dikisahkan dengan bahasa visual komik. Mood: edgy, energik, aura perlawanan khas anak muda urban. Sketchy atau cartoonish is forbidden', category: 'pose-spesial' },
    { name: '🤳 Pose depan Cermin Berdiri', desc: 'Berpose di depan cermin berdiri (standing mirror) yang terletak dekat di belakang subjek. Cermin ini adalah cermin modern estetis tanpa bingkai berbentuk oval (aesthetic oval frameless modern mirror). Subjek menghadap ke arah kamera, dengan refleksi punggungnya terlihat di cermin.', category: 'pose-spesial' },
    { name: '🛋️ Santai Editorial di Sofa', desc: 'Potret editorial ultra-realistis seseorang duduk santai di sofa modern dalam studio minimalis. Warna sofa disesuaikan agar cocok dengan pakaian. Postur santai, satu kaki menyilang, dan lengan bersandar di sofa. Latar belakang: dinding putih bersih dengan sorotan sinar matahari diagonal yang menciptakan bayangan lembut. Gaya: nada netral, detail tinggi, pencahayaan sinematik, estetika mode editorial.', category: 'pose-spesial' },
    { name: '📸 Flat Lay: Gaya Lifestyle Cozy', desc: 'ekstrak outfit dari photo dan sajikan dalam image Flat Lay: Gaya Lifestyle Cozy\n\nDeskripsi\n\nTampilan ini didesain untuk memberikan kesan hangat dan nyaman, cocok untuk media sosial atau branding personal. Pencahayaan natural dengan ada sedikit bayangan semu jatuh dari sisi agak sebelah digunakan untuk menonjolkan tekstur kain, dan bahan premium dan elemen pendukung ditempatkan secara proporsional untuk menciptakan komposisi visual yang dinamis.\n\noutfit autodeteksi\nProps Tambahan:\nTanaman hijau kecil dan tambahan automasi yang relevan\n\nBackground:\n1. karpet bulu tebal\n2. dekorasi jerami lingkar\n3. auto deteksi', category: 'pose-spesial' },
];


// Main Poses
const coreModels: Model[] = [
    // Berdiri
    { name: 'Berjalan Menjauh', desc: 'Berjalan menjauhi kamera, menunjukkan bagian belakang secara alami.', category: 'belakang-samping' },
    { name: 'Berjalan Santai', desc: 'Pose berjalan santai seolah tertangkap kamera secara candid.', category: 'berdiri' },
    { name: 'Berjinjit', desc: 'Berdiri sambil berjinjit dan melihat ke atas.', category: 'berdiri' },
    { name: 'Bersandar pada Payung', desc: 'Berdiri sambil bersandar pada payung yang tertutup.', category: 'berdiri' },
    { name: 'Condong Tangan Lutut', desc: 'Condong ke depan dengan tangan di atas lutut, pose atletis.', category: 'berdiri' },
    { name: 'Pose Display Pakaian', desc: 'Pose berdiri untuk memamerkan pakaian, menonjolkan detail dan potongan ke arah kamera.', category: 'berdiri' },
    { name: 'Jaket di Pundak', desc: 'Menyampirkan jaket di satu pundak dengan santai.', category: 'berdiri' },
    { name: 'Kaki Sedikit Terbuka', desc: 'Berdiri tegap dengan kaki sedikit terbuka selebar bahu, menunjukkan kestabilan.', category: 'berdiri' },
    { name: 'Kaki Terbuka Kuat', desc: 'Berdiri dengan kaki terbuka lebar dan tangan terlipat, menunjukkan kekuatan.', category: 'berdiri' },
    { name: 'Langkah Dinamis', desc: 'Pose menyamping seolah sedang melangkah maju dengan dinamis.', category: 'belakang-samping' },
    { name: 'Lengan Menyilang (Belakang)', desc: 'Membelakangi kamera dengan lengan menyilang di punggung.', category: 'belakang-samping' },
    { name: 'Lihat ke Bawah', desc: 'Berdiri sambil melihat ke arah bawah dengan ekspresi kalem.', category: 'berdiri' },
    { name: 'Lihat ke Samping', desc: 'Berdiri tegap namun pandangan menoleh ke samping.', category: 'berdiri' },
    { name: 'Mengangkat Bahu', desc: 'Pose mengangkat bahu dengan telapak tangan terbuka.', category: 'berdiri' },
    { name: 'Menghalau Sinar Matahari', desc: 'Satu tangan diletakkan di atas mata untuk menghalau sinar matahari.', category: 'berdiri' },
    { name: 'Menoleh ke Belakang', desc: 'Membelakangi kamera dengan kepala sedikit menoleh ke samping.', category: 'belakang-samping' },
    { name: 'Menoleh Sambil Tersenyum', desc: 'Membelakangi kamera lalu menoleh sambil tersenyum manis.', category: 'belakang-samping' },
    { name: 'Menyandar Dinding', desc: 'Berdiri santai menyandar pada dinding, menciptakan kesan kasual.', category: 'berdiri' },
    { name: 'Menyandar Mobil', desc: 'Bersandar santai pada sisi mobil.', category: 'berdiri' },
    { name: 'Menyilangkan Lengan', desc: 'Berdiri dengan lengan disilangkan di belakang punggung.', category: 'berdiri' },
    { name: 'Menyibak Rambut (Samping)', desc: 'Pose menyamping sambil tangan menyibak rambut ke belakang.', category: 'belakang-samping' },
    { name: 'Pandangan Lewat Bahu', desc: 'Membelakangi kamera, tapi menoleh tajam ke belakang lewat bahu.', category: 'belakang-samping' },
    { name: 'Pose Model', desc: 'Berdiri dengan pose seperti model profesional, sedikit menyamping dengan pinggul menonjol.', category: 'berdiri' },
    { name: 'Pose Pahlawan', desc: 'Pose pahlawan dengan tangan di pinggul dan dada dibusungkan.', category: 'berdiri' },
    { name: 'Pose Siap Lari', desc: 'Pose dinamis seperti akan memulai lari sprint.', category: 'berdiri' },
    { name: 'Postur Tegap', desc: 'Berdiri tegak dengan bahu tegap dan pandangan lurus ke depan.', category: 'berdiri' },
    { name: 'Profil Samping', desc: 'Pose menyamping, menonjolkan siluet tubuh dan profil wajah.', category: 'belakang-samping' },
    { name: 'Profil Serius', desc: 'Pose profil samping dengan ekspresi wajah yang serius dan kuat.', category: 'belakang-samping' },
    { name: 'Punggung Tegap', desc: 'Pose membelakangi kamera dengan punggung yang tegap dan lurus.', category: 'belakang-samping' },
    { name: 'Regangkan Tangan', desc: 'Berdiri sambil meregangkan kedua tangan ke atas.', category: 'berdiri' },
    { name: 'Rentangkan Tangan Samping', desc: 'Merentangkan kedua tangan lurus ke samping.', category: 'berdiri' },
    { name: 'Satu Kaki Maju', desc: 'Berdiri dengan satu kaki sedikit maju ke depan, siap melangkah.', category: 'berdiri' },
    { name: 'Satu Tangan Pinggang', desc: 'Berdiri dengan satu tangan di pinggang, memberi kesan tegas.', category: 'berdiri' },
    { name: 'Setengah Badan (Belakang)', desc: 'Tubuh setengah membelakangi kamera dengan wajah menoleh ke samping.', category: 'belakang-samping' },
    { name: 'Silang Kaki', desc: 'Berdiri dengan satu kaki disilangkan di depan, memberi kesan rileks.', category: 'berdiri' },
    { name: 'Silang Tangan', desc: 'Berdiri dengan tangan terlipat di dada, menunjukkan kepercayaan diri.', category: 'berdiri' },
    { name: 'Siluet', desc: 'Pose profil samping dengan latar belakang terang untuk menciptakan siluet.', category: 'belakang-samping' },
    { name: 'Tangan di Belakang', desc: 'Berdiri santai dengan kedua tangan di belakang punggung.', category: 'berdiri' },
    { name: 'Tangan di Belakang Kepala', desc: 'Bersandar santai dengan kedua tangan terlipat di belakang kepala.', category: 'berdiri' },
    { name: 'Tangan di Kepala', desc: 'Berdiri dengan kedua tangan di belakang kepala.', category: 'berdiri' },
    { name: 'Tangan di Pinggul', desc: 'Pose tegas dengan kedua tangan diletakkan di pinggul.', category: 'berdiri' },
    { name: 'Tangan di Saku (Samping)', desc: 'Pose menyamping dengan tangan dimasukkan ke dalam saku celana.', category: 'belakang-samping' },
    { name: 'Tatap Jauh (Samping)', desc: 'Profil samping dengan tatapan lurus ke kejauhan.', category: 'belakang-samping' },
    { name: 'Tegak Formal', desc: 'Berdiri tegak dengan postur formal, pandangan lurus ke kamera.', category: 'berdiri' },
    { name: 'Tertawa (Belakang)', desc: 'Membelakangi kamera sambil tertawa, kepala sedikit menoleh.', category: 'belakang-samping' },
    
    // Duduk
    { name: 'Bersandar di Pohon', desc: 'Duduk di tanah sambil bersandar di batang pohon.', category: 'duduk' },
    { name: 'Bersila', desc: 'Duduk bersila di lantai dengan ekspresi tenang dan santai.', category: 'duduk' },
    { name: 'Condong ke Depan', desc: 'Duduk di tepi kursi dengan badan condong ke depan, siku di atas paha.', category: 'duduk' },
    { name: 'Dagu di Tangan', desc: 'Duduk dengan dagu bertumpu pada satu tangan, memberi kesan berpikir.', category: 'duduk' },
    { name: 'Di Atas Meja', desc: 'Duduk santai di atas tepi meja (jika sesuai konteks).', category: 'duduk' },
    { name: 'Di Atas Motor', desc: 'Duduk di atas sepeda motor yang sedang parkir.', category: 'duduk' },
    { name: 'Di Bangku Taman', desc: 'Duduk di bangku taman, bisa sambil memberi makan burung.', category: 'duduk' },
    { name: 'Di Dekat Api Unggun', desc: 'Duduk meringkuk di dekat api unggun.', category: 'duduk' },
    { name: 'Di Meja Kafe', desc: 'Duduk di meja kafe outdoor dengan secangkir minuman.', category: 'duduk' },
    { name: 'Di Meja Kerja', desc: 'Duduk di meja kerja, seolah sedang menulis atau mengetik.', category: 'duduk' },
    { name: 'Di Sofa', desc: 'Duduk santai di sofa, bisa dengan kaki diangkat.', category: 'duduk' },
    { name: 'Di Stool Bar', desc: 'Duduk di kursi stool yang tinggi dengan postur tegap.', category: 'duduk' },
    { name: 'Di Tangga', desc: 'Pose duduk santai di anak tangga dengan berbagai variasi.', category: 'duduk' },
    { name: 'Di Tepi Ranjang', desc: 'Duduk di tepi ranjang dengan ekspresi santai atau termenung.', category: 'duduk' },
    { name: 'Duduk di Lantai', desc: 'Duduk santai di lantai dengan kaki ditekuk atau selonjor.', category: 'duduk' },
    { name: 'Duduk Jongkok', desc: 'Pose jongkok dengan tumpuan pada ujung kaki, memberi kesan urban.', category: 'duduk' },
    { name: 'Kaki Lurus', desc: 'Duduk di lantai dengan kedua kaki lurus ke depan.', category: 'duduk' },
    { name: 'Kaki Menggantung', desc: 'Duduk di dermaga atau tempat tinggi dengan kaki menggantung.', category: 'duduk' },
    { name: 'Kursi Pengemudi', desc: 'Duduk di kursi pengemudi mobil, menoleh ke kamera.', category: 'duduk' },
    { name: 'Kursi Santai', desc: 'Duduk santai di kursi, bersandar ringan dengan ekspresi natural.', category: 'duduk' },
    { name: 'Kursi Terbalik', desc: 'Duduk di kursi yang dibalik, bersandar pada punggung kursi.', category: 'duduk' },
    { name: 'Lutut Ditekuk', desc: 'Duduk di lantai dengan satu atau kedua lutut ditekuk ke dada.', category: 'duduk' },
    { name: 'Melipat Tangan', desc: 'Duduk di kursi dengan tangan terlipat di dada.', category: 'duduk' },
    { name: 'Memeluk Lutut', desc: 'Duduk sambil memeluk kedua lutut ke dada.', category: 'duduk' },
    { name: 'Melihat ke Jendela', desc: 'Duduk di dekat jendela sambil melihat keluar.', category: 'duduk' },
    { name: 'Menyandar ke Belakang', desc: 'Duduk di kursi dengan punggung کاملاً bersandar, menunjukkan relaksasi.', category: 'duduk' },
    { name: 'Menyandar Sofa di Lantai', desc: 'Duduk di lantai sambil bersandar pada sofa.', category: 'duduk' },
    { name: 'Pose Meditasi', desc: 'Duduk bersila dengan tangan di lutut, mata terbuka dengan tenang.', category: 'duduk' },
    { name: 'Posisi Lotus', desc: 'Duduk bersila dengan posisi lotus (kaki di atas paha).', category: 'duduk' },
    { name: 'Pose Display Pakaian', desc: 'Pose duduk untuk memamerkan pakaian, menonjolkan detail produk.', category: 'duduk' },
    { name: 'Siku di Meja', desc: 'Duduk di kursi dengan siku bertumpu di atas meja.', category: 'duduk' },
    { name: 'Silang Kaki di Kursi', desc: 'Duduk di kursi dengan kaki disilangkan, memberi kesan formal atau kasual.', category: 'duduk' },

    // Tidur
    { name: 'Berbaring di Hammock', desc: 'Berbaring santai di ayunan kain (hammock), di antara dua pohon.', category: 'tidur' },
    { name: 'Berbaring di Pantai', desc: 'Berbaring di pasir pantai, menikmati matahari.', category: 'tidur' },
    { name: 'Berbaring di Pangkuan', desc: 'Berbaring dengan kepala diletakkan dengan nyaman di pangkuan seseorang.', category: 'tidur' },
    { name: 'Berbaring di Rumput', desc: 'Berbaring telentang atau miring di atas rumput taman.', category: 'tidur' },
    { name: 'Kaki di Dinding', desc: 'Berbaring telentang di lantai dengan kaki lurus diangkat ke atas menempel pada dinding.', category: 'tidur' },
    { name: 'Memeluk Bantal', desc: 'Berbaring miring sambil memeluk bantal atau guling.', category: 'tidur' },
    { name: 'Posisi Bintang Laut', desc: 'Berbaring telentang dengan kedua tangan dan kaki terentang lebar seperti bintang laut.', category: 'tidur' },
    { name: 'Posisi Fetal', desc: 'Berbaring miring dengan lutut ditekuk ke arah dada, seperti posisi bayi.', category: 'tidur' },
    { name: 'Pose Display Pakaian', desc: 'Pose berbaring yang santai untuk memamerkan pakaian dan kenyamanannya.', category: 'tidur' },
    { name: 'Santai di Beanbag', desc: 'Berbaring atau bersandar santai di atas kursi beanbag yang empuk.', category: 'tidur' },
    { name: 'Setengah Tidur', desc: 'Pose berbaring santai di sofa atau ranjang, seolah baru bangun.', category: 'tidur' },
    { name: 'Tangan di Atas Kepala', desc: 'Berbaring telentang dengan kedua tangan terlipat di atas atau di belakang kepala.', category: 'tidur' },
    { name: 'Tengkurap Baca Buku', desc: 'Berbaring tengkurap di lantai atau kasur sambil membaca buku yang diletakkan di depan.', category: 'tidur' },
    { name: 'Tidur di Meja', desc: 'Pose tertidur dengan kepala diletakkan di atas lengan yang terlipat di atas meja.', category: 'tidur' },
    { name: 'Tidur Miring', desc: 'Berbaring miring ke satu sisi, bisa dengan tangan menopang kepala.', category: 'tidur' },
    { name: 'Tidur Telentang', desc: 'Berbaring telentang dengan santai, mata terbuka menatap ke atas.', category: 'tidur' },
    { name: 'Tidur Tengkurap', desc: 'Berbaring tengkurap, kepala menoleh ke samping.', category: 'tidur' },

    // Belakang & Samping
    { name: 'Bersandar (Samping)', desc: 'Pose menyamping sambil bersandar santai di dinding atau pagar.', category: 'belakang-samping' },
    { name: 'Duduk Menyamping', desc: 'Duduk di kursi dari angle samping, menunjukkan profil tubuh.', category: 'belakang-samping' },
    { name: 'Melihat ke Atas (Samping)', desc: 'Pose profil samping sambil melihat ke arah atas.', category: 'belakang-samping' },

    // Ekspresi & Aksi
    { name: 'Berbisik', desc: 'Pose dengan tangan di dekat mulut seolah sedang berbisik.', category: 'ekspresi-aksi' },
    { name: 'Berlari', desc: 'Pose seolah-olah sedang berlari kecil atau jogging.', category: 'ekspresi-aksi' },
    { name: 'Berpikir', desc: 'Ekspresi berpikir, bisa dengan jari di dagu atau tatapan ke atas.', category: 'ekspresi-aksi' },
    { name: 'Berteriak', desc: 'Ekspresi berteriak (bisa hening) dengan mulut terbuka.', category: 'ekspresi-aksi' },
    { name: 'Close-Up Wajah', desc: 'Fokus pada ekspresi wajah dari jarak dekat (setengah badan).', category: 'ekspresi-aksi' },
    { name: 'Ekspresi Serius', desc: 'Wajah dengan ekspresi serius dan tenang, tanpa senyum.', category: 'ekspresi-aksi' },
    { name: 'Kaget', desc: 'Ekspresi wajah kaget atau terkejut yang dibuat-buat.', category: 'ekspresi-aksi' },
    { name: 'Melompat Ceria', desc: 'Pose melompat dengan ekspresi wajah gembira.', category: 'ekspresi-aksi' },
    { name: 'Menari', desc: 'Pose seolah sedang menari dengan gerakan bebas.', category: 'ekspresi-aksi' },
    { name: 'Mengerutkan Dahi', desc: 'Ekspresi serius dengan dahi sedikit mengerut.', category: 'ekspresi-aksi' },
    { name: 'Mengedipkan Mata', desc: 'Pose mengedipkan satu mata ke arah kamera.', category: 'ekspresi-aksi' },
    { name: 'Mengintip', desc: 'Pose mengintip dari balik objek atau dengan tangan.', category: 'ekspresi-aksi' },
    { name: 'Menguap', desc: 'Pose menguap yang dibuat-buat atau natural.', category: 'ekspresi-aksi' },
    { name: 'Meniup Ciuman', desc: 'Pose meniup ciuman ke arah kamera.', category: 'ekspresi-aksi' },
    { name: 'Menunjuk Kamera', desc: 'Pose menunjuk jari telunjuk lurus ke arah kamera.', category: 'ekspresi-aksi' },
    { name: 'Senyum Candid', desc: 'Tersenyum natural seolah tidak sadar sedang difoto.', category: 'ekspresi-aksi' },
    { name: 'Senyum Tipis', desc: 'Senyum tipis misterius atau kalem.', category: 'ekspresi-aksi' },
    { name: 'Tatapan Tajam', desc: 'Tatapan mata yang tajam dan fokus langsung ke arah kamera.', category: 'ekspresi-aksi' },
    { name: 'Tertawa Lepas', desc: 'Ekspresi tertawa yang natural dan ceria.', category: 'ekspresi-aksi' },
    { name: 'Wajah Konyol', desc: 'Membuat ekspresi wajah yang lucu atau konyol.', category: 'ekspresi-aksi' },
    
    // Interaksi
    { name: 'Bermain Ponsel', desc: 'Fokus melihat atau berinteraksi dengan ponsel.', category: 'interaksi' },
    { name: 'Bermain Skateboard', desc: 'Berdiri di atas atau memegang skateboard.', category: 'interaksi' },
    { name: 'Dengan Hewan Peliharaan', desc: 'Berinteraksi dengan hewan peliharaan seperti anjing atau kucing.', category: 'interaksi' },
    { name: 'Dengan Kamera', desc: 'Memegang kamera, seolah-olah akan memotret.', category: 'interaksi' },
    { name: 'Dengan Payung', desc: 'Memegang payung, bisa dalam keadaan terbuka atau tertutup.', category: 'interaksi' },
    { name: 'Dengan Topi', desc: 'Memakai atau memegang topi sebagai properti.', category: 'interaksi' },
    { name: 'Jaket di Bahu', desc: 'Jaket disampirkan di satu bahu, menciptakan gaya yang santai.', category: 'interaksi' },
    { name: 'Jaket Terbuka', desc: 'Memakai jaket yang terbuka untuk memperlihatkan pakaian di dalam.', category: 'interaksi' },
    { name: 'Makan Es Krim', desc: 'Menikmati es krim cone atau cup.', category: 'interaksi' },
    { name: 'Melukis', desc: 'Berdiri di depan kanvas dengan kuas di tangan.', category: 'interaksi' },
    { name: 'Memasak', desc: 'Berada di dapur, seolah-olah sedang memasak sesuatu.', category: 'interaksi' },
    { name: 'Membaca Buku', desc: 'Duduk atau berdiri sambil fokus membaca buku.', category: 'interaksi' },
    { name: 'Membawa Bunga', desc: 'Memegang buket bunga.', category: 'interaksi' },
    { name: 'Memegang Alat Musik', desc: 'Memegang alat musik seperti gitar atau biola.', category: 'interaksi' },
    { name: 'Memegang Bola', desc: 'Memegang bola basket, sepak bola, atau lainnya.', category: 'interaksi' },
    { name: 'Memegang Kacamata', desc: 'Memegang kacamata, bisa sedang dipakai atau dilepas.', category: 'interaksi' },
    { name: 'Memegang Properti', desc: 'Berinteraksi dengan sebuah properti (misal: buku, cangkir, gawai).', category: 'interaksi' },
    { name: 'Memegang Tas', desc: 'Menyampirkan atau memegang tas ransel/selempang.', category: 'interaksi' },
    { name: 'Mendorong Sepeda', desc: 'Berdiri di samping sepeda sambil memegangnya.', category: 'interaksi' },
    { name: 'Mendengarkan Musik', desc: 'Memakai headphone atau earphone, menikmati musik.', category: 'interaksi' },
    { name: 'Meniup Gelembung', desc: 'Meniup gelembung sabun.', category: 'interaksi' },
    { name: 'Menyiram Tanaman', desc: 'Berinteraksi dengan tanaman, misalnya menyiramnya.', category: 'interaksi' },
    { name: 'Menggunakan Laptop', desc: 'Duduk di depan laptop, seolah-olah sedang bekerja.', category: 'interaksi' },
    { name: 'Minum Kopi/Teh', desc: 'Memegang cangkir seolah sedang menikmati minuman hangat.', category: 'interaksi' },
];

const selfieModels: Model[] = [
    { name: 'Selfie: Klasik', desc: 'Pose selfie standar dengan satu tangan memegang ponsel/kamera di depan wajah.', category: 'ekspresi-aksi' },
    { name: 'Selfie: Angle Atas (High-Angle)', desc: 'Pose selfie yang diambil dari sudut tinggi, seringkali untuk menonjolkan mata dan membuat wajah terlihat lebih tirus.', category: 'ekspresi-aksi' },
    { name: 'Selfie: Angle Bawah (Low-Angle)', desc: 'Pose selfie yang diambil dari sudut rendah, memberikan kesan kuat atau unik.', category: 'ekspresi-aksi' },
    { name: 'Selfie: Cermin (Mirror)', desc: 'Pose mengambil foto pantulan diri di cermin, seringkali untuk memamerkan pakaian (OOTD).', category: 'ekspresi-aksi' },
    { name: 'Selfie: Tanda Peace', desc: 'Pose selfie ceria sambil menunjukkan tanda \'peace\' dengan jari ke arah kamera.', category: 'ekspresi-aksi' },
    { name: 'Selfie: Wajah Manyun (Pouty)', desc: 'Pose selfie dengan bibir sedikit dimajukan atau manyun (duck face) secara sengaja.', category: 'ekspresi-aksi' },
    { name: 'Selfie: Mengedipkan Mata (Wink)', desc: 'Pose selfie sambil mengedipkan satu mata ke arah kamera secara genit atau ceria.', category: 'ekspresi-aksi' }
];

export const MODELS: Model[] = [
    ...coreModels.sort((a, b) => a.name.localeCompare(b.name)),
    ...selfieModels,
    ...SPECIAL_POSES
];


export const ANGLES = [
    // --- Shot Size / Framing (From closest to furthest) ---
    { value: "extreme close-up shot", label: "Extreme Close-up", desc: "Framing sangat dekat pada detail kecil (misalnya hanya mata, bibir, atau tangan)." },
    { value: "close-up shot", label: "Close-up", desc: "Framing wajah dari bahu ke atas, fokus pada ekspresi." },
    { value: "medium close-up shot", label: "Medium Close-up", desc: "Framing dari dada ke atas." },
    { value: "medium shot", label: "Medium Shot", desc: "Framing dari pinggang ke atas." },
    { value: "half-body portrait", label: "Half-body Portrait", desc: "Potret yang menampilkan subjek dari kepala hingga sekitar pinggang, menyeimbangkan ekspresi dan pakaian." },
    { value: "cowboy shot", label: "Cowboy Shot", desc: "Framing dari pertengahan paha ke atas." },
    { value: "full-body shot", label: "Full-body", desc: "Framing seluruh tubuh secara utuh dari kepala hingga kaki." },
    { value: "long shot", label: "Long Shot", desc: "Framing tubuh penuh dengan ruang sekitar yang masih terlihat jelas." },
    { value: "wide shot", label: "Wide Shot", desc: "Framing subjek relatif kecil dalam ruang/lanskap yang luas." },
    { value: "extreme long shot", label: "Extreme Long Shot (ELS)", desc: "Framing di mana subjek sangat kecil, fokus pada lanskap/setting." },
    { value: "establishing shot", label: "Establishing Shot", desc: "Framing lebar untuk menegaskan lokasi atau suasana sebelum fokus ke subjek." },

    // --- Camera Position / Angle ---
    { value: "eye-level shot", label: "Eye-level", desc: "Kamera sejajar dengan mata subjek." },
    { value: "high-angle shot", label: "High-angle", desc: "Kamera berada di atas subjek, menghadap ke bawah." },
    { value: "low-angle shot", label: "Low-angle", desc: "Kamera berada di bawah subjek, menghadap ke atas." },
    { value: "overhead shot", label: "Overhead Shot", desc: "Kamera ditempatkan tepat di atas subjek, memandang lurus ke bawah." },
    { value: "bird's eye view shot", label: "Bird's-eye View", desc: "Kamera dari atas sekali, tegak lurus ke bawah (top-down)." },
    { value: "aerial view", label: "Aerial View", desc: "Pemandangan dari ketinggian, memberikan pandangan luas ke bawah pada subjek dan lingkungan sekitarnya." },
    { value: "worm's eye view shot", label: "Worm's-eye View", desc: "Kamera sangat rendah dekat tanah, menatap ke atas subjek." },
    { value: "dutch angle shot", label: "Dutch Angle", desc: "Kamera dimiringkan diagonal sehingga horizon tidak sejajar." },
    { value: "drone shot", label: "Drone Shot", desc: "Kamera di udara dengan drone, ambil sudut dari atas atau melayang." },

    // --- Subject Position / Perspective ---
    { value: "profile shot", label: "Profile Shot", desc: "Framing subjek dari samping penuh (90°)." },
    { value: 'three-quarter view shot', label: 'Three-quarter View', desc: 'Framing subjek pada sudut 3/4, tidak frontal penuh dan tidak profil penuh.' },
    { value: 'over-the-shoulder shot', label: 'Over-the-shoulder', desc: 'Framing dari belakang bahu subjek A yang melihat ke subjek/objek B.' },
    { value: 'point-of-view (POV) shot', label: 'Point-of-view (POV)', desc: 'Framing seolah-olah kamera adalah mata subjek.' },

    // --- Lens, Style & Effects ---
    { value: 'telephoto lens shot', label: 'Telephoto Lens', desc: 'Gunakan lensa panjang untuk menangkap dari jauh, dengan kompresi latar belakang.' },
    { value: 'fisheye lens shot', label: 'Fisheye Lens', desc: 'Gunakan lensa ultra-wide melengkung sehingga gambar terdistorsi bundar.' },
    { value: 'deep depth of field', label: 'Deep Depth of Field', desc: 'Seluruh pemandangan, dari latar depan hingga latar belakang, berada dalam fokus yang tajam.' },
    { value: 'macro lens shot', label: 'Macro Lens', desc: 'Fotografi close-up ekstrim untuk menangkap detail kecil yang tidak terlihat oleh mata telanjang.' },
    { value: 'panoramic shot', label: 'Panorama', desc: 'Menghasilkan gambar dengan bidang pandang yang sangat lebar, seperti pemandangan lanskap yang luas.' },
    { value: 'underwater photography', label: 'Underwater', desc: 'Foto diambil di bawah air, menciptakan suasana dan pencahayaan yang unik.' },
    { value: 'aerial photography', label: 'Aerial Photography', desc: 'Gaya fotografi yang diambil dari udara, memberikan perspektif yang luas dan dramatis dari atas.' },
    { value: 'silhouette shot', label: 'Silhouette', desc: 'Subjek tampak gelap dengan latar belakang yang terang, menonjolkan bentuk dan garis luar subjek.' },
    { value: 'handheld camera style', label: 'Handheld Style', desc: 'Gaya pengambilan gambar yang seolah-olah kamera dipegang dengan tangan, memberikan kesan realistis dan dinamis.' },
    { value: 'multiple exposure shot', label: 'Multiple Exposure', desc: 'Menggabungkan dua atau lebih gambar menjadi satu, menciptakan efek artistik dan sureal.' },
    { value: 'dolly zoom effect', label: 'Dolly Zoom', desc: 'Efek sinematik di mana kamera bergerak maju/mundur sambil zoom berlawanan arah, mendistorsi perspektif.' },
    { value: 'tracking shot', label: 'Tracking Shot', desc: 'Kamera bergerak mengikuti subjek yang sedang bergerak, menjaga subjek tetap dalam frame.' },
];

// ===================================
// ===== GROUP MODE CONSTANTS ========
// ===================================

export const GROUP_THEMES = [
    { id: 'Pasangan Romantis', name: 'Pasangan Romantis', desc: 'Menciptakan suasana intim dan penuh kasih sayang, cocok untuk foto pre-wedding atau couple.' },
    { id: 'Foto Pernikahan', name: 'Foto Pernikahan', desc: 'Gaya formal dan elegan, dengan pencahayaan lembut dan pose klasik pernikahan.' },
    { id: 'Sahabat Akrab (Grupies)', name: 'Sahabat Akrab (Grupies)', desc: 'Suasana santai, ceria, dan penuh tawa, menunjukkan kedekatan persahabatan.' },
    { id: 'Keluarga Bahagia', name: 'Keluarga Bahagia', desc: 'Momen hangat dan harmonis, menunjukkan kebersamaan dan cinta keluarga.' },
    { id: 'Tim Profesional', name: 'Tim Profesional', desc: 'Pose formal dan percaya diri dengan latar korporat atau studio, menunjukkan kekompakan tim.' },
    { id: 'Grup Band', name: 'Grup Band', desc: 'Gaya edgy dan keren seperti poster band, dengan pencahayaan dramatis.' },
    { id: 'Petualang/Traveler', name: 'Petualang/Traveler', desc: 'Pose dinamis dengan latar alam atau perkotaan yang ikonik, menunjukkan semangat petualangan.' },
    { id: 'Pesta/Perayaan', name: 'Pesta/Perayaan', desc: 'Suasana meriah dan energik, seperti sedang merayakan ulang tahun atau keberhasilan.' },
];

export const INTERACTIVE_POSES = [
    { id: 'Berdiri berdampingan secara formal', name: 'Berdampingan Formal', desc: 'Semua orang berdiri berdampingan menghadap kamera dengan postur rapi.' },
    { id: 'Berdiri santai dengan variasi pose', name: 'Berdampingan Santai', desc: 'Berdiri berdekatan namun dengan pose yang lebih natural dan bervariasi untuk setiap orang.' },
    { id: 'Saling merangkul bahu', name: 'Saling Merangkul Bahu', desc: 'Menunjukkan keakraban dengan saling meletakkan tangan di bahu teman di sebelahnya.' },
    { id: 'Bergandengan tangan', name: 'Bergandengan Tangan', desc: 'Berdiri atau berjalan sambil bergandengan tangan, menciptakan koneksi visual.' },
    { id: 'Berpelukan grup', name: 'Berpelukan Grup', desc: 'Membentuk pelukan grup yang hangat dan erat.' },
    { id: 'Pose punggung-ke-punggung', name: 'Punggung-ke-Punggung', desc: 'Beberapa anggota bersandar punggung satu sama lain, menciptakan pose yang kuat dan simetris.' },
    { id: 'Tertawa lepas bersama', name: 'Tertawa Bersama', desc: 'Interaksi natural di mana semua orang tertawa, melihat satu sama lain atau ke kamera.' },
    { id: 'Membentuk formasi (misal: V atau barisan)', name: 'Membentuk Formasi', desc: 'Berdiri dalam formasi yang terstruktur, seperti huruf V dengan satu orang di depan.' },
    { id: 'Berbisik satu sama lain', name: 'Saling Berbisik', desc: 'Pose candid di mana beberapa orang tampak saling berbisik, menciptakan cerita.' },
    { id: 'Selfie grup (wefie)', name: 'Selfie Grup (Wefie)', desc: 'Pose seolah-olah salah satu orang sedang mengambil foto selfie untuk seluruh grup.' },
    { id: 'Berinteraksi dengan properti bersama', name: 'Interaksi Properti', desc: 'Seluruh grup berinteraksi dengan satu properti utama (misal: mobil, api unggun, meja makan).' },
    { id: 'Melompat bersamaan', name: 'Melompat Bersama', desc: 'Pose energik di mana semua anggota grup melompat di udara secara bersamaan.' },
];