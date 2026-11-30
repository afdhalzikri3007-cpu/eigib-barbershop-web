import { prisma } from "@/lib/prisma";

export interface BlockedSlotItem {
  date: string; // YYYY-MM-DD
  timeSlot: string; // "ALL" atau "HH:mm"
  reason?: string;
}

export interface ShopSettingDTO {
  id: number;
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string[];
  blocked_slots: BlockedSlotItem[];
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  qris_image_url: string | null;
  updated_at: Date;
}

function safeParseJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function toShopSettingDTO(row: {
  id: number;
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string;
  blocked_slots: string;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  qris_image_url: string | null;
  updated_at: Date;
}): ShopSettingDTO {
  return {
    id: row.id,
    is_open: row.is_open,
    announcement_message: row.announcement_message,
    open_time: row.open_time,
    close_time: row.close_time,
    break_slots: safeParseJsonArray<string>(row.break_slots, ["12:00", "15:00", "18:00"]),
    blocked_slots: safeParseJsonArray<BlockedSlotItem>(row.blocked_slots, []),
    bank_name: row.bank_name,
    bank_account_number: row.bank_account_number,
    bank_account_holder: row.bank_account_holder,
    qris_image_url: row.qris_image_url,
    updated_at: row.updated_at,
  };
}

export async function getOrInitShopSetting(): Promise<ShopSettingDTO> {
  const existing = await prisma.shopSetting.findUnique({ where: { id: 1 } });
  if (existing) {
    return toShopSettingDTO(existing);
  }
  const created = await prisma.shopSetting.create({
    data: {
      id: 1,
      is_open: true,
      open_time: "10:00",
      close_time: "21:00",
      break_slots: JSON.stringify(["12:00", "15:00", "18:00"]),
      blocked_slots: JSON.stringify([]),
    },
  });
  return toShopSettingDTO(created);
}

export async function updateShopSetting(input: {
  is_open?: boolean;
  announcement_message?: string | null;
  open_time?: string;
  close_time?: string;
  break_slots?: string[];
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  qris_image_url?: string | null;
}): Promise<ShopSettingDTO> {
  await getOrInitShopSetting();
  const updated = await prisma.shopSetting.update({
    where: { id: 1 },
    data: {
      ...(input.is_open !== undefined ? { is_open: input.is_open } : {}),
      ...(input.announcement_message !== undefined
        ? { announcement_message: input.announcement_message }
        : {}),
      ...(input.open_time !== undefined ? { open_time: input.open_time } : {}),
      ...(input.close_time !== undefined ? { close_time: input.close_time } : {}),
      ...(input.break_slots !== undefined
        ? { break_slots: JSON.stringify(input.break_slots) }
        : {}),
      ...(input.bank_name !== undefined ? { bank_name: input.bank_name } : {}),
      ...(input.bank_account_number !== undefined
        ? { bank_account_number: input.bank_account_number }
        : {}),
      ...(input.bank_account_holder !== undefined
        ? { bank_account_holder: input.bank_account_holder }
        : {}),
      ...(input.qris_image_url !== undefined
        ? { qris_image_url: input.qris_image_url }
        : {}),
    },
  });
  return toShopSettingDTO(updated);
}

export async function toggleSlotBlock(input: {
  date: string;
  time_slot: string;
  blocked: boolean;
  reason?: string;
}): Promise<ShopSettingDTO> {
  const setting = await getOrInitShopSetting();
  const filtered = setting.blocked_slots.filter(
    (item) => !(item.date === input.date && item.timeSlot === input.time_slot)
  );

  if (input.blocked) {
    filtered.push({
      date: input.date,
      timeSlot: input.time_slot,
      ...(input.reason ? { reason: input.reason } : {}),
    });
  }

  const updated = await prisma.shopSetting.update({
    where: { id: 1 },
    data: {
      blocked_slots: JSON.stringify(filtered),
    },
  });
  return toShopSettingDTO(updated);
}
