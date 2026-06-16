import { render, screen } from '@testing-library/react';
import Card from './Card';

describe('Card', () => {
  it('should render children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('should render with title', () => {
    render(<Card title="Card Title">Content</Card>);
    expect(screen.getByRole('heading', { name: /card title/i })).toBeInTheDocument();
  });

  it('should render with subtitle', () => {
    render(<Card title="Title" subtitle="Subtitle">Content</Card>);
    expect(screen.getByText('Subtitle')).toBeInTheDocument();
  });

  it('should render action element', () => {
    render(
      <Card title="Title" action={<button>Action Button</button>}>
        Content
      </Card>
    );
    expect(screen.getByRole('button', { name: /action button/i })).toBeInTheDocument();
  });

  it('should render header with border when title is present', () => {
    const { container } = render(<Card title="Title">Content</Card>);
    const header = container.querySelector('.border-b');
    expect(header).toBeInTheDocument();
  });

  it('should not render header when no title, subtitle, or action', () => {
    const { container } = render(<Card>Content</Card>);
    const header = container.querySelector('.border-b');
    expect(header).not.toBeInTheDocument();
  });

  it('should render header with only subtitle', () => {
    render(<Card subtitle="Subtitle only">Content</Card>);
    expect(screen.getByText('Subtitle only')).toBeInTheDocument();
  });

  it('should render header with only action', () => {
    render(
      <Card action={<button>Action</button>}>
        Content
      </Card>
    );
    expect(screen.getByRole('button', { name: /action/i })).toBeInTheDocument();
  });

  it('should accept custom className', () => {
    const { container } = render(
      <Card className="custom-class">Content</Card>
    );
    const section = container.querySelector('section');
    expect(section).toHaveClass('custom-class');
  });

  it('should accept custom contentClassName', () => {
    const { container } = render(
      <Card contentClassName="custom-content">Content</Card>
    );
    const contentDiv = container.querySelector('.custom-content');
    expect(contentDiv).toBeInTheDocument();
  });

  it('should have section element', () => {
    const { container } = render(<Card>Content</Card>);
    expect(container.querySelector('section')).toBeInTheDocument();
  });

  it('should render multiple children', () => {
    render(
      <Card>
        <div>Child 1</div>
        <div>Child 2</div>
      </Card>
    );
    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
  });

  it('should render title as h2', () => {
    const { container } = render(<Card title="Card Title">Content</Card>);
    const heading = container.querySelector('h2');
    expect(heading).toHaveTextContent('Card Title');
  });

  it('should have surface-card base class', () => {
    const { container } = render(<Card>Content</Card>);
    const section = container.querySelector('section');
    expect(section).toHaveClass('surface-card');
  });
});
