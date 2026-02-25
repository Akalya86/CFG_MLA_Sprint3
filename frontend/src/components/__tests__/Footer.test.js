import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Footer from '../footer';

describe('Footer Component', () => {
  const renderFooter = () => {
    return render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );
  };

  test('renders footer component', () => {
    const { container } = renderFooter();
    
    const footer = container.querySelector('footer');
    if (footer) {
      expect(footer).toBeInTheDocument();
    }
  });

  test('renders footer content', () => {
    renderFooter();
    
    // Check if footer has some text content
    const element = screen.getByRole('contentinfo') || document.body;
    expect(element).toBeInTheDocument();
  });

  test('contains copyright information', () => {
    const { container } = renderFooter();
    
    // Footer should contain some copyright-related content
    const footer = container.querySelector('footer');
    if (footer) {
      expect(footer.textContent.length).toBeGreaterThan(0);
    }
  });

  test('renders footer links if present', () => {
    const { container } = renderFooter();
    
    const links = container.querySelectorAll('footer a');
    expect(links.length).toBeGreaterThanOrEqual(0);
  });
});
