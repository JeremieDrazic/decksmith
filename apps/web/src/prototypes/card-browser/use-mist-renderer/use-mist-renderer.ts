import { useEffect, useRef, type RefObject } from 'react';
import { initializeMist } from '../initialize-mist';
const MAX_RENDER_EDGE = 384;
const FRAME_INTERVAL = 1000 / 24;
const FADE_IN_MS = 180;
const FADE_OUT_MS = 260;
const POINTER_FOLLOW_MS = 70;
const POINTER_RESPONSE_MS = 150;
const POINTER_RELEASE_MS = 320;

type MistRenderer = {
  update: (
    next: HTMLElement | null,
    first: Float32Array,
    second: Float32Array,
    style: number
  ) => void;
};

/** Owns the external GPU resources, observers, event subscriptions and animation-frame cleanup. */
export function useMistRenderer(canvasRef: RefObject<HTMLCanvasElement | null>, reduced: boolean) {
  const renderer = useRef<MistRenderer | null>(null);

  useEffect(() => {
    const canvasNode = canvasRef.current;
    if (!canvasNode) return;
    const canvas = canvasNode;
    if (reduced) {
      canvas.dataset['shaderState'] = 'reduced';
      return;
    }
    const parentNode = canvas.parentElement;
    if (!parentNode) return;
    const parent = parentNode;
    const resources = initializeMist(canvas);
    if (!resources) return;
    const {
      gl,
      vertex,
      fragment,
      program,
      buffer,
      timeUniform,
      ageUniform,
      styleUniform,
      opacityUniform,
      pointerUniform,
      resolutionUniform,
      firstUniform,
      secondUniform,
    } = resources;
    let active = false;
    let styleIndex = 0;
    let currentTarget: HTMLElement | null = null;
    let frame: number | null = null;
    let lastDraw = 0;
    let bornAt = performance.now();
    let opacity = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let pointerAimX = 0.5;
    let pointerAimY = 0.5;
    let pointerStrength = 0;
    let pointerGoal = 0;
    let latestPointer: { x: number; y: number } | null = null;
    let visible = true;
    let disposed = false;
    let firstColor: Float32Array = new Float32Array(3);
    let secondColor: Float32Array = new Float32Array(3);

    function measure() {
      if (!currentTarget) return false;
      const bounds = currentTarget.getBoundingClientRect();
      const origin = parent.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return false;
      // Gallery atmosphere extends into the gutter without shrinking the MTG image.
      const bleed = Number(currentTarget.dataset['mistBleed'] ?? 0);
      const displayWidth = bounds.width + bleed * 2;
      const displayHeight = bounds.height + bleed * 2;
      // Geometry belongs to the canvas renderer, not to the design token palette.
      canvas.style.left = `${bounds.left - origin.left + parent.scrollLeft - bleed}px`;
      canvas.style.top = `${bounds.top - origin.top + parent.scrollTop - bleed}px`;
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
      const ratio = Math.min(
        globalThis.devicePixelRatio || 1,
        MAX_RENDER_EDGE / Math.max(displayWidth, displayHeight)
      );
      const width = Math.max(1, Math.round(displayWidth * ratio));
      const height = Math.max(1, Math.round(displayHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      return true;
    }

    function draw(now: number) {
      frame = null;
      if (
        disposed ||
        document.hidden ||
        !visible ||
        !currentTarget ||
        currentTarget.offsetParent === null
      )
        return;
      if (now - lastDraw < FRAME_INTERVAL) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const elapsed = Math.min(now - lastDraw, FRAME_INTERVAL * 2);
      lastDraw = now;
      opacity = active
        ? Math.min(1, opacity + elapsed / FADE_IN_MS)
        : Math.max(0, opacity - elapsed / FADE_OUT_MS);
      const follow = 1 - Math.exp(-elapsed / POINTER_FOLLOW_MS);
      pointerX += (pointerAimX - pointerX) * follow;
      pointerY += (pointerAimY - pointerY) * follow;
      const response = pointerGoal > pointerStrength ? POINTER_RESPONSE_MS : POINTER_RELEASE_MS;
      pointerStrength += (pointerGoal - pointerStrength) * (1 - Math.exp(-elapsed / response));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(pointerUniform, pointerX, pointerY, pointerStrength);
      gl.uniform1f(timeUniform, now / 1000);
      gl.uniform1f(styleUniform, styleIndex);
      gl.uniform1f(ageUniform, Math.max(0, now - bornAt) / 1000);
      gl.uniform1f(opacityUniform, opacity * opacity * (3 - 2 * opacity));
      gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
      gl.uniform3fv(firstUniform, firstColor);
      gl.uniform3fv(secondUniform, secondColor);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.dataset['shaderActive'] = active ? 'true' : 'false';
      if (active || opacity > 0) frame = requestAnimationFrame(draw);
    }

    function restart() {
      if (
        !disposed &&
        !document.hidden &&
        visible &&
        frame === null &&
        (active || opacity > 0) &&
        measure()
      ) {
        lastDraw = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
    function locatePointer() {
      if (!latestPointer || !active || !currentTarget) {
        pointerGoal = 0;
        return;
      }
      const bounds = currentTarget.getBoundingClientRect();
      const bleed = Number(currentTarget.dataset['mistBleed'] ?? 0);
      const x = (latestPointer.x - bounds.left + bleed) / Math.max(1, bounds.width + bleed * 2);
      const y = 1 - (latestPointer.y - bounds.top + bleed) / Math.max(1, bounds.height + bleed * 2);
      pointerGoal = x >= 0 && x <= 1 && y >= 0 && y <= 1 ? 1 : 0;
      pointerAimX = Math.max(0, Math.min(1, x));
      pointerAimY = Math.max(0, Math.min(1, y));
    }
    function movePointer(event: PointerEvent) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      latestPointer = { x: event.clientX, y: event.clientY };
      locatePointer();
    }
    function releasePointer() {
      latestPointer = null;
      pointerGoal = 0;
    }
    parent.addEventListener('pointermove', movePointer, { passive: true });
    parent.addEventListener('pointerleave', releasePointer);
    const observer = new ResizeObserver(() => {
      measure();
      restart();
    });
    observer.observe(parent);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      restart();
    });
    intersection.observe(parent);
    document.addEventListener('visibilitychange', restart);
    const contextLost = (event: Event) => {
      event.preventDefault();
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      canvas.dataset['shaderState'] = 'unsupported';
      if (currentTarget) delete currentTarget.dataset['mistVisible'];
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    renderer.current = {
      update(next, first, second, style) {
        styleIndex = style;
        active = next !== null;
        if (currentTarget && next !== currentTarget) delete currentTarget.dataset['mistVisible'];
        if (next) {
          next.dataset['mistVisible'] = 'true';
          if (next !== currentTarget || opacity === 0) {
            bornAt = performance.now();
            pointerStrength = 0;
            opacity = 0;
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
          currentTarget = next;
          firstColor = first;
          secondColor = second;
          measure();
        }
        locatePointer();
        if (pointerStrength === 0) {
          pointerX = pointerAimX;
          pointerY = pointerAimY;
        }
        restart();
      },
    };
    canvas.dataset['shaderState'] = 'ready';
    return () => {
      disposed = true;
      if (currentTarget) delete currentTarget.dataset['mistVisible'];
      renderer.current = null;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', restart);
      canvas.removeEventListener('webglcontextlost', contextLost);
      parent.removeEventListener('pointermove', movePointer);
      parent.removeEventListener('pointerleave', releasePointer);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [canvasRef, reduced]);

  return renderer;
}
