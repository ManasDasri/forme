"use client";
import { useEffect, useRef, useState } from "react";
import "./shader-canvas.css";

export interface ShaderCanvasProps {
  fragment: string;
  color?: string;
  speed?: number;
  label?: string;
  interactive?: boolean;
  /** Up to four extra colors, read in the shader as u_palette[0..3]. */
  palette?: string[];
  /** Cap on device pixels per CSS pixel; raise it for fine detail such as glyphs. Read as u_ratio. */
  maxPixelRatio?: number;
  /** One spare number for the shader to use as it likes. Read as u_amount. */
  amount?: number;
}
const toRgb = (color: string) => {
  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : "#5376ff";
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
};
/** Small shared WebGL runtime. Offscreen and hidden canvases stop rendering.
 * Color and speed are uniforms: changing them never recompiles the program. */
export function ShaderCanvas({
  fragment,
  color = "#5376ff",
  speed = 1,
  label = "Interactive shader",
  interactive = true,
  palette = [],
  maxPixelRatio = 1.25,
  amount = 0,
}: ShaderCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ rgb: toRgb(color), palette: [] as number[], speed, amount, redraw: () => {} });
  live.current.rgb = toRgb(color);
  live.current.palette = [0, 1, 2, 3].flatMap((i) => toRgb(palette[i] ?? palette[palette.length - 1] ?? color));
  live.current.amount = amount;
  live.current.speed = Math.max(0, Math.min(speed, 3));
  const [fallback, setFallback] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const node = canvas.current!;
    const gl = node.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      setFallback(true);
      return;
    }
    gl.getExtension("OES_standard_derivatives"); // Lets a shader ask how fast a value changes per pixel.
    let disposed = false,
      frame = 0,
      visible = false,
      last = 0,
      phase = 0;
    // The shader sees an eased pointer: it drifts toward the cursor and home again.
    let pointer = [0.5, 0.5],
      target = [0.5, 0.5];
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    const shaders: WebGLShader[] = [];
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      shaders.push(shader);
      return shader;
    };
    const vertex = compile(
      gl.VERTEX_SHADER,
      "attribute vec2 a_position; void main(){gl_Position=vec4(a_position,0.0,1.0);}",
    );
    const pixel = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const release = () => {
      shaders.forEach((s) => gl.deleteShader(s));
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    };
    if (!vertex || !pixel || !program || !buffer) {
      release();
      setFallback(true);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, pixel);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      release();
      setFallback(true);
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "u_resolution"),
      time = gl.getUniformLocation(program, "u_time"),
      mouse = gl.getUniformLocation(program, "u_mouse"),
      tint = gl.getUniformLocation(program, "u_color"),
      paletteAt = gl.getUniformLocation(program, "u_palette"),
      ratioAt = gl.getUniformLocation(program, "u_ratio"),
      amountAt = gl.getUniformLocation(program, "u_amount");
    let ratio = 1;
    const render = () => {
      if (disposed || gl.isContextLost()) return;
      const { rgb } = live.current;
      gl.viewport(0, 0, node.width, node.height);
      gl.uniform2f(resolution, node.width, node.height);
      gl.uniform1f(time, media.matches ? 0 : phase);
      gl.uniform2f(mouse, pointer[0], pointer[1]);
      gl.uniform3f(tint, rgb[0], rgb[1], rgb[2]);
      if (paletteAt) gl.uniform3fv(paletteAt, live.current.palette);
      if (ratioAt) gl.uniform1f(ratioAt, ratio);
      if (amountAt) gl.uniform1f(amountAt, live.current.amount);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const draw = (now: number) => {
      if (disposed || gl.isContextLost()) return;
      if (now - last >= 32) {
        // Accumulate phase so speed changes never jump the animation.
        phase += Math.min(now - last, 100) * 0.001 * live.current.speed;
        pointer = [pointer[0] + (target[0] - pointer[0]) * 0.035, pointer[1] + (target[1] - pointer[1]) * 0.035];
        last = now;
        render();
      }
      if (visible && !document.hidden && !media.matches)
        frame = requestAnimationFrame(draw);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (visible && !document.hidden && !media.matches)
        frame = requestAnimationFrame(draw);
      else render();
    };
    live.current.redraw = render;
    const resize = new ResizeObserver(() => {
      const r = node.getBoundingClientRect();
      ratio = Math.min(devicePixelRatio || 1, Math.max(1, Math.min(maxPixelRatio, 3)));
      node.width = Math.max(1, Math.round(r.width * ratio));
      node.height = Math.max(1, Math.round(r.height * ratio));
      render();
    });
    resize.observe(node);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      start();
    });
    intersection.observe(node);
    const move = (event: PointerEvent) => {
      if (media.matches) return;
      const r = node.getBoundingClientRect();
      target = [
        (event.clientX - r.left) / r.width,
        1 - (event.clientY - r.top) / r.height,
      ];
    };
    const leave = () => {
      target = [0.5, 0.5];
    };
    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      setFallback(true);
    };
    const restored = () => {
      setFallback(false);
      setRevision((v) => v + 1);
    };
    if (interactive) {
      node.addEventListener("pointermove", move);
      node.addEventListener("pointerleave", leave);
    }
    node.addEventListener("webglcontextlost", lost);
    node.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", start);
    media.addEventListener("change", start);
    setFallback(false);
    return () => {
      disposed = true;
      live.current.redraw = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("webglcontextlost", lost);
      node.removeEventListener("webglcontextrestored", restored);
      document.removeEventListener("visibilitychange", start);
      media.removeEventListener("change", start);
      if (!gl.isContextLost()) release();
    };
  }, [fragment, revision, interactive, maxPixelRatio]);
  // Paused or reduced-motion canvases still reflect a new color immediately.
  useEffect(() => live.current.redraw(), [color, palette.join(), amount]);
  return (
    <div
      className="forme-shader"
      data-fallback={fallback || undefined}
      style={{
        // Seen before the first frame, and instead of it where there is no WebGL.
        background: `linear-gradient(${palette.length > 1 ? palette.slice(0, 4).join() : `${color},#070912`})`,
      }}
    >
      <canvas ref={canvas} role="img" aria-label={label} />
    </div>
  );
}
