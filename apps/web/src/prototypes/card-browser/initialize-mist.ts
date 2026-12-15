import { mistFragment } from './mist-fragment';
import { mistVertex } from './mist-vertex';
/** Allocates the WebGL program and its uniforms, cleaning up partially allocated resources. */
export function initializeMist(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!context) {
    canvas.dataset['shaderState'] = 'unsupported';
    return;
  }
  const gl = context;
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!vertex || !fragment || !program || !buffer) {
    canvas.dataset['shaderState'] = 'unsupported';
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return;
  }
  gl.shaderSource(vertex, mistVertex);
  const highPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision;
  gl.shaderSource(
    fragment,
    highPrecision ? mistFragment : mistFragment.replace('precision highp', 'precision mediump')
  );
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.dataset['shaderState'] = 'unsupported';
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const timeUniform = gl.getUniformLocation(program, 'u_time');
  const ageUniform = gl.getUniformLocation(program, 'u_age');
  const styleUniform = gl.getUniformLocation(program, 'u_style');
  const opacityUniform = gl.getUniformLocation(program, 'u_opacity');
  const pointerUniform = gl.getUniformLocation(program, 'u_pointer');
  const resolutionUniform = gl.getUniformLocation(program, 'u_resolution');
  const firstUniform = gl.getUniformLocation(program, 'u_first');
  const secondUniform = gl.getUniformLocation(program, 'u_second');
  return {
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
  };
}
