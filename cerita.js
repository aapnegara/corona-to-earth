// Cerita: satu perjalanan. Tiap adegan hanya mengubah TUJUAN kamera dan lapisan; perpindahannya selalu terbang mulus.
{
const { U, L, P, C, cam, scene, rot, ren } = W, { D, AU } = F, V3 = THREE.Vector3, $ = i => document.getElementById(i);
const LV = ['Matahari dan corona', 'Asal wind', 'Wind dipercepat', 'Parker spiral', 'HCS', 'Bumi'];
// f: 's' kamera ikut Matahari berotasi, 'i' diam di ruang. d jarak, az bujur kamera, el lintang, t target [r,bujur,lintang]
// rate: hari per detik. lay: lapisan. f/s: rentang umur (hari) Si Cepat / Si Lambat
const B = [
 { lv: 0, h: 'Corona tidak rata', fr: 's', d: 8.2, az: 62, el: 9, dr: 1.6, rate: .1, A: .95, rev: 60, lay: { corona: 1 },
   p: 'Corona membungkus seluruh Matahari, tetapi tidak sama terang di mana-mana. Ada pita terang yang menjulur jauh, yaitu <b>streamer</b>, dan ada daerah gelap, yaitu <b>coronal hole</b>.',
   q: 'Kenapa satu bagian terang dan bagian lain gelap?', src: 'Pembuka dari lecture 1. Kecerahannya digambar dari densitas model sederhana.',
   cap: ['Corona membungkus seluruh Matahari, tetapi tidak rata.', 'Ada pita terang yang menjulur, dan ada daerah yang gelap. Kenapa?'],
   lab: [['Streamer', { lon: 150, m: 0, r: 3.1 }, 'slow'], ['Coronal hole', { lon: 0, lat: 24, r: 1.01 }, 'fast']] },
 { lv: 0, h: 'Medan magnet yang mengatur', fr: 's', d: 6.6, az: 52, el: 12, dr: 1.4, rate: .1, A: .95, rev: 9, lay: { corona: .55, loops: 1, open: .75 },
   p: 'Garis medan yang <b>tertutup</b> kembali ke Matahari dan menahan plasma, jadi daerah itu padat dan terang. Garis yang <b>terbuka</b> menjulur ke luar, jadi plasmanya bisa pergi dan daerah itu gelap.',
   q: 'Kalau plasma bisa lolos, lewat mana ia keluar?', src: 'Lecture 1 (dipole, garis terbuka dan tertutup). Bentuk garisnya dari model dipole dengan source surface di 2.5 R☉.',
   cap: ['Garis medan tertutup menahan plasma: padat dan terang.', 'Garis terbuka melepas plasma: renggang dan gelap.'],
   lab: [['Garis tertutup', { lon: 92, m: 4, r: 1.75 }, 'slow'], ['Garis terbuka', { lon: 30, m: 66, r: 2.3 }, 'fast']] },
 { lv: 1, h: 'Coronal hole: asal fast wind', fr: 's', d: 6.6, az: -34, el: 20, dr: 1.2, rate: .12, A: .95, rev: 14, hole: 1, lay: { corona: .6, open: .6, near: .75, loops: .35 }, f: [.12, 1.15],
   p: 'Matahari yang sama, kita hanya berputar ke sisi depannya. Coronal hole utama ada di <b>kutub</b>, tetapi bisa <b>menjulur sampai ekuator</b>, seperti belalai di sini. Dari daerah ini keluar <b>fast wind</b>, yang di Bumi mencapai 500–800 km/s. Ikuti gumpal biru: <b>Si Cepat</b>.',
   q: 'Lalu pita terang di sampingnya melepas apa?', src: 'Slide 9 (sumber: coronal holes), transcript L130 dan L134. Tambahan: letaknya di kutub paling jelas saat solar minimum; belalainya hanya contoh.',
   cap: ['Kita berputar ke sisi depan. Coronal hole ada di kutub, tapi bisa menjulur sampai ekuator.', 'Dari sini lepas fast wind. Kenalkan: Si Cepat.'],
   lab: [['Coronal hole kutub', { lon: -40, lat: 62, r: 1.01 }, 'fast'], ['Belalai sampai ekuator', { lon: 1, lat: 6, r: 1.01 }, 'fast'], ['Si Cepat', 'f', 'fast']] },
 { lv: 1, h: 'Streamer belt: asal slow wind', fr: 's', d: 6.6, az: 20, el: 12, dr: 1.4, rate: .12, A: .95, rev: 14, belt: 1, lay: { corona: .8, open: .45, near: .8, loops: .8 }, s: [.5, 2.5],
   p: 'Geser sedikit ke samping. Di atas loop tertutup, garis medan bertemu menjadi <b>helmet streamer</b>. Dari sekitar sini keluar <b>slow wind</b>, di Bumi 250–400 km/s, lebih padat dan berubah-ubah. Gumpal oranye ini <b>Si Lambat</b>.',
   q: 'Apakah Matahari terbagi dua: separuh cepat, separuh lambat?', src: 'Slide 9 (mainly helmet streamers near current sheet), transcript L130 dan L134.',
   cap: ['Geser ke samping: di atas loop tertutup ada helmet streamer.', 'Dari sekitarnya lepas slow wind. Ini Si Lambat.'],
   lab: [['Helmet streamer', { lon: 110, m: 0, r: 2.5 }, 'slow'], ['Si Lambat', 's', 'slow']] },
 { lv: 1, h: 'Sabuknya melingkar penuh', fr: 's', d: 8.4, az: 188, el: 18, dr: 5, rate: .12, A: .95, rev: 20, belt: 1, hole: .6, lay: { corona: .7, open: .5, near: 1, loops: .5 }, f: [.12, 1.4], s: [.5, 2.8],
   p: 'Tidak terbagi dua. Slow wind berasal dari <b>sabuk yang melingkari</b> Matahari, dan fast wind dari dua sisi sabuk itu. Sabuknya <b>miring</b>, karena sumbu magnet tidak berimpit dengan sumbu rotasi. Ingat kemiringan ini, nanti ia kembali.',
   q: 'Setelah lepas, kenapa wind tidak jatuh kembali?', src: 'Tambahan: dipole miring 20°. Gambaran serapi ini paling cocok saat solar minimum; saat maksimum active region mengacaukannya (lecture 1).',
   cap: ['Slow wind berasal dari sabuk yang melingkar penuh, bukan dari separuh Matahari.', 'Sabuk itu miring. Ingat kemiringan ini, nanti ia kembali.'],
   lab: [['Sabuk slow wind', { lon: 180, m: 0, r: 1.6 }, 'slow'], ['Fast wind', { lon: 200, m: 62, r: 2.6 }, 'fast']] },
 { lv: 2, h: 'Melewati titik sonik', fr: 's', d: 13, az: -58, el: 27, dr: 1, t: [2.6, 25, 0], rate: .2, A: .95, rev: 40, hud: 'parker', lay: { corona: .45, open: .5, near: 1, sonic: 1, loops: .2 }, f: [.12, 2.3], s: [.12, 2.3],
   p: 'Kita ikut keduanya keluar. Corona sangat panas, jadi <b>tekanannya</b> mendorong plasma melawan gravitasi. Kecepatannya naik dari hampir nol, lalu melewati kecepatan suara di <b>titik sonik</b>, sekitar 5.8 R☉ untuk corona 1 juta K. Tekanan terus mendorongnya sesudah itu, jadi ia lolos.',
   q: 'Apakah ia terus bertambah cepat?', src: 'Tambahan: model Parker isotermal. Kurva 1 juta K diskalakan ke kecepatan slide 9, jadi titik sonik tiap wind sebenarnya berbeda. Di kuliah, Parker wind dibahas di akhir course (slide 10).',
   cap: ['Kita ikut keduanya keluar. Tekanan corona yang panas mendorong plasma melawan gravitasi.', 'Di titik sonik, wind melewati kecepatan suara. Tekanan terus mendorongnya, jadi ia lolos.'],
   lab: [['Titik sonik, 5.8 R☉', { lon: -20, lat: 52, r: 5.78 }, 'w'], ['Si Cepat', 'f', 'fast'], ['Si Lambat', 's', 'slow']] },
 { lv: 2, h: 'Makin jauh, makin tetap', fr: 's', d: 29, az: -56, el: 33, dr: .8, t: [12, 25, 0], rate: .35, A: .8, rev: 160, hud: 'parker', lay: { corona: .3, open: .8, near: .8, far: .5, sonic: .5 }, f: [.6, 3], s: [.6, 3],
   p: 'Kenaikan kecepatannya melambat. Jauh dari Matahari, wind melaju dengan kecepatan hampir tetap. Lepas pada saat yang sama, <b>Si Cepat sudah jauh di depan</b> Si Lambat. Beda ini yang nanti membuat masalah.',
   q: 'Wind bergerak lurus keluar. Matahari berputar. Apa akibatnya untuk garis medannya?', src: 'Kecepatan di Bumi dari slide 9. Bentuk kurvanya dari model Parker.',
   cap: ['Makin jauh, kecepatannya hampir tetap.', 'Lepas bersamaan, tetapi Si Cepat sudah jauh di depan.'],
   lab: [['Si Cepat', 'f', 'fast'], ['Si Lambat', 's', 'slow']] },
 { lv: 3, h: 'Lurus, tetapi garisnya melingkar', fr: 'i', d: 46, az: -58, el: 58, dr: .5, rate: .8, A: .4, rev: 330, beads: 1, lay: { hero: 1, eq: .16, far: .22, orbE: .8, earth: 1 },
   p: 'Lihat titik putih. Tiap titik lepas dari <b>belalai coronal hole yang sama</b>, selang 12 jam, dan bergerak <b>lurus</b> ke luar. Tetapi Matahari terus berputar, jadi titik berikutnya mengarah ke tempat lain. Garis medan yang menyambungkan semuanya menjadi <b>spiral</b>.',
   q: 'Apakah ini hanya terjadi di ekuator?', src: 'Slide 10, transcript L134 ("it winds up"). Medan ikut terbawa plasma: frozen-in, dibahas di MHD.',
   cap: ['Tiap titik lepas dari coronal hole yang sama, dan bergerak lurus ke luar.', 'Tetapi Matahari berputar. Garis yang menyambungkan mereka menjadi Parker spiral.'],
   lab: [['Satu garis medan', { path: [0, 0, 150] }, 'fast'], ['Bumi', 'e', 'w'], ['Bergerak lurus', 'b', 'w']] },
 { lv: 3, h: 'Spiral di semua lintang', fr: 'i', d: 74, az: -40, el: 20, dr: 2, rate: .9, A: .35, rev: 520, lay: { eq: .7, cone: .85, far: .45, orbE: .6, earth: 1 },
   p: 'Bukan hanya di ekuator. Garis dari lintang tinggi juga melilit, tetapi di permukaan <b>kerucut</b>. Biru berarti fast wind, jadi lilitannya lebih longgar. Oranye berarti slow wind, jadi lebih rapat.',
   q: 'Garis dari utara dan selatan berlawanan arah. Apa yang ada di antaranya?', src: 'Kerucut di lintang tinggi: tambahan, tan ψ = Ω r cos λ / v.',
   cap: ['Lintang tinggi juga melilit, di permukaan kerucut.', 'Fast wind melilit longgar, slow wind melilit rapat.'],
   lab: [['Fast: longgar', { path: [90, 60, 260] }, 'fast'], ['Slow: rapat', { path: [80, 0, 300] }, 'slow']] },
 { lv: 4, h: 'Batas antara keluar dan masuk', fr: 'i', d: 50, az: -78, el: 7, dr: 1.5, rate: .6, A: .4, rev: 210, pol: 1, lay: { eq: .3, cone: .8, hcs: .95, axR: 1, axM: 1, far: .2 },
   p: 'Garis yang sama, sekarang diwarnai menurut arahnya. <b class="pos">Merah</b> menjauhi Matahari, <b class="neg">biru</b> menuju Matahari. Di antaranya arah medan harus berbalik. Permukaan tipis tempat ia berbalik itu <b class="hcs">heliospheric current sheet</b>.',
   q: 'Di sini masih tampak seperti piring miring. Dari mana gelombangnya?', src: 'Slide 11. Tambahan: arus mengalir di permukaan ini karena medan berbalik tajam (hukum Ampère). Kutub mana yang merah berganti tiap ±11 tahun.',
   cap: ['Warnanya sekarang arah medan: merah menjauhi Matahari, biru menuju Matahari.', 'Permukaan tempat arahnya berbalik adalah heliospheric current sheet.'],
   lab: [['Sumbu rotasi', { ax: 'r' }, 'w'], ['Sumbu magnet', { ax: 'm' }, 'hcs'], ['HCS', { hcs: [250, 120] }, 'hcs']] },
 { lv: 4, h: 'Lihat satu arah saja', fr: 'i', d: 118, az: -90, el: 5, dr: .25, t: [720, 0, 0], rate: 1.5, A: .3, rev: 2050, sun: 4.2, wave: 1, lay: { cut: 1, ringB: 1, labS: .13, axR: 1, axM: 1, earth: 1 },
   p: 'Pilih <b>satu arah tetap</b>, misalnya ke arah Bumi, lalu lihat cincin hijau di Matahari. Itu batasnya. Karena cincinnya miring dan berputar, tepinya di arah ini <b>naik, turun, naik lagi</b>. Tiap titik plasma lepas dari ketinggian saat itu, lalu bergerak <b>lurus</b> keluar. Tidak ada titik yang bergelombang. Yang bergelombang adalah <b>deretannya</b>.',
   q: 'Ini baru satu arah. Bagaimana kalau semua arah digabung?', src: 'Tambahan: penalaran kinematik, seperti selang air yang diayun naik turun.',
   cap: ['Lihat satu arah saja. Cincin batasnya miring dan berputar, jadi tepinya di sini naik turun.', 'Tiap titik bergerak lurus. Yang bergelombang adalah deretannya.'],
   lab: [['Cincin batas (miring)', { ring: 1 }, 'hcs'], ['Lepas saat batas di atas', { crest: 1 }, 'w'], ['Lepas saat batas di bawah', { crest: -1 }, 'w']] },
 { lv: 4, h: 'Rok balerina', fr: 'i', d: 262, az: -66, el: 17, dr: 2.4, rate: 1.7, A: .3, rev: 2300, pol: 1, lay: { hcs: 1, eq: .16, cone: .10, orbE: .9, orbJ: .8, far: .12, earth: 1 },
   p: 'Sekarang semua arah sekaligus. Di tiap arah ada gelombang yang sama, hanya waktunya bergeser, karena Matahari berputar. Hasilnya lembaran bergelombang: <b>ballerina skirt</b>. Satu gelombang kira-kira sejauh jarak ke Jupiter.',
   q: 'Benarkah penyebabnya sumbu yang miring, bukan coronal hole? Kita buktikan.', src: 'Slide 11, transcript L134. Skala gelombang: v × 25.4 hari untuk slow wind.',
   cap: ['Kemiringan tadi kembali: saat Matahari berputar, batasnya naik turun.', 'Wind membawanya keluar. Jadilah lembaran bergelombang: ballerina skirt.'],
   lab: [['Orbit Bumi', { orb: AU, lon: 20 }, 'w'], ['Orbit Jupiter', { orb: AU * 5.2, lon: 35 }, 'w'], ['HCS', { hcs: [230, 700] }, 'hcs']] },
 { lv: 4, h: 'Buktikan sendiri', fr: 'i', d: 215, az: -70, el: 12, dr: .6, rate: 1.6, A: .3, rev: 2050, sun: 6, eks: 1, hud: 'lab', lay: { labS: 1, labL: .22, axR: 1, axM: 1, ringB: .9, orbE: .9, earth: 1 },
   p: 'Tebak dulu, baru geser. Apa yang terjadi pada roknya kalau sumbu magnet <b>tegak</b>? Lalu, apakah mematikan coronal hole di ekuator mengubah roknya?',
   q: 'Bumi ada di tengah lembaran ini. Apa yang dirasakannya?', src: 'Tambahan. Tiap keadaan digambar sebagai keadaan tetap, seolah Matahari selalu begitu.',
   cap: ['Buktinya: tegakkan sumbu magnetnya, dan roknya menjadi datar.', 'Miringkan lagi, roknya kembali. Coronal hole-nya tidak diubah sama sekali.'],
   lab: [['Sumbu magnet', { axl: 1 }, 'hcs'], ['Sumbu rotasi', { axl: 0 }, 'w'], ['Orbit Bumi', { orb: AU, lon: 20 }, 'w']] },
 { lv: 4, h: 'Minimum dan maksimum', fr: 'i', d: 7.4, az: -70, el: 9, dr: .4, rate: .55, A: .95, rev: 14, cyc: 1, hud: 'siklus', lay: { corona: .75, labL: .55, axR: .8 },
   p: 'Rok tadi tidak selalu serapi itu. Tiap kira-kira <b>11 tahun</b>, Matahari berganti dari tenang (<b>minimum</b>) ke ramai (<b>maksimum</b>), lalu tenang lagi. Geser tahunnya, lalu lihat Matahari dan grafik di kanan.',
   q: 'Kalau Matahari berubah, apa yang terjadi pada roknya?', src: 'Lecture 1 slide 22 dan 23, transcript L123 dan L125. Sunspot-nya contoh acak yang mengikuti pola slide, bukan data asli, dan dibuat lebih besar dan lebih awet.',
   cap: ['Kira-kira tiap 11 tahun, Matahari berganti dari tenang ke ramai, lalu tenang lagi.', 'Sunspot mulai muncul di lintang tinggi, lalu makin dekat ekuator. Jadilah sayap kupu-kupu.'],
   lab: [] },
 { lv: 4, h: 'Roknya ikut berubah', fr: 'i', d: 215, az: -70, el: 15, dr: .4, rate: 1.2, A: .3, rev: 2050, sun: 13, cyc: 1, hud: 'siklus', lay: { labS: .9, labL: .4, axR: 1, axM: 1 },
   p: 'Saat <b>minimum</b> lembarannya hampir datar, saat <b>maksimum</b> hampir tegak. Sesudah itu kedua kutub <b>bertukar tanda</b>: <b class="pos">merah</b> pindah dari utara ke selatan. Baru kembali seperti semula setelah <b>22 tahun</b>.',
   q: 'Kembali ke keadaan tenang: apa yang dirasakan Bumi?', src: 'Siklus 22 tahun: lecture 1 slide 24. Tambahan: di sini dipolnya digambar berputar utuh. Aslinya ia melemah, lalu tumbuh lagi dengan arah terbalik, dan lembarannya kusut.',
   cap: ['Rok itu ikut berubah: hampir datar saat minimum, hampir tegak saat maksimum.', 'Lalu kedua kutub bertukar tanda. Kembali seperti semula butuh 22 tahun.'],
   lab: [['Sumbu magnet', { axl: 1 }, 'hcs'], ['Sumbu rotasi', { axl: 0 }, 'w']] },
 { lv: 5, h: 'Lembaran itu menyapu Bumi', fr: 'i', d: 25, az: 52, el: 7, dr: .5, t: [48, 0, 0], rate: 1.1, A: .35, rev: 700, pol: 1, hud: 'earth', lay: { hcs: .85, eq: .3, orbE: .6, earth: 1, far: .25, corona: .5 },
   p: 'Kita turun ke Bumi. Lembarannya ikut berputar bersama Matahari, jadi Bumi kadang ada di <b>atasnya</b>, kadang di <b>bawahnya</b>. Tiap kali lembaran lewat, arah medan yang diukur berbalik. Itu <b>sector boundary crossing</b>. Lihat pita warna di grafik.',
   q: 'Selain arah medan, kecepatan wind juga berubah. Apa yang terjadi saat yang cepat menyusul?', src: 'Slide 11. Istilah sector boundary: tambahan.',
   cap: ['Kita turun ke Bumi. Lembaran ini berputar bersama Matahari dan menyapu Bumi.', 'Tiap kali ia lewat, arah medan magnet yang diukur di Bumi berbalik.'],
   lab: [['Bumi', 'e', 'w'], ['Matahari', { sun: 1 }, 'slow']] },
 { lv: 5, h: 'Si Cepat menabrak Si Lambat', fr: 'i', d: 82, az: -62, el: 60, dr: .6, rate: .9, A: .35, rev: 620, hud: 'earth', lay: { disc: 1, orbE: .9, earth: 1, eq: .16, far: .9 }, plane: 1, f: [-3.2, 8.2], pair: 1,
   p: 'Dua gumpal kita bertemu. Si Lambat lepas lebih dulu. Beberapa hari kemudian belalai coronal hole mengarah ke tempat yang sama, dan Si Cepat menyusul. Plasma tidak bisa saling menembus, jadi ia <b>terhimpit</b>. Pita padat itu <b>interaction region</b>. Kalau muncul lagi di rotasi berikutnya, namanya <b>co-rotating interaction region (CIR)</b>.',
   q: 'Daerah yang terhimpit itu menekan ke mana?', src: 'Transcript L134. Peta kecepatan dan densitas dihitung dengan model sederhana, bukan simulasi MHD.',
   cap: ['Si Lambat lepas lebih dulu. Beberapa hari kemudian, Si Cepat menyusul di jalur yang sama.', 'Mereka tidak bisa saling menembus. Plasma terhimpit menjadi CIR.'],
   lab: [['Bumi', 'e', 'w'], ['Si Cepat', 'f', 'fast'], ['Si Lambat', 's', 'slow'], ['CIR', { ridge: 330 }, 'w']] },
 { lv: 5, h: 'Dua shock di tepinya', fr: 'i', d: 172, az: -50, el: 46, dr: 1.4, rate: 1.1, A: .3, rev: 1350, hud: 'earth', plane: 1, lay: { disc: .85, fs: 1, rs: 1, orbE: .9, orbJ: .6, earth: 1, far: .7 },
   p: 'Daerah terhimpit itu mendorong ke dua arah. Ke depan, ke slow wind: <b class="fs">forward shock</b>. Ke belakang, ke fast wind: <b class="rs">reverse shock</b>. Reverse shock mundur terhadap plasma, tetapi tetap terbawa wind ke luar. Keduanya biasanya baru terbentuk penuh di luar sekitar 2 AU. Polanya ikut berputar dengan coronal hole asalnya, karena itu <b>co-rotating</b>.',
   q: 'Bisakah kamu melacaknya mundur sampai ke Matahari?', src: 'Nama co-rotating: transcript L134. Forward/reverse shock dan 2 AU: tambahan. Posisi shock skematis. Bumi dibuat diam; sebenarnya pola kembali tiap ±27 hari.',
   cap: ['Daerah itu mendorong ke depan dan ke belakang: forward shock dan reverse shock.', 'Polanya kembali tiap putaran Matahari. Karena itu disebut co-rotating.'],
   lab: [['Forward shock', { ridge: 720, s: 1 }, 'fs'], ['Reverse shock', { ridge: 720, s: -1 }, 'rs'], ['Orbit Bumi', { orb: AU, lon: -100 }, 'w']] },
 { lv: 5, h: 'Satu cerita, dilacak mundur', fr: 'i', d: 42, az: -84, el: 27, dr: 3, rate: .6, A: .5, rev: 420, hole: .9, lay: { corona: 1, hcs: .42, eq: .5, disc: .3, hero: 1, cone: .22, orbE: .9, earth: 1, near: .45, far: .2 },
   p: 'Semuanya dari satu Matahari. <b>Medan magnet</b> menentukan tempat wind lepas. <b>Tekanan</b> mempercepatnya. <b>Rotasi</b> melilitkan garisnya. <b>Kemiringan</b> menggelombangkan batasnya. <b>Beda kecepatan</b> membuat tabrakannya. Ujungnya terukur di Bumi.',
   q: 'Tutup teks ini, lalu ceritakan ulang keenam levelnya.', src: 'Ringkasan dari slide 9–11 dan diskusi kita.',
   cap: ['Medan menentukan tempat lepas. Tekanan mempercepat. Rotasi melilitkan.', 'Kemiringan menggelombangkan, dan beda kecepatan menabrakkan. Semuanya dari satu Matahari.'],
   lab: [['Coronal hole asalnya', { lon: 0, lat: 8, r: 1.02 }, 'fast'], ['HCS', { hcs: [70, 60] }, 'hcs'], ['Bumi', 'e', 'w']] }
];
const QA = [
 ['Kenapa coronal hole gelap, sedangkan streamer terang?', 'Di coronal hole garis medannya terbuka, jadi plasma lolos dan densitasnya rendah. Di bawah streamer garisnya tertutup, jadi plasma tertahan dan padat.'],
 ['Dari mana asal fast wind dan slow wind? Sebutkan kecepatan dan densitasnya di Bumi.', 'Fast dari coronal hole: 500–800 km/s, 3–4 partikel/cm³. Slow terutama dari helmet streamer: 250–400 km/s, sekitar 10.7 partikel/cm³.'],
 ['Apa yang mendorong wind keluar melawan gravitasi?', 'Tekanan corona yang sangat panas. Wind dipercepat, melewati titik sonik, lalu kecepatannya hampir tetap.'],
 ['Plasma bergerak lurus. Kenapa garis medannya spiral?', 'Garis medan terbawa plasma, tetapi pangkalnya tetap di Matahari yang berputar. Plasma yang lepas belakangan mengarah ke tempat lain, jadi garisnya melilit.'],
 ['Apa itu HCS, dan kenapa bergelombang?', 'Permukaan antara medan yang menuju dan menjauhi Matahari. Coronal hole di ekuator bukan penyebabnya. Sumbu magnet miring terhadap sumbu rotasi, jadi batasnya naik turun, lalu wind membawa pola itu ke luar.'],
 ['Bagaimana CIR terbentuk, dan kenapa disebut co-rotating?', 'Fast wind menyusul slow wind yang lepas lebih dulu, lalu plasma terhimpit di antaranya. Coronal hole asalnya ikut berputar, jadi polanya bisa kembali tiap rotasi.']];

// ---------- siklus Matahari: y dalam tahun, 0-22 (dua siklus 11 tahun) ----------
const CY = (() => { const f = x => x <= 0 ? 0 : x ** 3 / (Math.exp((x / 4.6) ** 2) - .71), pk = f(4.3), rn = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4711), g = () => rn() + rn() + rn() - 1.5;
  const act = y => Math.min(1, (f(y + .4) + f(y - 10.6) + f(y + 11.4) + f(y - 21.6)) / pk), pts = [];
  for (let k = -1; k < 2; k++) for (let i = 0; i < 640; i++) { const x = rn() * 13; if (rn() > f(x) / pk) continue; const y = k * 11 + x - .4; if (y < 0 || y > 22) continue; const m = 31 * Math.exp(-x / 6.8) + 1.5; pts.push({ y, lat: (rn() < .5 ? -1 : 1) * Math.max(1.5, m + g() * (3.5 + m * .32)), lon: rn() * 2 * Math.PI, s: .035 + .05 * rn() * rn() }); }
  pts.sort((a, b) => a.y - b.y);
  // sudut sumbu magnet: 8 derajat saat minimum, lewat 90 saat maksimum, lalu terbalik
  const turn = x => x < 4.3 ? 8 + 164 * F.ss(0, 8.6, x) : 8 + 164 * F.ss(-1.9, 10.5, x), ang = y => { const a = turn(y % 11); return Math.floor(y / 11) % 2 ? 180 - a : a; };
  const fase = y => { const x = y % 11; return x < 1.3 || x > 9.8 ? 'minimum' : x < 3.3 ? 'menuju maksimum' : x < 5.6 ? 'maksimum' : 'menurun'; };
  return { act, pts, ang, fase, trunk: y => { const x = y % 11; return F.ss(5.4, 6.6, x) * F.ss(10.4, 9.2, x); } }; })();
