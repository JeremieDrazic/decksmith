import { useContext } from 'react';
import { createPortal } from 'react-dom';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ModalLayerContext } from './modal-layer-context';

function Layer({ name }: { name: string }) {
  const inModal = useContext(ModalLayerContext);
  return <output aria-label={name}>{inModal ? 'modal' : 'page'}</output>;
}
afterEach(cleanup);

describe('modal layer scope', () => {
  it('keeps standalone controls on their page layer', () => {
    const view = render(<Layer name="Standalone" />);
    expect(view.getByLabelText('Standalone').textContent).toBe('page');
  });

  it('carries the modal scope through a portal without leaking to siblings', () => {
    const view = render(
      <>
        <ModalLayerContext.Provider value={true}>
          {createPortal(<Layer name="Portalled" />, document.body)}
        </ModalLayerContext.Provider>
        <Layer name="Sibling" />
      </>
    );
    expect(view.getByLabelText('Portalled').textContent).toBe('modal');
    expect(view.getByLabelText('Sibling').textContent).toBe('page');
  });

  it('releases the modal scope when its provider unmounts', () => {
    const view = render(
      <ModalLayerContext.Provider value={true}>
        <Layer name="Control" />
      </ModalLayerContext.Provider>
    );
    expect(view.getByLabelText('Control').textContent).toBe('modal');
    view.rerender(<Layer name="Control" />);
    expect(view.getByLabelText('Control').textContent).toBe('page');
  });
});
