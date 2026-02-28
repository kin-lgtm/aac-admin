import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Tooltip from '@mui/material/Tooltip';
import ListItemText from '@mui/material/ListItemText';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { navClasses } from '../classes';
import { StyledItem } from '../styles';

// ----------------------------------------------------------------------

export const NavItem = forwardRef(
  ({ item, open, active, className, onClick, ...other }, ref) => {
    const renderContent = (
      <StyledItem
        ref={ref}
        disableGutters
        className={navClasses.item}
        onClick={onClick}
        sx={{
          ...(active && {
            color: 'var(--nav-item-root-active-color)',
          }),
          ...(open && {
            color: 'var(--nav-item-root-open-color)',
          }),
        }}
        {...other}
      >
        {item.icon && (
          <Box component="span" className={navClasses.icon}>
            <Iconify width={24} icon={item.icon} />
          </Box>
        )}

        <ListItemText
          primary={item.title}
          primaryTypographyProps={{
            noWrap: true,
            fontSize: 13,
            textTransform: 'capitalize',
            fontWeight: active ? 'fontWeightBold' : 'fontWeightMedium',
          }}
        />

        {item.children && (
          <Iconify
            width={16}
            icon={open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
            className={navClasses.arrow}
          />
        )}
      </StyledItem>
    );

    const renderItem = () => {
      // External link
      if (item.path.includes('http')) {
        return (
          <Link href={item.path} target="_blank" rel="noopener" underline="none">
            {renderContent}
          </Link>
        );
      }

      // Has children
      if (item.children) {
        return renderContent;
      }

      // Default
      return (
        <Link component={RouterLink} href={item.path} underline="none">
          {renderContent}
        </Link>
      );
    };

    return item.disabled ? (
      <Tooltip title="Coming Soon">
        <Box
          className={className}
          sx={{
            cursor: 'default',
            '& .MuiButtonBase-root': {
              color: 'text.disabled',
            },
          }}
        >
          {renderContent}
        </Box>
      </Tooltip>
    ) : (
      renderItem()
    );
  }
); 