const cyc = { y: 0, play: true };

// ---------- keadaan ----------
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur = -1, film = false, paused = false, tB = 0, capI = -1, recall = false, T = 0, time = 0, Tb = 0, uF = 0;
const S = { ld: Math.log(8.2), az: 62 * D, el: 9 * D, A: .95, lr: Math.log(60), pol: 0, hole: 0, belt: 0, rate: .1, t: new V3(), ew: 0, beads: 0, sh: 0, shy: 0, drift: 0, tilt: 20, om: 1, tr: 1, sun: 1, cy: 0 }, Vv = {}; for (const k in S) Vv[k] = k === 't' ? new V3() : 0;
const lay = {}, vlay = {}; for (const k in L) lay[k] = vlay[k] = 0; lay.corona = 1;
const user = { az: 0, el: 0, z: 0 };
let rotA = 0; const ang = () => rotA, eks = { tilt: 20, rot: 1, hole: 1, view: 'side' }, EQ = { VE: F.VE.slice(), N: F.N.slice(), P: F.P.slice() }; let eqKey = '20.00|1.00|1.00';
const waveLat = a => { const w = F.VS * F.KMS; return Math.atan(-Math.tan(S.tilt * D) * Math.cos(-ang() + U.uOm.value * Math.max(0, a - F.SCO / w))); };   // lintang HCS ke arah Bumi, untuk plasma berumur a
//                                    // sudut rotasi Matahari
const colr = { fast: '#8fe3ff', slow: '#ffc07a', hcs: '#7ff5bb', w: '#fff', fs: '#ffe27a', rs: '#ff9bf2' };

