import { render, screen } from '@testing-library/react';
import AdminTable from './AdminTable';

describe('AdminTable', () => {
  it('renders headers and rows', () => {
    render(
      <AdminTable columns={[{ key: 'name', label: 'Name' }]}>
        <tr>
          <td>Admin</td>
        </tr>
      </AdminTable>
    );

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('shows loading and empty states', () => {
    const { rerender } = render(
      <AdminTable columns={[{ key: 'name', label: 'Name' }]} loading>
        <tr>
          <td>Admin</td>
        </tr>
      </AdminTable>
    );

    expect(screen.getByText('Loading data...')).toBeInTheDocument();

    rerender(
      <AdminTable
        columns={[{ key: 'name', label: 'Name' }]}
        emptyState={<div>No rows</div>}
      />
    );

    expect(screen.getByText('No rows')).toBeInTheDocument();
  });
});
