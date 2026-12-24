import { prisma } from './prisma';

export type SiteSettings = {
  store_name: string;
  store_tagline: string;
  store_description: string;
  announcement: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  social_instagram: string;
  social_facebook: string;
  social_x: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta: string;
  shipping_fee_fils: number;
  free_shipping_threshold_fils: number;
  payment_cod: boolean;
  payment_bank: boolean;
  payment_gateway: boolean;
  bank_name: string;
  bank_iban: string;
  seo_title: string;
  seo_description: string;
};

const DEFAULTS: SiteSettings = {
  store_name: 'مكتبة الأفق',
  store_tagline: 'حيث يلتقي الكتاب بالمعرفة',
  store_description: '',
  announcement: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  hours: '',
  social_instagram: '',
  social_facebook: '',
  social_x: '',
  hero_title: 'اكتشف كتاباً يفتح لك العالم',
  hero_subtitle: '',
  hero_cta: 'تصفّح الكتب',
  shipping_fee_fils: 2500,
  free_shipping_threshold_fils: 35000,
  payment_cod: true,
  payment_bank: false,
  payment_gateway: false,
  bank_name: '',
  bank_iban: '',
  seo_title: 'مكتبة الأفق',
  seo_description: '',
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany();
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const r of rows) {
    try {
      out[r.key] = JSON.parse(r.value);
    } catch {
      out[r.key] = r.value;
    }
  }
  return out as unknown as SiteSettings;
}

export async function saveSettings(patch: Partial<SiteSettings>) {
  await prisma.$transaction(
    Object.entries(patch).map(([key, value]) => {
      const v = JSON.stringify(value);
      return prisma.siteSetting.upsert({
        where: { key },
        update: { value: v },
        create: { key, value: v },
      });
    }),
  );
}
