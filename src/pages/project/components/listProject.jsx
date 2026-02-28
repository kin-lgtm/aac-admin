/* eslint-disable no-shadow */
import { useState, useEffect, useCallback} from 'react';
import { doc, updateDoc } from 'firebase/firestore';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';

import { varAlpha } from 'src/theme/styles';
import { DashboardContent } from 'src/layouts/dashboard';
import { FIRESTORE, getAllProjects } from 'src/lib/firebase';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  emptyRows,
  rowInPage,
  TableNoData,
  getComparator,
  TableEmptyRows,
  TableHeadCustom,
  TableSelectedAction,
  TablePaginationCustom,
} from 'src/components/table';

import { ProjectTableRow } from './project-table-row';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'planned', label: 'Planned' }
];

const TABLE_HEAD = [
  { id: 'image', label: 'Image' },
  { id: 'title', label: 'Title' },
  { id: 'location', label: 'Location' },
  { id: 'country', label: 'Country' },
  { id: 'crop', label: 'Crop' },
  { id: 'date', label: 'Date' },
  { id: 'status', label: 'Status' },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function ProjectListView() {
  const table = useTable();

  const router = useRouter();

  const statusConfirm = useBoolean();
  const [statusLoading, setStatusLoading] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState(null);

  const [tableData, setTableData] = useState([]);

  const filters = useSetState({ name: '', status: 'all' });

  const dataFiltered = applyFilter({
    inputData: tableData,
    comparator: getComparator(table.order, table.orderBy),
    filters: filters.state,
  });

  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);

  const canReset = !!filters.state.name || filters.state.status !== 'all';

  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  const handleStatusChange = useCallback(
    async () => {
      if (!selectedRowId) return;

      try {
        setStatusLoading(true);
        const row = tableData.find((r) => r.id === selectedRowId);
        if (!row) throw new Error('Row not found');

        const newStatus = row.status === 'ongoing' ? 'completed' : 'ongoing';

        const docRef = doc(FIRESTORE, 'projects', selectedRowId);
        await updateDoc(docRef, { status: newStatus });

        toast.success(`Marked as ${newStatus}!`);
        statusConfirm.onFalse();
        setStatusLoading(false);

        const updatedRows = tableData.map((r) =>
          r.id === selectedRowId ? { ...r, status: newStatus } : r
        );
        setTableData(updatedRows);
      } catch (error) {
        setStatusLoading(false);
        console.error('Failed to update status:', error);
        toast.error('Failed to update status');
      }
    },
    [tableData, selectedRowId, statusConfirm]
  );

  const handleEditRow = useCallback(
    (id) => {
      router.push(paths.project.edit(id));
    },
    [router]
  );

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      filters.setState({ status: newValue });
    },
    [filters, table]
  );

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const projects = await getAllProjects();
        setTableData(projects);
      } catch (error) {
        console.error('Failed to load projects:', error);
        toast.error('Failed to load projects');
      }
    };

    fetchProjects();
  }, []);

  return (
    <DashboardContent>
        <CustomBreadcrumbs
          heading="Project List"
          links={[
            { name: 'Project', href: paths.project.list },
            { name: 'List' },
          ]}
          action={
            <Button
              component={RouterLink}
              href={paths.project.new}
              variant="contained"
              startIcon={<Iconify icon="mingcute:add-line" />}
            >
              New Project
            </Button>
          }
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        <Card>
          <Tabs
            value={filters.state.status}
            onChange={handleFilterStatus}
            sx={{
              px: 2.5,
              boxShadow: (theme) =>
                `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
            }}
          >
            {STATUS_OPTIONS.map((tab) => (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  <Label
                    variant={
                      ((tab.value === 'all' || tab.value === filters.state.status) && 'filled') ||
                      'soft'
                    }
                    color={
                      (tab.value === 'ongoing' && 'info') ||
                      (tab.value === 'completed' && 'success') ||
                      (tab.value === 'planned' && 'warning') ||
                      'default'
                    }
                  >
                    {tab.value === 'all'
                      ? tableData.length
                      : tableData.filter((project) => project.status === tab.value).length}
                  </Label>
                }
              />
            ))}
          </Tabs>

          <Box sx={{ position: 'relative' }}>
            <TableSelectedAction
              dense={table.dense}
              numSelected={table.selected.length}
              rowCount={dataFiltered.length}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((row) => row.id)
                )
              }
            />

            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
                <TableHeadCustom
                  order={table.order}
                  orderBy={table.orderBy}
                  headLabel={TABLE_HEAD}
                  rowCount={dataFiltered.length}
                  numSelected={table.selected.length}
                  onSort={table.onSort}
                  onSelectAllRows={(checked) =>
                    table.onSelectAllRows(
                      checked,
                      dataFiltered.map((row) => row.id)
                    )
                  }
                />

                <TableBody>
                  {dataFiltered
                    .slice(
                      table.page * table.rowsPerPage,
                      table.page * table.rowsPerPage + table.rowsPerPage
                    )
                    .map((row) => (
                      <ProjectTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => {handleStatusChange(row.id); setSelectedRowId(row.id);}}
                        onEditRow={() => handleEditRow(row.id)}
                        inactiveConfirm={statusConfirm}
                        inactiveLoading={statusLoading}
                        onOpenStatusDialog={() => {
                          setSelectedRowId(row.id);
                          statusConfirm.onTrue();
                        }}
                      />
                    ))}

                  <TableEmptyRows
                    height={table.dense ? 56 : 56 + 20}
                    emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                  />

                  <TableNoData notFound={notFound} />
                </TableBody>
              </Table>
            </Scrollbar>
          </Box>

          <TablePaginationCustom
            page={table.page}
            dense={table.dense}
            count={dataFiltered.length}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onChangeDense={table.onChangeDense}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Card>
      </DashboardContent>
  );
}

function applyFilter({ inputData, comparator, filters }) {
  const { name, status } = filters;

  const stabilizedThis = inputData.map((el, index) => [el, index]);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  inputData = stabilizedThis.map((el) => el[0]);

  if (name) {
    inputData = inputData.filter(
      (project) => project.title.toLowerCase().indexOf(name.toLowerCase()) !== -1
    );
  }

  if (status !== 'all') {
    inputData = inputData.filter((project) => project.status === status);
  }

  return inputData;
}
