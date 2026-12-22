/* Picture quality. While something moves, each frame is drawn once. When it stops, up to SAMPLES frames are drawn with
   the sun, the sky light and the camera moved a little each time, and averaged: soft shadows, light that thins out in
   corners and under balconies, and clean edges, without a costly effect that runs all the time. */
import {
  AddEquation, CustomBlending, DirectionalLight, HalfFloatType, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Mesh,
  OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SrcAlphaFactor, Vector3, WebGLRenderTarget, ZeroFactor,
} from 'three';

const SAMPLES = 56, SHOW = 6;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export class Pipeline {
  constructor(renderer, scene, camera) {
    Object.assign(this, { renderer, scene, camera, n: 0, size: [1, 1] });
    const light = (px) => {
      const l = new DirectionalLight('#fff', 1);
      l.castShadow = true; l.shadow.mapSize.set(px, px); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.04;
      scene.add(l, l.target);
      return l;
    };
    this.sun = light(2048); this.dome = light(1024);
    this.sky = new HemisphereLight('#fff', '#000', 1); this.bounce = new HemisphereLight('#000', '#fff', 1);
    scene.add(this.sky, this.bounce);
    this.sunDir = new Vector3(0.36, 0.74, 0.82).normalize();
    this.look = { sun: 3, sky: 1 };

    const rt = (samples, mips) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples, depthBuffer: !mips, generateMipmaps: mips, minFilter: mips ? LinearMipmapLinearFilter : LinearFilter });
    this.live = rt(4, false); this.one = rt(0, false); this.sum = rt(0, true);
    this.quad = new Mesh(new PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.flat = new Scene(); this.flat.add(this.quad); this.eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.add = new ShaderMaterial({
      uniforms: { t: { value: null }, a: { value: 1 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D t; uniform float a; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(24.)), a); }',
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: ZeroFactor, toneMapped: false,
    });
    this.show = new ShaderMaterial({
      uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, glow: { value: 0 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D a, b; uniform float k, glow; varying vec2 vUv;
        float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
        void main(){
          vec3 c = mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, k);
          if (glow > 0.) { vec3 g = vec3(0.); for (int i = 3; i < 7; i++) g += max(textureLod(b, vUv, float(i)).rgb - .35, 0.); c += g * glow * k; }
          vec2 q = vUv - .5; c *= 1. - dot(q, q) * .38;
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb += (grain(gl_FragCoord.xy) - .5) / 200.;
        }`,
    });
  }

  resize(w, h) {
    this.size = [w, h];
    [this.live, this.one, this.sum].forEach((t) => t.setSize(w, h));
    this.reset();
  }

  /* centre and radius (metres) of the part of the street that gets shadows */
  aim(centre, radius) {
    this.centre = centre; this.radius = radius;
    for (const l of [this.sun, this.dome]) {
      const c = l.shadow.camera;
      c.left = c.bottom = -radius; c.right = c.top = radius; c.near = 1; c.far = radius * 5; c.updateProjectionMatrix();
      l.target.position.copy(centre);
    }
  }

  /* can this device draw into the pictures that are averaged? */
  works() {
    const gl = this.renderer.getContext();
    const ok = [this.live, this.one, this.sum].every((t) => { this.renderer.setRenderTarget(t); return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; });
    this.renderer.setRenderTarget(null);
    return ok && !gl.isContextLost();
  }

  reset() { this.n = 0; }
  get done() { return this.n >= SAMPLES; }

  place(light, dir) { light.position.copy(this.centre).addScaledVector(dir, this.radius * 2.4); }

  drawTo(target, material) {
    const r = this.renderer;
    r.setRenderTarget(target);
    if (material) { this.quad.material = material; r.render(this.flat, this.eye); } else { r.shadowMap.needsUpdate = true; r.clear(); r.render(this.scene, this.camera); }
  }

  /* one frame; moving = something is being animated or dragged */
  frame(moving) {
    const { sun, dome, sky, look, camera, size: [w, h] } = this;
    if (moving || !this.n) {
      this.place(sun, this.sunDir); this.place(dome, new Vector3(0.12, 0.85, 0.5).normalize());
      sun.intensity = look.sun; dome.intensity = look.sky * 0.4; sky.intensity = look.sky * 0.3;
      camera.clearViewOffset();
      this.drawTo(this.live);
      this.n = moving ? 0 : 1;
      this.present(0);
      return;
    }
    const i = this.n;
    /* sun: a point on a small disc; sky: a direction from the whole dome */
    const a = halton(i, 2) * 6.2832, r = Math.sqrt(halton(i, 3)) * 0.022, side = new Vector3(0, 1, 0).cross(this.sunDir).normalize(), up = side.clone().cross(this.sunDir);
    this.place(sun, this.sunDir.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).normalize());
    const y = 0.04 + 0.96 * halton(i, 5), p = halton(i, 7) * 6.2832, s = Math.sqrt(1 - y * y);
    this.place(dome, new Vector3(Math.cos(p) * s, y, Math.sin(p) * s));
    sun.intensity = look.sun; dome.intensity = look.sky; sky.intensity = 0;
    camera.setViewOffset(w, h, halton(i, 11) - 0.5, halton(i, 13) - 0.5, w, h);
    this.drawTo(this.one);
    camera.clearViewOffset();
    this.add.uniforms.t.value = this.one.texture; this.add.uniforms.a.value = 1 / i;
    const auto = this.renderer.autoClear; this.renderer.autoClear = false;
    this.drawTo(this.sum, this.add);
    this.renderer.autoClear = auto;
    this.n++;
    this.present(Math.min(1, Math.max(0, (this.n - SHOW) / 14)));
  }

  present(k) {
    const u = this.show.uniforms;
    u.a.value = this.live.texture; u.b.value = this.sum.texture; u.k.value = k;
    this.drawTo(null, this.show);
  }
}
