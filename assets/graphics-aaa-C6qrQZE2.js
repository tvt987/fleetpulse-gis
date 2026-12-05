import{P as jt,F as Rt,S as Tt,a as Ye,b as ze,C as T,B as Gt,M as k,c as Fe,d as X,D as ie,T as Ke,e as Et,R as Ft,U as Wt,f as gt,L as Lt,g as Nt,h as pt,N as We,V as R,i as Te,j,A as qt,k as Qt,W as Jt,l as eo,m as to,n as oo,o as Bt,p as $e,q as no,r as so,s as ao,t as io,Q as Ut,u as wt,E as ro,v as co,w as lo,O as ho,x as uo,I as O,y as yt,G as Q,H as fo,z as xt,J as _,K as B,X as Mt,Y as mo,Z as V,_ as po,$ as we,a0 as Ot,a1 as bt,a2 as vt,a3 as Vt,a4 as vo,a5 as go,a6 as Xe,a7 as wo,a8 as yo,a9 as xo,aa as Mo,ab as bo}from"./vendor-three-DbsG9E6x.js";import{j as _t,S as at,s as So,l as Co}from"./engine-core-DpWnHXrU.js";const it={dawnToNoon:8.5,noonToGolden:15.25,goldenToNight:18.75},zo={dawn:6,noon:12.5,golden:17.25,night:20.5},Do={vernal:0,summer:21.5,autumnal:-2,winter:-21.5};function x(n){const e=n.replace("#",""),o=parseInt(e,16);return{r:(o>>16&255)/255,g:(o>>8&255)/255,b:(o&255)/255}}function de(n){const e=Math.round(ae(n.r)*255),o=Math.round(ae(n.g)*255),t=Math.round(ae(n.b)*255);return`#${e.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${t.toString(16).padStart(2,"0")}`}function ae(n){return n<0?0:n>1?1:n}function Xt(n){const e=ae(n);return e*e*(3-2*e)}function ke(n,e,o){return n+(e-n)*o}function ge(n,e,o){return{r:n.r+(e.r-n.r)*o,g:n.g+(e.g-n.g)*o,b:n.b+(e.b-n.b)*o}}function K(n,e,o){return e===n?o<n?0:1:Xt((o-n)/(e-n))}const be=[{hour:4.5,zenith:x("#070d1c"),midSky:x("#0f1a33"),horizon:x("#1c2a48"),sun:x("#6c84b8"),ambientSky:x("#1a2a4c"),ambientGround:x("#111622"),cloudTint:x("#243352"),waterDeep:x("#06101f"),waterShallow:x("#112238"),sunIntensity:.12,hemiIntensity:.36,envIntensity:.72,exposure:.94,fogDensity:72e-5},{hour:6,zenith:x("#223868"),midSky:x("#676898"),horizon:x("#f0a173"),sun:x("#ffbe88"),ambientSky:x("#95a3cb"),ambientGround:x("#473b36"),cloudTint:x("#f6c3a4"),waterDeep:x("#11263d"),waterShallow:x("#24475e"),sunIntensity:2.15,hemiIntensity:.78,envIntensity:.92,exposure:1.04,fogDensity:58e-5},{hour:8.5,zenith:x("#1f5aa8"),midSky:x("#5d96d6"),horizon:x("#c8dff2"),sun:x("#fff0d6"),ambientSky:x("#a6c9ee"),ambientGround:x("#59564e"),cloudTint:x("#f6f8fc"),waterDeep:x("#0e3252"),waterShallow:x("#1f5c78"),sunIntensity:3.05,hemiIntensity:.96,envIntensity:1.02,exposure:1.06,fogDensity:44e-5},{hour:12.5,zenith:x("#1450a3"),midSky:x("#4c8fd8"),horizon:x("#c9e4f7"),sun:x("#fff9ee"),ambientSky:x("#b8d7f5"),ambientGround:x("#68645a"),cloudTint:x("#ffffff"),waterDeep:x("#0c385a"),waterShallow:x("#1c6985"),sunIntensity:3.55,hemiIntensity:1.08,envIntensity:1.12,exposure:1.05,fogDensity:38e-5},{hour:15.25,zenith:x("#1d5299"),midSky:x("#6491c4"),horizon:x("#e7cfb4"),sun:x("#ffe2b5"),ambientSky:x("#b6c8de"),ambientGround:x("#63584b"),cloudTint:x("#fff0dc"),waterDeep:x("#0e314d"),waterShallow:x("#245a73"),sunIntensity:3.15,hemiIntensity:.96,envIntensity:1.04,exposure:1.08,fogDensity:46e-5},{hour:17.25,zenith:x("#23345e"),midSky:x("#7d566d"),horizon:x("#f39c55"),sun:x("#ffb464"),ambientSky:x("#c49888"),ambientGround:x("#503d32"),cloudTint:x("#ffc184"),waterDeep:x("#10243b"),waterShallow:x("#2b495f"),sunIntensity:2.95,hemiIntensity:.84,envIntensity:.98,exposure:1.12,fogDensity:54e-5},{hour:18.75,zenith:x("#0d1936"),midSky:x("#21315c"),horizon:x("#6f4f5c"),sun:x("#d87b56"),ambientSky:x("#465a8a"),ambientGround:x("#222129"),cloudTint:x("#7d5e72"),waterDeep:x("#091529"),waterShallow:x("#162c47"),sunIntensity:.68,hemiIntensity:.56,envIntensity:.82,exposure:1.04,fogDensity:66e-5},{hour:20.5,zenith:x("#050a18"),midSky:x("#0c1730"),horizon:x("#202f4d"),sun:x("#7b96cc"),ambientSky:x("#263a66"),ambientGround:x("#141720"),cloudTint:x("#223254"),waterDeep:x("#040c1a"),waterShallow:x("#0d1e36"),sunIntensity:.24,hemiIntensity:.44,envIntensity:.72,exposure:.98,fogDensity:74e-5},{hour:24,zenith:x("#050916"),midSky:x("#0a142a"),horizon:x("#192742"),sun:x("#6d88bf"),ambientSky:x("#1f3159"),ambientGround:x("#10131c"),cloudTint:x("#1d2c4a"),waterDeep:x("#040b17"),waterShallow:x("#0b1b30"),sunIntensity:.18,hemiIntensity:.38,envIntensity:.68,exposure:.95,fogDensity:76e-5}];function Io(n){return n<it.dawnToNoon?n<4.75?"night":"dawn":n<it.noonToGolden?"noon":n<it.goldenToNight?"golden":"night"}function St(n,e="vernal",o=10.77){const t=(n%24+24)%24;let s=be[0],a=be[be.length-1];for(let N=0;N<be.length-1;N++){const ne=be[N],ve=be[N+1];if(t>=ne.hour&&t<=ve.hour){s=ne,a=ve;break}}const r=Math.max(a.hour-s.hour,1e-4),i=t<be[0].hour?0:Xt((t-s.hour)/r),l=Do[e]*Math.PI/180,u=o*Math.PI/180,c=(t-12.15)*15*Math.PI/180,h=Math.sin(u)*Math.sin(l)+Math.cos(u)*Math.cos(l)*Math.cos(c),d=Math.max(-1,Math.min(1,h)),m=Math.asin(d),f=m*180/Math.PI,p=Math.max(Math.cos(m),1e-4),g=Math.max(-1,Math.min(1,(Math.sin(l)-Math.sin(u)*d)/(Math.cos(u)*p)));let v=Math.acos(g)*180/Math.PI;c>0&&(v=360-v);const y=v*Math.PI/180,b=Math.max(m,-12*Math.PI/180),S=Math.cos(b)*Math.sin(y),I=Math.sin(b),C=-Math.cos(b)*Math.cos(y),z=Math.hypot(S,I,C)||1,W=[S/z,I/z,C/z],E=y+Math.PI*.78,L=34*Math.PI/180,J=Math.cos(L)*Math.sin(E),Re=Math.sin(L),xe=-Math.cos(L)*Math.cos(E),le=Math.hypot(J,Re,xe)||1,ee=[J/le,Re/le,xe/le],he=ae((f+4)/72),te=K(5.2,6.1,t)*(1-K(6.8,8.2,t)),Y=K(15.6,17.2,t)*(1-K(17.7,18.8,t)),oe=ae(Math.max(te,Y)),q=K(4.7,5.4,t)*(1-K(5.7,6.4,t)),Z=K(17.9,18.65,t)*(1-K(19.1,20.1,t)),$=ae(Math.max(q,Z)),me=ae(Math.max(1-K(5.1,6.2,t),K(18,19.6,t))),G=ae(Math.max(1-K(5.8,7.2,t),.18+.82*K(16.2,18.9,t))),H=ae(Math.max(1-K(4.8,5.7,t),K(18.6,20.2,t))),ue=ae(Math.max(1-K(5,6.1,t),K(17.6,19.5,t))),Me=ge(s.zenith,a.zenith,i),pe=ge(s.midSky,a.midSky,i),De=ge(s.horizon,a.horizon,i),Ie=ge(s.sun,a.sun,i),qe=ge(s.ambientSky,a.ambientSky,i),Ne=ge(s.ambientGround,a.ambientGround,i),Qe=ge(s.cloudTint,a.cloudTint,i),Je=ge(s.waterDeep,a.waterDeep,i),et=ge(s.waterShallow,a.waterShallow,i),tt=e==="summer"?.03:e==="winter"?-.03:0,ot=ke(s.envIntensity,a.envIntensity,i)+tt,nt=Math.max(.65,Math.min(1.15,ot)),st=ke(s.sunIntensity,a.sunIntensity,i),M=ke(.05,.72,me),D=ke(s.hemiIntensity,a.hemiIntensity,i),A=ke(s.exposure,a.exposure,i),P=ke(s.fogDensity,a.fogDensity,i),F=.55+.65*oe+.35*me;return{hours:t,season:e,activeKeyframe:Io(t),sunElevationDeg:f,sunAzimuthDeg:v,sunDirection:W,moonDirection:ee,sunAltitudeFactor:he,goldenFactor:oe,blueHourFactor:$,nightFactor:me,interiorWarmthFactor:G,starVisibility:H,cityGlowIntensity:ue,sunIntensity:st,moonIntensity:M,hemiIntensity:D,envIntensity:nt,exposure:A,fogDensity:P,specularGlitterStrength:F,zenithColorHex:de(Me),midSkyColorHex:de(pe),horizonColorHex:de(De),fogColorHex:de(De),sunColorHex:de(Ie),moonColorHex:"#9bb8eb",ambientSkyHex:de(qe),ambientGroundHex:de(Ne),cloudTintHex:de(Qe),cityGlowColorHex:"#ff9d52",waterDeepHex:de(Je),waterShallowHex:de(et)}}function Po(n,e,o,t,s,a=.035){const r=new Tt,i=[],l=new Ye(48,32,20),u=new ze({side:Gt,depthWrite:!1,uniforms:{uZenith:{value:new T(e)},uHorizon:{value:new T(o)},uGround:{value:new T(t)}},vertexShader:`
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldDir;
      void main() {
        float h = vWorldDir.y;
        vec3 col = h >= 0.0
          ? mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uHorizon * 0.72, uGround, pow(clamp(-h, 0.0, 1.0), 0.45));
        gl_FragColor = vec4(col, 1.0);
      }
    `}),c=new k(l,u);r.add(c),i.push(l,u);const h=new Fe(1,1);i.push(h);for(const m of s){const f=new T(m.colorHex).multiplyScalar(m.intensity),p=new X({color:f,side:ie,toneMapped:!1}),g=new k(h,p);g.position.set(m.position[0],m.position[1],m.position[2]),g.scale.set(m.size[0],m.size[1],1),g.lookAt(m.lookAt[0],m.lookAt[1],m.lookAt[2]),r.add(g),i.push(p)}const d=n.fromScene(r,a);for(const m of i)m.dispose();return d}class ko{targets;lastKeyframe=null;lastShadowHours=null;lastShadowSeason=null;isDisposed=!1;constructor(e,o="vernal"){const t=new jt(e);t.compileEquirectangularShader(),this.targets={dawn:this.bakeKeyframe(t,"dawn",o),noon:this.bakeKeyframe(t,"noon",o),golden:this.bakeKeyframe(t,"golden",o),night:this.bakeKeyframe(t,"night",o)},t.dispose()}bakeKeyframe(e,o,t){const s=St(zo[o],t),[a,r,i]=s.sunDirection,l=[a*24,Math.max(r*24,3.2),i*24],u=[];if(o==="night"){const[c,h,d]=s.moonDirection;u.push({position:[c*24,h*24,d*24],lookAt:[0,0,0],size:[7.5,7.5],colorHex:"#a8c6ff",intensity:3.4},{position:[-18,2.2,-16],lookAt:[0,2,0],size:[26,4.2],colorHex:"#ffab5e",intensity:1.55},{position:[18,2.4,-14],lookAt:[0,2,0],size:[22,3.6],colorHex:"#4f9eff",intensity:1.15},{position:[0,22,0],lookAt:[0,0,0],size:[18,18],colorHex:"#182b54",intensity:.9})}else o==="golden"?u.push({position:l,lookAt:[0,0,0],size:[11,11],colorHex:"#ffba6b",intensity:5.2},{position:[l[0]*.9,3,l[2]*.9],lookAt:[0,2,0],size:[30,8],colorHex:"#f5924d",intensity:1.85},{position:[-l[0],11,-l[2]],lookAt:[0,0,0],size:[22,12],colorHex:"#6a82bd",intensity:1.15}):o==="dawn"?u.push({position:l,lookAt:[0,0,0],size:[10,10],colorHex:"#ffc794",intensity:4.4},{position:[l[0]*.85,3.2,l[2]*.85],lookAt:[0,2,0],size:[28,7.5],colorHex:"#f0a67d",intensity:1.65},{position:[-l[0],12,-l[2]],lookAt:[0,0,0],size:[20,12],colorHex:"#7e97d1",intensity:1.1}):u.push({position:l,lookAt:[0,0,0],size:[10,10],colorHex:"#fff9eb",intensity:4.9},{position:[0,24,0],lookAt:[0,0,0],size:[26,26],colorHex:"#b8dbfa",intensity:1.35},{position:[20,6,12],lookAt:[0,2,0],size:[24,8],colorHex:"#e6f1fa",intensity:1.1});return Po(e,s.zenithColorHex,s.horizonColorHex,s.ambientGroundHex,u,.032)}getKeyframeTexture(e){return this.targets[e].texture}applyToScene(e,o,t,s="vernal",a){const r=St(t,s);if(!this.isDisposed&&this.lastKeyframe!==r.activeKeyframe&&(e.environment=this.targets[r.activeKeyframe].texture,this.lastKeyframe=r.activeKeyframe),e.environmentIntensity=r.envIntensity,o.toneMappingExposure=r.exposure,a){const i=a.sunDistance??180;if(a.sunLight){const[l,u,c]=r.sunDirection;a.sunLight.position.set(l*i,Math.max(u*i,12),c*i),a.sunLight.color.set(r.sunColorHex),a.sunLight.intensity=r.sunIntensity,!o.shadowMap.autoUpdate&&(this.lastShadowHours===null||Math.abs(this.lastShadowHours-t)>.001||this.lastShadowSeason!==s)&&(o.shadowMap.needsUpdate=!0,this.lastShadowHours=t,this.lastShadowSeason=s)}if(a.moonLight){const[l,u,c]=r.moonDirection;a.moonLight.position.set(l*i,u*i,c*i),a.moonLight.color.set(r.moonColorHex),a.moonLight.intensity=r.moonIntensity}a.hemiLight&&(a.hemiLight.color.set(r.ambientSkyHex),a.hemiLight.groundColor.set(r.ambientGroundHex),a.hemiLight.intensity=r.hemiIntensity),a.fog&&(a.fog.color.set(r.fogColorHex),a.fog instanceof Rt&&(a.fog.density=r.fogDensity))}return r}dispose(){this.isDisposed||(this.isDisposed=!0,this.targets.dawn.dispose(),this.targets.noon.dispose(),this.targets.golden.dispose(),this.targets.night.dispose())}}class Ao{resources=new Set;trackedTextures=0;track(e){return this.resources.has(e)||(this.resources.add(e),e instanceof Ke&&(this.trackedTextures+=1)),e}trackMany(e){for(const o of e)this.track(o)}get count(){return this.resources.size}get textureCount(){return this.trackedTextures}disposeAll(){for(const e of this.resources)e.dispose();this.resources.clear(),this.trackedTextures=0}}function ye(n,e,o,t){const s=(n%o+o)%o,a=(e%o+o)%o;let r=s*374761393+a*668265263+t*1442695041|0;return r=(r^r>>>13)*1274126177|0,r=r^r>>>16,(r>>>0)/4294967295}function Ct(n){return n*n*n*(n*(n*6-15)+10)}function Zt(n,e,o,t){const s=Math.max(1,Math.round(o)),a=n*s,r=e*s,i=Math.floor(a),l=Math.floor(r),u=Ct(a-i),c=Ct(r-l),h=ye(i,l,s,t),d=ye(i+1,l,s,t),m=ye(i,l+1,s,t),f=ye(i+1,l+1,s,t),p=h+(d-h)*u,g=m+(f-m)*u;return p+(g-p)*c}function Ce(n,e,o,t,s,a=.5){let r=0,i=.5,l=0,u=o;for(let c=0;c<t;c++)r+=i*Zt(n,e,u,s+c*97),l+=i,u*=2,i*=a;return l>0?r/l:0}function mt(n,e,o,t){const s=Math.max(1,Math.round(o)),a=n*s,r=e*s,i=Math.floor(a),l=Math.floor(r);let u=9,c=9,h=0;for(let d=-1;d<=1;d++)for(let m=-1;m<=1;m++){const f=i+m,p=l+d,g=ye(f,p,s,t+17),v=ye(f,p,s,t+53),y=f+g-a,b=p+v-r,S=Math.hypot(y,b);S<u?(c=u,u=S,h=ye(f,p,s,t+131)):S<c&&(c=S)}return{f1:Math.min(1,u),f2MinusF1:Math.min(1,c-u),cellId:h}}function U(n){const e=Math.round(n*255);return e<0?0:e>255?255:e}function re(n){return n<0?0:n>1?1:n}function Le(n,e,o){return n+(e-n)*o}function ce(n){return new Uint8Array(new ArrayBuffer(n*n*4))}function Ho(n,e,o){const t=ce(e),s=e-1,a=(e&s)===0,r=(i,l)=>{const u=a?i&s:(i%e+e)%e,c=a?l&s:(l%e+e)%e;return n[c*e+u]};for(let i=0;i<e;i++)for(let l=0;l<e;l++){const u=r(l-1,i-1),c=r(l,i-1),h=r(l+1,i-1),d=r(l-1,i),m=r(l+1,i),f=r(l-1,i+1),p=r(l,i+1),g=r(l+1,i+1),v=(h+2*m+g-(u+2*d+f))*o,y=(f+2*p+g-(u+2*c+h))*o,b=-v,S=-y,I=1,C=1/Math.hypot(b,S,I),z=(i*e+l)*4;t[z]=U(b*C*.5+.5),t[z+1]=U(S*C*.5+.5),t[z+2]=U(I*C*.5+.5),t[z+3]=255}return t}function Be(n,e,o,t,s){const a=new Et(n,e,e,Ft,Wt);return a.colorSpace=o,a.wrapS=gt,a.wrapT=gt,a.repeat.set(t,s),a.magFilter=Lt,a.minFilter=Nt,a.generateMipmaps=!0,a.anisotropy=8,a.needsUpdate=!0,a}function je(n,e,o,t,s,a,r,i,l=!1){const u=a.repeatX??1,c=a.repeatY??1,h=a.normalStrength??2.4,d=Ho(t,e,h),m=Be(o,e,pt,u,c),f=Be(d,e,We,u,c),p=Be(s,e,We,u,c),g=r?Be(r,e,We,u,c):void 0,v=void 0,y=[m,f,p];g&&y.push(g),a.registry&&a.registry.trackMany(y);const b={id:n,size:e,map:m,normalMap:f,roughnessMap:p,metalnessMap:g,emissiveMap:v,heightData:l?t:void 0,setRepeat(S,I){for(const C of y)C.repeat.set(S,I);return b},dispose(){for(const S of y)S.dispose()}};return b}function Ro(n={}){const e=n.size??512,o=n.seed??101,t=ce(e),s=ce(e),a=new Float32Array(e*e);for(let r=0;r<e;r++){const i=r/e;for(let l=0;l<e;l++){const u=l/e,c=Ce(u,i,4,4,o,.55)*.18,h=.5+.35*Math.sin((i*14+c*10)*Math.PI*2)+.15*Math.sin((i*34-c*16)*Math.PI*2),d=Ce(u,i,16,4,o+31,.52),m=mt(u*2,i*.65,18,o+73),f=m.f1<.14?(.14-m.f1)/.14:0,p=u*2%1,g=i*4%1,v=p<.008||g<.01?1:0,y=re(h*.65+d*.35),b=Le(.76,.91,y)-f*.16-v*.18,S=Le(.71,.87,y)-f*.15-v*.17,I=Le(.62,.78,y)-f*.13-v*.15,C=re(.58+(y-.5)*.22-f*.42-v*.52),z=re(.42+(1-y)*.18+f*.28+v*.3),W=(r*e+l)*4;t[W]=U(b),t[W+1]=U(S),t[W+2]=U(I),t[W+3]=255;const E=U(z);s[W]=E,s[W+1]=E,s[W+2]=E,s[W+3]=255,a[r*e+l]=C}}return je("italian-travertine",e,t,a,s,{normalStrength:2.2,...n})}function To(n={}){const e=n.size??512,o=n.seed??202,t=ce(e),s=ce(e),a=new Float32Array(e*e),r=8;for(let i=0;i<e;i++){const l=i/e,u=Math.floor(l*r),c=l*r%1,h=ye(u,3,64,o)*.08-.04,d=c<.025||c>.975?1:0;for(let m=0;m<e;m++){const f=m/e,p=Ce(f,l,12,5,o+11,.55),g=Ce(f,l,3,3,o+47,.5),v=Ce(f*.5,l*4,8,3,o+89+u*7,.5),y=(f*2+.25)%1-.5,b=(l*4+.5)%1-.5,S=Math.hypot(y,b*.5),I=S<.032?1-S/.032:0,C=.52+h+(g-.5)*.14+(p-.5)*.12,z=re(C-d*.14-I*.22),W=re(.55+(p-.5)*.24+(v-.5)*.1-d*.35-I*.55),E=re(.68+(1-p)*.2+d*.12),L=(i*e+m)*4;t[L]=U(z*.99),t[L+1]=U(z*.98),t[L+2]=U(z*.95),t[L+3]=255;const J=U(E);s[L]=J,s[L+1]=J,s[L+2]=J,s[L+3]=255,a[i*e+m]=W}}return je("architectural-concrete",e,t,a,s,{normalStrength:2.6,...n})}function Go(n={}){const e=n.size??512,o=n.seed??303,t=n.preset??"fluted-bronze",s=n.flutedRibs??(t==="fluted-bronze"?24:0),r={"fluted-bronze":{base:[.62,.47,.31],metal:.92,roughBase:.28},"champagne-gold":{base:[.84,.72,.52],metal:.95,roughBase:.22},"brushed-titanium":{base:[.68,.71,.74],metal:.94,roughBase:.24},"anodized-obsidian":{base:[.16,.18,.22],metal:.86,roughBase:.31}}[t],i=ce(e),l=ce(e),u=ce(e),c=new Float32Array(e*e);for(let h=0;h<e;h++){const d=h/e;for(let m=0;m<e;m++){const f=m/e,p=Ce(f*12,d*.35,8,4,o,.52),g=Zt(f*48,d*1.5,4,o+41),v=s>0?.5+.5*Math.cos(f*s*Math.PI*2):.5,y=Ce(f,d,4,3,o+83,.5),b=.86+p*.18+(v-.5)*.14-(1-y)*.06,S=(h*e+m)*4;i[S]=U(r.base[0]*b),i[S+1]=U(r.base[1]*b),i[S+2]=U(r.base[2]*b),i[S+3]=255;const I=re(r.roughBase+(p-.5)*.14+(g-.5)*.08+(1-v)*.08),C=U(I);l[S]=C,l[S+1]=C,l[S+2]=C,l[S+3]=255;const z=U(re(r.metal-(1-y)*.08));u[S]=z,u[S+1]=z,u[S+2]=z,u[S+3]=255,c[h*e+m]=re(.45+v*.42+(p-.5)*.14)}}return je(`brushed-metal-${t}`,e,i,c,l,{normalStrength:s>0?3.2:1.6,...n},u)}function Eo(n={}){const e=n.size??512,o=n.seed??505,t=n.pattern??"forged",s=ce(e),a=ce(e),r=ce(e),i=new Float32Array(e*e);for(let l=0;l<e;l++){const u=l/e;for(let c=0;c<e;c++){const h=c/e;let d=.5,m=.5;if(t==="twill"){const y=Math.floor(h*48),b=Math.floor(u*48),S=(y+b)%4<2,I=h*48%1,C=u*48%1,z=Math.sin(S?I*Math.PI:C*Math.PI);d=(S?.35:.72)*(.65+.35*z),m=.35+z*.55}else{const y=mt(h,u,14,o),b=mt(h+.37,u+.61,22,o+43),S=y.cellId*Math.PI*2,I=h*Math.cos(S)+u*Math.sin(S),C=.5+.5*Math.sin(I*120),z=y.cellId*.55+b.cellId*.45;d=re(.22+z*.52+C*.16),m=re(.4+y.f2MinusF1*.35+C*.18)}const f=(l*e+c)*4,p=Le(.06,.22,d);s[f]=U(p),s[f+1]=U(p*1.02),s[f+2]=U(p*1.08),s[f+3]=255;const g=U(Le(.16,.44,1-d));a[f]=g,a[f+1]=g,a[f+2]=g,a[f+3]=255;const v=U(.25+d*.35);r[f]=v,r[f+1]=v,r[f+2]=v,r[f+3]=255,i[l*e+c]=m}}return je(`forged-carbon-${t}`,e,s,i,a,{normalStrength:2.2,...n},r)}const Fo=`
  uniform float uTime;
  uniform float uWaveScale;
  uniform float uWaveSpeed;

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vDistToCam;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    float dist = length(cameraPosition - worldPos.xyz);
    vDistToCam = dist;

    // Gentle distance-damped Gerstner swell so horizon never detaches
    float damp = 1.0 / (1.0 + dist * 0.012);
    float t = uTime * uWaveSpeed;
    float s = uWaveScale;
    float w1 = sin(dot(worldPos.xz * s, vec2(0.82, 0.57)) * 1.15 + t * 1.35) * 0.065;
    float w2 = sin(dot(worldPos.xz * s, vec2(-0.48, 0.88)) * 1.85 - t * 1.65) * 0.04;
    worldPos.y += (w1 + w2) * damp;

    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`,Wo=`
  uniform float uTime;
  uniform float uWaveScale;
  uniform float uWaveSpeed;
  uniform vec3 uSunDirection;
  uniform vec3 uSunColor;
  uniform vec3 uMoonDirection;
  uniform vec3 uMoonColor;
  uniform float uNightFactor;
  uniform vec3 uHorizonColor;
  uniform vec3 uZenithColor;
  uniform vec3 uWaterDeepColor;
  uniform vec3 uWaterShallowColor;
  uniform float uSpecularGlitter;
  uniform float uFogDensity;
  uniform float uShorelineZ;
  uniform float uShorelineWidth;
  uniform int uReflectorCount;
  uniform vec4 uReflectors[12];
  uniform vec3 uReflectorColors[12];
  uniform vec4 uBoatPos[3];

  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vDistToCam;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  // 4-octave Gerstner wave height + FBM micro-ripple field
  float evaluateWaveHeight(vec2 xz, float t) {
    vec2 p = xz * uWaveScale;
    float h = 0.0;
    h += sin(dot(p, vec2(0.84, 0.54)) * 1.4 + t * 1.45) * 0.28;
    h += sin(dot(p, vec2(-0.52, 0.85)) * 2.3 - t * 1.85) * 0.19;
    h += sin(dot(p, vec2(0.28, -0.96)) * 4.1 + t * 2.45) * 0.11;
    h += sin(dot(p, vec2(-0.91, -0.41)) * 6.8 - t * 3.10) * 0.06;
    h += (fbm3(p * 2.6 + vec2(t * 0.35, -t * 0.28)) - 0.5) * 0.18;
    return h;
  }

  float ggxSpecular(vec3 N, vec3 V, vec3 L, float rough) {
    vec3 H = normalize(V + L);
    float NdotH = max(dot(N, H), 0.0);
    float NdotL = max(dot(N, L), 0.0);
    float NdotV = max(dot(N, V), 0.001);
    float a = rough * rough;
    float a2 = a * a;
    float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
    float D = a2 / (3.14159265 * denom * denom + 1e-5);
    float k = (rough + 1.0) * (rough + 1.0) * 0.125;
    float G = (NdotV / (NdotV * (1.0 - k) + k)) * (NdotL / (NdotL * (1.0 - k) + k));
    return D * G * 0.25;
  }

  void main() {
    float t = uTime * uWaveSpeed;
    vec3 V = normalize(cameraPosition - vWorldPos);
    float distAtten = 1.0 / (1.0 + vDistToCam * 0.0075);

    // Finite-difference wave normal with distance anti-aliasing
    float eps = 0.18 + vDistToCam * 0.0018;
    float hC = evaluateWaveHeight(vWorldPos.xz, t);
    float hX = evaluateWaveHeight(vWorldPos.xz + vec2(eps, 0.0), t);
    float hZ = evaluateWaveHeight(vWorldPos.xz + vec2(0.0, eps), t);
    vec2 waveGrad = vec2(hX - hC, hZ - hC) / eps;

    // Kelvin V-wakes from up to 3 moving waterbus/yachts
    float wakeFoam = 0.0;
    for (int i = 0; i < 3; i++) {
      vec4 boat = uBoatPos[i];
      if (boat.w > 0.01) {
        vec2 rel = vWorldPos.xz - boat.xy;
        float c = cos(boat.z);
        float s = sin(boat.z);
        // Local coordinates: along > 0 is behind the boat stern
        float along = -(rel.x * c + rel.y * s);
        float across = -rel.x * s + rel.y * c;
        if (along > 0.0 && along < 42.0) {
          float wedgeHalf = 0.85 + along * 0.353; // ~19.47 deg Kelvin half-angle
          float armDist = abs(abs(across) - wedgeHalf);
          float decay = exp(-along * 0.065) * boat.w;
          float crest = exp(-armDist * armDist * 0.95) * decay;
          float ripple = sin(along * 1.45 - armDist * 2.8 - uTime * 4.5);
          waveGrad += vec2(sign(across) * crest * ripple * 0.55, crest * ripple * 0.35);
          float sternTrail = exp(-(across * across) / (0.6 + along * 0.09)) * exp(-along * 0.12) * boat.w;
          wakeFoam = max(wakeFoam, clamp(crest * 0.85 + sternTrail * 0.95, 0.0, 1.0));
        }
      }
    }

    vec3 N = normalize(vec3(-waveGrad.x * 0.34 * distAtten, 1.0, -waveGrad.y * 0.34 * distAtten));
    float NdotV = max(dot(N, V), 0.001);

    // Grazing Schlick Fresnel (F0 = 0.02 for water)
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

    // Sky reflection gradient matched 1:1 with AtmosphericSkyGLSL
    vec3 R = reflect(-V, N);
    float rY = clamp(R.y, 0.0, 1.0);
    vec3 skyRefl = mix(uHorizonColor, uZenithColor, pow(rY, 0.58));

    // Analytic vertical tower/bridge/skyline reflection lobes uReflectors[12]
    vec3 skylineRefl = vec3(0.0);
    vec2 viewDirXZ = normalize(vWorldPos.xz - cameraPosition.xz + vec2(1e-5));
    for (int i = 0; i < 12; i++) {
      if (i >= uReflectorCount) break;
      vec4 ref = uReflectors[i];
      vec2 toRef = ref.xy - vWorldPos.xz;
      float fwd = dot(toRef, viewDirXZ);
      if (fwd > 1.0) {
        float lat = abs(toRef.x * (-viewDirXZ.y) + toRef.y * viewDirXZ.x);
        float wobble = (N.x * 5.2 + N.z * 3.8) * (0.4 + fwd * 0.012);
        float width = max(ref.z, 1.5) * (1.0 + fwd * 0.004);
        float horizLobe = exp(-pow((lat + wobble) / width, 2.0));
        float streakRange = max(ref.w * 28.0, 12.0);
        float vertLobe = exp(-fwd / streakRange) * smoothstep(0.0, 4.0, fwd);
        float shimmer = 0.65 + 0.35 * sin(vWorldPos.z * 0.9 + vWorldPos.x * 0.4 + uTime * 2.2 + float(i));
        skylineRefl += uReflectorColors[i] * horizLobe * vertLobe * shimmer * (0.35 + 0.95 * uNightFactor);
      }
    }

    // Water body absorption (shallow coastal / quay turquoise -> deep river indigo)
    float shoreDist = abs(vWorldPos.z - uShorelineZ);
    float shallowMask = 1.0 - smoothstep(0.0, max(uShorelineWidth * 3.5, 1.0), shoreDist);
    vec3 waterBody = mix(uWaterDeepColor, uWaterShallowColor, shallowMask * 0.65 + (1.0 - fresnel) * 0.2);

    // GGX sun & moon specular glitter path (single-pass HDR sparkle)
    vec3 sunDir = normalize(uSunDirection);
    float sunVis = smoothstep(-0.04, 0.06, sunDir.y);
    float sunTight = ggxSpecular(N, V, sunDir, 0.042);
    float sunBroad = ggxSpecular(N, V, sunDir, 0.16);
    vec3 sunGlitter = uSunColor * (sunTight * 1.45 + sunBroad * 0.55) * sunVis * uSpecularGlitter;

    vec3 moonDir = normalize(uMoonDirection);
    float moonTight = ggxSpecular(N, V, moonDir, 0.055);
    float moonBroad = ggxSpecular(N, V, moonDir, 0.18);
    vec3 moonGlitter = uMoonColor * (moonTight * 0.95 + moonBroad * 0.35) * uNightFactor * 0.9;

    // Shoreline quay & wake cellular lacy foam
    float foamNoise = fbm3(vWorldPos.xz * 0.45 + vec2(t * 0.25, -t * 0.18));
    float shoreBand = 1.0 - smoothstep(0.0, max(uShorelineWidth, 0.5), shoreDist);
    float shoreFoam = smoothstep(0.36, 0.72, shoreBand * (0.65 + foamNoise * 0.65));
    float totalFoam = clamp(max(shoreFoam * 0.72, wakeFoam * (0.55 + foamNoise * 0.55)), 0.0, 1.0);
    vec3 foamColor = mix(uHorizonColor * 0.62 + vec3(0.35), vec3(0.95, 0.96, 0.98), 0.55 - 0.35 * uNightFactor);

    vec3 color = mix(waterBody, skyRefl, clamp(fresnel * 1.12, 0.06, 0.96));
    color += skylineRefl * (0.35 + 0.65 * fresnel);
    color += sunGlitter + moonGlitter;
    color = mix(color, foamColor, totalFoam);

    // Horizon-matched atmospheric distance blend (eliminates fog horizon seams 100%)
    float fogFactor = 1.0 - exp(-pow(vDistToCam * uFogDensity, 1.45));
    color = mix(color, uHorizonColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function Lo(n={}){const e=[],o=[],t=n.reflectors??[];for(let r=0;r<12;r++){const i=t[r];i?(e.push(new Te(i.x,i.z,i.width,i.heightWeight)),o.push(new T(i.colorHex))):(e.push(new Te(0,0,1,0)),o.push(new T(0)))}const s=[new Te(0,0,0,0),new Te(0,0,0,0),new Te(0,0,0,0)],a=new ze({vertexShader:Fo,fragmentShader:Wo,uniforms:{uTime:{value:0},uWaveScale:{value:n.waveScale??.22},uWaveSpeed:{value:n.waveSpeed??1},uSunDirection:{value:new R(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new R(.55,.56,.62).normalize()},uMoonColor:{value:new T("#9bb8eb")},uNightFactor:{value:0},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uWaterDeepColor:{value:new T("#10243b")},uWaterShallowColor:{value:new T("#2b495f")},uSpecularGlitter:{value:1.1},uFogDensity:{value:54e-5},uShorelineZ:{value:n.shorelineZ??0},uShorelineWidth:{value:n.shorelineWidth??3.5},uReflectorCount:{value:Math.min(t.length,12)},uReflectors:{value:e},uReflectorColors:{value:o},uBoatPos:{value:s}}});return a.userData.tvtCustomShader="WaterFresnelGLSL",a}function zt(n,e,o,t){const s=n.uniforms;if(s.uTime.value=o,s.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),s.uSunColor.value.set(e.sunColorHex),s.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),s.uMoonColor.value.set(e.moonColorHex),s.uNightFactor.value=e.nightFactor,s.uHorizonColor.value.set(e.horizonColorHex),s.uZenithColor.value.set(e.zenithColorHex),s.uWaterDeepColor.value.set(e.waterDeepHex),s.uWaterShallowColor.value.set(e.waterShallowHex),s.uSpecularGlitter.value=e.specularGlitterStrength,s.uFogDensity.value=e.fogDensity,t){const a=s.uBoatPos.value;for(let r=0;r<3;r++){const i=t[r];i?a[r].set(i[0],i[1],i[2],i[3]):a[r].set(0,0,0,0)}}}const No=`
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,Bo=`
  uniform float uTime;
  uniform vec3 uSunDirection;
  uniform vec3 uSunColor;
  uniform vec3 uMoonDirection;
  uniform vec3 uZenithColor;
  uniform vec3 uMidSkyColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uCloudTint;
  uniform vec3 uCityGlowColor;
  uniform float uCityGlowIntensity;
  uniform float uStarVisibility;
  uniform float uGoldenFactor;
  uniform float uCloudCoverage;

  varying vec3 vWorldDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3Sky(vec2 p) {
    float sum = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      sum += amp * vnoise(p);
      p = rot * p * 2.04;
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float y = max(dir.y, 0.0);

    // 3-stop Rayleigh vertical sky dome
    vec3 lowToMid = mix(uHorizonColor, uMidSkyColor, smoothstep(0.0, 0.28, y));
    vec3 sky = mix(lowToMid, uZenithColor, smoothstep(0.18, 0.88, y));

    // Mie forward-scattering solar aureole (Henyey-Greenstein approximation)
    vec3 sunDir = normalize(uSunDirection);
    float sunVis = smoothstep(-0.08, 0.04, sunDir.y);
    float mu = max(dot(dir, sunDir), 0.0);
    float g = 0.78;
    float miePhase = (1.0 - g * g) / (4.0 * 3.14159265 * pow(max(1.0 + g * g - 2.0 * g * mu, 0.02), 1.5));
    float horizonBoost = 1.0 + uGoldenFactor * 1.35 * exp(-y * 5.0);
    sky += uSunColor * miePhase * 0.19 * horizonBoost * sunVis;

    // Crisp solar disc with soft corona halo (single-pass HDR glow)
    float sunDisc = smoothstep(0.9986, 0.99965, mu);
    float sunCorona = pow(mu, 96.0) * 0.75 + pow(mu, 16.0) * 0.22;
    sky += uSunColor * (sunDisc * 4.5 + sunCorona * (0.85 + uGoldenFactor * 0.6)) * sunVis;

    // Subtle lunar glow at night
    vec3 moonDir = normalize(uMoonDirection);
    float moonMu = max(dot(dir, moonDir), 0.0);
    float moonDisc = smoothstep(0.9992, 0.9998, moonMu);
    float moonHalo = pow(moonMu, 64.0) * 0.28;
    sky += vec3(0.75, 0.86, 1.0) * (moonDisc * 2.2 + moonHalo) * uStarVisibility;

    // 2-layer animated FBM clouds (3-octave SwiftShader cap) with storm/solar silver-lining
    if (dir.y > 0.015 && uCloudCoverage > 0.01) {
      vec2 cloudUv = dir.xz / (dir.y + 0.16);
      float layer1 = fbm3Sky(cloudUv * 0.95 + vec2(uTime * 0.012, uTime * 0.006));
      float layer2 = fbm3Sky(cloudUv * 2.15 - vec2(uTime * 0.018, -uTime * 0.008));
      float density = smoothstep(0.50 - uCloudCoverage * 0.22, 0.82, layer1 * 0.66 + layer2 * 0.34);
      float horizonFade = smoothstep(0.015, 0.22, dir.y);
      float silverLining = pow(mu, 7.0) * 0.65 * sunVis;
      vec3 cloudColor = uCloudTint * (0.78 + layer2 * 0.28) + uSunColor * silverLining;
      sky = mix(sky, cloudColor, density * horizonFade * 0.78 * uCloudCoverage);
    }

    // Crisp procedural starfield at night
    if (uStarVisibility > 0.02 && dir.y > 0.04) {
      vec2 starGrid = floor((dir.xz / (dir.y + 0.45)) * 185.0);
      float rnd = hash21(starGrid);
      if (rnd > 0.992) {
        float twinkle = 0.6 + 0.4 * sin(uTime * (2.5 + rnd * 6.0) + rnd * 62.8);
        float starAlpha = smoothstep(0.04, 0.32, dir.y) * uStarVisibility * twinkle;
        vec3 starTint = mix(vec3(0.82, 0.90, 1.0), vec3(1.0, 0.93, 0.82), fract(rnd * 17.3));
        sky += starTint * starAlpha * 1.45;
      }
    }

    // Metropolitan horizon skyglow band at blue-hour / night
    float cityBand = exp(-y * 13.5) * uCityGlowIntensity;
    float azMod = 0.72 + 0.28 * sin(atan(dir.z, dir.x) * 3.0 + 0.8);
    sky += uCityGlowColor * cityBand * azMod * 0.36;

    // Exact horizon color lock below horizon plane so water reflection seam = 0
    if (dir.y < 0.0) {
      sky = mix(uHorizonColor, uHorizonColor * 0.72, clamp(-dir.y * 4.0, 0.0, 1.0));
    }

    gl_FragColor = vec4(sky, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function Uo(n=.62){const e=new ze({side:Gt,depthWrite:!1,vertexShader:No,fragmentShader:Bo,uniforms:{uTime:{value:0},uSunDirection:{value:new R(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new R(.55,.56,.62).normalize()},uZenithColor:{value:new T("#23345e")},uMidSkyColor:{value:new T("#7d566d")},uHorizonColor:{value:new T("#f39c55")},uCloudTint:{value:new T("#ffc184")},uCityGlowColor:{value:new T("#ff9d52")},uCityGlowIntensity:{value:.15},uStarVisibility:{value:0},uGoldenFactor:{value:.9},uCloudCoverage:{value:n}}});return e.userData.tvtCustomShader="AtmosphericSkyGLSL",e}function Dt(n,e,o){const t=n.uniforms;t.uTime.value=o,t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex),t.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),t.uZenithColor.value.set(e.zenithColorHex),t.uMidSkyColor.value.set(e.midSkyColorHex),t.uHorizonColor.value.set(e.horizonColorHex),t.uCloudTint.value.set(e.cloudTintHex),t.uCityGlowColor.value.set(e.cityGlowColorHex),t.uCityGlowIntensity.value=e.cityGlowIntensity,t.uStarVisibility.value=e.starVisibility,t.uGoldenFactor.value=e.goldenFactor}const Oo=`
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewTangent;
  varying float vInstanceSeed;

  void main() {
    #ifdef USE_INSTANCING
      mat4 worldMat = modelMatrix * instanceMatrix;
      vInstanceSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 97.0;
      float sx = length(instanceMatrix[0].xyz);
      float sy = length(instanceMatrix[1].xyz);
      float sz = length(instanceMatrix[2].xyz);
      float horizSpan = abs(normal.x) > 0.5 ? sz : sx;
      vUv = vec2(uv.x * max(horizSpan * 0.38, 0.45), uv.y * max(sy * 0.20, 0.45));
    #else
      mat4 worldMat = modelMatrix;
      vInstanceSeed = 0.0;
      vUv = uv;
    #endif

    vec4 wp = worldMat * vec4(position, 1.0);
    vWorldPos = wp.xyz;

    vec3 N = normalize(mat3(worldMat) * normal);
    vWorldNormal = N;

    // Deterministic architectural tangent basis (works without precomputed geometry tangents)
    vec3 refUp = abs(N.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 T = normalize(cross(refUp, N));
    vec3 B = cross(N, T);

    vec3 viewWorld = normalize(wp.xyz - cameraPosition);
    vViewTangent = vec3(dot(viewWorld, T), dot(viewWorld, B), dot(viewWorld, N));

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,Vo=`
  uniform vec2 uGridScale;
  uniform float uRoomDepth;
  uniform float uSeed;
  uniform float uOccupancyRatio;
  uniform float uNightWarmth;
  uniform float uMullionWidth;
  uniform float uTransomWidth;
  uniform vec3 uMullionColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uZenithColor;
  uniform vec3 uSunDirection;
  uniform vec3 uSunColor;
  uniform vec3 uOverlayTint;
  uniform float uOverlayStrength;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewTangent;
  varying float vInstanceSeed;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7) + (uSeed + vInstanceSeed) * 0.13);
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }

  vec3 kelvinPalette(float t) {
    // 2700K cozy amber -> 3400K champagne -> 4500K crisp architectural white
    vec3 warm2700 = vec3(1.00, 0.72, 0.42);
    vec3 mid3400 = vec3(1.00, 0.85, 0.65);
    vec3 crisp4500 = vec3(0.92, 0.94, 1.00);
    return t < 0.5 ? mix(warm2700, mid3400, t * 2.0) : mix(mid3400, crisp4500, (t - 0.5) * 2.0);
  }

  void main() {
    vec2 scaled = vUv * uGridScale;
    vec2 roomId = floor(scaled);
    vec2 cellUv = fract(scaled);

    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = max(dot(N, V), 0.001);

    // Rain-slicked architectural concrete rooftop deck + parapet rim on horizontal roof faces
    if (abs(N.y) > 0.78) {
      vec3 Rroof = reflect(-V, N);
      vec3 skyRef = mix(uHorizonColor, uZenithColor, pow(clamp(Rroof.y, 0.0, 1.0), 0.65));
      float fres = 0.04 + 0.96 * pow(1.0 - NdotV, 5.0);
      vec2 edgeD = min(fract(vUv), 1.0 - fract(vUv));
      float parapet = 1.0 - smoothstep(0.03, 0.09, min(edgeD.x, edgeD.y));
      vec3 roofBase = mix(vec3(0.032, 0.048, 0.072), vec3(0.078, 0.105, 0.145), parapet);
      vec3 roofCol = mix(roofBase, skyRef * 0.48, clamp(fres * 0.45, 0.05, 0.42));
      float dCamRoof = length(cameraPosition - vWorldPos);
      float fogRoof = 1.0 - exp(-pow(dCamRoof * 0.0024, 1.35));
      roofCol = mix(roofCol, uHorizonColor, clamp(fogRoof * 0.52, 0.0, 0.58));
      gl_FragColor = vec4(roofCol, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    // Physical exterior curtain-wall mullions & slab spandrel band
    bool isMullion =
      cellUv.x < uMullionWidth ||
      cellUv.x > (1.0 - uMullionWidth) ||
      cellUv.y < uTransomWidth ||
      cellUv.y > (1.0 - uTransomWidth);
    bool isSpandrel = cellUv.y < 0.17;

    vec3 sunDir = normalize(uSunDirection);
    float diff = max(dot(N, sunDir), 0.0);

    // Schlick Fresnel F0 = 0.05 for dark tinted Saigon architectural Low-E storm glass
    float fresnel = 0.05 + 0.95 * pow(1.0 - NdotV, 5.0);
    vec3 R = reflect(-V, N);
    vec3 envRefl = mix(uHorizonColor, uZenithColor, pow(clamp(R.y, 0.0, 1.0), 0.6)) * 0.62;
    vec3 H = normalize(V + sunDir);
    float sunSpec = pow(max(dot(N, H), 0.0), 96.0) * smoothstep(-0.02, 0.08, sunDir.y);
    vec3 extReflection = envRefl + uSunColor * sunSpec * 1.15;

    vec3 finalCol = vec3(0.0);

    if (isMullion) {
      finalCol = uMullionColor * (0.28 + diff * 0.55) + uHorizonColor * 0.04;
    } else if (isSpandrel) {
      vec3 spandrelBase = vec3(0.032, 0.052, 0.082);
      finalCol = mix(spandrelBase, extReflection, clamp(fresnel * 0.68, 0.08, 0.58));
    } else {
      // Normalize UV inside clear glazing opening
      vec2 winUv = vec2(
        (cellUv.x - uMullionWidth) / max(1.0 - 2.0 * uMullionWidth, 0.01),
        (cellUv.y - 0.17) / max(0.83 - uTransomWidth, 0.01)
      );

      float rSeed1 = hash21(roomId);
      float floorSeed = hash21(vec2(roomId.y * 1.7 + vInstanceSeed * 0.3, vInstanceSeed));
      float rSeed2 = hash21(roomId + vec2(17.3, 41.7));
      float rSeed3 = hash21(roomId + vec2(83.1, 11.9));

      // Coherent architectural office floor-plate lighting (avoids noisy checkerboard confetti)
      float correlatedSeed = mix(floorSeed, rSeed1, 0.42);
      float effectiveOcc = clamp(uOccupancyRatio * (0.22 + 0.48 * uNightWarmth), 0.08, 0.56);
      float roomLit = smoothstep(1.0 - effectiveOcc - 0.07, 1.0 - effectiveOcc + 0.07, correlatedSeed);
      vec3 lightKelvin = kelvinPalette(rSeed2);

      // Exact tangent-space ray-box 5-plane intersection
      vec3 rd = normalize(vViewTangent);
      // Ensure ray enters room along -Z in tangent space
      float rz = min(rd.z, -0.08);
      vec3 ro = vec3(winUv.x, winUv.y, 0.0);
      vec3 ray = vec3(rd.x, rd.y, rz);

      float tx = ray.x > 0.0 ? (1.0 - ro.x) / max(ray.x, 1e-4) : -ro.x / min(ray.x, -1e-4);
      float ty = ray.y > 0.0 ? (1.0 - ro.y) / max(ray.y, 1e-4) : -ro.y / min(ray.y, -1e-4);
      float tz = -uRoomDepth / ray.z;
      float tHit = min(min(tx, ty), tz);
      vec3 hit = ro + ray * tHit;
      float depthNorm = clamp(-hit.z / max(uRoomDepth, 0.01), 0.0, 1.0);

      vec3 interior = vec3(0.0);
      if (tz <= tx && tz <= ty) {
        float wallWash = 0.55 + 0.45 * smoothstep(0.0, 0.95, hit.y);
        vec3 wallBase = mix(vec3(0.18, 0.16, 0.14), vec3(0.36, 0.31, 0.25), rSeed3);
        float artFrame =
          step(0.32, hit.x) * step(hit.x, 0.68) * step(0.42, hit.y) * step(hit.y, 0.78);
        float sofaBand = 1.0 - smoothstep(0.18, 0.28, hit.y);
        wallBase = mix(wallBase, vec3(0.10, 0.10, 0.12), artFrame * 0.42);
        wallBase = mix(wallBase, vec3(0.08, 0.08, 0.09), sofaBand * 0.55);
        interior = wallBase * wallWash;
      } else if (ty <= tx && ty <= tz) {
        if (ray.y > 0.0) {
          float cove = smoothstep(0.36, 0.48, max(abs(hit.x - 0.5), abs(depthNorm - 0.5)));
          float d1 = length(vec2(hit.x - 0.30, depthNorm - 0.48));
          float d2 = length(vec2(hit.x - 0.70, depthNorm - 0.48));
          float downlights = smoothstep(0.13, 0.03, d1) + smoothstep(0.13, 0.03, d2);
          interior = vec3(0.32, 0.29, 0.26) + vec3(0.82) * (cove * 0.55 + downlights * 1.45);
        } else {
          float centerPool = smoothstep(0.65, 0.1, length(vec2(hit.x - 0.5, depthNorm - 0.5)));
          interior = vec3(0.12, 0.10, 0.08) * (0.65 + centerPool * 0.75);
        }
      } else {
        float grad = 0.45 + 0.55 * hit.y;
        interior = vec3(0.22, 0.20, 0.18) * grad;
      }

      // Deep reflective unlit interiors vs jewel-like warm lit rooms
      float depthAo = 1.0 - depthNorm * 0.42;
      float brightness = mix(0.05, 1.38 * (0.48 + 0.88 * uNightWarmth), roomLit);
      vec3 unlitTint = vec3(0.025, 0.055, 0.105);
      interior = mix(unlitTint, interior * lightKelvin * brightness * depthAo, roomLit);

      // Sheer architectural drapes framing window edges
      float drapeWidth = 0.07 + rSeed3 * 0.12;
      float drapeMask = smoothstep(drapeWidth, 0.0, winUv.x) + smoothstep(1.0 - drapeWidth, 1.0, winUv.x);
      vec3 drapeCol = mix(vec3(0.06, 0.08, 0.12), lightKelvin * 0.45, roomLit * 0.55);
      interior = mix(interior, drapeCol, clamp(drapeMask * 0.55, 0.0, 0.65));

      if (uOverlayStrength > 0.001) {
        interior = mix(interior, uOverlayTint * (0.55 + 0.65 * (1.0 - depthNorm)), uOverlayStrength);
      }

      vec3 glassTint = vec3(0.76, 0.86, 0.96);
      finalCol = mix(interior * glassTint, extReflection, clamp(fresnel * (0.82 - roomLit * 0.42 * uNightWarmth), 0.08, 0.78));
    }

    // Subtle horizon-matched atmospheric perspective so far CBD towers melt smoothly into storm haze
    float dCam = length(cameraPosition - vWorldPos);
    float fogAmt = 1.0 - exp(-pow(dCam * 0.0022, 1.35));
    finalCol = mix(finalCol, uHorizonColor, clamp(fogAmt * 0.50, 0.0, 0.56));

    gl_FragColor = vec4(finalCol, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function It(n={}){const e=new ze({vertexShader:Oo,fragmentShader:Vo,uniforms:{uGridScale:{value:new j(n.gridCols??6,n.gridRows??12)},uRoomDepth:{value:n.roomDepth??.68},uSeed:{value:n.seed??42},uOccupancyRatio:{value:n.occupancyRatio??.68},uNightWarmth:{value:.72},uMullionWidth:{value:n.mullionWidth??.045},uTransomWidth:{value:n.transomWidth??.04},uMullionColor:{value:new T(n.mullionColorHex??"#2b241d")},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uSunDirection:{value:new R(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uOverlayTint:{value:new T("#d4a853")},uOverlayStrength:{value:0}}});return e.userData.tvtCustomShader="InteriorParallaxGLSL",e}function _o(n,e,o){const t=n.uniforms;t.uNightWarmth.value=e.interiorWarmthFactor,t.uHorizonColor.value.set(e.horizonColorHex),t.uZenithColor.value.set(e.zenithColorHex),t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex)}const Kt={"fresnel-barrier":0,"von-mises-fea":1,"streamline-ribbon":2,"tokamak-plasma":3},Xo=`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,Zo=`
  uniform float uTime;
  uniform int uFieldMode;
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uOpacity;
  uniform float uStressScale;
  uniform vec3 uPulseOrigin;
  uniform float uPulseRadius;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  // Perceptually smooth engineering Von Mises stress palette (sapphire -> teal -> amber -> crimson)
  vec3 vonMisesPalette(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.08, 0.24, 0.62);
    vec3 c1 = vec3(0.06, 0.68, 0.62);
    vec3 c2 = vec3(0.95, 0.72, 0.14);
    vec3 c3 = vec3(0.94, 0.16, 0.18);
    if (t < 0.35) return mix(c0, c1, t / 0.35);
    if (t < 0.72) return mix(c1, c2, (t - 0.35) / 0.37);
    return mix(c2, c3, (t - 0.72) / 0.28);
  }

  float hexLattice(vec2 p) {
    p *= 10.0;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float edge = max(abs(gv.x), dot(abs(gv), normalize(r)));
    return smoothstep(0.42, 0.49, edge);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.4);

    vec3 col = uPrimaryColor;
    float alpha = uOpacity;

    if (uFieldMode == 0) {
      // Fresnel cyber / energy containment barrier with hex lattice & shockwave pulse
      float grid = hexLattice(vUv * 2.5);
      float distPulse = abs(length(vWorldPos - uPulseOrigin) - uPulseRadius);
      float shock = exp(-distPulse * distPulse * 1.4);
      float scan = 0.5 + 0.5 * sin(vWorldPos.y * 4.5 - uTime * 3.2);
      col = mix(uPrimaryColor, uAccentColor, fresnel * 0.75 + shock * 0.9);
      col *= 0.85 + grid * 0.95 + shock * 1.85;
      alpha = clamp((fresnel * 0.75 + grid * 0.25 + shock * 0.65 + scan * 0.08) * uOpacity, 0.06, 0.95);
    } else if (uFieldMode == 1) {
      // Von Mises FEA continuous stress field with pulsing yield iso-contours
      float stress = clamp(
        (0.5 + 0.5 * sin(vUv.x * 6.28318 + 0.6) * cos(vUv.y * 3.14159)) * uStressScale,
        0.0,
        1.0
      );
      float contour = smoothstep(0.88, 0.98, abs(sin(stress * 31.4159)));
      float yieldPulse = smoothstep(0.76, 0.96, stress) * (0.65 + 0.35 * sin(uTime * 5.2));
      col = vonMisesPalette(stress) + vec3(1.0, 0.94, 0.82) * (contour * 0.38 + yieldPulse * 0.45);
      alpha = clamp(uOpacity * (0.72 + fresnel * 0.28), 0.2, 1.0);
    } else if (uFieldMode == 2) {
      // Animated optical / CFD streamline velocity ribbon
      float flow = fract(vUv.x * 3.0 - uTime * 1.35);
      float head = smoothstep(0.0, 0.75, flow) * smoothstep(1.0, 0.84, flow);
      float edgeTaper = sin(vUv.y * 3.14159);
      col = mix(uPrimaryColor, uAccentColor, head) * (0.75 + head * 1.55);
      alpha = clamp(edgeTaper * (0.28 + head * 0.72) * uOpacity, 0.0, 0.95);
    } else {
      // Helical magnetic-confinement tokamak plasma filaments
      float helix1 = 0.5 + 0.5 * sin(vUv.x * 25.1327 + vUv.y * 12.566 - uTime * 3.6);
      float helix2 = 0.5 + 0.5 * sin(vUv.x * 37.699 - vUv.y * 18.849 + uTime * 4.8);
      float core = pow(helix1 * 0.6 + helix2 * 0.4, 1.6);
      col = mix(uPrimaryColor, uAccentColor, core) * (1.1 + core * 1.6 + fresnel * 0.8);
      alpha = clamp((0.35 + fresnel * 0.55 + core * 0.45) * uOpacity, 0.08, 0.96);
    }

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function Ze(n={}){const e=n.mode??"fresnel-barrier",o=n.additive??(e==="tokamak-plasma"||e==="streamline-ribbon"),t=new ze({transparent:!0,depthWrite:e==="von-mises-fea",side:ie,blending:o?qt:Qt,vertexShader:Xo,fragmentShader:Zo,uniforms:{uTime:{value:0},uFieldMode:{value:Kt[e]},uPrimaryColor:{value:new T(n.primaryColorHex??"#2dd4bf")},uAccentColor:{value:new T(n.accentColorHex??"#f59e0b")},uOpacity:{value:n.opacity??.85},uStressScale:{value:n.stressScale??1},uPulseOrigin:{value:new R(0,0,0)},uPulseRadius:{value:0}}});return t.userData.tvtCustomShader=`VolumetricFieldGLSL:${e}`,t}function Ue(n,e,o){const t=n.uniforms;t.uTime.value=e,o?.mode&&(t.uFieldMode.value=Kt[o.mode]),o?.stressScale!==void 0&&(t.uStressScale.value=o.stressScale),o?.pulseRadius!==void 0&&(t.uPulseRadius.value=o.pulseRadius),o?.pulseOrigin&&t.uPulseOrigin.value.set(o.pulseOrigin[0],o.pulseOrigin[1],o.pulseOrigin[2])}const Pt=/swiftshader|llvmpipe|softpipe|mesa\s+offscreen|microsoft\s+basic\s+render|virtualbox|vmware|swrast/i;function Ko(n){let e="unknown",o="unknown";if(n)try{const s=n.getExtension("WEBGL_debug_renderer_info");if(s){const a=n.getParameter(s.UNMASKED_RENDERER_WEBGL),r=n.getParameter(s.UNMASKED_VENDOR_WEBGL);typeof a=="string"&&(e=a),typeof r=="string"&&(o=r)}else{const a=n.getParameter(n.RENDERER),r=n.getParameter(n.VENDOR);typeof a=="string"&&(e=a),typeof r=="string"&&(o=r)}}catch{}return!n||Pt.test(e)||Pt.test(o)?{tier:"balanced-swiftshader",rendererString:e,vendorString:o,maxDpr:1,shadowMapSize:512,enableBloom:!1,minFrameIntervalMs:145,shadowAutoUpdate:!1}:{tier:"high-gpu",rendererString:e,vendorString:o,maxDpr:2,shadowMapSize:2048,enableBloom:!0,minFrameIntervalMs:0,shadowAutoUpdate:!0}}function Yo(){return{vec3A:new R,vec3B:new R,vec3C:new R,vec3D:new R,vec2A:new j,vec2B:new j,mat4A:new wt,mat4B:new wt,quatA:new Ut,colorA:new T,colorB:new T,raycaster:new io,box3A:new ao,frustumA:new so}}function kt(n,e=.05){return!Number.isFinite(n)||n<=0?0:n>e?e:n}function Yt(n,e){return 1-Math.exp(-Math.max(0,n)*Math.max(0,e))}function $o(n,e,o,t){return n+(e-n)*Yt(o,t)}function At(n,e,o,t){const s=Yt(o,t);return n.x+=(e.x-n.x)*s,n.y+=(e.y-n.y)*s,n.z+=(e.z-n.z)*s,n}function jo(n,e,o,t={}){const s=t.resolutionScale??.5,a=n.getSize(new j),r=new ro(n),i=new co(e,o),l=new lo(new j(Math.max(1,Math.floor(a.x*s)),Math.max(1,Math.floor(a.y*s))),t.strength??.28,t.radius??.45,t.threshold??1.05),u=new ho;return r.addPass(i),r.addPass(l),r.addPass(u),{render(c){r.render(c)},setSize(c,h){r.setSize(c,h),l.resolution.set(Math.max(1,Math.floor(c*s)),Math.max(1,Math.floor(h*s)))},dispose(){l.dispose(),u.dispose(),r.dispose()}}}const $t=["map","normalMap","roughnessMap","metalnessMap","bumpMap","emissiveMap","aoMap","clearcoatNormalMap","clearcoatRoughnessMap","sheenColorMap","transmissionMap"];function qo(n){const e=n.getIndex();if(e)return Math.floor(e.count/3);const o=n.getAttribute("position");return o?Math.floor(o.count/3):0}function Qo(n,e,o){const t=new Set,s=new Set;let a=0,r=!1;n.environment instanceof Ke&&s.add(n.environment.uuid),n.traverse(u=>{if(u.visible&&(u instanceof uo&&u.castShadow&&(r=!0),u instanceof k)){(u.castShadow||u.receiveShadow)&&(r=!0);const c=qo(u.geometry);u instanceof O?a+=c*u.count:a+=c;const h=Array.isArray(u.material)?u.material:[u.material];for(const d of h){if(!d)continue;if(d instanceof ze||d.userData?.tvtCustomShader){const f=typeof d.userData?.tvtCustomShader=="string"?d.userData.tvtCustomShader:d.uuid;t.add(f)}const m=d;for(const f of $t){const p=m[f];p instanceof Ke&&s.add(p.uuid)}}}});const i=e.info.render.triangles,l=e.info.render.calls;return{mode:o.mode??"threejs",sceneHasEnvironment:n.environment!==null&&n.environment!==void 0,totalTriangles:i>0?i:a,drawCalls:l,activeCustomShaders:t.size,pbrTextureCount:s.size,hasShadows:e.shadowMap.enabled&&r,hasRaycast:o.hasRaycast,renderTier:o.renderTier,fpsRolling:Math.round(o.fpsRolling*10)/10,disposed:o.disposed}}function Jo(n){typeof window<"u"&&(window.__TVT_STAGE_METRICS__=n)}class en{container;scene;camera;renderer;tierProfile;registry=new Ao;scratch=Yo();ownsRenderer;mode;swiftshaderMinFrameIntervalMs;swiftshaderMaxDpr;onResizeCallback;postProcessor=null;activeTier;hasRaycast;rafId=null;frameCallback=null;lastTimestampMs=0;lastRenderMs=0;elapsedSec=0;frameCounter=0;fpsEma=60;frameMsEma=16.6;slowFrameStreak=0;isDocumentHidden=!1;isInViewport=!0;isDisposed=!1;resizeObserver=null;intersectionObserver=null;constructor(e){this.container=e.container,this.scene=e.scene,this.camera=e.camera,this.hasRaycast=e.hasRaycast??!0,this.mode=e.mode??"threejs",this.swiftshaderMinFrameIntervalMs=e.swiftshaderMinFrameIntervalMs??95,this.swiftshaderMaxDpr=e.swiftshaderMaxDpr??1,this.onResizeCallback=e.onResize,e.renderer?(this.renderer=e.renderer,this.ownsRenderer=!1):(this.renderer=new Jt({antialias:e.antialias??!0,alpha:e.alpha??!1,powerPreference:"high-performance",preserveDrawingBuffer:e.preserveDrawingBuffer??!1}),this.ownsRenderer=!0);const o=this.renderer.getContext();this.tierProfile=Ko(o),this.activeTier=this.tierProfile.tier,this.renderer.outputColorSpace=pt,this.renderer.toneMapping=eo,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=this.activeTier==="high-gpu"?to:oo,this.renderer.shadowMap.autoUpdate=this.activeTier==="high-gpu",this.renderer.shadowMap.needsUpdate=!0;const t=this.renderer.domElement;t.parentElement||(t.style.display="block",t.style.width="100%",t.style.height="100%",this.container.appendChild(t)),this.activeTier==="high-gpu"&&e.enablePostBloomOnHighGpu===!0&&(this.postProcessor=jo(this.renderer,this.scene,this.camera,e.bloomOptions)),this.resize(),this.attachLifecycleObservers()}setHasRaycast(e){this.hasRaycast=e}get renderTier(){return this.activeTier}invalidateShadows(){this.isDisposed||(this.renderer.shadowMap.needsUpdate=!0)}resize(){if(this.isDisposed)return;const e=this.container.getBoundingClientRect(),o=Math.max(1,Math.floor(e.width||this.container.clientWidth||1280)),t=Math.max(1,Math.floor(e.height||this.container.clientHeight||720)),s=typeof window<"u"&&window.devicePixelRatio||1,a=this.activeTier==="high-gpu"?Math.min(s,this.tierProfile.maxDpr):Math.min(s,this.swiftshaderMaxDpr);this.renderer.setPixelRatio(a),this.renderer.setSize(o,t,!1),this.invalidateShadows(),this.camera instanceof Bt&&(this.camera.aspect=o/t,this.camera.updateProjectionMatrix()),this.postProcessor&&this.postProcessor.setSize(o,t),this.onResizeCallback?.(o,t,a)}start(e){this.isDisposed||(this.frameCallback=e,this.lastTimestampMs=performance.now(),this.scheduleNextFrame())}renderSingleFrame(e=.016){if(this.isDisposed)return this.publishTelemetrySnapshot();const o=kt(e);return this.elapsedSec+=o,this.frameCallback?.(o,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(o):this.renderer.render(this.scene,this.camera),this.publishTelemetrySnapshot()}publishTelemetrySnapshot(){const e=Qo(this.scene,this.renderer,{hasRaycast:this.hasRaycast,renderTier:this.activeTier,fpsRolling:this.fpsEma,disposed:this.isDisposed,mode:this.mode});return Jo(e),e}handleVisibilityChange=()=>{typeof document>"u"||(this.isDocumentHidden=document.hidden,!this.isDocumentHidden&&this.isInViewport&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))};attachLifecycleObservers(){typeof document<"u"&&(this.isDocumentHidden=document.hidden,document.addEventListener("visibilitychange",this.handleVisibilityChange)),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>{this.resize()}),this.resizeObserver.observe(this.container)),typeof IntersectionObserver<"u"&&(this.intersectionObserver=new IntersectionObserver(e=>{const o=e[0];o&&(this.isInViewport=o.isIntersecting,this.isInViewport&&!this.isDocumentHidden&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))},{threshold:.05}),this.intersectionObserver.observe(this.container))}scheduleNextFrame(){this.isDisposed||this.rafId!==null||(this.rafId=requestAnimationFrame(this.tick))}tick=e=>{if(this.rafId=null,this.isDisposed||this.isDocumentHidden||!this.isInViewport)return;if(this.activeTier==="balanced-swiftshader"&&this.frameCounter>0&&e-this.lastRenderMs<this.swiftshaderMinFrameIntervalMs){this.scheduleNextFrame();return}const o=e-this.lastTimestampMs;this.lastTimestampMs=e,this.lastRenderMs=e;const t=o*.001,s=kt(t,.05);this.elapsedSec+=s;const a=performance.now();this.frameCallback?.(s,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(s):this.renderer.render(this.scene,this.camera);const r=Math.max(4,performance.now()-a);if(this.activeTier==="balanced-swiftshader"){this.renderer.getContext().finish(),this.lastRenderMs=performance.now();const i=Math.min(250,Math.max(16.7,r));this.frameMsEma=this.frameMsEma*.85+i*.15;const l=Math.min(60,1e3/Math.max(this.frameMsEma,16.7));this.fpsEma=this.fpsEma*.85+l*.15}else if(o>.5&&o<1e3){this.frameMsEma=this.frameMsEma*.9+o*.1;const i=1e3/Math.max(this.frameMsEma,1);this.fpsEma=this.fpsEma*.85+i*.15,this.frameMsEma>45?(this.slowFrameStreak+=1,this.slowFrameStreak>=24&&(this.activeTier="balanced-swiftshader",this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,this.postProcessor&&(this.postProcessor.dispose(),this.postProcessor=null),this.resize())):this.slowFrameStreak=0}this.frameCounter+=1,(this.frameCounter===1||this.frameCounter===3||this.frameCounter===5||this.frameCounter%15===0)&&this.publishTelemetrySnapshot(),this.scheduleNextFrame()};dispose(){if(!this.isDisposed){if(this.isDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),typeof document<"u"&&document.removeEventListener("visibilitychange",this.handleVisibilityChange),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.intersectionObserver?.disconnect(),this.intersectionObserver=null,this.postProcessor?.dispose(),this.postProcessor=null,this.registry.disposeAll(),this.scene.traverse(e=>{if(e instanceof k||e instanceof $e||e instanceof no){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o){if(!t)continue;const s=t;for(const a of $t){const r=s[a];r instanceof Ke&&r.dispose()}t.dispose()}}}),this.ownsRenderer){this.renderer.dispose();const e=this.renderer.domElement;e.parentElement===this.container&&this.container.removeChild(e)}this.publishTelemetrySnapshot()}}}function tn(n,e,o,t,s,a=24){s.set(n[0],n[1],n[2]);const r=e.position.distanceTo(s);s.project(e);const i=s.z>1||s.z<-1,l=(s.x*.5+.5)*o,u=(-s.y*.5+.5)*t,c=!i&&l>=-a&&l<=o+a&&u>=-a&&u<=t+a;return{x:l,y:u,ndcX:s.x,ndcY:s.y,visible:c,behindCamera:i,distanceM:r}}class on{scratch=new R;projectVisiblePins(e,o,t,s,a,r=14){const i=o.maxCompared??3,l=new Set((o.comparedIds??[]).slice(0,i)),u=[];for(const h of e){let d=null;if(o.hoveredId===h.id?d="hovered":o.selectedId===h.id?d="selected":l.has(h.id)&&(d="compared"),!d)continue;const m=tn(h.worldPos,t,s,a,this.scratch);if(!m.visible)continue;const f=h.widthPx??176,p=h.heightPx??48,g=Math.min(Math.max(m.x+18,r),Math.max(r,s-f-r)),v=Math.min(Math.max(m.y-p-14,r),Math.max(r,a-p-r));u.push({anchor:h,role:d,proj:m,w:f,h:p,cx:g,cy:v})}const c=8;for(let h=0;h<4;h++)for(let d=0;d<u.length;d++)for(let m=d+1;m<u.length;m++){const f=u[d],p=u[m],g=Math.min(f.cx+f.w,p.cx+p.w)-Math.max(f.cx,p.cx)+c,v=Math.min(f.cy+f.h,p.cy+p.h)-Math.max(f.cy,p.cy)+c;if(g>0&&v>0){const y=v*.55;f.cy<=p.cy?(f.cy=Math.max(r,f.cy-y),p.cy=Math.min(Math.max(r,a-p.h-r),p.cy+y)):(p.cy=Math.max(r,p.cy-y),f.cy=Math.min(Math.max(r,a-f.h-r),f.cy+y))}}return u.map(h=>({id:h.anchor.id,anchorX:h.proj.x,anchorY:h.proj.y,cardX:h.cx,cardY:h.cy,widthPx:h.w,heightPx:h.h,role:h.role,title:h.anchor.title,subtitle:h.anchor.subtitle,badge:h.anchor.badge}))}}function rt(n,e=15){const o=Math.max(0,Math.min(1,e/100));if(n==="DAWN_BREAK"){const s={hours:6.15+o*.55,season:"summer",activeKeyframe:"dawn",sunElevationDeg:10.5,sunAzimuthDeg:80,sunDirection:[.94,.22,-.26],moonDirection:[-.55,.48,.68],sunAltitudeFactor:.46,goldenFactor:.82,blueHourFactor:.22,nightFactor:.14,interiorWarmthFactor:.52,starVisibility:0,cityGlowIntensity:.36,sunIntensity:2.55,moonIntensity:.12,hemiIntensity:.92,envIntensity:1.08,exposure:1.12,fogDensity:.0029,specularGlitterStrength:1.18,zenithColorHex:"#193563",midSkyColorHex:"#4b6c94",horizonColorHex:"#d99364",fogColorHex:"#d99364",sunColorHex:"#ffd199",moonColorHex:"#9bb8eb",ambientSkyHex:"#89add6",ambientGroundHex:"#253142",cloudTintHex:"#f0b892",cityGlowColorHex:"#3c394d",waterDeepHex:"#112f4f",waterShallowHex:"#246285"};return{preset:n,labelEn:"Dawn Clearing",labelVi:"Bình Minh",atmosphere:s,cloudCoverage:.42,rainIntensity:.04,asphaltWetness:.55,floodReflectBoost:.92}}if(n==="TWILIGHT_CLEAR"){const s={hours:18.4+o*.4,season:"autumnal",activeKeyframe:"dawn",sunElevationDeg:6.5,sunAzimuthDeg:264,sunDirection:[-.88,.18,.44],moonDirection:[.58,.54,-.61],sunAltitudeFactor:.3,goldenFactor:.32,blueHourFactor:.88,nightFactor:.46,interiorWarmthFactor:.84,starVisibility:.25,cityGlowIntensity:.55,sunIntensity:1.85,moonIntensity:.52,hemiIntensity:.82,envIntensity:.98,exposure:1.14,fogDensity:.0033,specularGlitterStrength:1.22,zenithColorHex:"#0d2042",midSkyColorHex:"#20406e",horizonColorHex:"#436996",fogColorHex:"#436996",sunColorHex:"#9cc8f5",moonColorHex:"#a8cdfa",ambientSkyHex:"#5a82b8",ambientGroundHex:"#142033",cloudTintHex:"#6c8ab5",cityGlowColorHex:"#243c5e",waterDeepHex:"#0a2645",waterShallowHex:"#1b587d"};return{preset:n,labelEn:"Blue Hour",labelVi:"Chạng Vạng",atmosphere:s,cloudCoverage:.5,rainIntensity:.22,asphaltWetness:.78,floodReflectBoost:1}}return n==="STORM_MIDNIGHT"?{preset:n,labelEn:"Storm Night",labelVi:"Đêm Bão",atmosphere:{hours:21.2,season:"winter",activeKeyframe:"night",sunElevationDeg:-12,sunAzimuthDeg:285,sunDirection:[-.62,.18,.77],moonDirection:[.46,.62,-.63],sunAltitudeFactor:.08,goldenFactor:0,blueHourFactor:.25,nightFactor:.95,interiorWarmthFactor:1,starVisibility:.55,cityGlowIntensity:.75,sunIntensity:.75,moonIntensity:.98,hemiIntensity:.54,envIntensity:.86,exposure:1.16,fogDensity:.0038,specularGlitterStrength:1.38,zenithColorHex:"#030a17",midSkyColorHex:"#0a1b36",horizonColorHex:"#163054",fogColorHex:"#163054",sunColorHex:"#5e96d4",moonColorHex:"#8ec5fc",ambientSkyHex:"#2f507d",ambientGroundHex:"#0a1322",cloudTintHex:"#213a61",cityGlowColorHex:"#152947",waterDeepHex:"#051529",waterShallowHex:"#113a5e"},cloudCoverage:.8,rainIntensity:.95,asphaltWetness:1,floodReflectBoost:1.25}:{preset:"MONSOON_SQUALL",labelEn:"Monsoon Squall",labelVi:"Mưa Giông",atmosphere:{hours:18.2+o*.45,season:"summer",activeKeyframe:"night",sunElevationDeg:13.5,sunAzimuthDeg:242,sunDirection:[-.74,.34,-.58],moonDirection:[.58,.55,.6],sunAltitudeFactor:.34,goldenFactor:.12,blueHourFactor:.94,nightFactor:.66,interiorWarmthFactor:.94,starVisibility:.08,cityGlowIntensity:.52,sunIntensity:1.95,moonIntensity:.85,hemiIntensity:.82,envIntensity:1.04,exposure:1.16,fogDensity:.0036,specularGlitterStrength:1.36,zenithColorHex:"#08162e",midSkyColorHex:"#132e54",horizonColorHex:"#284d78",fogColorHex:"#284d78",sunColorHex:"#93ccf5",moonColorHex:"#7dd3fc",ambientSkyHex:"#4c7cb3",ambientGroundHex:"#101d30",cloudTintHex:"#3a5d87",cityGlowColorHex:"#1e395c",waterDeepHex:"#0a2745",waterShallowHex:"#1d5d82"},cloudCoverage:.84,rainIntensity:.85,asphaltWetness:.96,floodReflectBoost:1.15}}const ct=192;function He(n){return n<0?0:n>1?1:n}function Se(n){const e=Math.round(n*255);return e<0?0:e>255?255:e}function Oe(n,e){let o=n*374761393+e*668265263+1442695041|0;return o=(o^o>>>13)*1274126177|0,o=o^o>>>16,(o>>>0)/4294967295}function lt(n,e){const o=Math.floor(n),t=Math.floor(e),s=n-o,a=e-t,r=s*s*(3-2*s),i=a*a*(3-2*a),l=Oe(o,t),u=Oe(o+1,t),c=Oe(o,t+1),h=Oe(o+1,t+1);return l+(u-l)*r+(c-l)*i+(l-u-c+h)*r*i}function ht(n,e){return lt(n,e)*.62+lt(n*2.07+13.4,e*2.07-7.1)*.28+lt(n*4.19-5.2,e*4.19+19.3)*.1}function nn(n,e){let o=1/0;for(let t=0;t<at.length-1;t++){const s=at[t],a=at[t+1],r=_t(n,e,s.x,s.z,a.x,a.z);r<o&&(o=r)}return o}function sn(n,e,o){const t=new Uint8Array(new ArrayBuffer(e*e*4)),s=(a,r)=>{const i=a<0?0:a>=e?e-1:a,l=r<0?0:r>=e?e-1:r;return n[l*e+i]};for(let a=0;a<e;a++)for(let r=0;r<e;r++){const i=s(r-1,a-1),l=s(r,a-1),u=s(r+1,a-1),c=s(r-1,a),h=s(r+1,a),d=s(r-1,a+1),m=s(r,a+1),f=s(r+1,a+1),p=(u+2*h+f-(i+2*c+d))*o,g=(d+2*m+f-(i+2*l+u))*o,v=-p,y=-g,b=1,S=1/Math.hypot(v,y,b),I=(a*e+r)*4;t[I]=Se(v*S*.5+.5),t[I+1]=Se(y*S*.5+.5),t[I+2]=Se(b*S*.5+.5),t[I+3]=255}return t}function ut(n,e,o){const t=new Et(n,e,e,Ft,Wt);return t.colorSpace=o,t.wrapS=yt,t.wrapT=yt,t.magFilter=Lt,t.minFilter=Nt,t.generateMipmaps=!0,t.anisotropy=8,t.needsUpdate=!0,t}function an(n,e,o,t=512){const s=new Map(n.map(v=>[v.id,v])),a=[];for(const v of e){if(v.roadClass==="BRIDGE")continue;const y=s.get(v.from),b=s.get(v.to);!y||!b||a.push({ax:y.x,az:y.z,bx:b.x,bz:b.z,halfWidth:v.roadClass==="EXPRESSWAY"?1.55:1.05,isExpress:v.roadClass==="EXPRESSWAY"})}const r=new Uint8Array(new ArrayBuffer(t*t*4)),i=new Uint8Array(new ArrayBuffer(t*t*4)),l=new Float32Array(t*t),u=new Float32Array(t*t),c=ct*.5;for(let v=0;v<t;v++){const b=(v/(t-1)-.5)*ct;for(let S=0;S<t;S++){const C=(S/(t-1)-.5)*ct,z=nn(C,b),W=ht(C*.045+11,b*.045-8),E=ht(C*.28-4,b*.28+7),L=ht(C*.16+31,b*.16+17),J=Math.max(0,Math.hypot(C,b)-47);let xe=Math.min(2.6,J*.055*(.45+W*.9));if(z<4.2){const G=He((z-2.6)/1.6);xe=-.95*(1-G*G*(3-2*G))}let le=99,ee=1.1,he=!1;if(Math.abs(C)<46&&Math.abs(b)<46&&z>3.2)for(let G=0;G<a.length;G++){const H=a[G],ue=(H.ax<H.bx?H.ax:H.bx)-2.2,Me=(H.ax>H.bx?H.ax:H.bx)+2.2;if(C<ue||C>Me)continue;const pe=(H.az<H.bz?H.az:H.bz)-2.2,De=(H.az>H.bz?H.az:H.bz)+2.2;if(b<pe||b>De)continue;const Ie=_t(C,b,H.ax,H.az,H.bx,H.bz);Ie<le&&(le=Ie,ee=H.halfWidth,he=H.isExpress)}const te=(v*t+S)*4;let Y=.13,oe=.16,q=.21,Z=.54,$=.5+(E-.5)*.16;if(z<3.45)Y=.03+E*.02,oe=.09+E*.04,q=.16+E*.05,Z=.82,$=.25;else if(z<4.55){const G=Math.abs(Math.sin(C*2.2))<.06||Math.abs(Math.sin(b*2.2))<.06?.05:0;Y=.14+E*.04-G,oe=.19+E*.05-G,q=.26+E*.06-G,Z=.24+E*.14,$=.72-G*2}else if(le<=ee){const G=le/ee,H=G<.08&&Math.sin((C+b)*1.9)>-.15,ue=G>.86,Me=L>.5?.07:.16;if(H)Y=he?.66:.44,oe=he?.52:.56,q=he?.22:.68,Z=.22,$=.58;else if(ue)Y=.15,oe=.2,q=.27,Z=.36,$=.74;else{const pe=(E-.5)*.03;Y=.055+pe,oe=.078+pe,q=.115+pe,Z=Me+E*.08,$=.42+E*.08}}else if(J>2.5||z>=4.55&&z<6.4&&W>.4){const G=.45+W*.55;Y=.045+G*.035,oe=.125+G*.085,q=.115+G*.065,Z=.58+E*.18,$=.58+W*.22}else{const G=Math.abs(C*.5%1)<.04||Math.abs(b*.5%1)<.04?.028:0,H=L>.64?He((L-.64)*4.5):0;Y=(.078+E*.035-G)*(1-H*.35),oe=(.11+E*.042-G)*(1-H*.24),q=(.162+E*.052-G)*(1-H*.1),Z=(.44+E*.14)*(1-H*.84)+H*.06,$=.55-G*2.5-H*.18}r[te]=Se(Y),r[te+1]=Se(oe),r[te+2]=Se(q),r[te+3]=255;const me=Se(He(Z));i[te]=me,i[te+1]=me,i[te+2]=me,i[te+3]=255,l[v*t+S]=xe,u[v*t+S]=He($)}}const h=sn(u,t,2.5),d=ut(r,t,pt),m=ut(h,t,We),f=ut(i,t,We),p=[d,m,f];o?.trackMany(p);const g={id:"saigon-monsoon-terrain",size:t,map:d,normalMap:m,roughnessMap:f,heightData:l,setRepeat(){return g},dispose(){for(const v of p)v.dispose()}};return{textures:g,terrainHalfSize:c,heightData:l,size:t}}function rn(n,e=112){const o=new Fe(n.terrainHalfSize*2,n.terrainHalfSize*2,e,e);o.rotateX(-Math.PI/2);const t=o.attributes.position,s=o.attributes.uv,a=n.size,r=n.heightData;for(let i=0;i<t.count;i++){const l=He(s.getX(i)),u=He(1-s.getY(i)),c=Math.min(a-1,Math.round(l*(a-1))),h=Math.min(a-1,Math.round(u*(a-1)));t.setY(i,r[h*a+c])}for(let i=0;i<s.count;i++)s.setY(i,1-s.getY(i));return t.needsUpdate=!0,s.needsUpdate=!0,o.computeVertexNormals(),o}const w=new mo,Ge=new R,Ee=new R,dt=new R(4,3.2,2),Ve=new j,cn=new go(new R(0,1,0),0),ft=new R,ln=`
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,hn=`
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uEdgeColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    // Concentric monsoon raindrop ripples (O(1) single-pass SwiftShader fast!)
    float rip1 = sin(r * 18.0 - uTime * 3.8) * 0.5 + 0.5;
    float rip2 = sin(length(centered - vec2(0.28, -0.22)) * 22.0 - uTime * 4.6) * 0.5 + 0.5;
    float rip3 = sin(length(centered + vec2(0.32, 0.18)) * 20.0 - uTime * 4.1) * 0.5 + 0.5;
    float ripple = (rip1 * 0.48 + rip2 * 0.28 + rip3 * 0.24);

    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = 0.08 + 0.92 * pow(1.0 - max(V.y, 0.05), 3.6);
    vec3 waterCol = mix(uDeepColor, uHorizonColor * 1.15, clamp(fresnel * 0.72 + ripple * 0.22, 0.0, 0.92));

    // Glowing red-cyan flood crest shoreline rim
    float rim = smoothstep(0.76, 0.98, r);
    vec3 col = mix(waterCol, uEdgeColor, rim * 0.82);
    float alpha = (1.0 - smoothstep(0.92, 1.0, r)) * (0.76 + rim * 0.22);

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function un(){const n=new ze({vertexShader:ln,fragmentShader:hn,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uDeepColor:{value:new T("#092947")},uHorizonColor:{value:new T("#3886b8")},uEdgeColor:{value:new T("#f87171")}}});return n.userData.tvtCustomShader="FloodWaterGLSL",n}const Ae=[[0,0,0,1],[0,0,0,1],[0,0,0,0]];function _e(n){n.traverse(e=>{if(e instanceof k||e instanceof $e){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o)t&&!t.userData?.sharedMaterial&&t.dispose()}})}function dn(n,e=112,o=6,t=3.55){const s=n.map(p=>new R(p.x,-.22,p.z)),a=new Ot(s),r=[],i=[],l=[],u=[],c=new R,h=new R,d=new R;for(let p=0;p<=e;p++){const g=p/e;a.getPoint(g,c),a.getTangent(g,h).normalize(),d.set(-h.z,0,h.x).normalize();for(let v=0;v<=o;v++){const y=v/o,b=(y-.5)*2*t;r.push(c.x+d.x*b,-.22,c.z+d.z*b),i.push(0,1,0),l.push(g*12,y)}}const m=o+1;for(let p=0;p<e;p++)for(let g=0;g<o;g++){const v=p*m+g,y=v+1,b=(p+1)*m+g,S=b+1;u.push(v,b,y,y,b,S)}const f=new vt;return f.setAttribute("position",new Xe(r,3)),f.setAttribute("normal",new Xe(i,3)),f.setAttribute("uv",new Xe(l,2)),f.setIndex(u),{geometry:f,curve:a}}function Ht(){const o=new xo;o.moveTo(-.5+.085,-.5),o.lineTo(.5-.085,-.5),o.lineTo(.5,-.5+.085),o.lineTo(.5,.5-.085),o.lineTo(.5-.085,.5),o.lineTo(-.5+.085,.5),o.lineTo(-.5,.5-.085),o.lineTo(-.5,-.5+.085),o.closePath();const t=new Mo(o,{depth:1,bevelEnabled:!1,curveSegments:1});return t.rotateX(-Math.PI/2),t.computeVertexNormals(),t}function fn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const a=[[9.2,12.6,15.8,12.2,8.8],[13.4,18.2,22.1,17.5,12.4],[16.2,22.6,26.2,21.4,15.2],[12.8,17.8,21.6,16.8,11.8],[8.6,12,15,11.6,8.2]],r=new B(.84,1,.84),i=new B(.92,1,.14),l=new O(r,e,25),u=new O(i,o,25);l.castShadow=!0,l.receiveShadow=!0;let c=0;for(let f=0;f<5;f++)for(let p=0;p<5;p++){const g=(p-2)*.88,v=(f-2)*.88,y=a[f][p];w.position.set(g,y*.5,v),w.rotation.set(0,0,0),w.scale.set(1,y,1),w.updateMatrix(),l.setMatrixAt(c,w.matrix),w.position.set(g,y*.5+.08,v),w.scale.set(1,y+.15,1),w.updateMatrix(),u.setMatrixAt(c,w.matrix),c+=1}l.instanceMatrix.needsUpdate=!0,u.instanceMatrix.needsUpdate=!0,s.add(l,u);const h=new k(new B(5.6,1.8,5.6),t);h.position.y=.9,h.castShadow=!0,h.receiveShadow=!0,s.add(h);const d=new k(new V(.05,.22,4.4,10),o);d.position.set(0,28.2,0),s.add(d);const m=new k(new Ye(.18,10,10),new X({color:16281969}));return m.position.set(0,30.5,0),s.add(m),s}function mn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const a=[new j(2.25,0),new j(2.18,3.2),new j(2.02,7.2),new j(1.78,11.4),new j(1.42,15.2),new j(.95,17.6),new j(.52,18.4),new j(.01,18.55)],r=new yo(a,18);r.scale(1.08,1,.82);const i=new k(r,e);i.castShadow=!0,i.receiveShadow=!0,s.add(i);const l=new k(new V(2.55,2.75,1.4,16),t);l.scale.set(1.05,1,.85),l.position.y=.7,l.receiveShadow=!0,s.add(l);const u=[],c=new V(1.38,1.24,.24,18);c.translate(2.55,12.6,0),u.push(c);for(const m of[-.52,.52]){const f=new V(.09,.11,2.55,7);f.rotateZ(-.68),f.translate(1.85,11.65,m),u.push(f)}const h=new k(fe(u),o);h.castShadow=!0,s.add(h);const d=new k(new we(.95,1.18,18),new X({color:3718648,side:ie}));return d.rotation.x=-Math.PI/2,d.position.set(2.55,12.74,0),s.add(d),s}function pn(n,e,o){const t=new Q,s=[],a=new B(15.2,.36,2.15);a.translate(7,1.05,0),s.push(a);for(const C of[2.6,8.6,12.4]){const z=new V(.42,.54,1.9,8);z.translate(C,.15,0),s.push(z)}const r=new k(fe(s),n);r.castShadow=!0,r.receiveShadow=!0,t.add(r);const i=[];for(const C of[-.95,.95]){const z=new V(.26,.42,9.8,10);z.rotateX(C>0?-.1:.1),z.rotateZ(-.24),z.translate(8.8,5.4,C*.52),i.push(z)}const l=new B(.75,.55,1.05);l.rotateZ(-.24),l.translate(9.95,9.95,0),i.push(l);const u=new k(fe(i),e);u.castShadow=!0,t.add(u);const c=[1.4,2.6,3.8,5,6.2,7.4,10.6,11.8,13],h=new V(.032,.032,1,6),d=new O(h,e,c.length*2),m=new R,f=new R,p=new R,g=new R,v=new R(0,1,0),y=new Ut;let b=0;for(let C=0;C<c.length;C++){const z=c[C],W=9.7-Math.abs(C-3.5)*.32,E=8.8+(W-5.4)*.24;for(const L of[-.92,.92]){m.set(E,W,L*.18),f.set(z,1.22,L),p.addVectors(m,f).multiplyScalar(.5),g.subVectors(f,m);const J=g.length();y.setFromUnitVectors(v,g.normalize()),w.position.copy(p),w.quaternion.copy(y),w.scale.set(1,J,1),w.updateMatrix(),d.setMatrixAt(b++,w.matrix)}}d.instanceMatrix.needsUpdate=!0,t.add(d);const S=new B(.28,.1,.14),I=new O(S,o,12);for(let C=0;C<6;C++){const z=1+C*2.4;for(let W=0;W<2;W++)w.position.set(z,1.52,W===0?-.96:.96),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),I.setMatrixAt(C*2+W,w.matrix)}return I.instanceMatrix.needsUpdate=!0,t.add(I),t}function vn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const a=new k(new V(3.55,3.95,n.height*.62,8),e);a.position.y=n.height*.31,a.castShadow=!0,a.receiveShadow=!0,s.add(a);const r=new k(new V(3.38,3.45,n.height*.38,8),t);r.position.y=n.height*.81,r.castShadow=!0,s.add(r);const i=new k(new V(4.15,3.85,.38,16),o);i.position.y=n.height+.19,i.castShadow=!0,i.receiveShadow=!0,s.add(i);const l=new k(new we(2.65,3.1,32),new X({color:1096065,side:ie}));l.rotation.x=-Math.PI/2,l.position.y=n.height+.42,s.add(l);const u=new k(new we(1.1,1.4,24),new X({color:3718648,side:ie}));return u.rotation.x=-Math.PI/2,u.position.y=n.height+.43,s.add(u),s}function fe(n){const e=n.map(t=>{const s=t.index?t.toNonIndexed():t.clone();if(s.getAttribute("normal")||s.computeVertexNormals(),!s.getAttribute("uv")){const a=s.getAttribute("position").count;s.setAttribute("uv",new Xe(new Float32Array(a*2),2))}return s}),o=wo(e,!1);for(const t of n)t.dispose();for(const t of e)t.dispose();if(!o)throw new Error("Failed to merge procedural parts");return o}function gn(n,e,o,t,s){const a=new Q;a.scale.setScalar(1.36);const r=[],i=new B(1.18,.24,2.75);i.translate(0,.28,0),r.push(i);for(const[b,S]of[[-.6,.82],[.6,.82],[-.6,-.84],[.6,-.84]]){const I=new V(.22,.22,.18,10);I.rotateZ(Math.PI/2),I.translate(b,.22,S),r.push(I)}const l=new k(fe(r),t);l.castShadow=!0,a.add(l);const u=new k(new B(1.24,.94,1.88),e);u.position.set(0,.88,-.36),u.castShadow=!0,u.receiveShadow=!0,u.userData={unitKind:"VAN",unitId:n.vehicleId},a.add(u);const c=new B(1.14,.72,.82);c.translate(0,.76,.96);const h=new B(.86,.26,.56);h.translate(0,1.44,.24);const d=new k(fe([c,h]),o);d.castShadow=!0,a.add(d);const m=new B(.22,.12,.08);m.translate(-.36,.52,1.38);const f=new B(.22,.12,.08);f.translate(.36,.52,1.38),a.add(new k(fe([m,f]),s));const p=new X({color:new T(n.color)}),g=new k(new V(.18,.22,.16,8),p);g.position.set(0,1.62,.24),a.add(g);const v=Ze({mode:"fresnel-barrier",primaryColorHex:n.coldChainClass==="FROZEN"?"#22d3ee":"#38bdf8",accentColorHex:"#ef4444",opacity:.42,additive:!0}),y=new k(new Ye(1.75,12,8),v);return y.position.set(0,.85,-.15),y.scale.set(.95,.72,1.35),y.visible=!1,a.add(y),{vehicleId:n.vehicleId,root:a,strobeMat:p,thermalAura:y,thermalAuraMat:v,hitMesh:u,lastPos:new R,lastHeading:0}}function wn(n,e,o,t){const s=new Q;s.scale.setScalar(1.48);const a=new T(n.color),r=[[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]],i=[],l=new V(.46,.56,.34,8);l.scale(1.1,1,1.35),i.push(l);for(const[I,C]of r){const z=new V(.055,.065,1.42,6);z.rotateZ(Math.PI/2),z.rotateY(I*C>0?-Math.PI/4:Math.PI/4),z.translate(I*.5,.05,C*.5),i.push(z)}const u=new k(fe(i),e);u.castShadow=!0,u.userData={unitKind:"DRONE",unitId:n.droneId},s.add(u);const c=[];for(const[I,C]of r){const z=new bo(.48,.055,6,12);z.rotateX(Math.PI/2),z.translate(I,.14,C),c.push(z)}const h=new _({color:988970,emissive:a,emissiveIntensity:.52,metalness:.72,roughness:.25});s.add(new k(fe(c),h));const d=new k(new B(.66,.42,.86),o);d.position.set(0,-.36,0),s.add(d);const m=new B(.82,.03,.12),f=new X({color:14870768}),p=new O(m,f,4);r.forEach(([I,C],z)=>{w.position.set(I,.18,C),w.rotation.set(0,z*.7,0),w.scale.set(1,1,1),w.updateMatrix(),p.setMatrixAt(z,w.matrix)}),p.instanceMatrix.needsUpdate=!0,s.add(p),t.add(s);const g=new vt().setFromPoints([new R(0,.08,0),new R(0,8,0)]),v=new Vt({color:a,dashSize:.65,gapSize:.45,transparent:!0,opacity:.6}),y=new $e(g,v);y.computeLineDistances(),t.add(y);const b=new X({color:a,transparent:!0,opacity:.65,side:ie}),S=new k(new we(.68,1.04,16),b);return S.rotation.x=-Math.PI/2,S.position.y=.09,t.add(S),{droneId:n.droneId,root:s,rotorInstanced:p,rotorOffsets:r,rotorAngle:0,dropLine:y,dropLineMat:v,groundRing:S,groundRingMat:b,hitMesh:u,lastPos:new R,lastHeading:0,lastAltM:n.peakAltitudeM}}class Mn{runtime;scene;camera;pmrem;sunLight;moonLight;hemiLight;fog;skyMat;riverMat;parallaxMats=[];corridorVolMats=[];nfzMat;terrainMat;riverCurve;bargeMeshes=[];rainInstanced;rainSeeds=[];trafficInstanced;trafficAgents=[];routesGroup=new Q;stopsGroup=new Q;hazardsGroup=new Q;droneArcsGroup=new Q;geofenceGroup=new Q;vanBundles=[];droneBundles=[];floodBundles=[];hitMeshes=[];calloutManager=new on;twinState;weatherPreset="MONSOON_SQUALL";shiftProgressPct=15;cameraMode="ISOMETRIC";followedUnit={kind:"DRONE",id:"DRN-01"};overlays={cvrpRoutes:!0,floodInundation:!0,thermalDrift:!1,droneGeofences:!0};reeferFaultActive=!1;running=!0;speedMultiplier=1;hoveredId=null;selectedId=null;simClock=12.5;hudSyncAccum=0;yaw=.56;pitch=.62;distance=82;orbitTarget=new R(5,3,0);isPointerDown=!1;didDrag=!1;downX=0;downY=0;startYaw=.56;startPitch=.62;callbacks;constructor(e,o,t){this.twinState=o,this.callbacks=t,this.scene=new Tt;const s=e.getBoundingClientRect(),a=Math.max(320,s.width||960),r=Math.max(240,s.height||640);this.camera=new Bt(44,a/r,.5,420),this.runtime=new en({container:e,scene:this.scene,camera:this.camera,hasRaycast:!0,enablePostBloomOnHighGpu:!0,bloomOptions:{strength:.24,radius:.42,threshold:1.08},preserveDrawingBuffer:!0});const i=this.runtime.registry;this.pmrem=new ko(this.runtime.renderer,"summer"),i.track(this.pmrem),this.fog=new Rt("#3c5a7d",.0031),this.scene.fog=this.fog,this.hemiLight=new fo("#4f7cb0","#1a2333",.86),this.scene.add(this.hemiLight),this.sunLight=new xt("#8ec5f0",1.85),this.sunLight.position.set(-68,56,-52),this.sunLight.castShadow=!0;const l=this.runtime.tierProfile.shadowMapSize;this.sunLight.shadow.mapSize.set(l,l),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=220,this.sunLight.shadow.camera.left=-56,this.sunLight.shadow.camera.right=56,this.sunLight.shadow.camera.top=56,this.sunLight.shadow.camera.bottom=-56,this.sunLight.shadow.bias=-6e-4,this.scene.add(this.sunLight),this.moonLight=new xt("#7dd3fc",.78),this.moonLight.position.set(58,48,54),this.scene.add(this.moonLight),this.skyMat=Uo(.84),i.track(this.skyMat);const u=i.track(new Ye(270,20,14)),c=new k(u,this.skyMat);c.frustumCulled=!1,this.scene.add(c);const h=an(o.nodes,o.edges,i,512),d=i.track(rn(h,112));this.terrainMat=i.track(new _({map:h.textures.map,normalMap:h.textures.normalMap,normalScale:new j(.85,.85),roughnessMap:h.textures.roughnessMap,roughness:.74,metalness:.16}));const m=new k(d,this.terrainMat);m.receiveShadow=!0,this.scene.add(m);const f=i.track(new Fe(660,660));f.rotateX(-Math.PI/2);const p=i.track(new _({color:727340,roughness:.76,metalness:.12})),g=new k(f,p);g.position.y=-.32,this.scene.add(g);const v=To({size:256,repeatX:2,repeatY:2,registry:i}),y=Go({preset:"brushed-titanium",size:256,registry:i}),b=Ro({size:256,repeatX:2,repeatY:2,registry:i}),S=Eo({pattern:"twill",size:256,registry:i}),I=i.track(new _({map:v.map,normalMap:v.normalMap,roughnessMap:v.roughnessMap,color:9741240,roughness:.76,metalness:.12})),C=i.track(new _({map:y.map,normalMap:y.normalMap,roughnessMap:y.roughnessMap,metalnessMap:y.metalnessMap,roughness:.34,metalness:.86})),z=i.track(new _({map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,color:9082278,roughness:.62,metalness:.1})),W=i.track(new _({map:S.map,normalMap:S.normalMap,roughnessMap:S.roughnessMap,metalnessMap:S.metalnessMap,roughness:.32,metalness:.52}));this.riverMat=Lo({waveScale:.34,waveSpeed:1.25,shorelineZ:0,shorelineWidth:2.2,reflectors:[{x:15.5,z:-11.5,width:4.5,heightWeight:2.4,colorHex:"#ffba6b"},{x:-4.2,z:5.5,width:3.8,heightWeight:1.9,colorHex:"#60c4ff"},{x:19.5,z:6.5,width:4.2,heightWeight:2,colorHex:"#2dd4bf"},{x:8.8,z:0,width:6.5,heightWeight:1.35,colorHex:"#f5b041"},{x:19.2,z:-21.5,width:4.6,heightWeight:1.1,colorHex:"#10b981"},{x:-12,z:-10,width:5,heightWeight:1.2,colorHex:"#f4a261"}]}),i.track(this.riverMat);const{geometry:E,curve:L}=dn(o.riverPoints,72,4,3.7);this.riverCurve=L,i.track(E);const J=new k(E,this.riverMat);this.scene.add(J);const Re=i.track(new _({color:1976635,roughness:.55,metalness:.4})),xe=i.track(new _({color:1013358,roughness:.48,metalness:.35})),le=i.track(new _({color:11817737,roughness:.5,metalness:.3}));for(let M=0;M<2;M++){const D=new Q,A=new B(1.15,.36,3.1);A.translate(0,.08,0);const P=new Mt(.62,.9,4);P.rotateX(Math.PI/2),P.rotateY(Math.PI/4),P.translate(0,.08,1.95),D.add(new k(fe([A,P]),Re));const F=new B(.86,.44,1.1);F.translate(0,.46,.35);const N=new B(.86,.44,.95);N.translate(0,.46,-.78),D.add(new k(fe([F,N]),M===0?xe:le)),this.scene.add(D),this.bargeMeshes.push(D)}const ee=It({gridCols:4,gridRows:10,roomDepth:.65,seed:19,occupancyRatio:.6,mullionWidth:.055,transomWidth:.045,mullionColorHex:"#0d192c"}),he=It({gridCols:2,gridRows:5,roomDepth:.62,seed:73,occupancyRatio:.52,mullionWidth:.06,transomWidth:.05,mullionColorHex:"#0c1626"});i.trackMany([ee,he]),this.parallaxMats.push(ee,he);const te=i.track(new X({color:16498468}));this.scene.add(pn(I,C,te));const Y=new Map(o.nodes.map(M=>[M.id,M])),oe=i.track(new B(1,.3,1.75)),q=o.edges.filter(M=>M.roadClass==="BRIDGE"&&M.name!=="Ba Son Bridge");if(q.length>0){const M=new O(oe,I,q.length);M.castShadow=!0,M.receiveShadow=!0,q.forEach((D,A)=>{const P=Y.get(D.from),F=Y.get(D.to);if(!P||!F)return;const N=Math.hypot(F.x-P.x,F.z-P.z);w.position.set((P.x+F.x)*.5,.85,(P.z+F.z)*.5),w.rotation.set(0,-Math.atan2(F.z-P.z,F.x-P.x),0),w.scale.set(N,1,1),w.updateMatrix(),M.setMatrixAt(A,w.matrix)}),M.instanceMatrix.needsUpdate=!0,this.scene.add(M)}const Z=[],$=[];for(const M of o.buildings)if(M.tier==="LANDMARK")if(M.landmarkKind==="LANDMARK_81")this.scene.add(fn(M,ee,C,I));else if(M.landmarkKind==="BITEXCO")this.scene.add(mn(M,ee,C,I));else if(M.landmarkKind==="VERTIPORT_HUB")this.scene.add(vn(M,I,C,ee));else{const D=new Q;D.position.set(M.x,0,M.z);const A=i.track(Ht()),P=new k(A,ee);P.scale.set(2.8,M.height,2.8),P.position.set(-1.1,0,-.3),P.castShadow=!0,P.receiveShadow=!0;const F=new k(A,ee);F.scale.set(2.3,M.height*.72,2.5),F.position.set(1.5,0,.4),F.castShadow=!0,F.receiveShadow=!0;const N=new k(i.track(new B(6,1.5,4.2)),z);N.position.set(.2,.75,.05),D.add(P,F,N),this.scene.add(D)}else M.tier==="HIGHRISE"||M.tier==="MIDRISE"?Z.push(M):$.push(M);const me=i.track(Ht());if(Z.length>0){const M=new O(me,he,Z.length);M.castShadow=!0,M.receiveShadow=!0;const D=i.track(new B(.45,.55,.45)),A=new O(D,C,Z.length);Z.forEach((P,F)=>{w.position.set(P.x,0,P.z),w.rotation.set(0,0,0),w.scale.set(P.width,P.height,P.depth),w.updateMatrix(),M.setMatrixAt(F,w.matrix),w.position.set(P.x+P.width*.14,P.height+.27,P.z-P.depth*.12),w.scale.set(P.width*.45,1,P.depth*.42),w.updateMatrix(),A.setMatrixAt(F,w.matrix)}),M.instanceMatrix.needsUpdate=!0,A.instanceMatrix.needsUpdate=!0,this.scene.add(M,A)}if($.length>0){const M=i.track(new B(1,1,1)),D=new O(M,z,$.length);D.castShadow=!0,D.receiveShadow=!0,$.forEach((A,P)=>{w.position.set(A.x,A.height*.5,A.z),w.rotation.set(0,0,0),w.scale.set(A.width,A.height,A.depth),w.updateMatrix(),D.setMatrixAt(P,w.matrix)}),D.instanceMatrix.needsUpdate=!0,this.scene.add(D)}const G=[];for(let M=4;M<96;M+=4){const D=M/100,A=L.getPoint(D),P=L.getTangent(D).normalize(),F=-P.z,N=P.x,ne=M%8===0?1:-1,ve=A.x+F*4.9*ne,se=A.z+N*4.9*ne;Math.abs(ve)<42&&Math.abs(se)<42&&Math.abs(se)>2.8&&G.push([ve,se])}if(G.length>0){const M=i.track(new V(.08,.16,2.3,7)),D=i.track(new _({color:3878694,roughness:.85})),A=i.track(new Mt(.95,.58,6)),P=i.track(new _({color:1394484,roughness:.72,metalness:.05})),F=new O(M,D,G.length),N=new O(A,P,G.length*2);G.forEach(([ne,ve],se)=>{const Pe=(se%5-2)*.05;w.position.set(ne,1.15,ve),w.rotation.set(Pe,se*1.1,Pe*.8),w.scale.set(1,.9+se%3*.14,1),w.updateMatrix(),F.setMatrixAt(se,w.matrix),w.position.set(ne+Pe*1.1,2.35,ve+Pe*.8),w.rotation.set(0,se*.9,0),w.scale.set(1.15,.85,1.15),w.updateMatrix(),N.setMatrixAt(se*2,w.matrix),w.position.set(ne+Pe*1.1,2.68,ve+Pe*.8),w.rotation.set(0,se*.9+.5,0),w.scale.set(.75,.95,.75),w.updateMatrix(),N.setMatrixAt(se*2+1,w.matrix)}),F.instanceMatrix.needsUpdate=!0,N.instanceMatrix.needsUpdate=!0,this.scene.add(F,N)}const H=[];for(const M of o.edges){if(M.roadClass!=="EXPRESSWAY")continue;const D=Y.get(M.from),A=Y.get(M.to);!D||!A||(H.push([(D.x+A.x)*.5,(D.z+A.z)*.5]),this.trafficAgents.push({ax:D.x,az:D.z,bx:A.x,bz:A.z,offset:this.trafficAgents.length*.19%1,speed:.18+this.trafficAgents.length%4*.04,laneOffset:.42,isTail:!1},{ax:A.x,az:A.z,bx:D.x,bz:D.z,offset:(this.trafficAgents.length*.37+.4)%1,speed:.16+this.trafficAgents.length%3*.05,laneOffset:.42,isTail:!0}))}const ue=H.slice(0,44);if(ue.length>0){const M=i.track(new V(.04,.06,2.2,5)),D=i.track(new po(.14,0)),A=new O(M,C,ue.length),P=new O(D,te,ue.length);ue.forEach(([F,N],ne)=>{w.position.set(F+1.4,1.1,N+1.4),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),A.setMatrixAt(ne,w.matrix),w.position.set(F+1.4,2.24,N+1.4),w.updateMatrix(),P.setMatrixAt(ne,w.matrix)}),A.instanceMatrix.needsUpdate=!0,P.instanceMatrix.needsUpdate=!0,this.scene.add(A,P)}const Me=this.trafficAgents.slice(0,42);this.trafficAgents.length=0,this.trafficAgents.push(...Me);const pe=i.track(new B(.28,.12,1.35)),De=i.track(new X({color:16777215}));this.trafficInstanced=new O(pe,De,Math.max(1,this.trafficAgents.length));const Ie=new T(16498468),qe=new T(16347926);this.trafficAgents.forEach((M,D)=>{this.trafficInstanced.setColorAt(D,M.isTail?qe:Ie)}),this.trafficInstanced.instanceColor&&(this.trafficInstanced.instanceColor.needsUpdate=!0),this.scene.add(this.trafficInstanced);const Ne=110,Qe=i.track(new Fe(.05,1.75)),Je=i.track(new X({color:12575743,transparent:!0,opacity:.24,depthWrite:!1,side:ie}));this.rainInstanced=new O(Qe,Je,Ne);for(let M=0;M<Ne;M++){const D=M*73.13%92-46,A=M*41.79%92-46,P=M*17.3%36;this.rainSeeds.push({x:D,y:P,z:A,speed:22+M%7*2.8,len:.8+M%4*.25})}this.scene.add(this.rainInstanced),this.nfzMat=Ze({mode:"fresnel-barrier",primaryColorHex:"#f59e0b",accentColorHex:"#fbbf24",opacity:.32,additive:!0}),i.track(this.nfzMat);for(const M of o.noFlyZones){const D=new k(i.track(new V(M.radiusUnits,M.radiusUnits,10.5,32,1,!0)),this.nfzMat);D.position.set(M.x,5.25,M.z),this.geofenceGroup.add(D);const A=new k(i.track(new we(M.radiusUnits-.35,M.radiusUnits,48)),i.track(new X({color:16096779,side:ie,transparent:!0,opacity:.65})));A.rotation.x=-Math.PI/2,A.position.set(M.x,.08,M.z),this.geofenceGroup.add(A)}this.scene.add(this.geofenceGroup),this.scene.add(this.routesGroup,this.stopsGroup,this.hazardsGroup,this.droneArcsGroup);const et=i.track(new _({map:y.map,normalMap:y.normalMap,roughnessMap:y.roughnessMap,color:15266296,roughness:.28,metalness:.36})),tt=i.track(new _({color:1976635,roughness:.32,metalness:.62})),ot=i.track(new _({color:988970,roughness:.78,metalness:.2})),nt=i.track(new X({color:16708551})),st=i.track(new _({color:14742270,roughness:.24,metalness:.3}));for(const M of o.vans){const D=gn(M,et,tt,ot,nt);this.scene.add(D.root),this.vanBundles.push(D),this.hitMeshes.push(D.hitMesh)}for(const M of o.drones){const D=wn(M,W,st,this.scene);this.droneBundles.push(D),this.hitMeshes.push(D.hitMesh)}this.rebuildDynamicLayers(o),this.applyAtmosphere(0),this.camera.position.set(42,46,56),this.camera.lookAt(dt),this.attachPointerListeners(),this.runtime.start((M,D)=>this.onFrame(M,D)),this.runtime.renderSingleFrame(.016)}updateTwinState(e){this.twinState=e,this.rebuildDynamicLayers(e),this.runtime.invalidateShadows()}setWeatherPreset(e){this.weatherPreset=e,this.applyAtmosphere(this.simClock),this.runtime.invalidateShadows()}setShiftProgressPct(e){this.shiftProgressPct=Math.max(0,Math.min(100,e)),this.applyAtmosphere(this.simClock)}setCameraMode(e){this.cameraMode=e,this.selectedId=e==="ISOMETRIC"?null:this.followedUnit.id}setFollowedUnit(e,o){this.followedUnit={kind:e,id:o},this.cameraMode!=="ISOMETRIC"&&(this.selectedId=o)}setOverlays(e){this.overlays=e,this.routesGroup.visible=e.cvrpRoutes,this.hazardsGroup.visible=e.floodInundation,this.geofenceGroup.visible=e.droneGeofences;for(const o of this.vanBundles)o.thermalAura.visible=e.thermalDrift||this.reeferFaultActive}setReeferFaultActive(e){this.reeferFaultActive=e;for(const o of this.vanBundles){const t=e&&o.vehicleId==="VEH-F01";o.thermalAura.visible=this.overlays.thermalDrift||t,o.thermalAuraMat.uniforms.uPrimaryColor.value.set(t?"#ef4444":"#22d3ee"),t&&o.strobeMat.color.set("#ef4444")}}setSimulationMotion(e,o){this.running=e,this.speedMultiplier=o}resetCamera(){this.yaw=.56,this.pitch=.62,this.distance=82,this.orbitTarget.set(5,3,0),this.cameraMode="ISOMETRIC"}applyAtmosphere(e){const o=rt(this.weatherPreset,this.shiftProgressPct),t=o.atmosphere;this.pmrem.applyToScene(this.scene,this.runtime.renderer,t.hours,t.season,{sunLight:this.sunLight,moonLight:this.moonLight,hemiLight:this.hemiLight,fog:this.fog,sunDistance:120}),this.sunLight.color.set(t.sunColorHex),this.sunLight.intensity=t.sunIntensity,this.moonLight.color.set(t.moonColorHex),this.moonLight.intensity=t.moonIntensity,this.hemiLight.color.set(t.ambientSkyHex),this.hemiLight.groundColor.set(t.ambientGroundHex),this.hemiLight.intensity=t.hemiIntensity,this.fog.color.set(t.fogColorHex),this.fog.density=t.fogDensity,this.scene.environmentIntensity=t.envIntensity,this.runtime.renderer.toneMappingExposure=t.exposure,this.skyMat.uniforms.uCloudCoverage.value=o.cloudCoverage,Dt(this.skyMat,t,e),zt(this.riverMat,t,e,Ae);for(const a of this.parallaxMats)_o(a,t);this.terrainMat.roughness=.92-o.asphaltWetness*.34;const s=this.rainInstanced.material;s.opacity=o.rainIntensity*.28,this.rainInstanced.visible=o.rainIntensity>.1;for(const a of this.floodBundles)a.waterMat&&(a.waterMat.uniforms.uTime.value=e,a.waterMat.uniforms.uDeepColor.value.set(t.waterDeepHex),a.waterMat.uniforms.uHorizonColor.value.set(t.horizonColorHex))}rebuildDynamicLayers(e){for(;this.routesGroup.children.length>0;){const t=this.routesGroup.children[0];this.routesGroup.remove(t),_e(t)}for(;this.stopsGroup.children.length>0;){const t=this.stopsGroup.children[0];this.stopsGroup.remove(t),_e(t)}for(;this.hazardsGroup.children.length>0;){const t=this.hazardsGroup.children[0];this.hazardsGroup.remove(t),_e(t)}for(;this.droneArcsGroup.children.length>0;){const t=this.droneArcsGroup.children[0];this.droneArcsGroup.remove(t),_e(t)}this.corridorVolMats.length=0,this.floodBundles=[];const o=rt(this.weatherPreset,this.shiftProgressPct).atmosphere;for(const t of e.vans){if(t.waypointsXZ.length>=2){const a=t.waypointsXZ.map(u=>new R(u.x,.26,u.z)),r=new Ot(a,!1,"catmullrom",.12),i=new bt(r,Math.max(16,a.length*5),t.isRerouted?.28:.2,5,!1),l=new X({color:t.isRerouted?1096065:new T(t.color).getHex(),transparent:!0,opacity:t.isRerouted?.92:.78});this.routesGroup.add(new k(i,l))}if(t.isRerouted&&t.baselineWaypointsXZ.length>=2){const a=t.baselineWaypointsXZ.map(i=>new R(i.x,.18,i.z)),r=new $e(new vt().setFromPoints(a),new Vt({color:15680580,dashSize:.9,gapSize:.6,transparent:!0,opacity:.72}));r.computeLineDistances(),this.routesGroup.add(r)}const s=this.vanBundles.find(a=>a.vehicleId===t.vehicleId);if(s){const a=this.reeferFaultActive&&t.vehicleId==="VEH-F01";s.strobeMat.color.set(a?"#ef4444":t.isRerouted?"#f59e0b":t.color)}}if(e.stops.length>0){const t=new V(.18,.34,1,6),s=new _({color:16777215,emissive:959977,emissiveIntensity:.35,roughness:.3,metalness:.35}),a=new O(t,s,e.stops.length),r=new we(.58,1,14);r.rotateX(-Math.PI/2);const i=new X({color:16777215,side:ie,transparent:!0,opacity:.8}),l=new O(r,i,e.stops.length),u=this.runtime.scratch.colorA;e.stops.forEach((c,h)=>{const d=c.isCustom?1096065:c.coldChainClass==="FROZEN"?2282478:3718648,m=c.isCustom?3.8:1.7;w.position.set(c.x,m*.5,c.z),w.rotation.set(0,0,0),w.scale.set(1,m,1),w.updateMatrix(),a.setMatrixAt(h,w.matrix),u.setHex(d),a.setColorAt(h,u);const f=c.isCustom?1.45:1;w.position.set(c.x,.09,c.z),w.scale.set(f,1,f),w.updateMatrix(),l.setMatrixAt(h,w.matrix),l.setColorAt(h,u)}),a.instanceMatrix.needsUpdate=!0,l.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),l.instanceColor&&(l.instanceColor.needsUpdate=!0),this.stopsGroup.add(a,l)}for(const t of e.hazards){const s=t.kind==="FLOOD_ZONE",a=new Q;a.position.set(t.x,0,t.z);let r;if(s){r=un(),r.uniforms.uTime.value=this.simClock,r.uniforms.uDeepColor.value.set(o.waterDeepHex),r.uniforms.uHorizonColor.value.set(o.horizonColorHex);const c=new Fe(t.radiusUnits*2,t.radiusUnits*2);c.rotateX(-Math.PI/2);const h=new k(c,r);h.position.y=.11,a.add(h)}const i=Ze({mode:"fresnel-barrier",primaryColorHex:s?"#0ea5e9":"#f59e0b",accentColorHex:s?"#ef4444":"#fde047",opacity:s?.42:.44,additive:!0}),l=new k(new V(t.radiusUnits,t.radiusUnits*1.02,s?1.35:1.9,20,1,!0),i);l.position.y=s?.72:.96,a.add(l);const u=new k(new we(t.radiusUnits*.88,t.radiusUnits,24),new X({color:s?16281969:16498468,transparent:!0,opacity:.82,side:ie,depthWrite:!1}));u.rotation.x=-Math.PI/2,u.position.y=.14,a.add(u),this.hazardsGroup.add(a),this.floodBundles.push({hazardId:t.id,kind:t.kind,root:a,ringMesh:u,barrierMat:i,waterMat:r})}if(e.drones.length>0){const t=new we(1.02,1.56,18);t.rotateX(-Math.PI/2);const s=new X({color:16777215,transparent:!0,opacity:.82,side:ie}),a=new O(t,s,e.drones.length),r=this.runtime.scratch.colorA;e.drones.forEach((i,l)=>{const[u,c,h,d]=i.controlPoints3D,m=new vo(new R(u.x,u.y,u.z),new R(c.x,c.y,c.z),new R(h.x,h.y,h.z),new R(d.x,d.y,d.z)),f=i.status==="FLOOD_AIR_BYPASS",p=f?"#059669":"#0284c7",g=f?"#34d399":"#38bdf8",v=Ze({mode:"streamline-ribbon",primaryColorHex:p,accentColorHex:g,opacity:f?.78:.64,additive:!1});this.corridorVolMats.push(v);const y=new k(new bt(m,28,f?.21:.16,6,!1),v);this.droneArcsGroup.add(y),w.position.set(i.destination.x,.12,i.destination.z),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),a.setMatrixAt(l,w.matrix),r.set(g),a.setColorAt(l,r);const b=this.droneBundles.find(S=>S.droneId===i.droneId);b&&(b.dropLineMat.color.set(g),b.groundRingMat.color.set(g))}),a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),this.droneArcsGroup.add(a)}this.routesGroup.visible=this.overlays.cvrpRoutes,this.hazardsGroup.visible=this.overlays.floodInundation,this.geofenceGroup.visible=this.overlays.droneGeofences}onFrame(e,o){const t=this.runtime.scratch;this.running&&(this.simClock+=e*(.62+this.speedMultiplier*.24));const s=this.twinState;for(let c=0;c<this.bargeMeshes.length;c++){const h=(this.simClock*.018+c*.48)%.88+.06;this.riverCurve.getPoint(h,t.vec3A),this.riverCurve.getTangent(h,t.vec3B).normalize();const d=Math.atan2(t.vec3B.x,t.vec3B.z);this.bargeMeshes[c].position.set(t.vec3A.x,-.18,t.vec3A.z),this.bargeMeshes[c].rotation.y=d,Ae[c][0]=t.vec3A.x,Ae[c][1]=t.vec3A.z,Ae[c][2]=Math.atan2(t.vec3B.z,t.vec3B.x),Ae[c][3]=.92}const r=rt(this.weatherPreset,this.shiftProgressPct).atmosphere;Dt(this.skyMat,r,o),zt(this.riverMat,r,o,Ae),Ue(this.nfzMat,o,{pulseRadius:o*2.5%12});for(let c=0;c<this.corridorVolMats.length;c++)Ue(this.corridorVolMats[c],o);for(let c=0;c<this.floodBundles.length;c++){const h=this.floodBundles[c];Ue(h.barrierMat,o,{pulseRadius:(o*2.2+c*2.1)%8.5}),h.waterMat&&(h.waterMat.uniforms.uTime.value=o);const d=(o*.55+c*.31)%1,m=.7+d*.42;h.ringMesh.scale.set(m,m,1),h.ringMesh.material.opacity=(1-d)*.85}for(let c=0;c<this.trafficAgents.length;c++){const h=this.trafficAgents[c],d=(h.offset+this.simClock*h.speed)%1,m=h.bx-h.ax,f=h.bz-h.az,p=Math.hypot(m,f)||1,g=-f/p*h.laneOffset,v=m/p*h.laneOffset;w.position.set(h.ax+m*d+g,.14,h.az+f*d+v),w.rotation.set(0,Math.atan2(m,f),0),w.scale.set(1,1,1),w.updateMatrix(),this.trafficInstanced.setMatrixAt(c,w.matrix)}if(this.trafficInstanced.instanceMatrix.needsUpdate=!0,this.rainInstanced.visible){for(let c=0;c<this.rainSeeds.length;c++){const h=this.rainSeeds[c];let d=(h.y-o*h.speed)%36;d<0&&(d+=36);const m=(36-d)*.14;w.position.set(h.x+m,d,h.z+m*.4),w.rotation.set(.06,0,-.14),w.scale.set(1,h.len,1),w.updateMatrix(),this.rainInstanced.setMatrixAt(c,w.matrix)}this.rainInstanced.instanceMatrix.needsUpdate=!0}const i=this.shiftProgressPct*.008;for(let c=0;c<s.vans.length;c++){const h=s.vans[c],d=this.vanBundles[c];if(!d||h.waypointsXZ.length<2)continue;const m=h.speedKmh/44*.017,f=(h.progressOffset+i+this.simClock*m)%1,p=So(h.waypointsXZ,f);d.root.position.set(p.x,.08,p.z),d.root.rotation.y=p.headingRad,d.lastPos.set(p.x,.08,p.z),d.lastHeading=p.headingRad,d.thermalAura.visible&&Ue(d.thermalAuraMat,o,{pulseRadius:o*1.6%2.2})}for(let c=0;c<s.drones.length;c++){const h=s.drones[c],d=this.droneBundles[c];if(!d||h.sampledArc3D.length<2)continue;const m=h.phaseOffset*Math.PI*2+this.simClock*.34,f=.22+.58*(.5-.5*Math.cos(m)),p=Math.sin(m)>=0,g=Co(h.sampledArc3D,f),v=p?g.headingRad:g.headingRad+Math.PI;d.root.position.set(g.x,g.y,g.z),d.root.rotation.y=v,d.root.rotation.x=.14,d.lastPos.set(g.x,g.y,g.z),d.lastHeading=v,d.lastAltM=g.altitudeM,d.rotorAngle+=e*32;for(let b=0;b<d.rotorOffsets.length;b++){const[S,I]=d.rotorOffsets[b];w.position.set(S,.18,I),w.rotation.set(0,b%2===0?d.rotorAngle:-d.rotorAngle,0),w.scale.set(1,1,1),w.updateMatrix(),d.rotorInstanced.setMatrixAt(b,w.matrix)}d.rotorInstanced.instanceMatrix.needsUpdate=!0;const y=d.dropLine.geometry.attributes.position;y.setXYZ(0,g.x,.08,g.z),y.setXYZ(1,g.x,g.y-.52,g.z),y.needsUpdate=!0,d.dropLine.computeLineDistances(),d.groundRing.position.set(g.x,.09,g.z)}let l=86,u=142;if(this.cameraMode==="DRONE_FOLLOW"){const c=this.droneBundles.find(h=>this.followedUnit.kind==="DRONE"&&h.droneId===this.followedUnit.id)??this.droneBundles[0];if(c){const h=-Math.sin(c.lastHeading)*19,d=-Math.cos(c.lastHeading)*19,m=Math.cos(c.lastHeading)*11.2,f=-Math.sin(c.lastHeading)*11.2;Ge.set(c.lastPos.x+h+m,c.lastPos.y+9.5,c.lastPos.z+d+f),Ee.set(c.lastPos.x+Math.sin(c.lastHeading)*4.5,c.lastPos.y-3.6,c.lastPos.z+Math.cos(c.lastHeading)*4.5),l=c.lastAltM,u=Math.round((c.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="STREET_CHASE"){const c=this.vanBundles.find(h=>this.followedUnit.kind==="VAN"&&h.vehicleId===this.followedUnit.id)??this.vanBundles[0];if(c){const h=-Math.sin(c.lastHeading)*11.5,d=-Math.cos(c.lastHeading)*11.5,m=Math.cos(c.lastHeading)*4.8,f=-Math.sin(c.lastHeading)*4.8;Ge.set(c.lastPos.x+h+m,7.2,c.lastPos.z+d+f),Ee.set(c.lastPos.x+Math.sin(c.lastHeading)*5,1.4,c.lastPos.z+Math.cos(c.lastHeading)*5),u=Math.round((c.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="GIS_SYNC")Ge.set(4,102,22),Ee.set(4,0,2);else{const c=this.distance*Math.cos(this.pitch),h=this.distance*Math.sin(this.pitch);Ge.set(this.orbitTarget.x+Math.sin(this.yaw)*c,h,this.orbitTarget.z+Math.cos(this.yaw)*c),Ee.copy(this.orbitTarget)}if(At(this.camera.position,Ge,6.2,e),At(dt,Ee,6.2,e),this.camera.lookAt(dt),this.hudSyncAccum+=e,this.hudSyncAccum>=.35){this.hudSyncAccum=0;const c=window.__TVT_STAGE_METRICS__,h=c?Math.round(c.fpsRolling):60,d=h>0?1e3/h:16.7,m=[];for(const g of this.vanBundles){const v=s.vans.find(y=>y.vehicleId===g.vehicleId);v&&m.push({id:v.vehicleId,worldPos:[g.lastPos.x,g.lastPos.y+2.5,g.lastPos.z],title:v.plate,subtitle:`${v.currentTempC.toFixed(1)}°C · ${v.speedKmh} km/h`,badge:v.isRerouted?"A* DETOUR":v.coldChainClass})}for(const g of this.droneBundles){const v=s.drones.find(y=>y.droneId===g.droneId);v&&m.push({id:v.droneId,worldPos:[g.lastPos.x,g.lastPos.y+1.8,g.lastPos.z],title:`${v.droneId} · ${v.callsign}`,subtitle:`ALT ${g.lastAltM.toFixed(0)}m · ${v.coldBoxTempC.toFixed(1)}°C`,badge:v.status==="FLOOD_AIR_BYPASS"?"AIR-BYPASS":"EXPRESS"})}const f=this.runtime.container.getBoundingClientRect(),p=this.calloutManager.projectVisiblePins(m,{hoveredId:this.hoveredId,selectedId:this.selectedId,maxCompared:0},this.camera,Math.max(320,f.width),Math.max(240,f.height));this.callbacks.onTelemetryTick({fps:h,frameTimeMs:d,altitudeM:Number($o(l,l,1,e).toFixed(1)),headingDeg:u,calloutPins:p})}}handlePointerDown=e=>{e.button===0&&(this.isPointerDown=!0,this.didDrag=!1,this.downX=e.clientX,this.downY=e.clientY,this.startYaw=this.yaw,this.startPitch=this.pitch)};handlePointerMove=e=>{const t=this.runtime.renderer.domElement.getBoundingClientRect();if(this.isPointerDown){const r=e.clientX-this.downX,i=e.clientY-this.downY;Math.hypot(r,i)>5&&(this.didDrag=!0,this.cameraMode==="ISOMETRIC"&&(this.yaw=this.startYaw-r*.006,this.pitch=Math.max(.26,Math.min(1.18,this.startPitch+i*.005))));return}if(t.width<=0||t.height<=0||e.clientX<t.left||e.clientX>t.right||e.clientY<t.top||e.clientY>t.bottom)return;Ve.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),this.runtime.scratch.raycaster.setFromCamera(Ve,this.camera);const s=this.runtime.scratch.raycaster.intersectObjects(this.hitMeshes,!1),a=s.length>0?s[0].object.userData.unitId??null:null;a!==this.hoveredId&&(this.hoveredId=a,this.callbacks.onHoverChanged(a))};handlePointerUp=e=>{const o=this.didDrag,t=this.isPointerDown;if(this.isPointerDown=!1,!t||o)return;const a=this.runtime.renderer.domElement.getBoundingClientRect();if(a.width<=0||a.height<=0||e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)return;Ve.set((e.clientX-a.left)/a.width*2-1,-((e.clientY-a.top)/a.height)*2+1);const r=this.runtime.scratch.raycaster;r.setFromCamera(Ve,this.camera);const i=r.intersectObjects(this.hitMeshes,!1);if(i.length>0){const l=i[0].object.userData;if(l.unitKind&&l.unitId){this.selectedId=l.unitId,this.callbacks.onUnitPicked(l.unitKind,l.unitId);return}}if(r.ray.intersectPlane(cn,ft)){const l=Number(Math.max(-42,Math.min(42,ft.x)).toFixed(2)),u=Number(Math.max(-42,Math.min(42,ft.z)).toFixed(2));this.callbacks.onGroundClicked(l,u)}};handleWheel=e=>{(e.ctrlKey||e.metaKey||e.altKey)&&(e.preventDefault(),this.distance=Math.max(32,Math.min(126,this.distance+(e.deltaY>0?4.5:-4.5))))};attachPointerListeners(){const e=this.runtime.renderer.domElement;e.addEventListener("pointerdown",this.handlePointerDown),window.addEventListener("pointermove",this.handlePointerMove),window.addEventListener("pointerup",this.handlePointerUp),e.addEventListener("wheel",this.handleWheel,{passive:!1})}dispose(){const e=this.runtime.renderer.domElement;e.removeEventListener("pointerdown",this.handlePointerDown),window.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),e.removeEventListener("wheel",this.handleWheel),this.runtime.dispose()}}export{Mn as S};
