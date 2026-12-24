'use client';

import { useActionState } from 'react';
import { updateOrderNotesAction, updateOrderStatusAction, updatePaymentStatusAction } from '@/actions/admin';
import { ORDER_STATUS } from '@/lib/format';
import { FormFeedback } from './FormFeedback';

export function OrderStatusForm({ orderId, status }: { orderId: number; status: string }) {
  const [state, action, pending] = useActionState(updateOrderStatusAction, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="order_id" value={orderId} />
      <label className="field-label">تحديث حالة الطلب</label>
      <div className="flex gap-2">
        <select name="status" defaultValue={status} className="field-input">
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button type="submit" disabled={pending} className="btn-primary shrink-0 !py-2 text-xs">حفظ</button>
      </div>
      <FormFeedback state={state} />
    </form>
  );
}

export function PaymentStatusForm({ orderId, status }: { orderId: number; status: string }) {
  const [state, action, pending] = useActionState(updatePaymentStatusAction, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="order_id" value={orderId} />
      <label className="field-label">حالة الدفع</label>
      <div className="flex gap-2">
        <select name="payment_status" defaultValue={status} className="field-input">
          <option value="UNPAID">غير مدفوع</option>
          <option value="PAID">مدفوع</option>
          <option value="REFUNDED">مسترجع</option>
        </select>
        <button type="submit" disabled={pending} className="btn-outline shrink-0 !py-2 text-xs">حفظ</button>
      </div>
      <FormFeedback state={state} />
    </form>
  );
}

export function OrderNotesForm({ orderId, notes }: { orderId: number; notes: string }) {
  const [state, action, pending] = useActionState(updateOrderNotesAction, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="order_id" value={orderId} />
      <label className="field-label">ملاحظات داخلية (لا تظهر للعميل)</label>
      <textarea name="internal_notes" rows={3} defaultValue={notes} className="field-input" />
      <FormFeedback state={state} />
      <button type="submit" disabled={pending} className="btn-outline !py-2 text-xs">حفظ الملاحظات</button>
    </form>
  );
}
