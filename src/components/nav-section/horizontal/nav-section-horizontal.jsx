import Stack from '@mui/material/Stack';

import { NavList } from './nav-list';
import { navClasses } from '../classes';

// ----------------------------------------------------------------------

export function NavSectionHorizontal({ data, config, sx, ...other }) {
  const items = data || [];

  return (
    <Stack
      component="nav"
      className={navClasses.root}
      direction="row"
      spacing={1}
      sx={{
        mx: 'auto',
        ...sx,
      }}
      {...other}
    >
      {items.map((item) => (
        <NavList key={item.title} item={item} />
      ))}
    </Stack>
  );
} 