import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Popover from '@mui/material/Popover';

import { usePathname, useActiveLink } from 'src/routes/hooks';

import { NavItem } from './nav-item';
import { navClasses } from '../classes';
import { StyledSubheader } from '../styles';

// ----------------------------------------------------------------------

// Extracted component to avoid React Hook rules violation
function SubNavItem({ subChildItem }) {
  const active = useActiveLink(subChildItem.path);
  
  return (
    <NavItem
      key={subChildItem.title}
      item={subChildItem}
      active={active}
      className={navClasses.subItem}
    />
  );
}

// ----------------------------------------------------------------------

export function NavList({ item }) {
  const pathname = usePathname();

  const active = useActiveLink(item.path, !!item.children);

  const [openMenu, setOpenMenu] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    if (openMenu) {
      handleCloseMenu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleOpenMenu = () => {
    setOpenMenu(true);
  };

  const handleCloseMenu = () => {
    setOpenMenu(false);
  };

  if (item.children) {
    return (
      <>
        <NavItem
          ref={menuRef}
          item={item}
          active={active}
          open={openMenu}
          onClick={handleOpenMenu}
          className={navClasses.subItem}
        />

        <Popover
          disableScrollLock
          open={openMenu}
          anchorEl={menuRef.current}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{
            paper: {
              onMouseLeave: handleCloseMenu,
              sx: {
                width: 160,
                overflow: 'unset',
                mt: 1,
              },
            },
          }}
        >
          <Stack>
            {item.children.map((subItem) => {
              if (subItem.children) {
                return (
                  <SubItemWithChildren key={subItem.title} subItem={subItem} />
                );
              }

              return <SubItem key={subItem.title} subItem={subItem} />;
            })}
          </Stack>
        </Popover>
      </>
    );
  }

  return <NavItem item={item} active={active} />;
}

// Extracted components to avoid React Hook rules violation
function SubItem({ subItem }) {
  const active = useActiveLink(subItem.path, !!subItem.children);
  
  return (
    <NavItem
      item={subItem}
      active={active}
      className={navClasses.subItem}
    />
  );
}

function SubItemWithChildren({ subItem }) {
  return (
    <Box className={navClasses.subMenu}>
      <StyledSubheader disableSticky>{subItem.subheader}</StyledSubheader>

      {subItem.children.map((subChildItem) => (
        <SubNavItem key={subChildItem.title} subChildItem={subChildItem} />
      ))}
    </Box>
  );
} 