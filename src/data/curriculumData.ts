import { CliMission, Pertemuan, QuizQuestion } from '../types/routing';

export const PERTEMUAN_LIST: Pertemuan[] = [
  {
    id: 1,
    kode: 'Pertemuan 01',
    judul: 'Fundamental Jaringan & Definisi Routing',
    subjudul: 'Memahami bagaimana paket data berpindah lintas jaringan melalui Layer 3',
    tingkat: 'Dasar',
    durasiMenit: 90,
    prasyarat: 'Pengenalan IP Address IPv4 & Model OSI Layer 1–3',
    tujuanPembelajaran: [
      'Menjelaskan definisi routing dan peran router sebagai penghubung antar-jaringan berbeda.',
      'Membedakan mekanisme Switching (Layer 2 / MAC) dan Routing (Layer 3 / IP).',
      'Mengidentifikasi komponen penting paket IP (Source IP, Destination IP, TTL) dan Default Gateway.',
      'Membaca struktur dasar Tabel Routing: Destination Network, Prefix, Next-Hop, dan Interface.'
    ],
    simulatorSkenarioId: 'direct-gateway',
    kuisIds: ['q1-1', 'q1-2'],
    materi: [
      {
        id: 'p1-b1',
        judul: '01. Definisi Routing & Mengapa Kita Membutuhkannya',
        ringkasan:
          'Routing adalah proses memilih jalur terbaik untuk meneruskan paket data dari satu jaringan (network) ke jaringan lainnya yang berbeda subnet. Perangkat yang menjalankan fungsi ini disebut Router, bekerja pada Network Layer (Layer 3 OSI).',
        poinKunci: [
          'Komputer dalam satu subnet (misal 192.168.1.10/24 dan 192.168.1.20/24) berkomunikasi langsung lewat Switch menggunakan MAC Address tanpa perlu router.',
          'Saat komputer ingin mengirim data ke subnet berbeda (misal ke 192.168.2.50/24 atau ke server Internet), paket wajib dikirim terlebih dahulu ke Default Gateway (antarmuka router lokal).',
          'Router memeriksa alamat IP tujuan (Destination IP) pada header paket, mencocokkannya dengan Tabel Routing, lalu meneruskannya ke hop berikutnya.'
        ],
        analogi: {
          judul: 'Analogi Layanan Ekspedisi Paket Antar-Kota',
          cerita:
            'Bayangkan kamu mengirim paket dari Batam ke Bandung. Mengantar ke tetangga satu kompleks (satu subnet) cukup jalan kaki (Switching). Tetapi mengirim ke kota lain membutuhkan Kantor Pos/Hub (Router). Petugas Hub melihat kode pos tujuan (Network ID), mengecek buku panduan rute (Routing Table), lalu menaruh paket di truk menuju Hub kota transit (Next-Hop) hingga sampai ke penerima.'
        }
      },
      {
        id: 'p1-b2',
        judul: '02. Perbedaan Fundamental Switching vs Routing',
        ringkasan:
          'Banyak pemula TKJ tertukar antara tugas Switch dan Router. Kunci utamanya ada pada batasan Broadcast Domain dan alamat yang dibaca.',
        poinKunci: [
          'IP Address (Layer 3) bersifat end-to-end: tidak berubah dari pengirim asal hingga penerima akhir (kecuali ada NAT).',
          'MAC Address (Layer 2) bersifat hop-by-hop: selalu ditulis ulang setiap kali paket melewati sebuah router.',
          'TTL (Time To Live) berkurang 1 angka di setiap router yang dilewati untuk mencegah paket berputar selamanya jika terjadi loop.'
        ],
        perbandingan: {
          judulKolomA: 'Switching (Layer 2)',
          judulKolomB: 'Routing (Layer 3)',
          baris: [
            {
              aspek: 'Alamat Acuan',
              kolomA: 'MAC Address (48-bit fisik)',
              kolomB: 'IP Address (32-bit logis IPv4)'
            },
            {
              aspek: 'Cakupan Jaringan',
              kolomA: 'Dalam 1 Network / Broadcast Domain sama',
              kolomB: 'Menghubungkan antar Network berbeda'
            },
            {
              aspek: 'Tabel Referensi',
              kolomA: 'MAC Address Table (CAM Table)',
              kolomB: 'Routing Table (RIB)'
            },
            {
              aspek: 'Penanganan Broadcast',
              kolomA: 'Meneruskan broadcast ke semua port',
              kolomB: 'Memblokir broadcast (memecah broadcast domain)'
            }
          ]
        },
        catatanGuru:
          'Kesalahan klasik siswa saat praktik: lupa mengisi Default Gateway pada PC Client. Akibatnya ping sesama satu lab berhasil, tetapi ping ke ruang sebelah atau ke router seberang selalu gagal dengan pesan "Destination Host Unreachable" atau Request Timed Out.'
      },
      {
        id: 'p1-b3',
        judul: '03. Anatomi Tabel Routing',
        ringkasan:
          'Tabel routing adalah peta jalan milik router. Setiap baris di dalam tabel routing menyimpan informasi spesifik agar router tahu harus keluar lewat port mana.',
        poinKunci: [
          'Destination Network / Prefix: Alamat jaringan tujuan beserta panjang subnet mask-nya (contoh: 192.168.20.0/24).',
          'Route Source / Type: Dari mana rute didapat — C (Connected), S (Static), R (RIP), atau O (OSPF).',
          'Administrative Distance (AD): Tingkat kepercayaan sumber rute (semakin kecil nilainya, semakin diprioritaskan).',
          'Metric: Biaya jalur menurut protokol tertentu (misal jumlah hop pada RIP, atau akumulasi bandwidth cost pada OSPF).',
          'Next-Hop & Outgoing Interface: Alamat IP router tetangga berikutnya dan port fisik tempat paket dikeluarkan.'
        ]
      }
    ]
  },
  {
    id: 2,
    kode: 'Pertemuan 02',
    judul: 'Jenis-Jenis Routing & Algoritma Pemilihan Rute',
    subjudul: 'Menguasai Directly Connected, Static, Default, Dynamic, AD, dan Longest Prefix Match',
    tingkat: 'Dasar',
    durasiMenit: 90,
    prasyarat: 'Pertemuan 01 (Tabel Routing & IP Layer 3)',
    tujuanPembelajaran: [
      'Mengklasifikasikan jenis routing: Directly Connected, Static, Default, dan Dynamic Routing.',
      'Menentukan rute pemenang menggunakan aturan Longest Prefix Match (LPM).',
      'Mengurutkan prioritas rute berdasarkan nilai Administrative Distance (AD).',
      'Menganalisis kelebihan dan kekurangan Static vs Dynamic Routing dalam skenario dunia nyata.'
    ],
    simulatorSkenarioId: 'static-multihop',
    kuisIds: ['q2-1', 'q2-2'],
    materi: [
      {
        id: 'p2-b1',
        judul: '01. Empat Jenis Rute pada Router',
        ringkasan:
          'Sebelum mengonfigurasi jaringan kompleks, peserta didik harus mengenali empat kategori rute yang muncul di tabel routing.',
        poinKunci: [
          'Directly Connected (C): Terbentuk otomatis saat interface router diberi IP Address dan berstatus UP/running.',
          'Static Route (S): Dimasukkan secara manual oleh administrator jaringan untuk menuju network spesifik.',
          'Default Route (S* / 0.0.0.0/0): Rute sapu jagat (Gateway of Last Resort) yang dipakai jika tidak ada rute spesifik lain yang cocok — umum dipakai menuju Internet.',
          'Dynamic Route (R/O/D/B): Dipelajari otomatis melalui pertukaran informasi antar-router menggunakan protokol seperti RIP, OSPF, EIGRP, atau BGP.'
        ]
      },
      {
        id: 'p2-b2',
        judul: '02. Aturan Emas Pemilihan Rute (LPM vs AD)',
        ringkasan:
          'Bagaimana jika ada dua rute ke tujuan yang mirip, atau dua rute ke network yang sama dari sumber berbeda? Router menggunakan dua mekanisme berurutan yang wajib dipahami.',
        poinKunci: [
          'Langkah 1 — Longest Prefix Match (LPM): Router SELALU memilih rute dengan prefix (/mask) paling panjang/spesifik, tanpa peduli AD atau Metric. Contoh: paket ke 192.168.10.50 akan memilih rute 192.168.10.0/26 daripada 192.168.10.0/24 atau 0.0.0.0/0.',
          'Langkah 2 — Administrative Distance (AD): Jika ada dua rute untuk network dan prefix yang PERSIS SAMA dari sumber berbeda, router memilih AD terkecil.',
          'Urutan AD Standar Cisco IOS: Directly Connected (0) -> Static Route (1) -> EIGRP (90) -> OSPF (110) -> RIP (120). Di MikroTik: Connected (0), Static (1), OSPF (110), RIP (120).',
          'Langkah 3 — Metric: Jika network sama DAN protokol sama (misal sama-sama OSPF), barulah router membandingkan Metric terkecil.'
        ],
        catatanGuru:
          'Tekankan kepada siswa: Longest Prefix Match selalu menang atas Administrative Distance! Meski Static punya AD = 1 dan OSPF punya AD = 110, jika Static mengarah ke /24 sedangkan OSPF punya rute /26 untuk IP tujuan tersebut, paket tetap mengikuti rute /26 milik OSPF.'
      },
      {
        id: 'p2-b3',
        judul: '03. Perbandingan Static Routing vs Dynamic Routing',
        ringkasan:
          'Tidak ada jenis routing yang selalu paling baik; pemilihan bergantung pada skala topologi, kebutuhan failover, dan sumber daya perangkat.',
        poinKunci: [
          'Static Routing ideal untuk jaringan kecil (1–3 router), jalur stub (hanya 1 pintu keluar), atau jalur kontrol keamanan ketat.',
          'Dynamic Routing wajib dipakai pada jaringan kampus, ISP, atau perusahaan multi-cabang dengan jalur redundan agar pemulihan jalur berjalan otomatis.'
        ],
        perbandingan: {
          judulKolomA: 'Static Routing',
          judulKolomB: 'Dynamic Routing (RIP/OSPF)',
          baris: [
            {
              aspek: 'Konfigurasi Awal',
              kolomA: 'Manual per network di setiap router',
              kolomB: 'Cukup deklarasi network lokal & area'
            },
            {
              aspek: 'Adaptasi Kabel Putus',
              kolomA: 'Tidak otomatis (kecuali Floating Static)',
              kolomB: 'Otomatis mencari jalur alternatif (re-converge)'
            },
            {
              aspek: 'Beban CPU & RAM Router',
              kolomA: 'Sangat ringan (hampir nol overhead)',
              kolomB: 'Lebih tinggi (memproses tabel/LSA & SPF)'
            },
            {
              aspek: 'Keamanan Jalur',
              kolomA: 'Tinggi, rute deterministik dikontrol admin',
              kolomB: 'Perlu autentikasi protokol agar tidak diracuni'
            }
          ]
        }
      }
    ]
  },
  {
    id: 3,
    kode: 'Pertemuan 03',
    judul: 'Desain Routing & Pengalamatan IP (VLSM)',
    subjudul: 'Merancang topologi hierarkis, alokasi subnet Point-to-Point /30, dan Route Summarization',
    tingkat: 'Menengah',
    durasiMenit: 120,
    prasyarat: 'Pertemuan 02 & Dasar Subnetting CIDR',
    tujuanPembelajaran: [
      'Merancang skema pengalamatan IP menggunakan VLSM untuk memisahkan segmen LAN dan link Point-to-Point antar-router.',
      'Menggunakan prefix /30 (2 usable host) secara efisien untuk koneksi kabel antar-router.',
      'Menerapkan Route Summarization untuk merampingkan ukuran Tabel Routing.',
      'Mengidentifikasi potensi kesalahan desain: subnet overlap, routing loop, dan asymmetric path.'
    ],
    simulatorSkenarioId: 'static-multihop',
    alatPraktikUtama: 'subnet-designer',
    kuisIds: ['q3-1', 'q3-2'],
    materi: [
      {
        id: 'p3-b1',
        judul: '01. Prinsip Desain Topologi & Pengalamatan Terstruktur',
        ringkasan:
          'Sebelum mengetik satu baris perintah pun di router, teknisi jaringan harus menggambar peta topologi dan merancang IP Addressing yang rapi agar tidak terjadi konflik IP (overlapping).',
        poinKunci: [
          'Pisahkan blok IP untuk Ruang/LAN User (misal 192.168.x.0/24 atau /25) dan blok IP khusus Link Antar-Router / Transit Link (misal 10.10.x.0/30).',
          'Mengapa link antar-router memakai /30? Karena koneksi kabel point-to-point antar 2 port router hanya butuh tepat 2 alamat IP (1 Network, 2 Host Usable, 1 Broadcast = 4 IP total).',
          'Hindari pemborosan memberi /24 pada link antar-router karena 252 IP sisanya akan terbuang percuma.'
        ],
        analogi: {
          judul: 'Analogi Jalan Tol Antar-Kota vs Jalan Perumahan',
          cerita:
            'Segmen LAN adalah perumahan dengan puluhan rumah (butuh banyak alamat host: /24, /25, /26). Sedangkan link Point-to-Point antar-router ibarat jembatan tol eksklusif yang hanya punya dua gerbang masuk/keluar di kedua ujungnya — cukup diberi tepat 2 nomor gerbang (/30).'
        }
      },
      {
        id: 'p3-b2',
        judul: '02. Route Summarization (Supernetting)',
        ringkasan:
          'Di jaringan besar, ribuan baris rute akan memperlambat router. Route Summarization menggabungkan beberapa subnet berurutan menjadi satu baris pengumuman rute.',
        poinKunci: [
          'Syarat utama summarization: Alamat jaringan harus berurutan (contiguous) dan jumlahnya kelipatan pangkat 2 (2, 4, 8, 16...).',
          'Contoh: R1 memiliki 4 LAN: 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24, dan 192.168.3.0/24.',
          'Keempat blok tersebut dapat diringkas menjadi 1 baris rute saja: 192.168.0.0/22 (menghemat 75% entri tabel routing di router tetangga!).'
        ],
        catatanGuru:
          'Gunakan Perancang VLSM & Subnet Router interaktif di bawah materi ini agar siswa bisa langsung melihat bagaimana blok LAN besar diurutkan terlebih dahulu sebelum blok /30 dialokasikan.'
      },
      {
        id: 'p3-b3',
        judul: '03. Tiga Kesalahan Desain yang Memicu Masalah Routing',
        ringkasan:
          'Desain yang buruk menyebabkan paket berputar tanpa ujung atau jalur pergi dan pulang berbeda secara tidak sengaja.',
        poinKunci: [
          'Overlapping Subnet: Dua interface berbeda pada router yang sama diberi IP dalam subnet yang saling tumpang tindih — router akan menolak konfigurasi.',
          'Missing Return Route: Admin memasang rute dari R1 ke LAN R2, tetapi lupa memasang rute balik dari R2 ke LAN R1. Ping akan selalu gagal karena balasan tidak tahu jalan pulang.',
          'Routing Loop: R1 mengirim paket tujuan X ke R2, sementara R2 mengira tujuan X ada di R1. Paket memantul bolak-balik hingga nilai TTL habis (0).'
        ]
      }
    ]
  },
  {
    id: 4,
    kode: 'Pertemuan 04',
    judul: 'Konfigurasi Static Routing (Cisco IOS & MikroTik)',
    subjudul: 'Praktik langsung konfigurasi rute statis single-hop, multi-hop, dan verifikasi konektivitas',
    tingkat: 'Menengah',
    durasiMenit: 120,
    prasyarat: 'Pertemuan 03 (Desain VLSM & Topologi)',
    tujuanPembelajaran: [
      'Menuliskan sintaks static route pada Cisco IOS (Next-Hop IP & Exit Interface) dan MikroTik RouterOS.',
      'Menerapkan prinsip rute dua arah (Forward & Return Path) pada topologi 2 hingga 3 router.',
      'Melakukan verifikasi tabel routing menggunakan show ip route (Cisco) dan /ip route print (MikroTik).',
      'Menguji alur paket menggunakan ping dan traceroute untuk memastikan jalur sesuai desain.'
    ],
    simulatorSkenarioId: 'static-multihop',
    labMissionId: 'mission-static-basic',
    kuisIds: ['q4-1', 'q4-2'],
    materi: [
      {
        id: 'p4-b1',
        judul: '01. Sintaks Static Routing: Cisco IOS vs MikroTik',
        ringkasan:
          'Secara konsep sama persis: kita memberi tahu router "Untuk menuju Network Tujuan + Mask, lemparkan paket ke IP Next-Hop tetangga". Perbedaannya hanya pada bahasa CLI.',
        poinKunci: [
          'Cisco IOS menggunakan Subnet Mask desimal (contoh: 255.255.255.0) pada mode Global Configuration (conf t).',
          'MikroTik RouterOS menggunakan notasi Prefix CIDR (contoh: /24) pada menu /ip route.',
          'Next-Hop IP haruslah IP milik router tetangga yang berada dalam satu subnet langsung (Directly Connected) dengan router kita.'
        ],
        perintah: [
          {
            label: 'Menambahkan Static Route ke LAN 192.168.20.0/24 via Gateway 10.10.10.2',
            cisco: 'R1(config)# ip route 192.168.20.0 255.255.255.0 10.10.10.2',
            mikrotik: '/ip route add dst-address=192.168.20.0/24 gateway=10.10.10.2',
            penjelasan: 'Memberitahu R1 bahwa jaringan 192.168.20.0/24 dapat dicapai melalui IP router tetangga 10.10.10.2.'
          },
          {
            label: 'Verifikasi Tabel Routing',
            cisco: 'R1# show ip route',
            mikrotik: '/ip route print',
            penjelasan: 'Memeriksa apakah status rute sudah aktif (kode S pada Cisco, atau AS = Active Static pada MikroTik).'
          }
        ]
      },
      {
        id: 'p4-b2',
        judul: '02. Aturan Wajib Multi-Hop: Rute Pergi & Rute Pulang',
        ringkasan:
          'Komunikasi TCP/IP maupun ICMP (Ping) bersifat dua arah: Echo Request (pergi) dan Echo Reply (pulang). Setiap router di sepanjang jalur harus mengenal kedua ujung jaringan.',
        poinKunci: [
          'Jika topologi terdiri dari PC1 — R1 — R2 — R3 — PC2:',
          'R1 wajib punya rute ke LAN PC2 (next-hop: R2).',
          'R2 wajib punya rute ke LAN PC1 (next-hop: R1) DAN rute ke LAN PC2 (next-hop: R3).',
          'R3 wajib punya rute balik ke LAN PC1 (next-hop: R2).'
        ],
        catatanGuru:
          'Ajak siswa mencoba Lab CLI interaktif untuk mempraktikkan langsung pengetikan perintah Static Route di Cisco IOS dan MikroTik, lalu mengecek output show ip route!'
      }
    ]
  },
  {
    id: 5,
    kode: 'Pertemuan 05',
    judul: 'Default Route & Floating Static Route (Failover)',
    subjudul: 'Merancang rute ke Internet (0.0.0.0/0) dan jalur cadangan otomatis berbasis Administrative Distance',
    tingkat: 'Menengah',
    durasiMenit: 90,
    prasyarat: 'Pertemuan 04 (Konfigurasi Static Routing)',
    tujuanPembelajaran: [
      'Mengonfigurasi Default Route (0.0.0.0/0) sebagai Gateway of Last Resort untuk akses WAN/ISP.',
      'Merancang Floating Static Route dengan menaikkan nilai Administrative Distance (Distance) sebagai jalur backup.',
      'Menguji mekanisme failover otomatis di simulator saat kabel jalur utama terputus.',
      'Memahami konsep Equal-Cost Multi-Path (ECMP) pada dua rute statis dengan distance yang sama.'
    ],
    simulatorSkenarioId: 'floating-failover',
    labMissionId: 'mission-floating-backup',
    kuisIds: ['q5-1', 'q5-2'],
    materi: [
      {
        id: 'p5-b1',
        judul: '01. Default Route (0.0.0.0/0)',
        ringkasan:
          'Kita tidak mungkin memasukkan jutaan alamat IP publik Internet secara manual ke tabel routing sekolah. Solusinya adalah Default Route: jika tujuan tidak ada di daftar rute lokal, kirim saja ke ISP.',
        poinKunci: [
          'Alamat 0.0.0.0/0 (mask 0.0.0.0) cocok dengan semua IPv4, tetapi punya prefix terpendek (/0), sehingga baru dipakai jika tidak ada rute lebih spesifik yang cocok.',
          'Pada Cisco IOS ditandai dengan kode S* (Candidate Default) dan Gateway of last resort.',
          'Sangat efektif pada Stub Network (jaringan cabang yang hanya punya 1 router keluar).'
        ],
        perintah: [
          {
            label: 'Konfigurasi Default Route menuju IP ISP 203.0.113.1',
            cisco: 'R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1',
            mikrotik: '/ip route add dst-address=0.0.0.0/0 gateway=203.0.113.1',
            penjelasan: 'Semua lalu lintas yang tujuannya tidak dikenal di tabel routing lokal akan dilempar ke ISP 203.0.113.1.'
          }
        ]
      },
      {
        id: 'p5-b2',
        judul: '02. Floating Static Route untuk Backup Jalur Otomatis',
        ringkasan:
          'Secara default Static Route punya Administrative Distance = 1. Dengan menaikkan nilai Distance pada jalur kedua (misal menjadi 10), jalur kedua akan "mengambang" (tersembunyi) dan hanya muncul saat jalur utama mati.',
        poinKunci: [
          'Jalur Utama (Fiber/ISP A): AD = 1 (aktif di tabel routing).',
          'Jalur Cadangan (Wireless/ISP B): AD = 10 (tidak masuk ke active routing table selama jalur utama UP).',
          'Begitu kabel Jalur Utama putus (interface down), rute AD = 1 dihapus dari tabel, dan rute AD = 10 langsung aktif mengambil alih paket!'
        ],
        perintah: [
          {
            label: 'Membuat Jalur Cadangan (Floating Static) dengan AD = 10',
            cisco: 'R1(config)# ip route 192.168.30.0 255.255.255.0 10.10.20.2 10',
            mikrotik: '/ip route add dst-address=192.168.30.0/24 gateway=10.10.20.2 distance=10',
            penjelasan: 'Angka 10 di akhir perintah menetapkan Administrative Distance = 10 sehingga rute ini hanya aktif jika rute utama (AD=1) terputus.'
          }
        ]
      }
    ]
  },
  {
    id: 6,
    kode: 'Pertemuan 06',
    judul: 'Fundamental Dynamic Routing & Protokol RIPv2',
    subjudul: 'Memahami klasifikasi IGP/EGP, algoritma Distance Vector vs Link-State, serta implementasi RIPv2',
    tingkat: 'Lanjut',
    durasiMenit: 120,
    prasyarat: 'Pertemuan 05 (Static & Floating Static)',
    tujuanPembelajaran: [
      'Membedakan Interior Gateway Protocol (IGP: RIP, OSPF, EIGRP) dan Exterior Gateway Protocol (EGP: BGP).',
      'Menjelaskan cara kerja algoritma Distance Vector (Routing by Rumor) beserta batas maksimal 15 hop pada RIP.',
      'Membedakan RIPv1 (classful) dan RIPv2 (classless, mendukung VLSM, multicast 224.0.0.9).',
      'Mengonfigurasi RIPv2 dasar pada Cisco IOS dan MikroTik.'
    ],
    simulatorSkenarioId: 'dynamic-ospf',
    kuisIds: ['q6-1', 'q6-2'],
    materi: [
      {
        id: 'p6-b1',
        judul: '01. Klasifikasi Protokol Dynamic Routing',
        ringkasan:
          'Pada jaringan skala menengah hingga besar, router saling bertukar informasi jaringan secara otomatis menggunakan protokol routing dinamis.',
        poinKunci: [
          'IGP (Interior Gateway Protocol): Berjalan di dalam satu organisasi / Autonomous System (AS). Contoh: RIP, OSPF, IS-IS, EIGRP.',
          'EGP (Exterior Gateway Protocol): Menghubungkan antar Autonomous System (antar ISP atau ke Internet global). Contoh: BGP (Border Gateway Protocol).',
          'Distance Vector (RIP): Menentukan jalur terbaik hanya berdasarkan jarak (jumlah hop/router yang dilewati), tanpa melihat kecepatan bandwidth kabel.',
          'Link-State (OSPF): Setiap router membangun peta topologi lengkap seluruh area (LSDB) dan menghitung jalur tercepat berdasarkan bandwidth.'
        ],
        perbandingan: {
          judulKolomA: 'Distance Vector (RIPv2)',
          judulKolomB: 'Link-State (OSPF)',
          baris: [
            {
              aspek: 'Metric Utama',
              kolomA: 'Hop Count (maksimal 15 hop; 16 = unreachable)',
              kolomB: 'Cost (berbasis Bandwidth interface)'
            },
            {
              aspek: 'Cara Bertukar Info',
              kolomA: 'Kirim seluruh tabel tiap 30 detik (224.0.0.9)',
              kolomB: 'Kirim LSA hanya saat ada perubahan (224.0.0.5)'
            },
            {
              aspek: 'Kecepatan Konvergensi',
              kolomA: 'Lambat (butuh puluhan detik hingga menit)',
              kolomB: 'Sangat cepat (hitungan detik)'
            },
            {
              aspek: 'Skala Jaringan',
              kolomA: 'Kecil (maks 15 router berurutan)',
              kolomB: 'Menengah hingga Enterprise besar'
            }
          ]
        }
      },
      {
        id: 'p6-b2',
        judul: '02. Keunggulan RIPv2 dibanding RIPv1 & Konfigurasinya',
        ringkasan:
          'RIPv1 sudah usang karena tidak mengirim informasi subnet mask (classful). RIPv2 hadir membawa dukungan VLSM/CIDR serta efisiensi multicast.',
        poinKunci: [
          'Selalu aktifkan version 2 dan matikan fitur auto-summary (no auto-summary) di Cisco agar jaringan subnet seperti /26 atau /30 tidak diringkas paksa menjadi /24 atau /8.',
          'Mekanisme pencegah loop pada RIP: Split Horizon (jangan kirim balik info rute ke interface tempat info itu berasal), Route Poisoning, dan Hold-down Timer.'
        ],
        perintah: [
          {
            label: 'Mengaktifkan RIPv2 pada Cisco & MikroTik',
            cisco: 'R1(config)# router rip\nR1(config-router)# version 2\nR1(config-router)# no auto-summary\nR1(config-router)# network 192.168.10.0\nR1(config-router)# network 10.10.10.0',
            mikrotik: '/routing rip set redistribute-connected=yes\n/routing rip network add network=192.168.10.0/24\n/routing rip network add network=10.10.10.0/30',
            penjelasan: 'Mendaftarkan jaringan yang terhubung langsung agar diiklankan oleh protokol RIPv2 ke router tetangga.'
          }
        ]
      }
    ]
  },
  {
    id: 7,
    kode: 'Pertemuan 07',
    judul: 'Dynamic Routing OSPF & Troubleshooting Mahir',
    subjudul: 'Menguasai Link-State OSPF (Area 0, Wildcard Mask, Cost) dan teknik isolasi gangguan routing',
    tingkat: 'Mahir',
    durasiMenit: 120,
    prasyarat: 'Pertemuan 06 (Fundamental Dynamic Routing)',
    tujuanPembelajaran: [
      'Menjelaskan tahapan pembentukan Neighbor Adjacency, LSA, LSDB, dan algoritma Dijkstra SPF pada OSPF.',
      'Menghitung OSPF Cost berdasarkan bandwidth serta memahami peran Router ID dan Area 0 (Backbone).',
      'Mengonfigurasi Single-Area OSPF menggunakan Wildcard Mask (Cisco) dan Network/Area (MikroTik).',
      'Mendiagnosis dan menyelesaikan studi kasus kerusakan jaringan (kabel putus, rute hilang, salah wildcard/area).'
    ],
    simulatorSkenarioId: 'dynamic-ospf',
    labMissionId: 'mission-ospf-area0',
    kuisIds: ['q7-1', 'q7-2'],
    materi: [
      {
        id: 'p7-b1',
        judul: '01. Cara Kerja OSPF (Open Shortest Path First)',
        ringkasan:
          'OSPF adalah standar industri IGP paling populer di perusahaan, kampus, dan ISP. Alih-alih menghitung jumlah lompatan router, OSPF menghitung jalur tercepat berdasarkan lebar pita (bandwidth).',
        poinKunci: [
          'Hello Packet & Neighbor: Router saling menyapa setiap 10 detik via multicast 224.0.0.5. Agar jadi neighbor, nomor Area, Hello/Dead timer, dan Subnet harus sama!',
          'LSDB (Link-State Database): Semua router di dalam satu Area memiliki peta jalan (LSDB) yang identik.',
          'Algoritma SPF (Dijkstra): Setiap router menjalankan perhitungan mandiri pada LSDB untuk menempatkan dirinya sebagai akar pohon jalur terpendek.',
          'Rumus Cost OSPF = Reference Bandwidth (100 Mbps) / Bandwidth Interface. Kabel Gigabit (1000 Mbps) punya Cost = 1, FastEthernet (100 Mbps) punya Cost = 1, sedangkan Serial lama (1.54 Mbps) punya Cost = 64 — jadi OSPF otomatis memilih jalur berkecepatan tinggi!'
        ]
      },
      {
        id: 'p7-b2',
        judul: '02. Wildcard Mask & Konfigurasi Single-Area OSPF (Area 0)',
        ringkasan:
          'Pada Cisco IOS, perintah network OSPF menggunakan Wildcard Mask (kebalikan dari Subnet Mask: 255.255.255.255 dikurangi Subnet Mask). Di MikroTik, kita cukup menuliskan prefix CIDR.',
        poinKunci: [
          'Subnet /24 (255.255.255.0) -> Wildcard Mask = 0.0.0.255.',
          'Subnet /30 (255.255.255.252) -> Wildcard Mask = 0.0.0.3.',
          'Area 0 adalah Backbone Area wajib dalam OSPF. Semua jaringan pada Single-Area OSPF dimasukkan ke area 0.'
        ],
        perintah: [
          {
            label: 'Konfigurasi OSPF Process 1 Area 0 (Cisco IOS vs MikroTik)',
            cisco: 'R1(config)# router ospf 1\nR1(config-router)# router-id 1.1.1.1\nR1(config-router)# network 192.168.10.0 0.0.0.255 area 0\nR1(config-router)# network 10.10.10.0 0.0.0.3 area 0',
            mikrotik: '/routing ospf instance set default router-id=1.1.1.1\n/routing ospf network add network=192.168.10.0/24 area=backbone\n/routing ospf network add network=10.10.10.0/30 area=backbone',
            penjelasan: 'Mengaktifkan OSPF dengan Router ID unik 1.1.1.1 dan mengiklankan jaringan LAN /24 serta link antar-router /30 ke Area 0 (backbone).'
          },
          {
            label: 'Verifikasi Neighbor & Tabel OSPF',
            cisco: 'R1# show ip ospf neighbor\nR1# show ip route ospf',
            mikrotik: '/routing ospf neighbor print\n/ip route print where ospf',
            penjelasan: 'Memastikan status neighbor sudah FULL dan rute berkode O (OSPF) masuk ke tabel routing.'
          }
        ]
      },
      {
        id: 'p7-b3',
        judul: '03. Daftar Periksa Troubleshooting Routing Tingkat Mahir',
        ringkasan:
          'Seorang teknisi TKJ mahir tidak menebak-nebak saat jaringan putus, melainkan melakukan isolasi lapis demi lapis secara sistematis.',
        poinKunci: [
          'Cek Fisik & Layer 1/2: Apakah interface UP/UP (running)? Gunakan show ip interface brief.',
          'Cek Gateway Lokal: Bisakah PC melakukan ping ke IP Default Gateway-nya sendiri?',
          'Cek Tabel Routing: Apakah network tujuan muncul di tabel routing? Cek kemungkinan rute tertimpa Longest Prefix Match yang salah atau AD lebih kecil.',
          'Cek Rute Pulang & Neighbor: Pada OSPF, periksa apakah Area ID cocok dan Router ID tidak duplikat.'
        ],
        catatanGuru:
          'Arahkan siswa membuka Simulator Topologi dengan Skenario "Dynamic OSPF", lalu klik salah satu kabel utama untuk memutusnya. Perhatikan bagaimana OSPF menghitung ulang Cost dan memindahkan aliran paket ke jalur backup secara otomatis!'
      }
    ]
  }
];

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'q1-1',
    pertemuanId: 1,
    tingkat: 'Dasar',
    pertanyaan:
      'Sebuah PC dengan IP 192.168.1.10/24 hendak mengirim paket ke server 172.16.10.5/24. Alamat tujuan MAC Address pada frame Ethernet yang dikirim PC pertama kali adalah milik siapa?',
    pilihan: [
      'MAC Address milik server 172.16.10.5 secara langsung',
      'MAC Address milik Default Gateway (interface router lokal)',
      'Broadcast MAC Address FF:FF:FF:FF:FF:FF',
      'MAC Address milik switch ruang server'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Karena IP tujuan berada di subnet berbeda (172.16.10.0/24), PC membungkus paket IP tujuan dengan MAC Address milik Default Gateway agar dapat keluar dari jaringan lokal menuju router.'
  },
  {
    id: 'q1-2',
    pertemuanId: 1,
    tingkat: 'Dasar',
    pertanyaan:
      'Fungsi utama nilai TTL (Time To Live) di dalam header paket IP saat melewati proses routing adalah...',
    pilihan: [
      'Menentukan kecepatan bandwidth kabel antar-router',
      'Mengenkripsi alamat IP pengirim agar aman',
      'Mencegah paket berputar tanpa batas (routing loop) dengan mengurangi nilai 1 di setiap hop',
      'Menyimpan daftar MAC Address semua switch yang dilewati'
    ],
    jawabanBenar: 2,
    pembahasan:
      'Setiap kali router meneruskan paket, nilai TTL dikurangi 1. Jika TTL mencapai 0 sebelum tiba di tujuan, router membuang paket tersebut sehingga jaringan tidak lumpuh akibat loop.'
  },
  {
    id: 'q2-1',
    pertemuanId: 2,
    tingkat: 'Dasar',
    pertanyaan:
      'Di dalam tabel routing terdapat tiga rute: 192.168.10.0/24 (Static, AD 1), 192.168.10.64/26 (OSPF, AD 110), dan 0.0.0.0/0 (Default, AD 1). Jika paket menuju IP 192.168.10.70, rute mana yang dipilih router?',
    pilihan: [
      '192.168.10.0/24 karena Static memiliki Administrative Distance terkecil (1)',
      '192.168.10.64/26 (OSPF) karena memenuhi aturan Longest Prefix Match (/26 paling spesifik)',
      '0.0.0.0/0 karena merupakan Gateway of Last Resort',
      'Paket akan dibagi rata ke ketiga rute'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Router selalu memprioritaskan Longest Prefix Match sebelum melihat Administrative Distance. IP 192.168.10.70 masuk dalam rentang 192.168.10.64/26 (64–127) yang jauh lebih spesifik (/26) daripada /24 maupun /0.'
  },
  {
    id: 'q2-2',
    pertemuanId: 2,
    tingkat: 'Dasar',
    pertanyaan:
      'Jika sebuah router menerima informasi untuk jaringan yang PERSIS SAMA (10.20.0.0/24) dari RIP (AD 120), OSPF (AD 110), dan konfigurasi Static (AD 1), manakah yang masuk ke tabel routing aktif?',
    pilihan: [
      'RIP karena jumlah hop lebih sederhana',
      'OSPF karena lebih modern dari RIP',
      'Static Route karena memiliki Administrative Distance paling kecil (1)',
      'Ketiganya aktif bersamaan'
    ],
    jawabanBenar: 2,
    pembahasan:
      'Jika prefix panjangnya sama persis, router membandingkan tingkat kepercayaan sumber rute yaitu Administrative Distance (AD). Semakin kecil nilai AD, semakin diprioritaskan (Static = 1 mengalahkan OSPF = 110 dan RIP = 120).'
  },
  {
    id: 'q3-1',
    pertemuanId: 3,
    tingkat: 'Menengah',
    pertanyaan:
      'Mengapa dalam desain pengalamatan IP antar-router (Point-to-Point Link) sangat disarankan memakai prefix /30?',
    pilihan: [
      'Karena /30 menyediakan tepat 2 alamat IP host yang valid tanpa pemborosan IP',
      'Karena router hanya bisa membaca subnet mask 255.255.255.252',
      'Karena /30 otomatis mengaktifkan enkripsi VPN antar-router',
      'Karena /30 menyediakan 30 alamat IP cadangan untuk switch'
    ],
    jawabanBenar: 0,
    pembahasan:
      'Prefix /30 (255.255.255.252) menghasilkan blok 4 alamat: 1 Network, 2 Host Usable (untuk 2 ujung interface router), dan 1 Broadcast — sangat hemat untuk link Point-to-Point.'
  },
  {
    id: 'q3-2',
    pertemuanId: 3,
    tingkat: 'Menengah',
    pertanyaan:
      'Sebuah router cabang memiliki empat subnet berurutan: 192.168.4.0/24, 192.168.5.0/24, 192.168.6.0/24, dan 192.168.7.0/24. Alamat Route Summarization yang paling tepat adalah...',
    pilihan: [
      '192.168.4.0/23',
      '192.168.4.0/22',
      '192.168.0.0/21',
      '192.168.4.0/25'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Menggabungkan 4 blok /24 yang berurutan (4, 5, 6, 7) berarti meminjam 2 bit dari oktet ketiga (24 - 2 = 22), sehingga summary address-nya adalah 192.168.4.0/22.'
  },
  {
    id: 'q4-1',
    pertemuanId: 4,
    tingkat: 'Menengah',
    pertanyaan:
      'Perintah Cisco IOS yang benar pada R1 untuk membuat Static Route ke jaringan 172.16.50.0/24 melalui IP Next-Hop R2 sebesar 10.0.0.2 adalah...',
    pilihan: [
      'ip route 172.16.50.0 /24 10.0.0.2',
      'ip route 172.16.50.0 255.255.255.0 10.0.0.2',
      'ip route 10.0.0.2 255.255.255.0 172.16.50.0',
      'route add 172.16.50.0 mask 255.255.255.0 10.0.0.2'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Sintaks standar Cisco IOS untuk static route adalah: ip route <network-tujuan> <subnet-mask> <ip-next-hop>. Cisco IOS memakai format desimal 255.255.255.0, bukan notasi /24.'
  },
  {
    id: 'q4-2',
    pertemuanId: 4,
    tingkat: 'Menengah',
    pertanyaan:
      'Siswa sudah mengonfigurasi Static Route di R1 menuju LAN R2, tetapi saat PC1 melakukan ping ke PC2 hasilnya selalu Request Timed Out. Penyebab paling umum adalah...',
    pilihan: [
      'Kabel UTP terlalu pendek',
      'R2 belum memiliki rute pulang (return route) menuju subnet LAN PC1',
      'Static route harus selalu menggunakan protokol OSPF',
      'PC1 harus menggunakan subnet /30'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Routing bersifat satu arah per entri. Agar paket Echo Reply dari PC2 bisa kembali ke PC1, R2 juga wajib memiliki konfigurasi rute menuju LAN PC1.'
  },
  {
    id: 'q5-1',
    pertemuanId: 5,
    tingkat: 'Menengah',
    pertanyaan:
      'Untuk membuat jalur cadangan (Floating Static Route) pada MikroTik yang baru aktif ketika jalur utama (distance=1) putus, parameter apa yang harus ditambahkan?',
    pilihan: [
      'check-gateway=none',
      'distance=10 (atau nilai lebih besar dari 1)',
      'scope=1',
      'gateway=0.0.0.0'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Dengan memberikan nilai distance lebih besar (misal distance=10), rute cadangan tidak menjadi rute aktif utama selama jalur distance=1 masih terhubung. Ketika jalur utama mati, jalur distance=10 otomatis menggantikan.'
  },
  {
    id: 'q5-2',
    pertemuanId: 5,
    tingkat: 'Menengah',
    pertanyaan:
      'Apa arti dari entri 0.0.0.0/0 pada tabel routing sebuah router perusahaan?',
    pilihan: [
      'Jaringan lokal rusak dan tidak memiliki IP',
      'Default Route yang menangkap semua alamat tujuan yang tidak terdaftar di entri rute spesifik',
      'Alamat loopback internal milik router',
      'Perintah untuk menghapus seluruh tabel routing'
    ],
    jawabanBenar: 1,
    pembahasan:
      '0.0.0.0/0 adalah Default Route (Gateway of Last Resort). Semua paket menuju tujuan tidak dikenal (seperti ribuan server Internet) diarahkan melalui jalur ini.'
  },
  {
    id: 'q6-1',
    pertemuanId: 6,
    tingkat: 'Lanjut',
    pertanyaan:
      'Mengapa pada protokol RIPv2 jaringan yang berjarak 16 hop dari router asal dianggap tidak terjangkau (unreachable)?',
    pilihan: [
      'Karena batas maksimum hop valid pada RIP adalah 15 hop untuk mencegah routing loop tak berujung',
      'Karena RIPv2 hanya mendukung maksimal 15 perangkat PC di satu switch',
      'Karena bandwidth kabel turun menjadi 0 setelah melewati 15 meter',
      'Karena RIP hanya memakai IPv6 setelah hop ke-15'
    ],
    jawabanBenar: 0,
    pembahasan:
      'Protokol Distance Vector seperti RIP membatasi hop count maksimal 15. Nilai 16 didefinisikan sebagai tak terhingga (infinity/unreachable) sebagai pengaman loop.'
  },
  {
    id: 'q6-2',
    pertemuanId: 6,
    tingkat: 'Lanjut',
    pertanyaan:
      'Mekanisme pada RIP yang melarang router mengirim informasi rute kembali keluar melalui interface tempat rute tersebut pertama kali diterima disebut...',
    pilihan: [
      'Dijkstra Algorithm',
      'Split Horizon',
      'Wildcard Masking',
      'Route Summarization'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Split Horizon mencegah terjadinya routing loop dua-router dengan aturan sederhana: jangan pernah memantulkan info rute kembali ke arah asal datangnya informasi tersebut.'
  },
  {
    id: 'q7-1',
    pertemuanId: 7,
    tingkat: 'Mahir',
    pertanyaan:
      'Pada konfigurasi OSPF Cisco IOS untuk jaringan 192.168.50.0/24 pada Area 0, Wildcard Mask yang benar adalah...',
    pilihan: [
      '255.255.255.0',
      '0.0.0.255',
      '0.0.0.3',
      '255.0.0.0'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Wildcard Mask dihitung dari 255.255.255.255 dikurangi Subnet Mask (255.255.255.0), menghasilkan 0.0.0.255.'
  },
  {
    id: 'q7-2',
    pertemuanId: 7,
    tingkat: 'Mahir',
    pertanyaan:
      'Router R1 memiliki dua jalur OSPF menuju server tujuan: Jalur A melewati dua link FastEthernet (100 Mbps, total Cost = 2), sedangkan Jalur B melewati satu link Serial (1.54 Mbps, Cost = 64). Jalur mana yang dipilih OSPF?',
    pilihan: [
      'Jalur B karena jumlah hop (router) lebih sedikit',
      'Jalur A karena OSPF memilih total Cost berbasis bandwidth terkecil (2 < 64)',
      'Keduanya dipakai bergantian setiap detik',
      'OSPF tidak dapat memilih antara FastEthernet dan Serial'
    ],
    jawabanBenar: 1,
    pembahasan:
      'Berbeda dengan RIP yang melihat jumlah hop, OSPF memilih akumulasi Cost terkecil yang berbanding terbalik dengan bandwidth. Meskipun Jalur A lewat lebih banyak kabel, total bandwidth-nya jauh lebih cepat (Cost 2 vs Cost 64).'
  }
];

export const CLI_MISSIONS: CliMission[] = [
  {
    id: 'mission-static-basic',
    pertemuanId: 4,
    judul: 'Misi 01: Konfigurasi Static Route ke Lab TKJ 2',
    tingkat: 'Menengah',
    deskripsiTugas:
      'Anda berada di terminal Router R1. LAN Lab 1 (192.168.10.0/24) sudah terhubung langsung. Tambahkan rute statis agar R1 bisa menjangkau jaringan Lab 2 (192.168.20.0/24) melalui Next-Hop R2 sebesar 10.10.10.2.',
    topologiRingkas: [
      'R1 Ether1 (LAN Lab 1): 192.168.10.1/24 (Connected)',
      'R1 Ether2 (Transit ke R2): 10.10.10.1/30 (Connected)',
      'R2 Ether2 (IP Next-Hop): 10.10.10.2/30',
      'Target Jaringan di belakang R2: 192.168.20.0/24'
    ],
    targetNetwork: '192.168.20.0/24',
    targetGateway: '10.10.10.2',
    ciscoExpectedPattern: /^ip\s+route\s+192\.168\.20\.0\s+255\.255\.255\.0\s+10\.10\.10\.2$/i,
    ciscoHintCommand: 'ip route 192.168.20.0 255.255.255.0 10.10.10.2',
    mikrotikExpectedPattern: /^\/?ip\s+route\s+add\s+dst-address=192\.168\.20\.0\/24\s+gateway=10\.10\.10\.2$/i,
    mikrotikHintCommand: '/ip route add dst-address=192.168.20.0/24 gateway=10.10.10.2',
    initialRoutes: [
      {
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether1',
        ad: 0,
        metric: 0
      },
      {
        destination: '10.10.10.0',
        prefix: 30,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether2',
        ad: 0,
        metric: 0
      }
    ],
    successRoute: {
      destination: '192.168.20.0',
      prefix: 24,
      typeCode: 'S',
      typeName: 'Static',
      nextHop: '10.10.10.2',
      outInterface: 'ether2',
      ad: 1,
      metric: 0
    },
    penjelasanVerifikasi:
      'Entri Static Route (S) untuk 192.168.20.0/24 via 10.10.10.2 dengan AD = 1 berhasil ditambahkan ke tabel routing R1.'
  },
  {
    id: 'mission-default-route',
    pertemuanId: 5,
    judul: 'Misi 02: Default Route ke Gateway ISP',
    tingkat: 'Menengah',
    deskripsiTugas:
      'Router R1 perlu meneruskan seluruh trafik Internet (alamat tujuan tak dikenal) menuju IP Router ISP 203.0.113.1. Konfigurasikan Default Route pada R1.',
    topologiRingkas: [
      'R1 Ether1 (LAN Sekolah): 192.168.10.1/24 (Connected)',
      'R1 Ether3 (WAN ke ISP): 203.0.113.2/30 (Connected)',
      'IP Gateway ISP: 203.0.113.1',
      'Target: Default Route (0.0.0.0/0)'
    ],
    targetNetwork: '0.0.0.0/0',
    targetGateway: '203.0.113.1',
    ciscoExpectedPattern: /^ip\s+route\s+0\.0\.0\.0\s+0\.0\.0\.0\s+203\.0\.113\.1$/i,
    ciscoHintCommand: 'ip route 0.0.0.0 0.0.0.0 203.0.113.1',
    mikrotikExpectedPattern: /^\/?ip\s+route\s+add\s+dst-address=0\.0\.0\.0\/0\s+gateway=203\.0\.113\.1$/i,
    mikrotikHintCommand: '/ip route add dst-address=0.0.0.0/0 gateway=203.0.113.1',
    initialRoutes: [
      {
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether1',
        ad: 0,
        metric: 0
      },
      {
        destination: '203.0.113.0',
        prefix: 30,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether3',
        ad: 0,
        metric: 0
      }
    ],
    successRoute: {
      destination: '0.0.0.0',
      prefix: 0,
      typeCode: 'S*',
      typeName: 'Default Static',
      nextHop: '203.0.113.1',
      outInterface: 'ether3',
      ad: 1,
      metric: 0
    },
    penjelasanVerifikasi:
      'Gateway of Last Resort (0.0.0.0/0) aktif mengarah ke 203.0.113.1. Seluruh permintaan ke Internet kini dapat keluar melalui ether3.'
  },
  {
    id: 'mission-floating-backup',
    pertemuanId: 5,
    judul: 'Misi 03: Floating Static Route Jalur Cadangan',
    tingkat: 'Menengah',
    deskripsiTugas:
      'Jalur utama ke Server Pusat (192.168.30.0/24) lewat 10.10.10.2 (AD 1) sudah terpasang. Buatlah Floating Static Route cadangan lewat 10.10.20.2 dengan Administrative Distance = 10.',
    topologiRingkas: [
      'Jalur Utama Aktif: 192.168.30.0/24 via 10.10.10.2 (AD 1)',
      'Interface Backup ether3: 10.10.20.1/30 (Connected)',
      'Next-Hop Backup: 10.10.20.2',
      'Syarat AD Backup: 10'
    ],
    targetNetwork: '192.168.30.0/24',
    targetGateway: '10.10.20.2',
    ciscoExpectedPattern: /^ip\s+route\s+192\.168\.30\.0\s+255\.255\.255\.0\s+10\.10\.20\.2\s+10$/i,
    ciscoHintCommand: 'ip route 192.168.30.0 255.255.255.0 10.10.20.2 10',
    mikrotikExpectedPattern: /^\/?ip\s+route\s+add\s+dst-address=192\.168\.30\.0\/24\s+gateway=10\.10\.20\.2\s+distance=10$/i,
    mikrotikHintCommand: '/ip route add dst-address=192.168.30.0/24 gateway=10.10.20.2 distance=10',
    initialRoutes: [
      {
        destination: '10.10.10.0',
        prefix: 30,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether2',
        ad: 0,
        metric: 0
      },
      {
        destination: '10.10.20.0',
        prefix: 30,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether3',
        ad: 0,
        metric: 0
      },
      {
        destination: '192.168.30.0',
        prefix: 24,
        typeCode: 'S',
        typeName: 'Static (Utama)',
        nextHop: '10.10.10.2',
        outInterface: 'ether2',
        ad: 1,
        metric: 0
      }
    ],
    successRoute: {
      destination: '192.168.30.0',
      prefix: 24,
      typeCode: 'S',
      typeName: 'Floating Backup (Standby)',
      nextHop: '10.10.20.2',
      outInterface: 'ether3',
      ad: 10,
      metric: 0
    },
    penjelasanVerifikasi:
      'Floating Static Route (AD = 10) berhasil didaftarkan sebagai rute siaga. Ia tetap standby hingga jalur utama (AD = 1) terputus.'
  },
  {
    id: 'mission-ospf-area0',
    pertemuanId: 7,
    judul: 'Misi 04: Iklankan Jaringan Transit ke OSPF Area 0',
    tingkat: 'Mahir',
    deskripsiTugas:
      'Proses OSPF 1 sudah aktif di R1. Iklankan jaringan transit 10.10.10.0/30 ke dalam Area 0 (backbone) agar R1 membentuk Neighbor Adjacency dengan R2.',
    topologiRingkas: [
      'Router R1 sudah mengiklankan LAN 192.168.10.0/24 ke Area 0',
      'Jaringan Transit R1-R2: 10.10.10.0/30 (Wildcard Mask: 0.0.0.3)',
      'Area OSPF: 0 (Cisco) / backbone (MikroTik)'
    ],
    targetNetwork: '10.10.10.0/30',
    targetGateway: 'OSPF Area 0',
    ciscoExpectedPattern: /^network\s+10\.10\.10\.0\s+0\.0\.0\.3\s+area\s+0$/i,
    ciscoHintCommand: 'network 10.10.10.0 0.0.0.3 area 0',
    mikrotikExpectedPattern: /^\/?routing\s+ospf\s+network\s+add\s+network=10\.10\.10\.0\/30\s+area=backbone$/i,
    mikrotikHintCommand: '/routing ospf network add network=10.10.10.0/30 area=backbone',
    initialRoutes: [
      {
        destination: '192.168.10.0',
        prefix: 24,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether1',
        ad: 0,
        metric: 0
      },
      {
        destination: '10.10.10.0',
        prefix: 30,
        typeCode: 'C',
        typeName: 'Connected',
        nextHop: 'Direct',
        outInterface: 'ether2',
        ad: 0,
        metric: 0
      }
    ],
    successRoute: {
      destination: '192.168.20.0',
      prefix: 24,
      typeCode: 'O',
      typeName: 'OSPF (Diterima dari R2)',
      nextHop: '10.10.10.2',
      outInterface: 'ether2',
      ad: 110,
      metric: 2
    },
    penjelasanVerifikasi:
      'Setelah 10.10.10.0/30 diiklankan ke Area 0, R1 membentuk adjacency FULL dengan R2 dan otomatis mempelajari jaringan 192.168.20.0/24 (kode O, AD 110, Cost 2).'
  }
];
