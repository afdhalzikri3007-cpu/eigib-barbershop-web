import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Default ShopSetting (id = 1)
  await prisma.shopSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      is_open: true,
      announcement_message: null,
      open_time: "10:00",
      close_time: "21:00",
      break_slots: JSON.stringify(["12:00", "15:00", "18:00"]),
      blocked_slots: JSON.stringify([]),
      bank_name: "BCA / Bank Nagari (Atur di Pengaturan Owner)",
      bank_account_number: "0000000000",
      bank_account_holder: "Khibran Hawari (Eigib Barbershop)",
      qris_image_url: null,
    },
  });

  // 2. Akun Owner Default
  const ownerPasswordHash = await bcrypt.hash("OwnerEigib2026!", 10);
  await prisma.user.upsert({
    where: { email: "owner@eigibbarbershop.com" },
    update: {},
    create: {
      name: "Khibran Hawari",
      username: "owner",
      email: "owner@eigibbarbershop.com",
      phone: "082175066596",
      password_hash: ownerPasswordHash,
      role: Role.OWNER,
    },
  });

  // 2b. Akun Customer Demo Default
  const customerPasswordHash = await bcrypt.hash("CustomerEigib2026!", 10);
  await prisma.user.upsert({
    where: { email: "customer@eigibbarbershop.com" },
    update: {},
    create: {
      name: "Pelanggan Demo",
      username: "pelanggandemo",
      email: "customer@eigibbarbershop.com",
      phone: "081234567890",
      password_hash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  // 3. Master Layanan (Sesuai Daftar Harga Eigib Barbershop)
  const existingServicesCount = await prisma.service.count();
  if (existingServicesCount === 0) {
    await prisma.service.createMany({
      data: [
        {
          name: "Cukur Rambut",
          description: "Potong rambut dewasa rapi sesuai model pilihan pelanggan.",
          price: 35000,
          duration_minutes: 60,
          is_active: true,
        },
        {
          name: "Cukur Rambut (Anak² -12 Th)",
          description: "Potong rambut khusus anak usia di bawah 12 tahun.",
          price: 20000,
          duration_minutes: 60,
          is_active: true,
        },
        {
          name: "Cuci Rambut",
          description: "Cuci rambut bersih dan menyegarkan sebelum atau sesudah pangkas.",
          price: 5000,
          duration_minutes: 60,
          is_active: true,
        },
        {
          name: "Cat Rambut (Dark Blonde / Brown & Red)",
          description: "Pewarnaan rambut pilihan warna Dark Blonde, Brown, atau Red.",
          price: 45000,
          duration_minutes: 120,
          is_active: true,
        },
        {
          name: "Pelurusan (Smoothing)",
          description: "Perawatan pelurusan rambut agar lebih jatuh, rapi, dan lembut.",
          price: 60000,
          duration_minutes: 120,
          is_active: true,
        },
        {
          name: "Pengeritingan (Perming)",
          description: "Pembentukan tekstur ikal/keriting natural sesuai gaya yang diinginkan.",
          price: 60000,
          duration_minutes: 120,
          is_active: true,
        },
        {
          name: "Masker Rambut (Creambath)",
          description: "Perawatan nutrisi kulit kepala dan batang rambut agar sehat dan tidak kering.",
          price: 45000,
          duration_minutes: 120,
          is_active: true,
        },
        {
          name: "Masker Wajah (Sheet Mask)",
          description: "Perawatan penyegar dan pelembap kulit wajah.",
          price: 20000,
          duration_minutes: 60,
          is_active: true,
        },
        {
          name: "Pelemasan Rambut Jingkrak (Down Perm)",
          description: "Pelemasan area samping rambut yang kaku/mengembang agar lebih rapi.",
          price: 30000,
          duration_minutes: 120,
          is_active: true,
        },
      ],
    });
  }

  // 4. Draft Katalog Produk Hair Care (5 Kategori — dapat di-CRUD oleh Owner)
  const existingProductsCount = await prisma.product.count();
  if (existingProductsCount === 0) {
    await prisma.product.createMany({
      data: [
        {
          name: "Hair Powder Matte Volume",
          category: "Hair Powder",
          description: "Bedak penambah volume dan tekstur natural tanpa kilap berlebih.",
          price: 55000,
          stock: 10,
          image_url: null,
          is_active: true,
        },
        {
          name: "Hair Vitamin Serum",
          category: "Hair Serum",
          description: "Serum perawatan untuk melembutkan, menutrisi, dan melindungi rambut.",
          price: 65000,
          stock: 8,
          image_url: null,
          is_active: true,
        },
        {
          name: "Cool Menthol Hair Tonic",
          category: "Hair Tonic",
          description: "Tonik penyegar kulit kepala untuk membantu mengurangi kerontokan.",
          price: 50000,
          stock: 12,
          image_url: null,
          is_active: true,
        },
        {
          name: "Waterbased Hold Pomade",
          category: "Pomade",
          description: "Pomade berbasis air dengan daya rekat kuat dan mudah dibilas.",
          price: 75000,
          stock: 10,
          image_url: null,
          is_active: true,
        },
        {
          name: "Natural Finish Hair Clay",
          category: "Hair Clay",
          description: "Hair clay untuk tatanan rambut bertekstur dengan hasil matte alami.",
          price: 75000,
          stock: 6,
          image_url: null,
          is_active: true,
        },
      ],
    });
  }

  // 5. Draft Gallery Portofolio Potongan & Studio (dapat di-CRUD oleh Owner)
  const existingGalleryCount = await prisma.galleryItem.count();
  if (existingGalleryCount === 0) {
    const firstService = await prisma.service.findFirst({ orderBy: { id: "asc" } });
    const linkedServiceId = firstService?.id ?? null;

    await prisma.galleryItem.createMany({
      data: [
        {
          title: "Mid Skin Fade & Textured Crop",
          category: "Skin Fade",
          style_notes: "Gradasi samping #0.5 ke #2 dengan puncak bertekstur matte clay.",
          image_url: "/images/testimonial-1.jpg",
          before_image_url: "/images/hero-barber-hover.jpg",
          service_id: linkedServiceId,
          is_featured: true,
          is_active: true,
        },
        {
          title: "Side-Part Taper & Trim Beard",
          category: "Skin Fade",
          style_notes: "Garis belahan samping rapi dengan tapered neckline dan perapihan janggut.",
          image_url: "/images/testimonial-2.jpg",
          before_image_url: null,
          service_id: linkedServiceId,
          is_featured: true,
          is_active: true,
        },
        {
          title: "Korean Two-Block & Comma Hair",
          category: "Two-Block & Comma",
          style_notes: "Volume depan natural dibentuk ringan dengan hair powder matte.",
          image_url: "/images/testimonial-3.jpg",
          before_image_url: null,
          service_id: linkedServiceId,
          is_featured: true,
          is_active: true,
        },
        {
          title: "Classic Gentleman Scissor Cut",
          category: "Skin Fade",
          style_notes: "Full gunting presisi dengan hasil samping rapi dan finishing pomade.",
          image_url: "/images/testimonial-4.jpg",
          before_image_url: null,
          service_id: linkedServiceId,
          is_featured: false,
          is_active: true,
        },
        {
          title: "Precision Beard & Razor Detail",
          category: "Studio",
          style_notes: "Sesi cukur detail kursi tunggal di Kuranji, Padang bersama Khibran Hawari.",
          image_url: "/images/layanan-barber-monochrome.jpg",
          before_image_url: null,
          service_id: linkedServiceId,
          is_featured: true,
          is_active: true,
        },
        {
          title: "Dark Studio Profile Trim",
          category: "Studio",
          style_notes: "Sesi konsultasi gaya sebelum pencukuran agar proporsi wajah pas.",
          image_url: "/images/hero-barber-default.jpg",
          before_image_url: null,
          service_id: linkedServiceId,
          is_featured: false,
          is_active: true,
        },
      ],
    });
  }

  const existingTestimonialsCount = await prisma.testimonial.count();
  if (existingTestimonialsCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          author_name: "Rifqi Pratama",
          service_name: "Skin Fade + Beard",
          headline: "Transisi Fade-nya Super Bersih",
          quote:
            "Datang tanpa harus nunggu lama karena slot sudah terkunci via booking. Bagian samping skin fade rapi, detail hairline presisi, dan suasana kursinya tenang.",
          rating: 5,
          avatar_url: "/images/testimonial-1.jpg",
          is_approved: true,
          is_featured: true,
        },
        {
          author_name: "Arif Maulana",
          service_name: "Haircut Reguler",
          headline: "Konsultasi Gaya Sebelum Eksekusi",
          quote:
            "Khibran benar-benar memperhatikan bentuk kepala dan arah tumbuh rambut sebelum mulai menggunting. Hasilnya tahan rapi bahkan setelah dua minggu tumbuh.",
          rating: 5,
          avatar_url: "/images/testimonial-2.jpg",
          is_approved: true,
          is_featured: true,
        },
        {
          author_name: "Fajar Hidayat",
          service_name: "Beard Grooming",
          headline: "Pengalaman Cukur Paling Teratur",
          quote:
            "Sistem reservasi online langsung terhubung ke jadwal kursi tunggal. Tidak ada antrean menumpuk, handuk hangat dan grooming jenggot terasa sangat proper.",
          rating: 5,
          avatar_url: "/images/testimonial-3.jpg",
          is_approved: true,
          is_featured: true,
        },
        {
          author_name: "Bagas Wijaya",
          service_name: "Haircut + Hair Wash",
          headline: "Selesai Rapi Tanpa Drama",
          quote:
            "Lokasi nyaman di Kuranji, booking lewat HP cepat dan pembayaran QRIS langsung terkonfirmasi. Favorit baru untuk potong rambut rutin tiap bulan.",
          rating: 5,
          avatar_url: "/images/testimonial-4.jpg",
          is_approved: true,
          is_featured: true,
        },
      ],
    });
  }

  const existingFaqsCount = await prisma.faqItem.count();
  if (existingFaqsCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question:
            "Bagaimana jika saya memesan layanan 2 jam sebelum jam istirahat sholat?",
          answer:
            "Sistem tetap mengizinkan (misal Cat Rambut atau Smoothing mulai jam 11:00). Pengerjaan dijeda saat istirahat sholat Zuhur (12:00) dan langsung dilanjutkan pada slot aktif 13:00 tanpa bentrok dengan pelanggan lain.",
          sort_order: 1,
          is_active: true,
        },
        {
          question: "Apakah slot terakhir jam 21:00 bisa untuk semua layanan?",
          answer:
            "Bisa. Slot 21:00 adalah sesi terakhir yang bebas untuk layanan apa pun—pelanggan tetap dilayani hingga tuntas tanpa diburu-buru.",
          sort_order: 2,
          is_active: true,
        },
        {
          question:
            "Apakah produk hair care bisa dibeli online untuk dikirim kurir?",
          answer:
            "Tidak. Katalog produk hair care (pomade, clay, hair powder, tonic, vitamin) hanya dipesan sebagai tambahan sesi booking atau dibeli langsung di toko dan diserahkan di tempat setelah cukur.",
          sort_order: 3,
          is_active: true,
        },
        {
          question:
            "Berapa lama batas waktu upload bukti transfer & aturan reschedule?",
          answer:
            "Untuk metode Transfer/QRIS, batas unggah bukti pembayaran adalah 60 menit sebelum slot otomatis dibuka kembali. Pelanggan dapat reschedule mandiri minimal 1 jam sebelum jadwal kedatangan.",
          sort_order: 4,
          is_active: true,
        },
        {
          question: "Mengapa hanya ada 1 kursi dan wajib datang tepat waktu?",
          answer:
            "Eigib dikelola secara solo langsung oleh Khibran Hawari untuk menjaga konsistensi kualitas setiap potongan. Satu slot berarti satu kursi eksklusif khusus untuk Anda tanpa antrean fisik.",
          sort_order: 5,
          is_active: true,
        },
      ],
    });
  }

  console.log("Seed database Eigib Barbershop selesai.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
