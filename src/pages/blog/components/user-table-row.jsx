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

// import { UserQuickEditForm } from './user-quick-edit-form';

// ----------------------------------------------------------------------

export function UserTableRow({ row, selected, onEditRow, onSelectRow, onDeleteRow, inactiveConfirm, inactiveLoading , onOpenStatusDialog}) {
  // const confirm = useBoolean();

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
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.category}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.author}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.date}</TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.readTime}</TableCell>

        <TableCell>
          <Label
            variant="soft"
            color={
              (row.status === 'active' && 'success') ||
              (row.status === 'inactive' && 'error') ||
              'default'
            }
          >
            {row.status}
          </Label>
        </TableCell>

        <TableCell>
          <Stack direction="row" alignItems="center">
            {/* <Tooltip title="Quick Edit" placement="top" arrow>
              <IconButton
                color={quickEdit.value ? 'inherit' : 'default'}
                onClick={quickEdit.onTrue}
              >
                <Iconify icon="solar:pen-bold" />
              </IconButton>
            </Tooltip> */}

            <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>
        </TableCell>
      </TableRow>

      {/* <UserQuickEditForm currentUser={row} open={quickEdit.value} onClose={quickEdit.onFalse} /> */}

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{ arrow: { placement: 'right-top' } }}
      >
        <MenuList>
          {row.status === 'active' && (
            <MenuItem
            onClick={() => {
              onOpenStatusDialog();
              popover.onClose();
            }}
            sx={{ color: 'error.main' }}
            >
            <Iconify icon="solar:trash-bin-trash-bold" />
              Inactive
            </MenuItem>
          )}
          {row.status === 'inactive' && (
          <MenuItem
            onClick={() => {
              onOpenStatusDialog();
              popover.onClose();
            }}
            sx={{ color: row.status === 'active' ? 'error.main' : 'primary.main' }}
          >
            <Iconify icon={row.status === 'active' ?  "solar:trash-bin-trash-bold" : "mdi:eye"} />
            Active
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
        title={row.status === 'active' ? "Inactive Blog" : "Active Blog"}
        content={row.status === 'active' ? "Are you sure want to inactive this blog?" : "Are you sure want to active this blog?"}
        action={
          <Button disabled={inactiveLoading} loadingIndicator="Loading…" variant="contained" color={row.status === 'active' ? "error" : "primary"} onClick={onDeleteRow}>
            {row.status === 'active' ? "Inactive" : "Active"}
          </Button>
        }
      />
    </>
  );
}
