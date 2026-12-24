'use client';

import { useActionState } from 'react';
import { MapPin, Save, Trash2 } from 'lucide-react';
import { deleteAddressAction, logoutAction, saveAddressAction, updateProfileAction } from '@/actions/auth';
import { JORDAN_CITIES } from '@/lib/format';

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string } }) {
  const [state, action, pending] = useActionState(updateProfileAction, {});
  return (
    <form action={action} className="card-surface space-y-4 p-6">
      <h2 className="font-serif text-xl font-bold text-ink">البيانات الشخصية</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="p-name" className="field-label">الاسم الكامل</label>
          <input id="p-name" name="name" defaultValue={user.name} required className="field-input" />
        </div>
        <div>
          <label htmlFor="p-email" className="field-label">البريد الإلكتروني</label>
          <input id="p-email" defaultValue={user.email} disabled className="field-input bg-paper-warm text-ink-muted" />
        </div>
      </div>
      <div>
        <label htmlFor="p-phone" className="field-label">رقم الهاتف</label>
        <input id="p-phone" name="phone" defaultValue={user.phone} dir="ltr" required className="field-input text-left" />
      </div>
      <div>
        <label htmlFor="p-newpass" className="field-label">كلمة مرور جديدة (اختياري)</label>
        <input id="p-newpass" name="new_password" type="password" minLength={8} className="field-input" placeholder="اتركه فارغاً للإبقاء على الحالية" />
      </div>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="text-sm text-emerald-800">{state.success}</p>}
      <button type="submit" disabled={pending} className="btn-primary"><Save className="h-4 w-4" /> حفظ التغييرات</button>
    </form>
  );
}

export function AddressesSection({ addresses }: {
  addresses: Array<{ id: number; label: string; full_name: string; phone: string; city: string; area: string; details: string }>;
}) {
  const [state, action, pending] = useActionState(saveAddressAction, {});
  return (
    <div className="space-y-5">
      <form action={action} className="card-surface space-y-4 p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-ink"><MapPin className="h-5 w-5 text-amber" /> عناوين التوصيل</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="a-label" className="field-label">اسم العنوان</label>
            <input id="a-label" name="label" defaultValue="المنزل" className="field-input" />
          </div>
          <div>
            <label htmlFor="a-name" className="field-label">اسم المستلم</label>
            <input id="a-name" name="full_name" required className="field-input" />
          </div>
          <div>
            <label htmlFor="a-phone" className="field-label">الهاتف</label>
            <input id="a-phone" name="phone" required dir="ltr" className="field-input text-left" />
          </div>
          <div>
            <label htmlFor="a-city" className="field-label">المحافظة</label>
            <select id="a-city" name="city" required defaultValue="" className="field-input">
              <option value="" disabled>اختر المحافظة</option>
              {JORDAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="a-area" className="field-label">المنطقة / الحي</label>
            <input id="a-area" name="area" required className="field-input" />
          </div>
          <div>
            <label htmlFor="a-details" className="field-label">تفاصيل العنوان</label>
            <input id="a-details" name="details" required className="field-input" />
          </div>
        </div>
        {state.error && <p className="text-sm text-red-700">{state.error}</p>}
        {state.success && <p className="text-sm text-emerald-800">{state.success}</p>}
        <button type="submit" disabled={pending} className="btn-outline">إضافة عنوان</button>
      </form>

      {addresses.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((a) => (
            <div key={a.id} className="card-surface flex items-start justify-between gap-3 p-4">
              <div className="text-sm">
                <p className="font-bold text-ink">{a.label} — {a.city}، {a.area}</p>
                <p className="mt-1 text-xs text-ink-muted">{a.full_name} · <span dir="ltr">{a.phone}</span></p>
                <p className="mt-1 text-xs text-ink-muted">{a.details}</p>
              </div>
              <form action={deleteAddressAction.bind(null, a.id)}>
                <button type="submit" className="rounded-lg p-2 text-red-700/80 hover:bg-red-50" aria-label="حذف العنوان">
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="text-xs font-semibold text-red-700 hover:underline">تسجيل الخروج</button>
    </form>
  );
}