// ---------- antarmuka ----------
$('nav').innerHTML = LV.map((n, i) => `<button data-l="${i}"><i><u></u></i><span>${n}</span></button>`).join('');
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) go(B.findIndex(x => x.lv === +b.dataset.l)); };
function go(i, keep) {
  if (i < 0 || i >= B.length) return; const p = B[cur], b = B[i], first = cur < 0; cur = i; tB = 0; capI = -1; if (!keep) { user.az = user.el = user.z = 0; }
  // bujur kamera: pilih jalan terpendek supaya kamera tidak berputar liar
  const base = b.fr === 's' ? ang() : 0, want = b.az * D + base; S.az += 2 * Math.PI * Math.round((want - S.az) / (2 * Math.PI)); if (first) { S.az = want; }
  S.drift = 0; const r = b.f || b.s; if (r) { const c = uF + (T - Tb); uF = (p && (p.f || p.s) && c > r[0] && c < r[1]) ? c : r[0]; Tb = T; }
  $('lay').textContent = `Level ${b.lv + 1} dari 6 · ${LV[b.lv]}`; $('ttl').textContent = b.h; $('txt').innerHTML = b.p; $('why').textContent = b.q; $('src').textContent = b.src;
  const last = i === B.length - 1; $('next').textContent = last ? 'Ulangi dari awal' : B[i + 1].lv > b.lv ? `Lanjut: ${LV[b.lv + 1]}` : 'Lanjut'; $('prev').disabled = i === 0;
  [...$('nav').children].forEach((n, k) => { const all = B.filter(x => x.lv === k).length, done = B.slice(0, i + 1).filter(x => x.lv === k).length; n.firstChild.firstChild.style.width = done / all * 100 + '%'; k === b.lv ? n.setAttribute('aria-current', 'step') : n.removeAttribute('aria-current'); });
  $('hud').dataset.m = b.hud || ''; $('eks').hidden = !b.eks; $('siklus').hidden = !b.cyc; if (b.cyc && !(p && p.cyc)) { cyc.y = 0; cyc.play = !reduce; } if (b.cyc) cyUI(); if (b.eks) { Object.assign(eks, { tilt: 20, rot: 1, hole: 1, view: 'side' }); eksUI(); } mkLabels(b); setRecall(false); $('panel').scrollTop = 0; if (paused) setPause(false);
}
function cyUI() { const y = cyc.y, a = CY.ang(y), t = Math.min(a, 180 - a), x = CY.act(y); if (document.activeElement !== $('thn') || cyc.play) $('thn').value = y; $('thv').textContent = `${y.toFixed(1)} · ${CY.fase(y)}`; $('c2').textContent = x < .12 ? 'sangat sedikit' : x < .7 ? 'sedang' : 'banyak'; $('c3').textContent = x < .2 ? 'besar' : x < .6 ? 'menyusut' : 'hilang'; $('c4').textContent = t > 68 ? 'sedang bertukar' : a < 90 ? '+ (menjauh)' : '− (menuju)'; $('cplay').textContent = cyc.play ? 'Hentikan' : 'Putar'; $('cplay').setAttribute('aria-pressed', cyc.play); }
$('thn').oninput = e => { cyc.play = false; cyc.y = +e.target.value; cyUI(); }; $('cplay').onclick = () => { cyc.play = !cyc.play; cyUI(); }; $('cmin').onclick = () => { cyc.play = false; cyc.y = Math.floor(Math.min(21.9, cyc.y) / 11) * 11 + .2; cyUI(); }; $('cmax').onclick = () => { cyc.play = false; cyc.y = Math.floor(Math.min(21.9, cyc.y) / 11) * 11 + 4.1; cyUI(); };
function eksUI() { $('tilt').value = eks.tilt; $('tv').textContent = eks.tilt + '°'; $('erot').setAttribute('aria-pressed', !!eks.rot); $('erot').textContent = eks.rot ? 'Rotasi: menyala' : 'Rotasi: mati'; $('ehole').setAttribute('aria-pressed', !!eks.hole); $('ehole').textContent = eks.hole ? 'Hole di ekuator: ada' : 'Hole di ekuator: tidak'; $('eside').setAttribute('aria-pressed', eks.view === 'side'); $('etop').setAttribute('aria-pressed', eks.view === 'top');
  // hasil dihitung dari model, bukan ditulis tetap
  const E = F.eq(eks.tilt * D, eks.hole, eks.rot, { VE: new Float32Array(F.VE.length), N: new Float32Array(F.N.length), P: new Float32Array(F.P.length) }); let lo = 1e9, hi = 0; for (let j = 0; j < F.NP; j++) { const v = F.samp(E.VE, j * F.dP, F.sOf(AU)) / F.KMS; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  $('r1').textContent = eks.tilt < 1 ? 'datar' : !eks.rot ? `rata, miring ${eks.tilt}°` : `bergelombang ±${eks.tilt}°`; $('r2').textContent = !eks.rot ? 'tidak bertabrakan' : hi - lo > 200 ? 'kuat' : hi - lo > 25 ? 'lemah' : 'tidak ada'; }
$('tilt').oninput = e => { eks.tilt = +e.target.value; eksUI(); }; $('erot').onclick = () => { eks.rot ^= 1; eksUI(); }; $('ehole').onclick = () => { eks.hole ^= 1; eksUI(); }; $('eside').onclick = () => { eks.view = 'side'; user.el = 0; eksUI(); }; $('etop').onclick = () => { eks.view = 'top'; user.el = 0; eksUI(); };
function setRecall(v) { recall = v; $('stage').classList.toggle('quiz', v); $('recall').setAttribute('aria-pressed', v); const q = QA[B[cur].lv]; $('qq').textContent = q[0]; $('qa').textContent = q[1]; $('qa').hidden = true; $('show').hidden = false; $('quiz').hidden = !v; }
function setPause(v) { paused = v; $('pause').setAttribute('aria-pressed', v); $('pause').textContent = v ? 'Lanjutkan gerak' : 'Jeda'; }
function setFilm(v) { film = v; $('stage').classList.toggle('film', v); $('film').textContent = v ? 'Keluar dari film' : 'Putar sebagai film'; $('film').setAttribute('aria-pressed', v); $('cap').style.opacity = 0; if (v) { setClean(false); go(0); } else go(cur, 1); }
function setClean(v) { $('stage').classList.toggle('clean', v); $('clean').setAttribute('aria-pressed', v); $('clean').textContent = v ? 'Tampilkan teks' : 'Sembunyikan teks'; }
$('next').onclick = () => go(cur === B.length - 1 ? 0 : cur + 1); $('prev').onclick = () => go(cur - 1); $('recall').onclick = () => setRecall(!recall); $('show').onclick = () => { $('qa').hidden = false; $('show').hidden = true; };
$('pause').onclick = () => setPause(!paused); $('film').onclick = () => setFilm(!film); $('clean').onclick = () => setClean(!$('stage').classList.contains('clean'));
addEventListener('keydown', e => { if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (k === 'ArrowRight') go(cur + 1); else if (k === 'ArrowLeft') go(cur - 1); else if (k === 'h' || k === 'H') setClean(!$('stage').classList.contains('clean')); else if (k === 'f' || k === 'F') setFilm(!film); else if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); setPause(!paused); } else if (k === 'Escape' && film) setFilm(false); });
{ const pts = new Map(); let pd = 0; const st = $('gl');
  st.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); st.setPointerCapture(e.pointerId); pd = 0; });
  st.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { user.az -= dx * .006; user.el += dy * .005; } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) user.z -= Math.log(d / pd); pd = d; } });
  const up = e => { pts.delete(e.pointerId); pd = 0; }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('wheel', e => { e.preventDefault(); user.z += Math.max(-.25, Math.min(.25, e.deltaY * .0012)); }, { passive: false }); st.addEventListener('dblclick', () => { user.az = user.el = user.z = 0; }); }

