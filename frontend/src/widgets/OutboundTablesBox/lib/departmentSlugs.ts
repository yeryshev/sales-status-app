const DEPARTMENT_SLUGS: Record<string, string> = {
  'Департамент продаж': 'sales-department',
  'Группа продаж 1': 'sales-group-1',
  'Группа продаж 2': 'sales-group-2',
  'Группа продаж 3': 'sales-group-3',
  'Направление поддержки продаж': 'sales-support',
  'Группа по развитию бизнеса новых продуктов': 'new-products',
  'Без группы': 'ungrouped',
};

const SLUG_TO_DEPARTMENT = Object.fromEntries(
  Object.entries(DEPARTMENT_SLUGS).map(([department, slug]) => [slug, department]),
) as Record<string, string>;

const fallbackSlug = (department: string): string =>
  department
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'unknown';

export const getDepartmentSlug = (department: string): string => {
  return DEPARTMENT_SLUGS[department] ?? fallbackSlug(department);
};

export const getDepartmentBySlug = (slug: string): string | undefined => {
  return SLUG_TO_DEPARTMENT[slug];
};
