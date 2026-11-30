import { getDepartmentBySlug, getDepartmentSlug } from './departmentSlugs';

const EXPANDED_PARAM = 'expanded';
const SEPARATOR = ',';

/** Returns a Set of Russian department names that should be expanded. */
export const parseExpandedDepartments = (searchParams: URLSearchParams): Set<string> => {
  const raw = searchParams.get(EXPANDED_PARAM);
  if (!raw) {
    return new Set();
  }

  const departments = new Set<string>();
  for (const part of raw.split(SEPARATOR)) {
    const slug = part.trim();
    if (!slug) continue;
    const department = getDepartmentBySlug(slug);
    if (department) {
      departments.add(department);
    }
  }
  return departments;
};

/** Writes expanded department names into Latin query slugs. */
export const buildExpandedSearchParams = (
  current: URLSearchParams,
  expandedDepartments: Set<string>,
): URLSearchParams => {
  const next = new URLSearchParams(current);
  const slugs = [...expandedDepartments].map((department) => getDepartmentSlug(department)).filter(Boolean);

  if (slugs.length === 0) {
    next.delete(EXPANDED_PARAM);
  } else {
    next.set(EXPANDED_PARAM, slugs.join(SEPARATOR));
  }

  return next;
};
