import { cloneElement, useMemo } from 'react';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

export function useNavItem({
  path,
  icon,
  info,
  depth,
  render,
  hasChild,
  externalLink,
  enabledRootRedirect,
}) {
  const rootItem = depth === 1;

  const subItem = !rootItem;

  const subDeepItem = Number(depth) > 2;

  const linkProps = externalLink
    ? { href: path, target: '_blank', rel: 'noopener' }
    : { component: RouterLink, href: path };

  const baseProps = hasChild && !enabledRootRedirect ? { component: 'div' } : linkProps;

  /**
   * Render @icon
   */
  let renderIcon = null;

  if (icon && render?.navIcon && typeof icon === 'string') {
    renderIcon = render?.navIcon[icon];
  } else {
    renderIcon = icon;
  }

  /**
   * Render @info
   */
  let renderInfo = null;

  if (info && render?.navInfo && Array.isArray(info)) {
    const [key, value] = info;
    const element = render.navInfo(value)[key];

    renderInfo = element ? cloneElement(element) : null;
  } else {
    renderInfo = info;
  }

  return {
    subItem,
    rootItem,
    subDeepItem,
    baseProps,
    renderIcon,
    renderInfo,
  };
}

// ----------------------------------------------------------------------

export function useNavData(data, config = {}) {
  const { currentRole } = config;

  const items = useMemo(
    () =>
      data?.filter((item) => {
        // Filter by role
        if (item.roles && item.roles.length > 0) {
          return item.roles.includes(currentRole);
        }

        return true;
      }) || [],
    [currentRole, data]
  );

  return { items };
}
