import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import GlobalStyles from '@mui/material/GlobalStyles';

import { layoutClasses } from '../classes';

// ----------------------------------------------------------------------

const StyledRoot = styled(Box)(({ theme }) => ({
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column',
  backgroundColor: theme.vars.palette.background.default,
}));

// ----------------------------------------------------------------------

export function LayoutSection({
  sx,
  cssVars,
  children,
  footerSection,
  headerSection,
  sidebarSection,
}) {
  const inputGlobalStyles = (
    <GlobalStyles
      styles={{
        body: {
          '--layout-nav-zIndex': 1101,
          '--layout-nav-mobile-width': '320px',
          '--layout-header-blur': '8px',
          '--layout-header-zIndex': 1100,
          '--layout-header-mobile-height': '64px',
          '--layout-header-desktop-height': '72px',
          ...cssVars,
        },
      }}
    />
  );

  const hasSidebar = !!sidebarSection;

  return (
    <>
      {inputGlobalStyles}

      <StyledRoot
        className={layoutClasses.root}
        sx={{
          ...cssVars,
          ...sx,
        }}
      >
        {/* -- Header -- */}
        {headerSection}

        {/* -- Content -- */}
        <Box
          component="main"
          className={hasSidebar ? layoutClasses.hasSidebar : ''}
          sx={{
            flex: 1,
            display: 'flex',
            position: 'relative',
          }}
        >
          {/* -- Sidebar -- */}
          {sidebarSection}

          {/* -- Content -- */}
          {children}
        </Box>

        {/* -- Footer -- */}
        {footerSection}
      </StyledRoot>
    </>
  );
}
