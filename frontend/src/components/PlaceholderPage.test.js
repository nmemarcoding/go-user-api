import { render, screen } from '@testing-library/react';
import PlaceholderPage from './PlaceholderPage';

describe('PlaceholderPage', () => {
  it('renders eyebrow, title and description', () => {
    render(<PlaceholderPage eyebrow="Soon" title="Coming up" description="Not built yet" />);
    expect(screen.getByText('Soon')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coming up' })).toBeInTheDocument();
    expect(screen.getByText('Not built yet')).toBeInTheDocument();
  });

  it('renders without an eyebrow', () => {
    render(<PlaceholderPage title="Title only" description="desc" />);
    expect(screen.getByRole('heading', { name: 'Title only' })).toBeInTheDocument();
  });
});
