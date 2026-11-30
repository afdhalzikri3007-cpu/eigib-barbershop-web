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
