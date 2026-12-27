/* Cozy. First script in every game here. Produced by Jack Orville Rose Jr
   1. The hub saves games for offline play, so games don't start savers of their own.
   2. Shift+Esc goes back to the hub.
   3. The stitched look: lit surfaces in a 3D game are sewn from cloth as they are drawn. Threads run across them, seams with
      cream stitches quilt the scenery, shine turns soft, and edges catch the light like felt. Characters get the soft felt but
      no seams across their faces. Shift+F turns it on and off, and the hub has the same switch. */
(function () {
  'use strict';
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register = function () { return navigator.serviceWorker.getRegistration('../../'); }; } catch (e) {}
  var on = true; try { on = localStorage.getItem('cozy.stitched') !== 'off'; } catch (e) {}
  var q = /[?&]stitched=(on|off)/.exec(location.search); if (q) on = q[1] === 'on';
  if (/\/plush-valley/.test(location.pathname)) on = false;   // Plush Valley is where this look comes from
  var Cozy = window.Cozy = { seen: 0, sewn: 0 }, live = [];   // live: [gl, program, place], so the look can change while playing
  function each() { live.forEach(function (l) { try { var gl = l[0], was = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(l[1]); gl.uniform1f(l[2], on ? 1 : 0); gl.useProgram(was); } catch (e) {} }); }
  addEventListener('keydown', function (e) {
    if (!e.shiftKey) return;
    if (e.code === 'Escape' && window.parent === window) { e.preventDefault(); location.href = '../../index.html'; }
    if (e.code === 'KeyF' && !/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName)) { e.preventDefault(); e.stopImmediatePropagation(); on = !on; try { localStorage.setItem('cozy.stitched', on ? 'on' : 'off'); } catch (x) {} each(); }
  }, true);

  var OUT = /(?:gl_FragColor|pc_fragColor)\s*=\s*vec4\(\s*outgoingLight\s*,\s*diffuseColor\.a\s*\)\s*;/, MAIN = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/;
  var CLOTH = ['uniform highp float uSewn;',
    'float czH(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}',
    'float czWeave(vec2 p){vec2 c=floor(p),f=fract(p)-.5;float k=mod(c.x+c.y,2.);float a=k<.5?f.x:f.y,b=k<.5?f.y:f.x;return (1.-a*a*3.2)*(.86+.14*cos(b*3.1416))*(.86+.28*czH(c));}',
    // x: how far to the nearest seam, y: where along the stitch
    'vec2 czSeam(vec2 p){vec2 d=.5-abs(fract(p)-.5);float s=d.x<d.y?p.y:p.x;return vec2(min(d.x,d.y),abs(fract(s*9.)-.5));}', ''].join('\n');
  function code(s) {
    return ['{ float czK=uSewn' + (/\bpopA\b/.test(s) ? '*(popA.y>0.?0.:1.),czG=popA.x>0.?0.:1.' : ',czG=1.') + '; if(czK>0.){',
    '\n#if defined(USE_ALPHATEST) || defined(DOUBLE_SIDED)\nfloat czQ=0.;\n#else\nfloat czQ=czG;\n#endif', // leaves and grass are too small for seams
    'vec3 czX=dFdx(vCozy),czY=dFdy(vCozy),czN=abs(cross(czX,czY));vec2 u=czN.x>czN.y&&czN.x>czN.z?vCozy.zy:czN.y>czN.z?vCozy.xz:vCozy.xy;',
    'vec2 ux=dFdx(u),uy=dFdy(u);float px=max(1e-6,sqrt(max(1e-12,.5*(dot(ux,ux)+dot(uy,uy)))));',
    'float l=log2(1./(px*5.)),o=floor(l),w=mix(czWeave(u*exp2(o-1.)),czWeave(u*exp2(o)),smoothstep(.25,.75,l-o));',
    'float L=dot(outgoingLight,vec3(.2126,.7152,.0722)),D=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
    'vec3 c=mix(outgoingLight,diffuseColor.rgb*(min(L,D*1.6+.35)/max(D,.04)),.34);',
    'float ls=log2(1./(px*200.)),so=floor(ls),st=smoothstep(.2,.8,ls-so);vec2 a=czSeam(u*exp2(so)),b=czSeam(u*exp2(so+1.));float pa=px*exp2(so),pb=pa*2.;',
    'float puff=smoothstep(0.,.13,a.x)*mix(1.,smoothstep(0.,.13,b.x),st);',
    'float ta=smoothstep(pa*2.4,pa*1.3,a.x)*step(a.y,.29),tb=smoothstep(pb*2.4,pb*1.3,b.x)*step(b.y,.29)*st;',
    'c*=mix(1.,.72+.40*w,.2+.8*czG)*mix(1.,mix(.72,1.05,puff),czQ);',
    'c=mix(c,vec3(1.,.90,.70)*(L*1.35+.14),max(ta,tb)*.80*czQ);',
    'float r=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6);c+=(diffuseColor.rgb*.7+.10)*r*(L*.5+.04);',
    'c=max(vec3(0.),mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.10))*vec3(1.035,1.,.955);',
    'outgoingLight=mix(outgoingLight,c,czK*clamp(diffuseColor.a,0.,1.)); }}', ''].join('\n');
  }
  function frag(s) {
    if (!OUT.test(s) || !/(?:varying|in) vec3 vViewPosition/.test(s) || !/vec3\s+normal\s*=/.test(s)) return s;
    var v3 = /#version 300 es/.test(s); if (!v3 && !/GL_OES_standard_derivatives\s*:\s*enable/.test(s)) return s;
    var m = s.search(MAIN), add = code(s);
    s = s.slice(0, m) + CLOTH + (/#define varying in/.test(s) || !v3 ? 'varying' : 'in') + ' highp vec3 vCozy;\n' + s.slice(m);
    return s.replace(OUT, function (x) { return add + x; });
  }
  function vert(s) {
    if (!/uniform mat4 modelMatrix/.test(s) || !/(?:attribute|in) vec3 position/.test(s)) return s;
    var m = MAIN.exec(s); if (!m) return s; var v3 = /#version 300 es/.test(s), i = m.index;
    // the cloth is measured on the piece itself, so it stays put when things move and bend
    return s.slice(0, i) + (/#define varying out/.test(s) || !v3 ? 'varying' : 'out') + ' highp vec3 vCozy;\n' + m[0] + '\n{ mat3 czM=mat3(modelMatrix);\n#ifdef USE_INSTANCING\nczM=czM*mat3(instanceMatrix);\n#endif\nvCozy=position*vec3(length(czM[0]),length(czM[1]),length(czM[2])); }\n' + s.slice(i + m[0].length);
  }
  [window.WebGLRenderingContext, window.WebGL2RenderingContext].forEach(function (C) {
    if (!C) return; var P = C.prototype, src = P.shaderSource, use = P.useProgram, att = P.attachShader, fresh = new WeakSet(), sewn = new WeakSet();
    P.shaderSource = function (sh, s) {
      Cozy.seen++; var t = s; try { t = this.getShaderParameter(sh, this.SHADER_TYPE) === this.FRAGMENT_SHADER ? frag(s) : vert(s); } catch (e) { t = s; }
      if (t !== s && t.indexOf('uSewn') > 0) { sewn.add(sh); Cozy.sewn++; } return src.call(this, sh, t);
    };
    P.attachShader = function (p, sh) { if (sewn.has(sh)) fresh.add(p); return att.call(this, p, sh); };
    P.useProgram = function (p) { use.call(this, p); if (p && fresh.has(p)) { fresh.delete(p); var u = this.getUniformLocation(p, 'uSewn'); if (u) { this.uniform1f(u, on ? 1 : 0); live.push([this, p, u]); if (live.length > 3000) live.splice(0, 1000); } } };
  });
})();
