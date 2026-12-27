/* IAD that moves: draws the list of buffers of run-scene.js with WebGL. The light throws a shadow that is made new for every picture. MIT License. */
(() => {
'use strict';
const S = window.STModel, { ID, move, on, rot, pt } = S.kit, IAD = S.IAD;
const VS = 'attribute vec3 p;attribute vec4 n,c;uniform mat4 M,V,S;varying vec3 N,C,P,Q;varying vec2 K;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n.xyz;C=c.rgb;K=vec2(c.a,n.w);Q=(S*w).xyz*.5+.5;gl_Position=V*w;}';
const FS = `precision highp float;varying vec3 N,C,P,Q;varying vec2 K;uniform vec3 E,L,A;uniform sampler2D D;uniform float G,W;
float un(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float sh(float b){if(Q.x<.01||Q.x>.99||Q.y<.01||Q.y>.99)return 1.;float s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283;for(int i=0;i<6;i++){float f=float(i),r=sqrt((f+.5)/6.)*.0011;s+=step(Q.z-b,un(texture2D(D,Q.xy+vec2(cos(f*2.4+a),sin(f*2.4+a))*r)));}return s/6.;}
vec3 env(vec3 r,float g){float s=.05+g*.75,y=r.y;vec3 o=mix(vec3(.42,.43,.45),vec3(.95,.98,1.02),smoothstep(-.45-s,.4+s,y));o+=vec3(1.3)*(smoothstep(.1-s*.6,.1+s*.6,y)-smoothstep(.8-s*.6,.8+s*.6,y))*(1.-smoothstep(.45-s,.55+s,abs(atan(r.x,r.z)-.7)));return o+vec3(.9)*smoothstep(.86-s*.5,.95+s*.5,y);}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 v=normalize(E-P),n=normalize(N),l=L;float me=K.x,g=max(K.y,.12);vec3 k=C*C;
if(G>.5){n=vec3(0.,1.,0.);vec2 u=P.xz/1000.;float d=length(P-E);vec2 q=abs(fract(u-.5)-.5);float w=.0015+d*.0000011,li=1.-smoothstep(w,w*2.5,min(q.x,q.y));k=mix(vec3(.46,.48,.5),vec3(.34,.36,.38),li*.55*smoothstep(26000.,6000.,d));vec2 z=abs(P.xz-vec2(0.,0.));float r=length(P.xz);if(abs(r-3560.)<38.)k=mix(k,vec3(.93,.66,.02),W);me=0.;g=.75;}
if(dot(n,v)<0.)n=-n;float nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),s=nl>0.?sh(.0009+.0022*(1.-nl)):0.;vec3 h=normalize(l+v),f0=mix(vec3(.04),k,me),F=f0+(max(vec3(1.-g),f0)-f0)*pow(1.-nv,5.);float a2=g*g*g*g,nh=max(dot(n,h),0.),q=nh*nh*(a2-1.)+1.,sp=min(a2/(3.1416*q*q)/(4.*mix(nl*nv,1.,g*g*.5)+.05),10.);
vec3 am=mix(vec3(.36,.36,.38),vec3(.86,.89,.94),n.y*.5+.5),o=k*(1.-me)*(am*.72*(.8+.2*s)+vec3(1.,.97,.93)*nl*s*1.15)+env(reflect(-v,n),g)*F*(1.-.45*g)*(.75+.25*s)+F*sp*nl*s*.9;
o=sqrt(tone(o*.8));if(G>.5)o=mix(o,A,smoothstep(6500.,15000.,length(P.xz-vec2(600.,0.))));gl_FragColor=vec4(o,1.);}`;
const ZF = 'precision highp float;varying vec3 Q;void main(){vec4 v=fract(Q.z*vec4(1.,255.,65025.,16581375.));v-=v.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=v;}';
const SM = 2048, R = 4100, MID = [500, 1300, 0], DIR = [.42, .82, .39];
IAD.RunView = class {
  constructor(cv, back) {
    this.cv = cv; this.back = back; const g = this.g = cv.getContext('webgl', { antialias: true, alpha: false }); if (!g) { this.dead = true; return; }
    const prog = f => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } ['p', 'n', 'c'].forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); const o = { p }; for (const n of ['M', 'V', 'S', 'E', 'L', 'A', 'D', 'G', 'W']) o[n] = g.getUniformLocation(p, n); return o; };
    this.pm = prog(FS); this.pz = prog(ZF); for (let i = 0; i < 3; i++) g.enableVertexAttribArray(i);
    const tx = this.tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, SM, SM, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tx, 0); const rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, SM, SM); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); g.bindFramebuffer(g.FRAMEBUFFER, null);
    const l = Math.hypot(...DIR); this.L = DIR.map(x => x / l); const O = ID(); O[0] = O[5] = 1 / R; O[10] = -1 / (R * 1.5); this.S = on(O, rot(0, Math.asin(this.L[1])), rot(1, -Math.atan2(this.L[0], this.L[2])), move(...MID.map(x => -x)));
    const f = new Float32Array(30), s = 16000; [[-s, -s], [s, s], [s, -s], [-s, -s], [-s, s], [s, s]].forEach(([x, z], i) => f.set([x, 0, z], i * 5)); this.floor = { data: f.buffer, n: 6 };
    this.mid = [1100, 1450, 0]; this.yaw = -.55; this.pitch = .3; this.far = 9000; this.scale = 1; this.line = 1; this.touch();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; this.onlost && this.onlost(); });
  }
  touch() {
    const c = this.cv, P = new Map(); let d0 = 0, m0 = null, moved = 0; c.style.touchAction = 'none'; const two = () => { const [a, b] = [...P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; };
    c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch { /* old browser */ } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) [d0, m0] = two(); };
    c.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], x = n[0] - o[0], y = n[1] - o[1]; P.set(e.pointerId, n); if (P.size === 1) { if (e.shiftKey || e.buttons === 2) this.slide(x, y); else { this.yaw += x * .007; this.pitch = Math.max(-.02, Math.min(1.54, this.pitch + y * .007)); } } else if (P.size === 2) { const [d, m] = two(); this.slide(m[0] - m0[0], m[1] - m0[1]); if (d > 10) this.zoom(d0 / d); d0 = d; m0 = m; } if (this.onmove) this.onmove(P.size); };
    c.onpointerup = c.onpointercancel = e => { P.delete(e.pointerId); if (P.size === 2) [d0, m0] = two(); }; c.oncontextmenu = e => e.preventDefault(); c.onwheel = e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * .001)); };
    c.onkeydown = e => { const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); this.yaw += k[0]; this.pitch = Math.max(-.02, Math.min(1.54, this.pitch + k[1])); } else if (e.key === '+' || e.key === '=') this.zoom(.88); else if (e.key === '-') this.zoom(1.14); };
  }
  zoom(k) { this.far = Math.max(350, Math.min(22000, this.far * k)); }
  slide(x, y) { const u = this.dist() * .6 / (this.cv.clientHeight || 1), c = Math.cos(this.yaw), s = Math.sin(this.yaw), sp = Math.sin(this.pitch), cp = Math.cos(this.pitch); this.mid = [this.mid[0] - (c * x - s * sp * y) * u, Math.max(0, this.mid[1] + cp * y * u), this.mid[2] - (s * x + c * sp * y) * u]; }
  dist() { const c = this.cv; return this.far / Math.min(1, Math.max(.62, c.clientWidth / c.clientHeight || 1)); }
  buf(q) { const g = this.g; if (!q.b) { q.b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, q.b); g.bufferData(g.ARRAY_BUFFER, q.data, q.live ? g.DYNAMIC_DRAW : g.STATIC_DRAW); if (!q.live) q.data = null; } else { g.bindBuffer(g.ARRAY_BUFFER, q.b); if (q.live && q.fresh) { g.bufferSubData(g.ARRAY_BUFFER, 0, q.data); q.fresh = false; } } g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.vertexAttribPointer(1, 4, g.BYTE, true, 20, 12); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 20, 16); }
  draw(list) {
    if (this.dead) return; const g = this.g, c = this.cv, r = Math.min(2, devicePixelRatio || 1) * this.scale, w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.enable(g.DEPTH_TEST); const z = this.pz; g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, SM, SM); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(z.p); g.uniformMatrix4fv(z.V, false, this.S); g.uniformMatrix4fv(z.S, false, this.S);
    for (const [q, m, n] of list) { const k = Math.min(n === undefined ? q.big : n, q.big); if (!k) continue; g.uniformMatrix4fv(z.M, false, m); this.buf(q); g.drawArrays(g.TRIANGLES, 0, k); }
    const d = this.dist(), f = 3.33, near = Math.max(40, d * .06), far = d + 24000, P = new Float32Array([f * h / w, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]), V = this.V = on(P, move(0, 0, -d), rot(0, this.pitch), rot(1, this.yaw), move(...this.mid.map(x => -x))), cp = Math.cos(this.pitch), e = this.eye = [this.mid[0] - Math.sin(this.yaw) * cp * d, this.mid[1] + Math.sin(this.pitch) * d, this.mid[2] + Math.cos(this.yaw) * cp * d], p = this.pm, B = this.back;
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.clearColor(...B, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(p.p); g.uniformMatrix4fv(p.V, false, V); g.uniformMatrix4fv(p.S, false, this.S); g.uniform3fv(p.E, e); g.uniform3fv(p.L, this.L); g.uniform3fv(p.A, B); g.uniform1i(p.D, 0); g.bindTexture(g.TEXTURE_2D, this.tx); g.uniform1f(p.W, this.line);
    g.uniform1f(p.G, 0); for (const [q, m, n] of list) { g.uniformMatrix4fv(p.M, false, m); this.buf(q); g.drawArrays(g.TRIANGLES, 0, n === undefined ? q.n : n); }
    if (e[1] > 5) { g.uniform1f(p.G, 1); g.uniformMatrix4fv(p.M, false, ID()); this.buf(this.floor); g.drawArrays(g.TRIANGLES, 0, 6); }
  }
  /* place on the page of a point, null = behind the eye */
  spot(p) { const q = pt(this.V, p); return q[3] <= 0 ? null : [(q[0] / q[3] + 1) / 2 * this.cv.clientWidth, (1 - q[1] / q[3]) / 2 * this.cv.clientHeight]; }
};
})();
