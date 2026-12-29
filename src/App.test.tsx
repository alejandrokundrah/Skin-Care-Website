// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';

afterEach(() => { cleanup(); window.location.hash = ''; });

describe('storefront', () => {
  it('adds to the cart and updates the count', () => {
    render(<App />);
    fireEvent.click(screen.getAllByText('Add to Cart')[0]!);
    expect(screen.getByLabelText('Cart (1)')).toBeTruthy();
  });

  it('filters by category and search', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Serums' } });
    expect(screen.getAllByText('Add to Cart')).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'nothing here' } });
    expect(screen.queryByText('Add to Cart')).toBeNull();
  });

  it('shows a product page and adds the chosen quantity', () => {
    window.location.hash = '#/product/2';
    render(<App />);
    expect(screen.getByText('You may also like')).toBeTruthy();
    fireEvent.click(screen.getAllByLabelText('Increase quantity')[0]!);
    fireEvent.click(document.querySelector('.add')!);
    expect(screen.getByLabelText('Cart (2)')).toBeTruthy();
  });
});
