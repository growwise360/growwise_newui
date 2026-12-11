import { MenuItem, SubmenuItem, VariantStyles } from './types';
import {
  VARIANT_STYLES,
  ROUTE_PATH_PATTERNS_HIDE_CART,
  FALLBACK_MENU_ITEMS,
  MATH_GRADE_BAND_NAV_ITEMS,
  ENGLISH_SUBMENU_NAV_ITEMS,
} from './constants';
import { MATH_COURSE_PATHS } from '@/lib/math-course-paths';
import { ENABLED_LOCALES } from '@/i18n/localeConfig';
import { publicPath, pathWithoutLocalePrefix } from '@/lib/publicPath';
import { isRoboticsCampSeoPath } from '@/lib/camps/camp-seo-landing-slugs';

/** True when the current path is one where the header cart should not be shown. */
export function isCartHiddenOnPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return ROUTE_PATH_PATTERNS_HIDE_CART.some((pattern) => pathname.includes(pattern));
}

export function createLocaleUrl(path: string, locale: string): string {
  // Keep external/absolute URLs intact (including protocol-relative URLs).
  if (!path) return publicPath('/', locale);
  const trimmed = path.trim();
  if (
    /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed) || // http(s)://, etc.
    trimmed.startsWith('//') || // protocol-relative
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }

  let normalized = trimmed;
  if (normalized.startsWith('#') || normalized.startsWith('?')) {
    normalized = `/${normalized}`;
  }
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;

  const localePattern =
    ENABLED_LOCALES.length > 0 ? ENABLED_LOCALES.join('|') : 'en';
  normalized = normalized.replace(new RegExp(`^/(?:${localePattern})(?=/|$)`), '');
  if (normalized === '') normalized = '/';

  return publicPath(normalized === '/' ? '/' : normalized, locale);
}

export function getVariant(variant?: string): VariantStyles {
  return VARIANT_STYLES[(variant as keyof typeof VARIANT_STYLES) || 'blue'] || VARIANT_STYLES.blue;
}

export function isSubmenuItemPathActive(
  item: SubmenuItem,
  pathname: string | null,
  locale: string,
): boolean {
  const itemUrl = pathWithoutLocalePrefix(createLocaleUrl(item.href, locale));
  const currentPath = pathname ? pathWithoutLocalePrefix(pathname) : null;
  if (item.href !== '#' && currentPath?.startsWith(itemUrl)) {
    return true;
  }
  if (item.hasSubmenu && item.submenuItems?.length) {
    return item.submenuItems.some((nested) => isSubmenuItemPathActive(nested, pathname, locale));
  }
  return false;
}

export function isDropdownItemPathActive(
  dropdownItem: {
    href: string;
    hasSubmenu?: boolean;
    submenuItems?: SubmenuItem[];
  },
  pathname: string | null,
  locale: string,
): boolean {
  const currentPath = pathname ? pathWithoutLocalePrefix(pathname) : null;
  if (currentPath?.startsWith(pathWithoutLocalePrefix(createLocaleUrl(dropdownItem.href, locale)))) {
    return true;
  }
  if (dropdownItem.submenuItems?.length) {
    return dropdownItem.submenuItems.some((sub) => isSubmenuItemPathActive(sub, pathname, locale));
  }
  return false;
}

export function isMenuItemActive(item: MenuItem, pathname: string | null, locale: string): boolean {
  if (item.key === 'home') {
    return false;
  }
  if (item.type === 'dropdown' && item.dropdown) {
    return item.dropdown.items.some((dropdownItem) =>
      isDropdownItemPathActive(dropdownItem, pathname, locale)
    );
  }
  return pathname !== null && pathWithoutLocalePrefix(pathname) === pathWithoutLocalePrefix(createLocaleUrl(item.href, locale));
}

export function getVisibleMenuItems(menuItems: MenuItem[]): MenuItem[] {
  return menuItems.filter((item) => item.visible !== false);
}

/** Ensure Academic → Math always has hub href + grade-band flyout (stale API payloads). */
export function normalizeAcademicMathNav(menuItems: MenuItem[]): MenuItem[] {
  return menuItems.map((item) => {
    if (item.key !== 'academic' || !item.dropdown?.items) {
      return item;
    }

    const items = item.dropdown.items.map((dropdownItem) => {
      if (dropdownItem.key === 'math') {
        return {
          ...dropdownItem,
          href: dropdownItem.href?.trim() || MATH_COURSE_PATHS.hub,
          hasSubmenu: true,
          submenuItems:
            dropdownItem.submenuItems?.length && dropdownItem.submenuItems.length > 0
              ? dropdownItem.submenuItems
              : MATH_GRADE_BAND_NAV_ITEMS,
        };
      }

      if (dropdownItem.key === 'english') {
        return {
          ...dropdownItem,
          href: dropdownItem.href?.trim() || MATH_COURSE_PATHS.english,
          hasSubmenu: true,
          submenuItems:
            dropdownItem.submenuItems?.length && dropdownItem.submenuItems.length > 0
              ? dropdownItem.submenuItems
              : ENGLISH_SUBMENU_NAV_ITEMS,
        };
      }

      return dropdownItem;
    });

    return {
      ...item,
      dropdown: {
        ...item.dropdown,
        items,
      },
    };
  });
}

export function getVisibleDropdownItems<T extends { visible?: boolean }>(dropdownItems: readonly T[]): T[] {
  return dropdownItems.filter((item) => item.visible !== false);
}

/** Robotics SEO landing once shipped with a stale header API — restore Camps dropdown parity. */
export function mergeRoboticsCampNavMenu(menuItems: MenuItem[], pathname: string | null): MenuItem[] {
  if (!isRoboticsCampSeoPath(pathname)) return menuItems;

  const fallbackCamps = FALLBACK_MENU_ITEMS.find((item) => item.key === 'camps');
  const fallbackAcademic = fallbackCamps?.dropdown?.items.find(
    (item) => item.key === 'academicSummerPrograms',
  );
  if (!fallbackAcademic) return menuItems;

  return menuItems.map((item) => {
    if (item.key !== 'camps' || !item.dropdown?.items) return item;

    const items = item.dropdown.items;
    const hasAcademic = items.some(
      (entry) => entry.key === 'academicSummerPrograms' && entry.visible !== false,
    );
    if (hasAcademic) return item;

    const summerIdx = items.findIndex((entry) => entry.key === 'summerCamp');
    const insertAt = summerIdx >= 0 ? summerIdx + 1 : items.length;
    const nextItems = [...items];
    nextItems.splice(insertAt, 0, fallbackAcademic);

    return {
      ...item,
      dropdown: {
        ...item.dropdown,
        items: nextItems,
      },
    };
  });
}
