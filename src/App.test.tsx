// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';
import Root from './Root';
import { csvCell } from './admin/Admin';
import { resetDemo } from './store';

afterEach(() => { cleanup(); window.location.hash = ''; resetDemo(); try { sessionStorage.clear(); } catch { /* unavailable */ } });

describe('storefront', () => {
  it('adds to the cart and updates the count', () => {
    render(<App />);
    fireEvent.click(screen.getAllByText('Add to Cart')[0]!);
    expect(screen.getByLabelText('Cart (1)')).toBeTruthy();
  });

  it('filters by category and search', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Serums' } });
    expect(screen.getAllByText('Add to Cart')).toHaveLength(1);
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

  it('takes the cart to checkout without pretending to take payment', () => {
    render(<App />);
    fireEvent.click(screen.getAllByText('Add to Cart')[0]!);
    fireEvent.click(screen.getByLabelText('Cart (1)'));
    expect(screen.getByRole('link', { name: /Checkout/, hidden: true }).getAttribute('href')).toBe('#/checkout');
    window.location.hash = '#/checkout';
    fireEvent(window, new HashChangeEvent('hashchange'));
    expect(screen.getByText('Order summary')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Payment not available yet' }).hasAttribute('disabled')).toBe(true);
  });
});

describe('admin demo', () => {
  const signIn = (password: string) => {
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@aveya.example' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
    fireEvent.click(screen.getByRole('button', { name: /Sign in/ }));
  };

  it('needs the demo password before showing the dashboard', () => {
    window.location.hash = '#/admin';
    render(<Root />);
    signIn('wrong');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Recent orders')).toBeNull();
    signIn('demo1234');
    expect(screen.getByText('Recent orders')).toBeTruthy();
  });

  it('neutralises spreadsheet formulas in the export', () => {
    expect(csvCell('=1+1@x.com')).toBe('"\'=1+1@x.com"');
  });

  it('opens the login from #admin too', () => {
    window.location.hash = '#admin';
    render(<Root />);
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });
});
