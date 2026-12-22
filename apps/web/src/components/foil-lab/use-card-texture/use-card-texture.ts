import { useEffect, useState } from 'react';
import { TextureLoader, type Texture } from 'three';

/** Own an asynchronous image/GPU resource for exactly one mounted viewer, including early close. */
export function useCardTexture(url: string, onFailure?: () => void) {
  const [result, setResult] = useState<{ texture: Texture | null; error: Error | null }>({
    texture: null,
    error: null,
  });
  useEffect(() => {
    let active = true;
    setResult({ texture: null, error: null });
    const texture = new TextureLoader().load(
      url,
      (loaded) => {
        if (active) setResult({ texture: loaded, error: null });
        else loaded.dispose();
      },
      undefined,
      () => {
        if (active) {
          setResult({ texture: null, error: new Error('Card texture could not be loaded') });
          onFailure?.();
        }
      }
    );
    return () => {
      active = false;
      texture.dispose();
    };
  }, [url, onFailure]);
  return result;
}
