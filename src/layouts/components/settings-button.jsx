import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

export function SettingsButton({ sx, ...other }) {
  const theme = useTheme();

  const settings = useSettingsContext();

  return (
    <IconButton
      onClick={settings.onToggleDrawer}
      sx={{
        borderRadius: 1,
        color: theme.vars.palette.text.primary,
        ...sx,
      }}
      {...other}
    >
      <Iconify icon="solar:settings-bold-duotone" />
    </IconButton>
  );
} 