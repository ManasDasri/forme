"use client";
import { useEffect, useRef, useState } from "react";
import "./type-bed.css";

const TILT = 0.4;
const VERTEX = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 a_pos;
uniform ivec2 u_grid; uniform vec2 u_view; uniform float u_distance; uniform vec2 u_tilt;
uniform sampler2D u_heights; uniform sampler2D u_colors;
out vec3 v_world; out vec3 v_local; flat out vec3 v_color; flat out ivec2 v_cell; flat out float v_top;
void main(){
  ivec2 cell=ivec2(gl_InstanceID%u_grid.x,gl_InstanceID/u_grid.x);
  float top=texelFetch(u_heights,cell,0).r;
  vec2 centre=vec2(cell)+.5-vec2(u_grid)*.5;
  vec3 p=vec3(centre+a_pos.xy,a_pos.z<-1.?-2.6:top+a_pos.z);
  v_world=p; v_local=vec3(a_pos.xy,p.z-top); v_cell=cell; v_top=top;
  vec3 c=texelFetch(u_colors,cell,0).rgb;
  v_color=c*c*(c*.305306+.682171)+c*.012523;
  float ct=cos(u_tilt.y),st=sin(u_tilt.y),cp=cos(u_tilt.x),sp=sin(u_tilt.x);
  vec3 q=vec3(p.x*cp+p.z*sp,p.y,p.z*cp-p.x*sp);
  float d=u_distance-(q.z*ct-q.y*st),f=u_distance*2./u_view.y;
  gl_Position=vec4(f*q.x*u_view.y/u_view.x,f*(q.y*ct+q.z*st),(d-u_distance)*.9*d/u_distance,d);
}`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2D; precision highp int;
in vec3 v_world; in vec3 v_local; flat in vec3 v_color; flat in ivec2 v_cell; flat in float v_top;
uniform ivec2 u_grid; uniform float u_distance; uniform vec2 u_tilt; uniform vec2 u_light;
uniform sampler2D u_heights;
out vec4 o_color;
float at(ivec2 c){return texelFetch(u_heights,clamp(c,ivec2(0),u_grid-1),0).r;}
void main(){
  // Rounded edges come from the normal, so each block stays a handful of triangles.
  vec2 edge=abs(v_local.xy),out2=sign(v_local.xy)*smoothstep(.32,.49,edge);
  float side=smoothstep(-.02,-.2,v_local.z);
  vec3 n=normalize(vec3(out2*mix(.75,3.,side)+v_local.xy*.2,mix(1.,.02,side)));
  vec3 light=normalize(vec3(-.62+u_light.x*.35,.66+u_light.y*.3,.86));
  vec3 eye=normalize(vec3(-sin(u_tilt.x)*u_distance,-sin(u_tilt.y)*u_distance,cos(u_tilt.y)*u_distance)-v_world);
  // Walk toward the light across the bed. Any taller block on the way casts a soft shadow.
  float shade=0.; vec2 start=v_world.xy+vec2(u_grid)*.5;
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<16;i++){
    float t=.34+(float(i)+jitter*.35)*.36;
    ivec2 c=ivec2(floor(start+light.xy*t));
    if(c==v_cell)continue;
    shade=max(shade,clamp((at(c)-v_world.z-light.z*t)/(.12+t*.22),0.,1.));
  }
  // Neighbours that stand taller close off the sky.
  float shut=0.;
  shut+=clamp(at(v_cell+ivec2(1,0))-v_world.z,0.,1.6)*smoothstep(-.5,.5,v_local.x);
  shut+=clamp(at(v_cell-ivec2(1,0))-v_world.z,0.,1.6)*smoothstep(.5,-.5,v_local.x);
  shut+=clamp(at(v_cell+ivec2(0,1))-v_world.z,0.,1.6)*smoothstep(-.5,.5,v_local.y);
  shut+=clamp(at(v_cell-ivec2(0,1))-v_world.z,0.,1.6)*smoothstep(.5,-.5,v_local.y);
  float open=exp(-shut*.62)*mix(1.,.55,side);
  float lit=max(dot(n,light),0.)*(1.-shade);
  // Light bounces inside the narrow joint between two level blocks, which keeps flat areas calm.
  float joint=side*smoothstep(-.9,0.,v_local.z)*.32;
  vec3 diffuse=v_color*(lit*vec3(1.2,1.13,1.02)+open*vec3(.3,.34,.42)+joint);
  // A glazed surface: one window-shaped highlight and a soft bright room around it.
  vec3 r=reflect(-eye,n),h=normalize(light+eye);
  float fresnel=.045+.955*pow(1.-max(dot(n,eye),0.),5.);
  vec2 w=r.xy-light.xy*.5;
  float window=smoothstep(.3,.2,abs(w.x))*smoothstep(.24,.15,abs(w.y));
  window*=1.-.7*smoothstep(.03,.012,min(abs(w.x),abs(w.y)));
  float gloss=(window*1.5+pow(max(dot(n,h),0.),70.)*2.)*(1.-shade*.92)+smoothstep(-.1,1.,r.y)*.55;
  // Dark glazes would turn grey under a bright room, so they reflect less of it.
  gloss*=mix(.3,1.,smoothstep(0.,.25,max(v_color.r,max(v_color.g,v_color.b))));
  vec3 c=diffuse+gloss*fresnel*open*(1.-side*.6)*vec3(1.,.98,.94)*2.2;
  c=c/(1.+max(max(c.r,max(c.g,c.b))-.85,0.)*.7);
  o_color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;

/** One block with chamfered shoulders. Its underside is never seen, so it isn't there. */
function blockMesh() {
  const ring = (size: number, cut: number, z: number) =>
    [[size, -size + cut], [size, size - cut], [size - cut, size], [-size + cut, size], [-size, size - cut], [-size, -size + cut], [-size + cut, -size], [size - cut, -size]].map(([x, y]) => [x, y, z]);
  const rings = [ring(0.498, 0.05, -9), ring(0.498, 0.05, -0.09), ring(0.47, 0.06, -0.025), ring(0.42, 0.05, 0)];
  const out: number[] = [];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      out.push(...rings[k][i], ...rings[k][j], ...rings[k + 1][j], ...rings[k][i], ...rings[k + 1][j], ...rings[k + 1][i]);
    }
  for (let i = 0; i < 8; i++) out.push(0, 0, 0, ...rings[3][i], ...rings[3][(i + 1) % 8]);
  return new Float32Array(out);
}
const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });

/** A bed of glazed blocks that rises into your picture. Press it, and it presses back.
 * Change src and the new picture turns over block by block. */
export function TypeBed({
  src,
  relief,
  label = "",
  cell = 18,
  lift = 3.2,
  focus = 0.5,
  rise = 1,
  wave = 1,
  className = "",
}: {
  src: string;
  /** Greyscale height map: white stands tallest. Without one, bright areas of the picture rise. */
  relief?: string;
  /** Describes the picture. Leave empty when it is decoration. */
  label?: string;
  /** Block size in pixels. */
  cell?: number;
  /** Height of the tallest block, in blocks. */
  lift?: number;
  /** Which part of a wide picture to keep when the frame is narrow, from 0 (left) to 1 (right). */
  focus?: number;
  /** In a portrait frame, how much of the height the picture fills from the bottom. Its top edge carries on above. */
  rise?: number;
  /** How long a new picture takes to sweep across, in seconds. */
  wave?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<(src: string, relief?: string) => void>(() => {});
  const picture = useRef({ src, relief });
  picture.current = { src, relief };
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const node = canvas.current!;
    const gl = node.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!gl) return setFailed(true);
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return setFailed(true);
    }
    setFailed(false);
    const mesh = blockMesh();
    const buffer = gl.createBuffer();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const at = { grid: uniform("u_grid"), view: uniform("u_view"), distance: uniform("u_distance"), tilt: uniform("u_tilt"), light: uniform("u_light"), heights: uniform("u_heights"), colors: uniform("u_colors") };
    const texture = (unit: number) => {
      const made = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, made);
      for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      return made;
    };
    const heightsAt = texture(0);
    const colorsAt = texture(1);
    gl.uniform1i(at.heights, 0);
    gl.uniform1i(at.colors, 1);

    const still = matchMedia("(prefers-reduced-motion:reduce)");
    const sin = Math.sin(TILT);
    const cos = Math.cos(TILT);
    let cols = 0, rows = 0, wide = 1, tall = 1, distance = 1, ratio = 1;
    let height = new Float32Array(0), speed = height, goal = height, turnAt = height;
    let paint = new Uint8Array(0), next = paint;
    let images: [HTMLImageElement, HTMLImageElement | null] | null = null;
    let clock = 0, turning = 0, frame = 0, last = 0, slow = 0, visible = false, gone = false, ask = 0;
    const press = { x: 0, y: 0, on: 0, want: 0 };
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    // Where a point on the bed lands in the frame, both from 0 to 1.
    const toFrame = (x: number, y: number) => {
      const scale = distance / (distance + y * sin);
      return [0.5 + (x * scale) / wide, 0.5 - (y * cos * scale) / tall];
    };
    const toBed = (u: number, v: number) => {
      const up = (0.5 - v) * tall;
      const y = (up * distance) / (cos * distance - up * sin);
      return [((u - 0.5) * wide * (distance + y * sin)) / distance, y];
    };
    const sample = (image: HTMLImageElement) => {
      // Four samples per block each way is enough to average, and cheap to read back.
      const w = Math.min(640, Math.ceil(wide * 4)), h = Math.max(1, Math.round((w * tall) / wide));
      const sheet = document.createElement("canvas");
      sheet.width = w;
      sheet.height = h;
      const pen = sheet.getContext("2d", { willReadFrequently: true })!;
      const room = tall > wide ? h * rise : h;
      const scale = Math.max(w / image.naturalWidth, room / image.naturalHeight);
      const left = (w - image.naturalWidth * scale) * focus, across = image.naturalWidth * scale;
      pen.imageSmoothingQuality = "high";
      if (room < h) pen.drawImage(image, 0, 0, image.naturalWidth, 1, left, 0, across, h);
      pen.drawImage(image, left, h - room + (room - image.naturalHeight * scale) * 0.5, across, image.naturalHeight * scale);
      const { data } = pen.getImageData(0, 0, w, h);
      return (i: number, j: number) => {
        const [u, v] = toFrame(i + 0.5 - cols / 2, j + 0.5 - rows / 2);
        // One reading from the shrunken picture, so every block is a single clean color.
        const px = Math.max(0, Math.min(w - 1, Math.floor(u * w)));
        const py = Math.max(0, Math.min(h - 1, Math.floor(v * h)));
        return data.subarray((py * w + px) * 4, (py * w + px) * 4 + 3);
      };
    };
    const lay = (instant: boolean) => {
      if (!images || !cols) return;
      const color = sample(images[0]);
      const depth = images[1] ? sample(images[1]) : null;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const n = j * cols + i;
          const c = color(i, j);
          const d = depth ? depth(i, j) : c;
          // No two glazed blocks come out of the kiln quite the same.
          const odd = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
          const own = odd - Math.floor(odd);
          goal[n] = ((d[0] * 0.3 + d[1] * 0.59 + d[2] * 0.11) / 255) ** 1.25 * lift + own * 0.16;
          for (let k = 0; k < 3; k++) next[n * 4 + k] = Math.max(0, Math.min(255, c[k] + (own - 0.5) * 11));
          next[n * 4 + 3] = 255;
          const [u, v] = toFrame(i - cols / 2, j - rows / 2);
          // A block that already looks right has nothing to turn over for.
          const same = Math.abs(next[n * 4] - paint[n * 4]) + Math.abs(next[n * 4 + 1] - paint[n * 4 + 1]) + Math.abs(next[n * 4 + 2] - paint[n * 4 + 2]) < 12;
          turnAt[n] = same ? Infinity : clock + Math.hypot(1 - u, v * 0.7) * 0.95 * wave + own * 0.12;
        }
      if (instant) {
        paint.set(next);
        height.set(goal);
        speed.fill(0);
        turning = 0;
      } else turning = clock + 1 + wave * 1.2;
    };
    const step = (dt: number) => {
      clock += dt;
      press.on += (press.want - press.on) * Math.min(1, dt * 14);
      lean.x += (lean.tx - lean.x) * Math.min(1, dt * 3);
      lean.y += (lean.ty - lean.y) * Math.min(1, dt * 3);
      const px = press.x + cols / 2, py = press.y + rows / 2;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const n = j * cols + i;
          const h = height[n];
          const l = i ? height[n - 1] : h, r = i < cols - 1 ? height[n + 1] : h;
          const d = j ? height[n - cols] : h, u = j < rows - 1 ? height[n + cols] : h;
          let want = goal[n] + Math.sin(i * 0.21 + clock * 0.9) * Math.sin(j * 0.27 - clock * 0.7) * 0.13;
          if (press.on > 0.01) {
            const away = ((i + 0.5 - px) ** 2 + (j + 0.5 - py) ** 2) / 11;
            if (away < 6) want -= Math.exp(-away) * press.on * (1.5 + goal[n] * 0.65);
          }
          if (turning && paint[n * 4 + 3] !== 0 && clock > turnAt[n] && clock < turnAt[n] + 0.16) want -= 2.4;
          // Mostly its own spring, with a little of the neighbours', so a press travels.
          speed[n] += ((want - h) * 120 + (l + r + d + u - 4 * h - (goalAt(i - 1, j, n) + goalAt(i + 1, j, n) + goalAt(i, j - 1, n) + goalAt(i, j + 1, n) - 4 * goal[n])) * 70 - speed[n] * 8.5) * dt;
        }
      for (let n = 0; n < height.length; n++) {
        height[n] = Math.max(-2, Math.min(lift + 2.5, height[n] + speed[n] * dt));
        if (turning && clock > turnAt[n] + 0.08) for (let k = 0; k < 3; k++) paint[n * 4 + k] += (next[n * 4 + k] - paint[n * 4 + k]) * 0.35 + Math.sign(next[n * 4 + k] - paint[n * 4 + k]) * 0.51;
      }
      if (turning && clock > turning) {
        turning = 0;
        paint.set(next);
      }
    };
    const goalAt = (i: number, j: number, self: number) => (i < 0 || j < 0 || i >= cols || j >= rows ? goal[self] : goal[j * cols + i]);
    const render = () => {
      if (gone || !cols || gl.isContextLost()) return;
      gl.viewport(0, 0, node.width, node.height);
      gl.clearColor(0.03, 0.03, 0.04, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, cols, rows, 0, gl.RED, gl.FLOAT, height);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, paint);
      gl.uniform2i(at.grid, cols, rows);
      gl.uniform2f(at.view, wide, tall);
      gl.uniform1f(at.distance, distance);
      gl.uniform2f(at.tilt, lean.x * 0.035, TILT + lean.y * 0.03);
      gl.uniform2f(at.light, lean.x, lean.y);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 3, cols * rows);
    };
    const draw = (now: number) => {
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      // A machine that keeps missing frames gets fewer pixels, not fewer blocks.
      slow = passed > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && ratio > 0.8) {
        slow = 0;
        ratio *= 0.75;
        fit();
      }
      const steps = Math.max(1, Math.ceil(passed / 0.009));
      for (let i = 0; i < steps; i++) step(passed / steps);
      render();
      if (visible && !document.hidden && !still.matches) frame = requestAnimationFrame(draw);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (visible && !document.hidden && !still.matches) frame = requestAnimationFrame(draw);
      else render();
    };
    const fit = () => {
      node.width = Math.max(1, Math.round(node.clientWidth * ratio));
      node.height = Math.max(1, Math.round(node.clientHeight * ratio));
    };
    const resize = new ResizeObserver(() => {
      const w = node.clientWidth, h = node.clientHeight;
      if (!w || !h) return;
      ratio = Math.min(devicePixelRatio || 1, 2);
      fit();
      // ponytail: caps at about 9,000 blocks by growing them; move the springs to the GPU if a wall-size screen needs more.
      const size = Math.max(cell, Math.sqrt((w * h * 1.5) / 9000));
      wide = w / size;
      tall = h / size;
      distance = tall * 1.7;
      const [, top] = toBed(0, -0.04);
      const [right] = toBed(1, -0.04);
      const [, bottom] = toBed(0, 1);
      cols = Math.ceil(right * 2) + 4;
      rows = Math.ceil(Math.max(top, -bottom) * 2) + 6;
      height = new Float32Array(cols * rows);
      [speed, goal, turnAt] = [0, 0, 0].map(() => new Float32Array(cols * rows));
      paint = new Uint8Array(cols * rows * 4);
      next = new Uint8Array(cols * rows * 4);
      lay(true);
      render();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    show.current = (from, map) => {
      const mine = ++ask;
      Promise.all([load(from), map ? load(map).catch(() => null) : null]).then(
        (loaded) => {
          if (gone || mine !== ask) return;
          const first = !images;
          images = loaded;
          lay(first || still.matches);
          if (first && !still.matches) height.fill(-1.2); // The first picture stands up out of a flat bed.
          node.dataset.ready = "";
          start();
        },
        () => mine === ask && !gone && !images && setFailed(true),
      );
    };
    const move = (event: PointerEvent) => {
      const r = node.getBoundingClientRect();
      const u = (event.clientX - r.left) / r.width, v = (event.clientY - r.top) / r.height;
      [press.x, press.y] = toBed(u, v);
      press.want = event.buttons ? 1.6 : 1;
      lean.tx = u * 2 - 1;
      lean.ty = 1 - v * 2;
    };
    const leave = () => {
      press.want = lean.tx = lean.ty = 0;
    };
    const down = (event: PointerEvent) => {
      if (still.matches) return;
      move(event);
      const px = press.x + cols / 2, py = press.y + rows / 2;
      for (let n = 0; n < speed.length; n++) speed[n] -= 34 * Math.exp(-(((n % cols) + 0.5 - px) ** 2 + (Math.floor(n / cols) + 0.5 - py) ** 2) / 9);
    };
    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
    };
    const restored = () => setRevision((n) => n + 1);
    resize.observe(node);
    sight.observe(node);
    show.current(picture.current.src, picture.current.relief);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointerup", move);
    node.addEventListener("pointerleave", leave);
    node.addEventListener("pointercancel", leave);
    node.addEventListener("webglcontextlost", lost);
    node.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", start);
    still.addEventListener("change", start);
    return () => {
      gone = true;
      show.current = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointerup", move);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("pointercancel", leave);
      node.removeEventListener("webglcontextlost", lost);
      node.removeEventListener("webglcontextrestored", restored);
      document.removeEventListener("visibilitychange", start);
      still.removeEventListener("change", start);
      gl.deleteTexture(heightsAt);
      gl.deleteTexture(colorsAt);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [cell, lift, focus, rise, wave, revision]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else show.current(src, relief);
  }, [src, relief]);

  return (
    <div className={`forme-bed ${className}`} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      {failed && <img src={src} alt="" style={{ objectPosition: `${focus * 100}% 50%` }} />}
      <canvas ref={canvas} hidden={failed} />
    </div>
  );
}
