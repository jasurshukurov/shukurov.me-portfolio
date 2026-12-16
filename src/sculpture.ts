import {
  CatmullRomCurve3,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

// Parameterize each closed curve by arc length for evenly spaced seams.
export type Shape = "Trefoil" | "Weave" | "Coil";
function geometryFor(shape: Shape) {
  const path = new CatmullRomCurve3(
    Array.from({ length: 320 }, (_, i) => {
      const t = (Math.PI * i) / 160;
      if (shape === "Weave") {
        const r = 2.2 + 0.96 * Math.cos(2 * t);
        return new Vector3(r * Math.cos(3 * t), r * Math.sin(3 * t), 1.06 * Math.sin(4 * t));
      }
      if (shape === "Coil") {
        const r = 2.3 + 0.78 * Math.cos(10 * t);
        return new Vector3(r * Math.cos(t), r * Math.sin(t), 0.78 * Math.sin(10 * t));
      }
      return new Vector3(
        Math.sin(t) + 2 * Math.sin(2 * t),
        Math.cos(t) - 2 * Math.cos(2 * t),
        -1.12 * Math.sin(3 * t),
      );
    }),
    true,
  );
  path.arcLengthDivisions = 1200;
  const thickness = { Trefoil: 0.63, Weave: 0.43, Coil: 0.32 }[shape];
  return new TubeGeometry(path, shape === "Coil" ? 600 : 360, thickness, 44, true);
}

const vertexShader = `
varying vec3 pos, n, center;
varying vec2 tex;
void main(){
  n = normalMatrix * normal;
  pos = (modelViewMatrix * vec4(position,1.)).xyz;
  center = position;
  tex = uv;
  gl_Position = projectionMatrix * vec4(pos,1.);
}`;

// Analytic studio lighting avoids an environment download. A broad softbox,
// hard edge lights and a dark horizon give chrome and enamel distinct finishes.
const fragmentShader = `
varying vec3 pos, n, center;
varying vec2 tex;
float band(float v,float a,float b,float s){
  return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));
}
void main(){
  vec3 N=normalize(n), V=normalize(-pos);
  vec3 r=reflect(-V,N);
  float f=pow(1.-max(dot(V,N),0.),3.);
  float y=r.y+.17*r.x+.1*r.z;
  float sky=smoothstep(-.12,.62,y);
  vec3 metal=mix(vec3(.07,.078,.075),vec3(.84,.87,.90),sky);
  metal+=vec3(.60,.62,.62)*band(y,-.82,-.26,.23);
  metal+=vec3(.35)*band(y,-.46,-.32,.085);
  metal*=1.-.84*band(r.x+.25*r.z,.32,.79,.08)*smoothstep(-.15,.18,y);
  metal+=vec3(.57)*band(y,.37,.61,.06)*smoothstep(-.22,.16,r.z);
  metal+=vec3(.74)*band(r.x-.3*r.z,-.73,-.63,.018);
  metal+=vec3(.46)*band(y,-.18,-.15,.016);
  metal+=vec3(.22,.27,.03)*pow(max(0.,dot(r,normalize(vec3(.4,-.6,-.72)))),8.);
  float u=fract(tex.x+.095);
  float panel=band(u,.084,.338,.001)+band(u,.68,.737,.001);
  float pin=band(u,.073,.078,.001)+band(u,.347,.352,.001)+band(u,.672,.676,.001);
  float seam=band(u,.080,.084,.0009)+band(u,.338,.342,.0009)
      +band(u,.676,.68,.0009)+band(u,.737,.741,.0009);
  float light=dot(N,normalize(vec3(-.32,.82,.52)));
  vec3 paint=mix(vec3(.22,.31,.005),vec3(.82,1.,.015),smoothstep(-.8,.28,light));
  paint+=.18*metal+.24*band(y,.48,.58,.04);
  vec3 col=mix(metal,paint,panel+pin);
  col=mix(col,vec3(.035,.045,.04),seam);
  float grip=band(u,.77,.9,.001);
  float grooves=pow(.5+.5*cos(u*1150.),3.);
  col=mix(col,vec3(.04)+metal*(.09+.28*grooves),grip);
  col+=.34*f;
  float ao=smoothstep(.95,2.95,length(center.xy));
  col*=mix(.48,1.,ao)*smoothstep(-15.5,-10.,pos.z);
  gl_FragColor=vec4(col,1.);
}`;

export function mount(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 11.7;
  const scene = new Scene();
  const geometry = geometryFor("Trefoil");
  const material = new ShaderMaterial({ vertexShader, fragmentShader });
  const knot = new Mesh(geometry, material);
  scene.add(knot);
  let id = 0,
    last = 0,
    time = 0,
    visible = false;
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    pitch = 0,
    spin = 0,
    angle = 0;
  let stopped = false;
  let drag: { x: number; y: number } | undefined;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const paused = () => stopped || reduced.matches || document.hidden || !visible;
  function render() {
    const scroll = reduced.matches ? 0 : Math.min(scrollY / innerHeight, 1);
    knot.rotation.set(
      0.12 + pitch + 0.17 * dx,
      -0.28 + angle + 0.28 * dy + scroll,
      0.36 + Math.sin(time * 0.36) * 0.17 - 0.6 * scroll,
    );
    knot.position.y = -0.14 + 0.09 * Math.sin(time * 1.2);
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    id = 0;
    if (paused()) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    if (dt >= 1 / 50) {
      time += dt;
      last = now;
      const ease = 1 - Math.exp(-7 * dt);
      dx += (x - dx) * ease;
      dy += (y - dy) * ease;
      angle += (spin + 0.29 * Math.sin(0.62 * time) - angle) * (drag ? 0.5 : ease);
      render();
    }
    id = requestAnimationFrame(frame);
  }
  function resume() {
    if (!paused() && !id) id = requestAnimationFrame(frame);
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    resume();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => {
    const size = Math.min(1250, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.8)));
    renderer.setSize(size, size, false);
    render();
  });
  resize.observe(canvas);
  function down(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
  }
  function up() {
    drag = undefined;
  }
  function move(e: PointerEvent) {
    if (drag && canvas.hasPointerCapture(e.pointerId)) {
      spin += (e.clientX - drag.x) * 0.014;
      pitch += (e.clientY - drag.y) * 0.012;
      drag = { x: e.clientX, y: e.clientY };
      if (paused()) {
        angle = spin;
        render();
      }
    } else if (e.pointerType === "mouse") {
      x = (e.clientY / innerHeight) * 2 - 1;
      y = (e.clientX / innerWidth) * 2 - 1;
    }
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("lostpointercapture", up);
  window.addEventListener("pointermove", move);
  document.addEventListener("visibilitychange", resume);
  reduced.addEventListener("change", resume);
  render();
  canvas.dataset.ready = "true";
  return {
    shape(value: Shape) {
      const previous = knot.geometry;
      knot.geometry = geometryFor(value);
      previous.dispose();
      pitch = 0;
      spin = 0;
      angle = 0;
      render();
    },
    rotate(direction: number) {
      spin += direction * 0.6;
      if (paused()) {
        angle = spin;
        render();
      }
    },
    stop(value: boolean) {
      stopped = value;
      resume();
    },
    dispose() {
      cancelAnimationFrame(id);
      resize.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("lostpointercapture", up);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
      material.dispose();
      knot.geometry.dispose();
      renderer.dispose();
    },
  };
}
