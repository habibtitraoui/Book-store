'use client';

import { useActionState } from 'react';
import { Save } from 'lucide-react';
import { saveSettingsAction } from '@/actions/admin';
import type { SiteSettings } from '@/lib/settings';
import { FormFeedback } from './FormFeedback';

function num(fils: number) {
  return (fils / 1000).toFixed(3);
}

export function SettingsForm({ s }: { s: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, {});
  return (
    <form action={action} className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">تهيئة المنصة</p>
          <h1 className="font-serif text-3xl font-bold text-ink">إعدادات المكتبة</h1>
        </div>
        <button type="submit" disabled={pending} className="btn-accent"><Save className="h-4 w-4" /> {pending ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}</button>
      </div>
      <FormFeedback state={state} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface space-y-4 p-6">
          <h2 className="font-serif text-xl font-bold text-ink">الهوية والواجهة</h2>
          <div><label className="field-label">اسم المكتبة</label><input name="store_name" defaultValue={s.store_name} required className="field-input" /></div>
          <div><label className="field-label">الشعار النصّي (الرسالة)</label><input name="store_tagline" defaultValue={s.store_tagline} className="field-input" /></div>
          <div><label className="field-label">وصف المكتبة</label><textarea name="store_description" rows={3} defaultValue={s.store_description} className="field-input" /></div>
          <div><label className="field-label">شريط الإعلان العلوي</label><input name="announcement" defaultValue={s.announcement} className="field-input" /></div>
          <div><label className="field-label">عنوان الواجهة الرئيسية</label><input name="hero_title" defaultValue={s.hero_title} className="field-input" /></div>
          <div><label className="field-label">نص الواجهة الرئيسية</label><textarea name="hero_subtitle" rows={3} defaultValue={s.hero_subtitle} className="field-input" /></div>
          <div><label className="field-label">نص زر الواجهة</label><input name="hero_cta" defaultValue={s.hero_cta} className="field-input" /></div>
        </div>

        <div className="card-surface space-y-4 p-6">
          <h2 className="font-serif text-xl font-bold text-ink">بيانات التواصل</h2>
          <div><label className="field-label">الهاتف</label><input name="phone" dir="ltr" defaultValue={s.phone} className="field-input text-left" /></div>
          <div><label className="field-label">رقم واتساب (بالمفتاح الدولي دون +)</label><input name="whatsapp" dir="ltr" defaultValue={s.whatsapp} className="field-input text-left" /></div>
          <div><label className="field-label">البريد الإلكتروني</label><input name="email" dir="ltr" defaultValue={s.email} className="field-input text-left" /></div>
          <div><label className="field-label">العنوان الفعلي</label><input name="address" defaultValue={s.address} className="field-input" /></div>
          <div><label className="field-label">ساعات العمل</label><input name="hours" defaultValue={s.hours} className="field-input" /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="field-label">إنستغرام</label><input name="social_instagram" dir="ltr" defaultValue={s.social_instagram} className="field-input text-left" /></div>
            <div><label className="field-label">فيسبوك</label><input name="social_facebook" dir="ltr" defaultValue={s.social_facebook} className="field-input text-left" /></div>
            <div><label className="field-label">إكس</label><input name="social_x" dir="ltr" defaultValue={s.social_x} className="field-input text-left" /></div>
          </div>
        </div>

        <div className="card-surface space-y-4 p-6">
          <h2 className="font-serif text-xl font-bold text-ink">الشحن والدفع</h2>
          <p className="text-xs text-ink-muted">العملة: الدينار الأردني (JOD) · تُخزَّن المبالغ بالفلس لضمان الدقّة.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label">رسوم التوصيل (د.أ)</label><input name="shipping_fee" type="number" step="0.001" min="0" defaultValue={num(s.shipping_fee_fils)} className="field-input" /></div>
            <div><label className="field-label">حدّ الشحن المجاني (د.أ)</label><input name="free_shipping_threshold" type="number" step="0.001" min="0" defaultValue={num(s.free_shipping_threshold_fils)} className="field-input" /></div>
          </div>
          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="payment_cod" defaultChecked={s.payment_cod} className="h-4 w-4 accent-[#172E28]" /> تفعيل الدفع عند الاستلام (COD)</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="payment_bank" defaultChecked={s.payment_bank} className="h-4 w-4 accent-[#172E28]" /> تفعيل التحويل البنكي</label>
            <label className="flex items-center gap-2 text-sm text-ink-muted"><input type="checkbox" name="payment_gateway" defaultChecked={s.payment_gateway} className="h-4 w-4 accent-[#172E28]" /> بوابة دفع إلكتروني (للتفعيل بعد اختيار المزوّد في الأردن)</label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 border-t border-line pt-4">
            <div><label className="field-label">اسم البنك</label><input name="bank_name" defaultValue={s.bank_name} className="field-input" /></div>
            <div><label className="field-label">رقم الآيبان (IBAN)</label><input name="bank_iban" dir="ltr" defaultValue={s.bank_iban} className="field-input text-left" /></div>
          </div>
        </div>

        <div className="card-surface space-y-4 p-6">
          <h2 className="font-serif text-xl font-bold text-ink">تحسين محركات البحث (SEO)</h2>
          <div><label className="field-label">عنوان الصفحة الافتراضي</label><input name="seo_title" defaultValue={s.seo_title} className="field-input" /></div>
          <div><label className="field-label">الوصف الافتراضي</label><textarea name="seo_description" rows={4} defaultValue={s.seo_description} className="field-input" /></div>
        </div>
      </div>
      <button type="submit" disabled={pending} className="btn-accent w-full sm:w-auto"><Save className="h-4 w-4" /> حفظ جميع الإعدادات</button>
    </form>
  );
}
