import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';

// ----------------------------------------------------------------------

export function HeaderSection({
  slots = {},
  cssVars,
  sx,
  slotProps = {},
  disableElevation,
  layoutQuery = 'md',
}) {
  return (
    <AppBar
      component="header"
      position="static"
      elevation={disableElevation ? 0 : undefined}
      sx={{
        ...cssVars,
        transition: (theme) =>
          theme.transitions.create(['height', 'box-shadow'], {
            easing: theme.transitions.easing.easeInOut,
            duration: theme.transitions.duration.shorter,
          }),
        ...sx,
      }}
    >
      {slots.topArea}

      <Container sx={{ height: 1, ...slotProps.container?.sx }} maxWidth={slotProps.container?.maxWidth}>
        <Toolbar
          disableGutters
          sx={{
            height: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            ...slotProps.toolbar?.sx,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', ...slotProps.leftArea?.sx }}>
            {slots.leftArea}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', ...slotProps.rightArea?.sx }}>
            {slots.rightArea}
          </Box>
        </Toolbar>
      </Container>

      {slots.bottomArea}
    </AppBar>
  );
} 