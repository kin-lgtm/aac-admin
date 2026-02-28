import { useCallback } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { useAuthContext } from 'src/auth/hooks';
import { signOut } from 'src/auth/context/firebase';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function SignOutButton({ onClose, compact = false, sx, ...other }) {
  const router = useRouter();

  const { checkUserSession } = useAuthContext();

  const handleLogout = useCallback(async () => {
    try {
      await signOut();
      await checkUserSession?.();

      onClose?.();
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  }, [checkUserSession, onClose, router]);

  if (compact) {
    return (
      <IconButton 
        onClick={handleLogout} 
        color="error" 
        sx={{ 
          width: 40, 
          height: 40, 
          borderRadius: 1,
          mx: 'auto',
          mb: 2,
          ...sx 
        }}
        {...other}
      >
        <Iconify icon="solar:logout-3-bold" width={24} />
      </IconButton>
    );
  }

  return (
    <Button 
      fullWidth 
      variant="text" 
      color="error" 
      onClick={handleLogout} 
      sx={{ 
        justifyContent: 'flex-start',
        px: 2.5,
        py: 1.25,
        mb: 2,
        ...sx 
      }}
      {...other}
    >
      <Iconify icon="solar:logout-3-bold" width={24} sx={{ mr: 2 }} />
      <Typography variant="subtitle2">Logout</Typography>
    </Button>
  );
}
