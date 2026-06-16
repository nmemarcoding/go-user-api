import { render, screen } from '@testing-library/react';
import PageHeader from './PageHeader';

describe('PageHeader', () => {
  it('renders eyebrow, title, description and action', () => {
    render(
      <PageHeader eyebrow="Admin" title="Users" description="Manage accounts" action={<button>Add</button>} />
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByText('Manage accounts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('renders only the title when optional props are omitted', () => {
    render(<PageHeader title="Just a title" />);
    expect(screen.getByRole('heading', { name: 'Just a title' })).toBeInTheDocument();
  });
});
