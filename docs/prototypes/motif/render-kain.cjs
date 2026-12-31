// Merender motif batik sebagai foto kain untuk hero home (bukan animasi; hasilnya fail gambar biasa).
// node docs/prototypes/motif/render-kain.cjs <folder keluar> [skala 0-1] [desktop|mobile]
const { chromium } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const out = process.argv[2], skala = +(process.argv[3] || 1), pilih = process.argv[4];
const svg = fs.readFileSync(path.join(__dirname, 'kain-animasi.svg'), 'utf8');
const SHOT = {
  desktop: { w: 2560, h: 1360, cam: [-0.12, -2.1, 2.15], look: [-0.1, 0.02, 0], fov: 1.75, focus: [0.62, 0.0], key: [0.95, 0.35, 0.62], pool: [0.78, 0.12, 1.02], uv: [0.335, 0.5, 0.46, 0.55] },
  mobile: { w: 1170, h: 1900, cam: [0.0, -1.9, 2.5], look: [0.0, -0.12, 0], fov: 1.75, focus: [0.12, 0.45], key: [0.95, 0.35, 0.62], pool: [0.15, 0.62, 0.95], uv: [0.47, 0.5, 0.5, 0.55] },
};
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R,J,L; uniform vec3 C,T,K; uniform vec4 U; uniform vec3 P; uniform vec2 F; uniform float V,SEED; uniform sampler2D M;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fold(vec2 p,float a,float off,float bend,float w,float hgt){vec2 d=vec2(cos(a),sin(a)),n=vec2(-d.y,d.x);float t=dot(p,d),s=dot(p,n)-off-bend*t*t-.10*sin(t*1.7+off*5.)-.05*(ns(vec2(t*2.2,off*9.))-.5);
  float ww=w*(.75+.5*ns(vec2(t*.9+off*3.,off*7.)));float q=s/ww;float asym=q>0.?q*1.55:q*.8;return hgt*(.7+.5*ns(vec2(t*.8,off*4.)))*exp(-asym*asym);}
float H(vec2 p){float h=0.;
  h+=fold(p,1.02,-.05,.10,.20,.30);h+=fold(p,1.16,-.62,.05,.17,.26);h+=fold(p,.93,.52,-.06,.22,.30);h+=fold(p,1.08,1.12,.04,.19,.27);h+=fold(p,1.22,-1.18,-.05,.20,.27);h+=fold(p,1.0,1.72,.03,.2,.28);h+=fold(p,1.1,-1.75,.03,.2,.28);
  h+=fold(p,.62,.24,.18,.075,.075);h+=fold(p,1.42,-.34,-.12,.07,.07);h+=fold(p,.78,.86,.1,.06,.06);h+=fold(p,1.35,-.92,.12,.07,.07);
  h+=.09*(ns(p*1.25+3.)-.5)+.022*(ns(p*3.6+9.)-.5);return h*.8;}
