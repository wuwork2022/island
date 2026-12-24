import*as THREE from"three";const hash=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};function noiseTex(n=256){const h=new Float32Array(n*n),big=new Float32Array(n*n),sm=t2=>t2*t2*(3-2*t2);const add=(out,cells,amp,seed)=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n*cells,y=j/n*cells,a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b),w=q=>q%cells;out[j*n+i]+=amp*((hash(w(a),w(b),seed)*(1-u)+hash(w(a+1),w(b),seed)*u)*(1-v)+(hash(w(a),w(b+1),seed)*(1-u)+hash(w(a+1),w(b+1),seed)*u)*v-.5)}};add(h,16,.5,1);add(h,32,.3,2);add(h,64,.16,3);add(h,128,.08,4);add(big,4,.6,5);add(big,8,.35,6);add(big,20,.2,7);const d=new Uint8Array(n*n*4),at=(i,j)=>h[(j+n)%n*n+(i+n)%n],c=v=>Math.max(0,Math.min(255,Math.round(v*127+128)));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=(j*n+i)*4;d[p]=c((at(i+1,j)-at(i-1,j))*5);d[p+1]=c((at(i,j+1)-at(i,j-1))*5);d[p+2]=c(h[j*n+i]*1.6);d[p+3]=c(big[j*n+i]*1.5)}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}export const NT=noiseTex();export function fineClay(U,R={}){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uReveal:R.reveal||{value:99},uEntry:{value:R.entry||new THREE.Vector2(0,2.8)},uDim:R.dim||U.dim||{value:0},uFrost:U.frost||{value:0},uNight:R.night||U.lamp||U.night,uRim:U.rim,uNT:{value:NT},uTime:U.time,uTop:U.top,uHor:U.hor,uSunC:U.sunC,uSunV:U.sunV});s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute float glow, mt; varying float vGlow; flat varying int vMt; varying vec3 vO, vON;").replace("#include <color_vertex>","#include <color_vertex>\nvColor.rgb = pow(vColor.rgb, vec3(2.2)); vGlow = glow; vMt = int(mt * 127. + .5); vO = position; vON = normal;");s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
      uniform float uNight, uTime, uDim, uFrost, uReveal; uniform vec2 uEntry; uniform vec3 uRim, uTop, uHor, uSunC, uSunV; uniform sampler2D uNT; varying float vGlow; flat varying int vMt; varying vec3 vO, vON;
      float gSpec = 0., gPow = 30., gSky = 0., gHid = 0.;`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 aN = abs(normalize(vON)); vec2 q; vec3 ax, ay;
        if (aN.y > aN.x && aN.y > aN.z) { q = vO.xz; ax = vec3(1.,0.,0.); ay = vec3(0.,0.,1.); }
        else if (aN.x > aN.z) { q = vO.zy; ax = vec3(0.,0.,1.); ay = vec3(0.,1.,0.); }
        else { q = vO.xy; ax = vec3(1.,0.,0.); ay = vec3(0.,1.,0.); }
        vec2 st = vec2(1.3), gr = vec2(0.); float amp = .16, tone = .05, k = 1.;
        bool top_ = aN.y > aN.x && aN.y > aN.z;
        if (vMt >= 1 && vMt <= 3) { bool alongX = vMt == 1 ? !(aN.x > aN.z && !top_) : vMt == 2 ? (aN.x > aN.z && !top_) : false; st = alongX ? vec2(.35, 3.2) : vec2(3.2, .35); amp = .3; tone = .3; gSpec = .05; }
        else if (vMt == 4) { st = vec2(.9); amp = .2; tone = .07; }
        else if (vMt == 6) { st = vec2(2.6); amp = .5; tone = .26; }
        else if (vMt == 7) { st = vec2(2.); amp = .18; tone = .12; gSpec = .1; gPow = 14.; }
        else if (vMt == 8) { amp = .08; tone = .06; gSpec = .38; gPow = 46.; gSky = .12; }
        else if (vMt == 9) { amp = .03; tone = .02; gSpec = .7; gPow = 90.; gSky = .3; }
        else if (vMt == 11) { st = vec2(1.7); amp = .42; tone = .16; }
        else if (vMt == 12) { st = vec2(.6, 1.8); amp = .6; tone = .3; }
        else if (vMt == 13) { st = vec2(3.4); amp = .3; tone = .1; }
        else if (vMt == 14) { st = vec2(1.1); amp = .14; tone = .05; }
        else if (vMt == 15) { amp = .05; tone = .02; gSpec = .3; gPow = 40.; gSky = .06; }
        else if (vMt == 16) { st = vec2(1.5); amp = .26; tone = .12; }
        vec4 nt = texture2D(uNT, q * st), nb = texture2D(uNT, q * .17 + .37);
        gr = (nt.rg - .5) * amp;
        if (vMt == 5) { // 磚：磚縫淡、每塊磚深淺不同
          vec2 b = q / vec2(.13, .052); float row = floor(b.y); b.x += mod(row, 2.) * .5; vec2 id = vec2(floor(b.x), row), f = fract(b), w = fwidth(b) + .001;
          vec2 e = min(f, 1. - f) * vec2(.13, .052); float j = smoothstep(.0025, .0065 + w.y * .01, min(e.x, e.y)); float far_ = clamp(1.4 - w.y * 1.6, 0., 1.);
          float r = fract(sin(dot(id, vec2(12.98, 78.23))) * 43758.5);
          diffuseColor.rgb *= mix(1., .84 + r * .3, far_); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.80, .66, .56), diffuseColor.rgb, j), far_ * .8);
          gr += far_ * vec2(e.x < e.y && e.x < .012 ? sign(f.x - .5) : 0., e.y <= e.x && e.y < .009 ? sign(f.y - .5) : 0.) * .22;
        }
        if (vMt == 14) { vec2 c = q * 95.; vec2 w = fwidth(c); float a = clamp(1. - max(w.x, w.y) * .8, 0., 1.); diffuseColor.rgb *= 1. + a * .028 * sin(c.x * 3.14) * sin(c.y * 3.14); }
        if (vMt == 10) { vec2 a = texture2D(uNT, q * .8 + vec2(uTime * .03, 0.)).rg + texture2D(uNT, q * 1.1 - vec2(0., uTime * .04)).rg - 1.; gr = a * .7; tone = 0.; gSpec = .9; gPow = 70.; gSky = .3; diffuseColor.rgb *= 1. + (a.x + a.y) * .5; }
        diffuseColor.rgb *= 1. + (nt.b - .5) * 2. * tone + (nb.a - .5) * (vMt == 6 ? .34 : vMt == 8 || vMt == 9 || vMt == 15 ? .03 : .1);
        if (vMt == 6) diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 1.06, .66), smoothstep(.5, .85, nb.a) * .55);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .56, .74) * (.3 + dot(diffuseColor.rgb, vec3(.3, .55, .15))), uDim * .42);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .93, 1.), smoothstep(.5, .95, dot(normalize(vNormal), (viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * uFrost * .62); // 店家熄燈、寒流積霜，跟原本的材質一樣
        float eD = distance(vO.xz, uEntry); gHid = smoothstep(uReveal - .5, uReveal, eD);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .81, .95) * (.34 + .74 * sqrt(dot(diffuseColor.rgb, vec3(.3, .55, .15)))), gHid);
        diffuseColor.rgb += vec3(1., .8, .4) * (1. - smoothstep(0., .35, abs(eD - uReveal + .2))) * step(uReveal, 9.) * step(.01, uReveal); gSpec *= 1. - gHid; gSky *= 1. - gHid; // 白模`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = normalize(normal - (gr.x * normalize((viewMatrix * vec4(ax, 0.)).xyz) + gr.y * normalize((viewMatrix * vec4(ay, 0.)).xyz)));`).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * uNight * 1.7 * (1. - gHid);").replace("#include <opaque_fragment>",`vec3 V = normalize(vViewPosition); float nv = clamp(dot(normal, V), 0., 1.), fr = 1. - nv;
        float sunK = clamp(dot(reflectedLight.directDiffuse, vec3(1.)) / (dot(diffuseColor.rgb * uSunC, vec3(1.)) * .3183 + 1e-4), 0., 1.);
        outgoingLight += uRim * fr * fr * fr * .2 * (.35 + .65 * diffuseColor.rgb);
        if (gSpec > 0.) { vec3 H = normalize(uSunV + V); outgoingLight += uSunC * .4 * gSpec * pow(max(dot(normal, H), 0.), gPow) * sunK;
          vec3 R = (vec4(reflect(-V, normal), 0.) * viewMatrix).xyz; outgoingLight = mix(outgoingLight, mix(uHor, uTop, clamp(R.y, 0., 1.)) * 1.05, gSky * (.25 + .75 * fr * fr)); }
        if (vMt == 7 || vMt == 6) outgoingLight += diffuseColor.rgb * diffuseColor.rgb * uSunC * .05;
#include <opaque_fragment>`)};return m}
