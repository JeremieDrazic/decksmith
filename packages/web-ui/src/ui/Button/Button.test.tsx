import { renderToStaticMarkup } from 'react-dom/server';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button loading', () => {
  afterEach(cleanup);

  it('announces loading immediately and mounts the CSS-controlled indicator', () => {
    render(
      <Button isLoading loadingLabel="Saving deck">
        Save deck
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Saving deck' });
    const label = button.querySelector<HTMLElement>('[data-slot="button-content"]');

    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.dataset['loading']).toBe('true');
    expect(label).not.toBeNull();
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
  });

  it('removes the indicator and restores activation immediately on completion', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button isLoading onClick={onClick}>
        Save deck
      </Button>
    );
    rerender(<Button onClick={onClick}>Save deck</Button>);

    const button = screen.getByRole('button', { name: 'Save deck' });
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
    expect(button.dataset['loading']).toBeUndefined();
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('mounts a fresh indicator for each loading operation', () => {
    const { rerender } = render(<Button isLoading>Save deck</Button>);
    const previousIndicator = screen.getByRole('button').querySelector('[data-slot="spinner"]');
    rerender(<Button>Save deck</Button>);
    expect(screen.getByRole('button').querySelector('[data-slot="spinner"]')).toBeNull();
    rerender(<Button isLoading>Save deck</Button>);

    const button = screen.getByRole('button');
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(button.querySelector('[data-slot="spinner"]')).not.toBe(previousIndicator);
  });

  it('blocks clicks and their propagation during the appearance delay', () => {
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    render(
      <div onClick={onParentClick}>
        <Button isLoading onClick={onClick}>
          Save deck
        </Button>
      </div>
    );

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it('prevents native form submission while loading and restores it on completion', () => {
    const onSubmit = vi.fn();
    function form(loading: boolean) {
      return (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Button type="submit" isLoading={loading}>
            Save deck
          </Button>
        </form>
      );
    }
    const { rerender } = render(form(true));
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(form(false));
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('keeps an explicitly disabled button disabled after loading ends', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button disabled isLoading onClick={onClick}>
        Save deck
      </Button>
    );
    rerender(
      <Button disabled onClick={onClick}>
        Save deck
      </Button>
    );

    const button = screen.getByRole('button');
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('preserves an accessible name when loadingLabel is omitted', () => {
    render(<Button isLoading>Save deck</Button>);

    expect(screen.getByRole('button', { name: 'Save deck' })).toBeDefined();
  });

  it('does not render an indicator when idle', () => {
    render(<Button>Save deck</Button>);

    expect(screen.getByRole('button').querySelector('[data-slot="spinner"]')).toBeNull();
  });

  it('renders the label and CSS-controlled indicator consistently on the server', () => {
    const markup = renderToStaticMarkup(<Button isLoading>Save deck</Button>);

    expect(markup).toContain('Save deck');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('data-slot="button-content"');
    expect(markup).toContain('data-slot="button-loading-indicator"');
  });
});