vec3 N(vec2 p,float e){return normalize(vec3(H(p-vec2(e,0))-H(p+vec2(e,0)),H(p-vec2(0,e))-H(p+vec2(0,e)),2.*e));}
void main(){vec2 q=(gl_FragCoord.xy+J-.5*R)/R.y;vec3 f=normalize(T-C),r=normalize(cross(f,vec3(0,0,1))),u=cross(r,f);
  float fd=dot(vec3(F,.18)-C,f);vec3 ro=C+(r*L.x+u*L.y);vec3 tgt=C+(f*V+r*q.x+u*q.y)*(fd/V);vec3 rd=normalize(tgt-ro);
  float t=(.75-ro.z)/rd.z,pt=t;bool hit=false;for(int i=0;i<150;i++){vec3 p=ro+rd*t;float d=p.z-H(p.xy);if(d<.0008){hit=true;break;}pt=t;t+=max(d*.42,.0015);}
  vec3 p=ro+rd*t;vec3 n=N(p.xy,.006);
  // panjang sebenar kain merentas lipatan, supaya motif tidak tertarik pada cerun
  vec2 e=vec2(.88,-.475);float s0=dot(p.xy,e),ln=s0+2.6,sd=ln/72.,ex=0.,hp=H(p.xy-e*ln);for(int i=1;i<=72;i++){float hc=H(p.xy-e*(ln-sd*float(i)));float dh=hc-hp;ex+=sqrt(sd*sd+dh*dh)-sd;hp=hc;}
  vec2 cl=p.xy+e*(ex*.85-U.w*.7);
  vec2 uv=U.xy+cl*U.z*vec2(1.,1.2)*mat2(.985,-.17,.17,.985);
  vec3 a=pow(texture(M,vec2(uv.x,uv.y)).rgb,vec3(2.2));
  // celupan: warna tidak rata seperti kain sebenar
  a*=.86+.28*ns(cl*7.)*ns(cl*23.+4.);a=a*1.12+vec3(.010,.015,.020);
  // tenunan kapas
  vec2 w=cl*330.;float wv=sin(w.x)*sin(w.y)*.5+.5*sin(w.x*.5+w.y*.5);vec3 bn=normalize(n+vec3(cos(w.x)*.11,cos(w.y)*.11,0.));a*=.93+.09*wv;
  vec3 l=normalize(K);float sh=1.;float st=.012+.012*hs(gl_FragCoord.xy+SEED);vec3 lj=normalize(l+.10*(vec3(hs(gl_FragCoord.xy*1.3+SEED),hs(gl_FragCoord.xy*1.7+SEED+3.),hs(gl_FragCoord.xy*2.1+SEED+7.))-.5));
  for(int i=0;i<44;i++){vec3 s=p+n*.004+lj*st;float d=s.z-H(s.xy);sh=min(sh,smoothstep(-.012,.03,d));st+=.018+st*.05;if(sh<.01)break;}
  float ao=1.;for(int i=1;i<=5;i++){float d=.05*float(i);ao-=max(0.,(d-(p.z+d*n.z-H(p.xy+n.xy*d))))*1.6/float(i);}ao=clamp(ao,.12,1.);
  float dl=max(dot(bn,l),0.);float wrap=max((dot(bn,l)+.25)/1.25,0.);
  float pool=exp(-pow(length((p.xy-P.xy)*vec2(1.,1.15))/P.z,2.)*1.35);
  vec3 key=vec3(1.,.80,.58)*5.4*pool,fill=vec3(.34,.50,.66)*.17*(.22+.78*pool);
  vec3 h=normalize(l-rd);float sp=pow(max(dot(bn,h),0.),22.)*.028;float rim=pow(1.-max(dot(n,-rd),0.),3.)*.05;
  vec3 c=a*key*(dl*.85+wrap*.15)*sh+a*fill*ao*3.+key*sp*sh+vec3(.5,.62,.72)*rim*pool*ao;
  o=vec4(c,1.);}`;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
  for (const [nama, s] of Object.entries(SHOT)) {
    if (pilih && pilih !== nama) continue;
    const p = await b.newPage();
    const W = Math.round(s.w * skala), Ht = Math.round(s.h * skala);
    const r = (console.time(nama), await p.evaluate(async ({ svg, FS, s, W, Ht, N }) => {
      const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await im.decode();
      const tc = document.createElement('canvas'); tc.width = 4096; tc.height = 3413; tc.getContext('2d').drawImage(im, 0, 0, 4096, 3413);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = Ht; const g = cv.getContext('webgl2', { preserveDrawingBuffer: true }); g.getExtension('EXT_color_buffer_float');
      const dbg = g.getExtension('WEBGL_debug_renderer_info'); const gpu = dbg && g.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
      const prog = (fs) => { const P = g.createProgram(); for (const [t, x] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(P, h); } g.linkProgram(P); return P; };
      const A = prog(FS); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(A, 0, 'a'); g.linkProgram(A); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const mt = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, mt); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tc); g.generateMipmap(g.TEXTURE_2D);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT], [g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      const ft = g.createTexture(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, ft); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, W, Ht); const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ft, 0);
      g.getExtension('EXT_float_blend'); g.viewport(0, 0, W, Ht); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(A);
      const u = (n) => g.getUniformLocation(A, n); g.uniform2f(u('R'), W, Ht); g.uniform3fv(u('C'), s.cam); g.uniform3fv(u('T'), s.look); g.uniform3fv(u('K'), s.key); g.uniform4fv(u('U'), s.uv); g.uniform3fv(u('P'), s.pool); g.uniform2fv(u('F'), s.focus); g.uniform1f(u('V'), s.fov); g.uniform1i(u('M'), 0);
      g.enable(g.SCISSOR_TEST); const hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
      for (let i = 1; i <= N; i++) { const rr = Math.sqrt(hal(i, 2)) * .034, th = hal(i, 3) * 6.2832; g.uniform2f(u('J'), hal(i, 5) - .5, hal(i, 7) - .5); g.uniform2f(u('L'), rr * Math.cos(th), rr * Math.sin(th)); g.uniform1f(u('SEED'), i * 1.37); for (let y = 0; y < Ht; y += 340) { g.scissor(0, y, W, 340); g.drawArrays(g.TRIANGLES, 0, 3); } g.finish(); await new Promise((r) => setTimeout(r)); }
      g.disable(g.SCISSOR_TEST); g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null);
      const G = prog(`#version 300 es
precision highp float;out vec4 o;uniform sampler2D S;uniform float N;uniform vec2 R;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 v=gl_FragCoord.xy/R;vec3 c=texelFetch(S,ivec2(gl_FragCoord.xy),0).rgb/N;vec3 bl=vec3(0);for(int i=0;i<24;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.007;vec3 s=texture(S,v+vec2(cos(a),sin(a)*R.x/R.y)*r).rgb/N;bl+=max(s-.55,0.);}c+=bl/24.*.35;
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.94);c+=vec3(.010,.026,.036)*(1.-smoothstep(0.,.45,l));c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.)-1.)*.022;o=vec4(c,1);}`);
      g.useProgram(G); g.uniform1i(g.getUniformLocation(G, 'S'), 1); g.uniform1f(g.getUniformLocation(G, 'N'), N); g.uniform2f(g.getUniformLocation(G, 'R'), W, Ht); g.drawArrays(g.TRIANGLES, 0, 3);
      g.bindFramebuffer(g.FRAMEBUFFER, fb); const px = new Float32Array(4); g.readPixels(W >> 1, Ht >> 1, 1, 1, g.RGBA, g.FLOAT, px); return { gpu, px: [...px], err: g.getError(), tex: [...tc.getContext('2d').getImageData(2048, 1700, 1, 1).data], d: cv.toDataURL('image/jpeg', .9) };
    }, { svg, FS, s, W, Ht, N: +(process.argv[5] || 64) })); console.timeEnd(nama);
    fs.writeFileSync(path.join(out, `hero-batik-${nama}.jpg`), Buffer.from(r.d.split(',')[1], 'base64'));
    console.log(nama, W, Ht, r.gpu, r.px, r.err, r.tex);
  }
  await b.close();
})();
