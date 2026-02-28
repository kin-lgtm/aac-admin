import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { usePopover, CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

export function ProjectTableRow({ row, selected, onEditRow, onSelectRow, onDeleteRow, inactiveConfirm, inactiveLoading , onOpenStatusDialog}) {
  const popover = usePopover();

  return (
    <>
      <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1}>

        <TableCell>
          <Stack spacing={2} direction="row" alignItems="center">
            <Avatar alt={row.title} src={row.image} variant="rounded" sx={{ width: 64, height: 64 }} />
          </Stack>
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.title}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.location}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.country}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.crop}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.date}</TableCell>

        <TableCell>
          <Label
            variant="soft"
            color={
              (row.status === 'ongoing' && 'info') ||
              (row.status === 'completed' && 'success') ||
              (row.status === 'planned' && 'warning') ||
              'default'
            }
          >
            {row.status}
          </Label>
        </TableCell>

        <TableCell>
          <Stack direction="row" alignItems="center">
            <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>
        </TableCell>
      </TableRow>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuList>
          {row.status === 'ongoing' && (
            <MenuItem
            onClick={() => {
              onOpenStatusDialog();
              popover.onClose();
            }}
            sx={{ color: 'error.main' }}
            >
            <Iconify icon="solar:trash-bin-trash-bold" />
              Mark as Completed
            </MenuItem>
          )}
          {row.status === 'completed' && (
          <MenuItem
            onClick={() => {
              onOpenStatusDialog();
              popover.onClose();
            }}
            sx={{ color: 'primary.main' }}
          >
            <Iconify icon="mdi:restart" />
            Mark as Ongoing
          </MenuItem>
          )}

          <MenuItem
            onClick={() => {
              onEditRow();
              popover.onClose();
            }}
          >
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </MenuList>
      </CustomPopover>

      <ConfirmDialog
        open={inactiveConfirm.value}
        onClose={inactiveConfirm.onFalse}
        title={row.status === 'ongoing' ? "Complete Project" : "Reactivate Project"}
        content={row.status === 'ongoing' ? "Mark this project as completed?" : "Mark this project as ongoing?"}
        action={
          <Button disabled={inactiveLoading} loadingIndicator="Loading…" variant="contained" color={row.status === 'ongoing' ? "success" : "primary"} onClick={onDeleteRow}>
            {row.status === 'ongoing' ? "Complete" : "Reactivate"}
          </Button>
        }
      />
    </>
  );
}