// ---------- label ----------
let labs = [];
function mkLabels(b) { const box = $('labs'); box.innerHTML = ''; labs = (b.lab || []).map(([t, w, c]) => { const e = document.createElement('div'); e.className = 'lb'; const n = document.createElement('b'); n.textContent = t; e.append(n); if (w === 'f' || w === 's') { const s = document.createElement('small'); e.append(s); } e.style.setProperty('--k', colr[c]); box.append(e); return { e, w }; }); }
const tmp = new V3(), pth = {};
function where(w, o) {
  const a = ang();
  if (w === 'f' || w === 's') return P[w].vis > .3 ? o.copy(P[w].pos) : null;
  if (w === 'e') return o.copy(W.earth.position).add(tmp.set(0, W.earth.scale.x * 1.15, 0));
  if (w === 'b') return o.copy(W.beads[2].position);
  if (w.sun) return o.set(0, 1, 0);
  if (w.ax) { const r = 9; return w.ax === 'r' ? o.set(0, W.disp(r), 0) : W.place(F.MA, r, a, o); }
  if (w.ring) return W.place(F.dir(-ang(), waveLat(0)), 1, ang(), o).setLength(S.sun * 1.5 * W.disp(1));
  if (w.axl != null) { const l = 24 * (1 + (S.sun - 1) * .8) / 5; return w.axl ? o.set(Math.sin(S.tilt * D), Math.cos(S.tilt * D), 0).multiplyScalar(l).applyAxisAngle(new V3(0, 1, 0), ang()) : o.set(0, l, 0); }
  if (w.crest) { const P0 = 2 * Math.PI / F.OM, a1 = F.SCO / (F.VS * F.KMS); let a = a1 + ((ang() + (w.crest > 0 ? Math.PI : 0)) % (2 * Math.PI)) / F.OM; if (a < 7) a += P0; const r = F.rOf(a * F.VS * F.KMS); return W.place(F.dir(0, waveLat(a)), r, 0, o); }
  if (w.orb) return W.place(F.dir(w.lon * D, 0), w.orb, 0, o);
  if (w.path) { const k = w.path.join(); const q = pth[k] || (pth[k] = F.at(w.path[0] * D, w.path[1] * D, F.ageOf(w.path[0] * D, w.path[1] * D, w.path[2]))); return W.place(q.d, q.r, a, o); }
  if (w.hcs) { const lo = w.hcs[0] * D - a, la = F.hcsLat(lo), q = F.at(lo, la, F.ageOf(lo, la, w.hcs[1])); return W.place(q.d, q.r, a, o); }
  if (w.ridge) { const v = W.ridge(w.ridge); return W.place(F.dir(v + (w.s || 0) * W.hw(w.ridge), 0), w.ridge, a, o); }
  if (w.m != null) { const lo = w.lon * D; let la = F.hcsLat(lo) + w.m * D; return W.place(F.dir(lo, la), w.r, a, o); }
  return W.place(F.dir(w.lon * D, w.lat * D), w.r, a, o);
}
const lp = new V3(), rayv = new V3();
function drawLabels(w, h) { const rects = []; for (const { e, w: k } of labs) { const p = where(k, lp); let ok = !!p; if (ok) { // tertutup Matahari?
      rayv.copy(p).sub(cam.position); const l = rayv.length(); rayv.divideScalar(l); const b = -cam.position.dot(rayv), c = cam.position.lengthSq() - b * b; if (c < .985 && b > 0 && b < l - .12) ok = false; }
    let x = 0, y = 0; if (ok) { p.project(cam); x = (p.x + 1) / 2 * w; y = (1 - p.y) / 2 * h; ok = p.z < 1 && x > 4 && x < w - 60 && y > 10 && y < h - 70 && !(!film && VW > 759 && y > h - 140 && x > w - 420); }
    if (ok) { const W0 = e.offsetWidth, r = [x, y - 12, x + W0, y + 14], y0 = y; const flip = x + W0 > w - 12; if (flip) r[0] = x - W0, r[2] = x; for (const q of rects) if (r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) { const s = q[3] - r[1] + 2; r[1] += s; r[3] += s; y += s; } rects.push(r); e.classList.toggle('fl', flip); e.classList.toggle('mv', y !== y0); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` + (flip ? ' translateX(-100%)' : ''); }
    e.style.opacity = ok ? 1 : 0; if (typeof k === 'string' && P[k]) e.lastChild.textContent = ` ${Math.round(P[k].v / 5) * 5} km/s`; } }

// ---------- gumpal ----------
function parcels(b) {
  const both = b.f && b.s, rg = b.f || b.s; let u = 0, fade = 0; if (rg) { const span = rg[1] - rg[0]; u = uF + (T - Tb); if (u > rg[1]) { uF = rg[0]; Tb = T; u = rg[0]; } const edge = Math.min(span * .09, .8); fade = F.ss(0, edge, u - rg[0]) * F.ss(0, edge, rg[1] - u); }
  for (const n of ['f', 's']) { const q = P[n], on = b.pair || b[n], age = b.pair && n === 's' ? u + W.LAG : u; const tgt = on && age > .1 ? fade : 0; q.vis += (tgt - q.vis) * .16; q.s.visible = q.l.visible = q.vis > .01; if (!q.s.visible) continue;
    const a = Math.max(.02, on ? age : q.age); q.age = a; const w = F.speed(F.dir(q.lon, 0)), p = F.at(q.lon, 0, a), p2 = F.at(q.lon, 0, a + .05); q.r = p.r; q.v = (p2.s - p.s) / .05 / F.KMS * F.shape(p.r); if (a < .05) q.v = 0;
    W.place(p.d, p.r, ang(), q.pos); q.s.position.copy(q.pos); const dd = q.pos.distanceTo(cam.position); q.s.scale.setScalar(dd * .062); q.s.material.opacity = q.vis;
    const A = q.l.geometry.attributes.position, tl = Math.min(a, b.pair ? 5 : 1.6); for (let i = 0; i < q.NT; i++) { const back = tl * i / (q.NT - 1), h = F.at(q.lon, 0, Math.max(0, a - back)); W.place(h.d, h.r, ang() - F.OM * back, tmp); A.setXYZ(i, tmp.x, tmp.y, tmp.z); } A.needsUpdate = true; q.l.material.opacity = q.vis; }
}
let bm = 1;
function beads() { const v = S.beads; if (v < .01) bm = B[cur].wave ? 2 : 1; if (bm === 2) return waveBeads(B[cur].wave ? v : 0); W.bl.visible = v > .01; const A = W.bl.geometry.attributes.position, K = W.bl.geometry.attributes.color, off = T - Math.floor(T); for (let i = 0; i < W.BN; i++) { const s = W.beads[i]; s.visible = v > .01; if (!s.visible) continue; const a = off + i * .5 * 2 * .5 + .0, age = (T % .5) + i * .5, p = F.at(0, 0, age); W.place(p.d, p.r, ang(), s.position); const f = F.ss(0, .5, age) * F.ss(6, 5.2, age) * v; s.material.opacity = f; s.scale.setScalar(s.position.distanceTo(cam.position) * .026);
    const l = Math.min(1.3, age * .8), h = F.at(0, 0, Math.max(0, age - l)); W.place(h.d, h.r, ang() - F.OM * l, tmp); A.setXYZ(i * 2, s.position.x, s.position.y, s.position.z); A.setXYZ(i * 2 + 1, tmp.x, tmp.y, tmp.z); K.setXYZ(i * 2, f * .9, f * .95, f); K.setXYZ(i * 2 + 1, 0, 0, 0); } A.needsUpdate = K.needsUpdate = true; }

// titik pada irisan HCS: tiap titik menyimpan lintang saat lepas, lalu bergerak lurus
function waveBeads(v) { W.bl.visible = v > .01; const A = W.bl.geometry.attributes.position, K = W.bl.geometry.attributes.color, w = F.VS * F.KMS; for (let i = 0; i < W.BN; i++) { const s = W.beads[i]; s.visible = v > .01; if (!s.visible) continue; const age = (T % 2) + i * 2, r = F.rOf(age * w), la = waveLat(age); W.place(F.dir(0, la), Math.max(F.RSS, r), 0, s.position); const f = F.ss(1.4, 2.6, age) * F.ss(2050, 1700, r) * v; s.material.opacity = f; s.scale.setScalar(s.position.distanceTo(cam.position) * .03);
    tmp.copy(s.position).setLength(S.sun * 1.5); A.setXYZ(i * 2, s.position.x, s.position.y, s.position.z); A.setXYZ(i * 2 + 1, tmp.x, tmp.y, tmp.z); K.setXYZ(i * 2, f * .42, f * .5, f * .6); K.setXYZ(i * 2 + 1, f * .05, f * .06, f * .08); } A.needsUpdate = K.needsUpdate = true; }

// ---------- HUD ----------
const hc = $('hc'), hx = hc.getContext('2d'); const curve = []; for (let i = 0; i <= 120; i++) { const r = Math.pow(215, i / 120) * 1.02; curve.push([r, F.parker(r)]); }
const sE = F.sOf(AU); let hudN = 0;
function hud(b) { const m = b.hud; if (!m) return; const w = hc.clientWidth, h = hc.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w) return; if (hc.width !== w * q) { hc.width = w * q; hc.height = h * q; } hx.setTransform(q, 0, 0, q, 0, 0); hx.clearRect(0, 0, w, h); hx.font = '500 11.5px "Segoe UI",system-ui,sans-serif'; hx.lineWidth = 2; hx.lineJoin = 'round';
  if (m === 'parker') { const x0 = 32, x1 = w - 6, y0 = h - 20, y1 = 14, X = r => x0 + (x1 - x0) * Math.log(r) / Math.log(220), Y = v => y0 - (y0 - y1) * v / 760; hx.fillStyle = '#b9c3dd'; hx.strokeStyle = 'rgba(255,255,255,.14)'; hx.lineWidth = 1; for (const v of [0, 200, 400, 600]) { hx.beginPath(); hx.moveTo(x0, Y(v)); hx.lineTo(x1, Y(v)); hx.stroke(); hx.fillText(v, 4, Y(v) + 4); } hx.fillText('1', x0, h - 5); hx.fillText('10', X(10) - 6, h - 5); hx.textAlign = 'right'; hx.fillText('215 R☉', x1, h - 5); hx.textAlign = 'left';
    hx.setLineDash([3, 3]); hx.strokeStyle = 'rgba(255,255,255,.5)'; hx.beginPath(); hx.moveTo(X(F.RC), y1); hx.lineTo(X(F.RC), y0); hx.stroke(); hx.setLineDash([]); hx.fillStyle = '#dfe6fb'; hx.textAlign = 'right'; hx.fillText('sonik', X(F.RC) - 4, y1 + 8); hx.textAlign = 'left';
    for (const [k, c, sc] of [['f', '#62d8ff', F.VF], ['s', '#ffa94d', F.VS]]) { hx.strokeStyle = c; hx.lineWidth = 2; hx.beginPath(); curve.forEach(([r, v], i) => { const y = Y(v * sc / F.V1); i ? hx.lineTo(X(r), y) : hx.moveTo(X(r), y); }); hx.stroke(); if (P[k].vis > .2) { hx.fillStyle = '#fff'; hx.beginPath(); hx.arc(X(Math.max(1, P[k].r)), Y(F.shape(P[k].r) * sc), 4.5, 0, 7); hx.fill(); hx.strokeStyle = c; hx.stroke(); } } }
  if (m === 'siklus') { const x0 = 30, x1 = w - 4, X = y => x0 + (x1 - x0) * y / 22, ym = 62, Y = l => ym - l * 1.02, b0 = 160, ps = w > 230 ? 2.4 : 2; hx.fillStyle = '#ffc65c'; hx.fillText('Letak sunspot', x0, 11);
    hx.strokeStyle = 'rgba(255,255,255,.16)'; hx.lineWidth = 1; hx.fillStyle = '#b9c3dd'; for (const l of [30, 0, -30]) { hx.beginPath(); hx.moveTo(x0, Y(l)); hx.lineTo(x1, Y(l)); hx.stroke(); hx.fillText(l > 0 ? '30°' : l < 0 ? '−30°' : '0°', 2, Y(l) + 4); }
    for (const p of CY.pts) { hx.fillStyle = p.y <= cyc.y ? '#ffb347' : 'rgba(255,255,255,.10)'; hx.fillRect(X(p.y), Y(p.lat) - 1, ps, ps); }
    hx.fillStyle = '#ffc65c'; hx.fillText('Jumlahnya', x0, 118); hx.beginPath(); hx.moveTo(x0, b0); for (let i = 0; i <= 110; i++) hx.lineTo(X(i / 5), b0 - 34 * CY.act(i / 5)); hx.lineTo(x1, b0); hx.fillStyle = 'rgba(255,179,71,.35)'; hx.fill();
    hx.strokeStyle = '#fff'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(X(cyc.y), 16); hx.lineTo(X(cyc.y), b0); hx.stroke(); hx.fillStyle = '#b9c3dd'; hx.fillText('0', x0, 173); hx.fillText('11', X(11) - 6, 173); hx.textAlign = 'right'; hx.fillText('22 tahun', x1, 173); hx.textAlign = 'left'; }
  if (m === 'lab') { const x0 = 6, x1 = w - 6, W0 = F.VS * F.KMS, y = 52, X = r => x0 + (x1 - x0) * r / 1935; hx.fillStyle = '#7ff5bb'; hx.fillText(w < 190 ? 'Irisan HCS, 0–9 AU' : 'Irisan HCS ke arah Bumi, 0–9 AU', x0, 12); hx.strokeStyle = 'rgba(255,255,255,.22)'; hx.lineWidth = 1; hx.setLineDash([3, 3]); hx.beginPath(); hx.moveTo(x0, y); hx.lineTo(x1, y); hx.stroke(); hx.setLineDash([]);
    hx.strokeStyle = '#58f0a4'; hx.lineWidth = 2.5; hx.beginPath(); for (let i = 0; i <= 150; i++) { const r = 12 + 1923 * i / 150, a = F.sOf(r) / W0, yy = y - waveLat(a) / D * .95; i ? hx.lineTo(X(r), yy) : hx.moveTo(X(r), yy); } hx.stroke(); hx.fillStyle = '#9fd4ff'; hx.beginPath(); hx.arc(X(AU), y, 3.6, 0, 7); hx.fill();
    hx.fillStyle = '#8fe3ff'; hx.fillText(w < 190 ? 'Kecepatan di Bumi' : 'Kecepatan wind di Bumi, 27 hari', x0, 104); hx.strokeStyle = '#62d8ff'; hx.lineWidth = 2; hx.beginPath(); for (let i = 0; i <= 130; i++) { const t = 27 * i / 130, v = F.samp(EQ.VE, -(ang() - U.uOm.value * t), sE) / F.KMS, yy = 164 - 48 * (v - 300) / 420, xx = x1 - (x1 - x0) * i / 130; i ? hx.lineTo(xx, yy) : hx.moveTo(xx, yy); } hx.stroke(); }
  if (m === 'earth') { const N = 130, days = 27, x0 = 6, x1 = w - 6, X = t => x1 - (x1 - x0) * t / days, cl = t => -(ang() - U.uOm.value * t); const ya = [26, 74], yb = [94, 136], yp = 146; const line = (A, lo, hi, y, c, f = 1) => { hx.strokeStyle = c; hx.lineWidth = 2; hx.beginPath(); for (let i = 0; i <= N; i++) { const t = days * i / N, v = F.samp(A, cl(t), sE) * f, yy = y[1] - (y[1] - y[0]) * (v - lo) / (hi - lo); i ? hx.lineTo(X(t), yy) : hx.moveTo(X(t), yy); } hx.stroke(); };
    line(EQ.VE, 300, 720, ya, '#62d8ff', 1 / F.KMS); line(EQ.N, 0, 29, yb, '#fff'); const v = F.samp(EQ.VE, cl(0), sE) / F.KMS, n = F.samp(EQ.N, cl(0), sE), p = F.samp(EQ.P, cl(0), sE);
    hx.fillStyle = '#8fe3ff'; hx.fillText(`Kecepatan ${Math.round(v / 10) * 10} km/s`, x0, 14); hx.fillStyle = '#fff'; hx.fillText(`Densitas ${n < 10 ? n.toFixed(1) : Math.round(n)} /cm³`, x0, 90);
    for (let i = 0; i < N; i++) { const t = days * i / N; hx.fillStyle = F.samp(EQ.P, cl(t), sE) > 0 ? '#ff6b8b' : '#7d8dff'; hx.fillRect(X(t) - (x1 - x0) / N - .5, yp, (x1 - x0) / N + 1, 9); } hx.fillStyle = p > 0 ? '#ff9db1' : '#aab4ff'; hx.fillText(p > 0 ? 'Medan: menjauhi Matahari' : 'Medan: menuju Matahari', x0, h - 4); hx.fillStyle = '#b9c3dd'; }
}
const fmtR = r => r < 60 ? `${r < 10 ? r.toFixed(1) : Math.round(r)} R☉` : `${(r / AU).toFixed(r < 215 ? 2 : 1)} AU`;

// ---------- lompatan waktu ----------
const spring = (o, v, k, x, dt, w) => { // pegas teredam kritis: tanpa sentakan, tanpa potongan
  const n = 6, h = dt / n; for (let i = 0; i < n; i++) { const a = w * w * (x - o[k]) - 2 * w * v[k]; v[k] += a * h; o[k] += v[k] * h; } };
const vt = new V3(), cp = new V3(), org = new V3();
let VW = 1, VH = 1, dpr = 1, fr = 0, slow = 0, tl = 0;
function size() { const s = $('stage'); VW = s.clientWidth; VH = s.clientHeight; ren.setPixelRatio(dpr); ren.setSize(VW, VH, false); cam.aspect = VW / VH; U.uRes.value.set(VW * dpr, VH * dpr); U.uPx.value = dpr; }
dpr = Math.min(1.75, devicePixelRatio || 1); new ResizeObserver(size).observe($('stage')); size();

function step(dt) {
  const b = B[cur], w = reduce ? 8 : film ? 1.05 : 1.5, prev = ang(); time += dt; tB += dt;
  spring(S, Vv, 'rate', Math.log(b.rate), dt, 2); const dT = paused ? 0 : Math.exp(S.rate) * dt; T += dT; if (b.cyc && cyc.play && !paused) cyc.y = (cyc.y + dt * (film ? 1.05 : .5)) % 22; const X = b.eks ? eks : b.cyc ? { tilt: CY.ang(cyc.y), rot: 1, hole: CY.trunk(cyc.y) } : { tilt: 20, rot: 1, hole: 1 }; spring(S, Vv, 'cy', b.cyc ? 1 : 0, dt, 2.4); U.uCy.value = Math.max(0, Math.min(1, S.cy)); U.uAct.value = CY.act(cyc.y);
  if (S.cy > .01) { let n = 0; const sp = U.uSp.value; for (const p of CY.pts) { const a = cyc.y - p.y; if (a < 0 || a > .42 || n > 23) continue; const v = F.dir(p.lon, p.lat * D); sp[n++].set(v[0], v[1], v[2], p.s * F.ss(0, .08, a) * F.ss(.42, .28, a)); } while (n < 24) sp[n++].w = 0; } spring(S, Vv, 'tilt', film && b.eks ? (tB > 2.2 && tB < DUR * .56 ? 0 : 20) : X.tilt, dt, film ? 2 : 4); spring(S, Vv, 'om', X.rot, dt, 2.6); spring(S, Vv, 'tr', X.hole, dt, 4); spring(S, Vv, 'sun', b.sun || 1, dt, 1.6); rotA += F.OM * Math.max(0, S.om) * dT;
  // rotasi diserap kamera bila kerangkanya ikut Matahari
  if (b.fr === 's') S.az += ang() - prev; if (!paused && !reduce) S.drift += b.dr * D * dt;
  const base = b.fr === 's' ? ang() : 0; let want = b.az * D + base + S.drift * (film ? 1 : Math.min(1, 14 / (Math.abs(S.drift / D) + 14))); while (want - S.az > Math.PI * 1.02) want -= 2 * Math.PI; while (want - S.az < -Math.PI * 1.02) want += 2 * Math.PI;
  const narrow = VW < 760, asp = VW / VH, fit = asp < 1 ? Math.min(1.75, 1.15 / asp) : 1;
  spring(S, Vv, 'az', want, dt, w); const top = b.eks && eks.view === 'top' && !film; spring(S, Vv, 'el', (top ? 72 : b.el) * D, dt, w); spring(S, Vv, 'ld', Math.log((top ? 118 : b.d) * fit), dt, w); spring(S, Vv, 'A', b.A, dt, w); spring(S, Vv, 'lr', Math.log(b.rev), dt, w * 1.1);
  for (const k of ['pol', 'hole', 'belt']) spring(S, Vv, k, b[k] || 0, dt, 2.2); spring(S, Vv, 'beads', b.wave && bm === 1 ? 0 : b.beads || b.wave || 0, dt, 2.6); spring(S, Vv, 'ew', b.plane || 0, dt, 2); L.far.m.uniforms.uEq.value = Math.max(0, Math.min(1, S.ew));
  const pan = !film && !$('stage').classList.contains('clean'); spring(S, Vv, 'sh', pan && !narrow ? 1 : 0, dt, 2.5); spring(S, Vv, 'shy', narrow && pan ? 1 : 0, dt, 2.5);
  for (const k in L) { spring(lay, vlay, k, b.eks && eks.view === 'top' && !film ? ({ disc: 1, labS: .1, orbE: .9, earth: 1, ringB: 0, axM: 0 }[k] || 0) : b.lay[k] || 0, dt, 1.9); const v = Math.max(0, Math.min(1, lay[k])); L[k].op.value = v; L[k].o.visible = v > .004; }
  const tl = Math.max(0, S.tilt) * D, tr = Math.max(0, Math.min(1, S.tr)), omk = Math.max(0, Math.min(1, S.om)); U.uTilt.value = tl; U.uMA.value.set(Math.sin(tl), Math.cos(tl), 0); U.uTr.value = tr; U.uOm.value = F.OM * omk; U.uAng.value = ang() % (2 * Math.PI);
  { const k = [S.tilt, omk, tr].map(x => Math.max(0, x).toFixed(2)).join('|'); if (k !== eqKey && !b.cyc) { eqKey = k; F.eq(tl, tr, omk, EQ); W.discUp(EQ); } }
  { const s = Math.max(1, S.sun); W.sun.scale.setScalar(s); L.ringB.o.scale.setScalar(s * 1.5); L.ringB.o.rotation.z = -tl; L.axM.o.rotation.z = F.TILT - tl; L.axM.o.scale.setScalar(1 + (s - 1) * .8); L.axR.o.scale.setScalar(1 + (s - 1) * .8); }
  U.uTime.value = time; U.uT.value = T; U.uA.value = S.A; U.uRev.value = Math.exp(S.lr); U.uPol.value = Math.max(0, Math.min(1, S.pol)); U.uHole.value = Math.max(0, S.hole); U.uBelt.value = Math.max(0, S.belt); rot.rotation.y = ang();
  // target
  if (b.t) W.place(F.dir(b.t[1] * D, b.t[2] * D), b.wave && asp < 1 ? 330 : b.t[0], base, vt); else vt.set(0, 0, 0); for (const k of 'xyz') spring(S.t, Vv.t, k, vt[k], dt, w);
  const dist = Math.exp(S.ld + user.z), el = Math.max(-1.5, Math.min(1.5, S.el + user.el)), az = S.az + user.az; cp.set(...F.dir(az, el)).multiplyScalar(Math.max(.4, dist)).add(S.t); { const l = cp.length(); if (l < 1.5) cp.multiplyScalar(1.5 / l); }
  cam.position.copy(cp); cam.up.set(0, 1, 0); cam.lookAt(S.t); W.star.position.copy(cp);
  cam.setViewOffset(VW, VH, -VW * .115 * S.sh, VH * .19 * S.shy, VW, VH); cam.updateMatrixWorld();
  org.copy(cp).applyAxisAngle(new V3(0, 1, 0), -ang()); U.uCam.value.copy(org);
  const dc = cp.length(); W.glow.scale.setScalar(Math.max(4.2, dc * .11)); W.glow.material.opacity = .34 + .5 * F.ss(12, 60, dc); L.corona.op.value *= F.ss(75, 25, dc); L.corona.o.visible = L.corona.op.value > .01;
  W.earth.position.set(W.disp(AU), 0, 0); W.earth.scale.setScalar(Math.max(.42, W.earth.position.distanceTo(cp) * .0085));
  parcels(b); beads();
}
function draw() { ren.render(scene, cam); drawLabels(VW, VH); const b = B[cur]; if (hudN++ % 3 === 0) { hud(b); if (b.cyc && cyc.play) cyUI(); const half = Math.exp(S.ld + user.z) * Math.tan(cam.fov * D / 2) * Math.min(1.6, cam.aspect); $('sc').textContent = fmtR(Math.max(1, W.undisp(Math.max(1.01, half)))); const rt = Math.exp(S.rate) * 24; $('rt').textContent = rt < 20 ? `${rt.toFixed(1)} jam` : `${(rt / 24).toFixed(1)} hari`; } }
const DUR = 10.5, filmLen = B.length * DUR;
function filmStep() { const b = B[cur], c = b.cap, i = Math.min(c.length - 1, Math.floor(tB / (DUR / c.length))), into = tB - i * DUR / c.length, len = DUR / c.length; if (i !== capI) { capI = i; $('cap').textContent = c[i]; } $('cap').style.opacity = into > .25 && into < len - .35 ? 1 : 0; $('fb').style.width = (cur * DUR + tB) / filmLen * 100 + '%'; if (tB > DUR) { if (cur < B.length - 1) go(cur + 1, 1); else { setFilm(false); } } }
S.rate = Math.log(.1); Vv.rate = 0;
let last = 0, manual = false; const h0 = location.hash.match(/^#level-([1-6])$/); go(h0 ? B.findIndex(b => b.lv === +h0[1] - 1) : 0); for (let i = 0; i < 90; i++) step(1 / 30); tB = 0;
addEventListener('hashchange', () => { const m = location.hash.match(/^#level-([1-6])$/); if (m) go(B.findIndex(b => b.lv === +m[1] - 1)); });
function loop(t) { if (manual) return; requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); const raw = t - last; last = t; if (film && !paused) filmStep(); step(dt); draw();
  // turunkan resolusi pelan-pelan bila laptopnya berat
  if (raw < 400) { tl += raw; fr++; } if (fr === 60) { const f = tl / fr; fr = tl = 0; if (f > 27 && dpr > .75) { dpr = Math.max(.75, dpr * .8); size(); } } }
requestAnimationFrame(loop); $('load').remove();
window.uji = { stop() { manual = true; }, go, film: setFilm, run(s, h = 1 / 30) { for (let t = 0; t < s; t += h) { if (film) filmStep(); step(h); } hudN = 0; draw(); }, B, S, cyc, cyUI, CY, eks, eksUI, get T() { return T; }, get cur() { return cur; }, P };
}
