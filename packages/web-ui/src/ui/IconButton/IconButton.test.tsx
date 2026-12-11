import { renderToStaticMarkup } from 'react-dom/server';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { IconButton } from './IconButton';

const icon = <svg aria-hidden="true" />;

describe('IconButton loading', () => {
  afterEach(cleanup);

  it('announces loading and mounts the shared spinner without disabling native focus', () => {
    render(<IconButton icon={icon} aria-label="Add card" loadingLabel="Adding card" isLoading />);

    const button = screen.getByRole('button', { name: 'Adding card' });
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.dataset['loading']).toBe('true');
    expect(button.querySelector('[data-slot="spinner"]')).not.toBeNull();
  });

  it('retains the original accessible name when no loadingLabel is provided', () => {
    render(<IconButton icon={icon} aria-label="Add card" isLoading />);

    expect(screen.getByRole('button', { name: 'Add card' })).toBeDefined();
  });

  it('restores activation and removes the indicator immediately on completion', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton icon={icon} aria-label="Add card" isLoading onClick={onClick} />
    );

    rerender(<IconButton icon={icon} aria-label="Add card" onClick={onClick} />);

    const button = screen.getByRole('button', { name: 'Add card' });
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('blocks clicks and propagation while loading', () => {
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    render(
      <div onClick={onParentClick}>
        <IconButton icon={icon} aria-label="Add card" isLoading onClick={onClick} />
      </div>
    );

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it('honors submit type, blocking form submission only while loading', () => {
    const onSubmit = vi.fn();
    function form(loading: boolean) {
      return (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <IconButton type="submit" icon={icon} aria-label="Add card" isLoading={loading} />
        </form>
      );
    }
    const { rerender } = render(form(true));
    const button = screen.getByRole('button');
    expect(button.getAttribute('type')).toBe('submit');
    fireEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(form(false));
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('keeps an explicitly disabled button disabled after loading ends', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton icon={icon} aria-label="Add card" disabled isLoading onClick={onClick} />
    );
    rerender(<IconButton icon={icon} aria-label="Add card" disabled onClick={onClick} />);

    const button = screen.getByRole('button');
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders the same loading slots and accessible name on the server', () => {
    const markup = renderToStaticMarkup(<IconButton icon={icon} aria-label="Add card" isLoading />);

    expect(markup).toContain('aria-label="Add card"');
    expect(markup).toContain('data-slot="button-content"');
    expect(markup).toContain('data-slot="button-loading-indicator"');
  });
});
