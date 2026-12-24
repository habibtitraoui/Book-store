import { requireRole } from '@/lib/auth';
import { getCategories } from '@/lib/queries';
import { CategoryManager } from '@/components/admin/CategoryManager';

export default async function AdminCategoriesPage() {
  await requireRole('ADMIN');
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">تنظيم الكتالوج</p>
        <h1 className="font-serif text-3xl font-bold text-ink">إدارة التصنيفات</h1>
      </div>
      <CategoryManager categories={await getCategories()} />
    </div>
  );
}
