import { afterEach, describe, it, expect, vi } from 'vitest';
import { initializeMist } from './initialize-mist';
afterEach(() => vi.restoreAllMocks());
describe('initializeMist', () => {
  it('handles an unavailable WebGL context', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    expect(initializeMist(canvas)).toBeUndefined();
    expect(canvas.dataset['shaderState']).toBe('unsupported');
  });
  it('releases partial allocations when creating a resource fails', () => {
    const canvas = document.createElement('canvas');
    const gl = {
      VERTEX_SHADER: 35_633,
      FRAGMENT_SHADER: 35_632,
      createShader: vi.fn(() => null),
      createProgram: vi.fn(() => null),
      createBuffer: vi.fn(() => null),
      deleteBuffer: vi.fn(),
      deleteProgram: vi.fn(),
      deleteShader: vi.fn(),
    };
    vi.spyOn(canvas, 'getContext').mockReturnValue(gl as unknown as WebGLRenderingContext);
    expect(initializeMist(canvas)).toBeUndefined();
    expect(gl.deleteShader).toHaveBeenCalledTimes(2);
    expect(gl.deleteProgram).toHaveBeenCalled();
  });
  it('releases the shaders, program and buffer when linking fails', () => {
    const canvas = document.createElement('canvas');
    const gl = {
      VERTEX_SHADER: 35_633,
      FRAGMENT_SHADER: 35_632,
      FRAGMENT: 35_632,
      HIGH_FLOAT: 36_338,
      LINK_STATUS: 35_714,
      createShader: vi.fn(() => ({})),
      createProgram: vi.fn(() => ({})),
      createBuffer: vi.fn(() => ({})),
      getShaderPrecisionFormat: vi.fn(() => null),
      shaderSource: vi.fn(),
      compileShader: vi.fn(),
      attachShader: vi.fn(),
      linkProgram: vi.fn(),
      getProgramParameter: vi.fn(() => false),
      deleteBuffer: vi.fn(),
      deleteProgram: vi.fn(),
      deleteShader: vi.fn(),
    };
    vi.spyOn(canvas, 'getContext').mockReturnValue(gl as unknown as WebGLRenderingContext);
    expect(initializeMist(canvas)).toBeUndefined();
    expect(gl.linkProgram).toHaveBeenCalled();
    expect(gl.deleteBuffer).toHaveBeenCalled();
    expect(gl.deleteShader).toHaveBeenCalledTimes(2);
  });
});
