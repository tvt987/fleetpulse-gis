import{P as jt,F as Ht,S as Tt,a as Ye,b as ze,C as T,B as Gt,M as k,c as Ee,d as X,D as ae,T as Ke,e as Ft,R as Et,U as Lt,f as wt,L as Wt,g as Nt,h as pt,N as Le,V as H,i as Te,j,A as qt,k as Qt,W as Jt,l as eo,m as to,n as oo,o as Bt,p as $e,q as no,r as so,s as io,t as ao,Q as Ut,u as gt,E as ro,v as co,w as lo,O as ho,x as uo,I as O,y as yt,G as Q,H as fo,z as xt,J as _,K as B,X as Mt,Y as mo,Z as V,_ as po,$ as ge,a0 as Ot,a1 as bt,a2 as vt,a3 as Vt,a4 as vo,a5 as wo,a6 as Xe,a7 as go,a8 as yo,a9 as xo,aa as Mo,ab as bo}from"./vendor-three-DbsG9E6x.js";import{j as _t,S as it,s as So,l as Co}from"./engine-core-DpWnHXrU.js";const at={dawnToNoon:8.5,noonToGolden:15.25,goldenToNight:18.75},zo={dawn:6,noon:12.5,golden:17.25,night:20.5},Do={vernal:0,summer:21.5,autumnal:-2,winter:-21.5};function x(s){const e=s.replace("#",""),o=parseInt(e,16);return{r:(o>>16&255)/255,g:(o>>8&255)/255,b:(o&255)/255}}function ue(s){const e=Math.round(ie(s.r)*255),o=Math.round(ie(s.g)*255),t=Math.round(ie(s.b)*255);return`#${e.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${t.toString(16).padStart(2,"0")}`}function ie(s){return s<0?0:s>1?1:s}function Xt(s){const e=ie(s);return e*e*(3-2*e)}function ke(s,e,o){return s+(e-s)*o}function we(s,e,o){return{r:s.r+(e.r-s.r)*o,g:s.g+(e.g-s.g)*o,b:s.b+(e.b-s.b)*o}}function K(s,e,o){return e===s?o<s?0:1:Xt((o-s)/(e-s))}const be=[{hour:4.5,zenith:x("#070d1c"),midSky:x("#0f1a33"),horizon:x("#1c2a48"),sun:x("#6c84b8"),ambientSky:x("#1a2a4c"),ambientGround:x("#111622"),cloudTint:x("#243352"),waterDeep:x("#06101f"),waterShallow:x("#112238"),sunIntensity:.12,hemiIntensity:.36,envIntensity:.72,exposure:.94,fogDensity:72e-5},{hour:6,zenith:x("#223868"),midSky:x("#676898"),horizon:x("#f0a173"),sun:x("#ffbe88"),ambientSky:x("#95a3cb"),ambientGround:x("#473b36"),cloudTint:x("#f6c3a4"),waterDeep:x("#11263d"),waterShallow:x("#24475e"),sunIntensity:2.15,hemiIntensity:.78,envIntensity:.92,exposure:1.04,fogDensity:58e-5},{hour:8.5,zenith:x("#1f5aa8"),midSky:x("#5d96d6"),horizon:x("#c8dff2"),sun:x("#fff0d6"),ambientSky:x("#a6c9ee"),ambientGround:x("#59564e"),cloudTint:x("#f6f8fc"),waterDeep:x("#0e3252"),waterShallow:x("#1f5c78"),sunIntensity:3.05,hemiIntensity:.96,envIntensity:1.02,exposure:1.06,fogDensity:44e-5},{hour:12.5,zenith:x("#1450a3"),midSky:x("#4c8fd8"),horizon:x("#c9e4f7"),sun:x("#fff9ee"),ambientSky:x("#b8d7f5"),ambientGround:x("#68645a"),cloudTint:x("#ffffff"),waterDeep:x("#0c385a"),waterShallow:x("#1c6985"),sunIntensity:3.55,hemiIntensity:1.08,envIntensity:1.12,exposure:1.05,fogDensity:38e-5},{hour:15.25,zenith:x("#1d5299"),midSky:x("#6491c4"),horizon:x("#e7cfb4"),sun:x("#ffe2b5"),ambientSky:x("#b6c8de"),ambientGround:x("#63584b"),cloudTint:x("#fff0dc"),waterDeep:x("#0e314d"),waterShallow:x("#245a73"),sunIntensity:3.15,hemiIntensity:.96,envIntensity:1.04,exposure:1.08,fogDensity:46e-5},{hour:17.25,zenith:x("#23345e"),midSky:x("#7d566d"),horizon:x("#f39c55"),sun:x("#ffb464"),ambientSky:x("#c49888"),ambientGround:x("#503d32"),cloudTint:x("#ffc184"),waterDeep:x("#10243b"),waterShallow:x("#2b495f"),sunIntensity:2.95,hemiIntensity:.84,envIntensity:.98,exposure:1.12,fogDensity:54e-5},{hour:18.75,zenith:x("#0d1936"),midSky:x("#21315c"),horizon:x("#6f4f5c"),sun:x("#d87b56"),ambientSky:x("#465a8a"),ambientGround:x("#222129"),cloudTint:x("#7d5e72"),waterDeep:x("#091529"),waterShallow:x("#162c47"),sunIntensity:.68,hemiIntensity:.56,envIntensity:.82,exposure:1.04,fogDensity:66e-5},{hour:20.5,zenith:x("#050a18"),midSky:x("#0c1730"),horizon:x("#202f4d"),sun:x("#7b96cc"),ambientSky:x("#263a66"),ambientGround:x("#141720"),cloudTint:x("#223254"),waterDeep:x("#040c1a"),waterShallow:x("#0d1e36"),sunIntensity:.24,hemiIntensity:.44,envIntensity:.72,exposure:.98,fogDensity:74e-5},{hour:24,zenith:x("#050916"),midSky:x("#0a142a"),horizon:x("#192742"),sun:x("#6d88bf"),ambientSky:x("#1f3159"),ambientGround:x("#10131c"),cloudTint:x("#1d2c4a"),waterDeep:x("#040b17"),waterShallow:x("#0b1b30"),sunIntensity:.18,hemiIntensity:.38,envIntensity:.68,exposure:.95,fogDensity:76e-5}];function Io(s){return s<at.dawnToNoon?s<4.75?"night":"dawn":s<at.noonToGolden?"noon":s<at.goldenToNight?"golden":"night"}function St(s,e="vernal",o=10.77){const t=(s%24+24)%24;let n=be[0],i=be[be.length-1];for(let N=0;N<be.length-1;N++){const ne=be[N],ve=be[N+1];if(t>=ne.hour&&t<=ve.hour){n=ne,i=ve;break}}const r=Math.max(i.hour-n.hour,1e-4),a=t<be[0].hour?0:Xt((t-n.hour)/r),l=Do[e]*Math.PI/180,h=o*Math.PI/180,c=(t-12.15)*15*Math.PI/180,d=Math.sin(h)*Math.sin(l)+Math.cos(h)*Math.cos(l)*Math.cos(c),u=Math.max(-1,Math.min(1,d)),m=Math.asin(u),f=m*180/Math.PI,p=Math.max(Math.cos(m),1e-4),w=Math.max(-1,Math.min(1,(Math.sin(l)-Math.sin(h)*u)/(Math.cos(h)*p)));let v=Math.acos(w)*180/Math.PI;c>0&&(v=360-v);const y=v*Math.PI/180,b=Math.max(m,-12*Math.PI/180),S=Math.cos(b)*Math.sin(y),I=Math.sin(b),C=-Math.cos(b)*Math.cos(y),z=Math.hypot(S,I,C)||1,L=[S/z,I/z,C/z],F=y+Math.PI*.78,W=34*Math.PI/180,J=Math.cos(W)*Math.sin(F),He=Math.sin(W),xe=-Math.cos(W)*Math.cos(F),le=Math.hypot(J,He,xe)||1,ee=[J/le,He/le,xe/le],he=ie((f+4)/72),te=K(5.2,6.1,t)*(1-K(6.8,8.2,t)),Y=K(15.6,17.2,t)*(1-K(17.7,18.8,t)),oe=ie(Math.max(te,Y)),q=K(4.7,5.4,t)*(1-K(5.7,6.4,t)),Z=K(17.9,18.65,t)*(1-K(19.1,20.1,t)),$=ie(Math.max(q,Z)),me=ie(Math.max(1-K(5.1,6.2,t),K(18,19.6,t))),G=ie(Math.max(1-K(5.8,7.2,t),.18+.82*K(16.2,18.9,t))),A=ie(Math.max(1-K(4.8,5.7,t),K(18.6,20.2,t))),de=ie(Math.max(1-K(5,6.1,t),K(17.6,19.5,t))),Me=we(n.zenith,i.zenith,a),pe=we(n.midSky,i.midSky,a),De=we(n.horizon,i.horizon,a),Ie=we(n.sun,i.sun,a),qe=we(n.ambientSky,i.ambientSky,a),Ne=we(n.ambientGround,i.ambientGround,a),Qe=we(n.cloudTint,i.cloudTint,a),Je=we(n.waterDeep,i.waterDeep,a),et=we(n.waterShallow,i.waterShallow,a),tt=e==="summer"?.03:e==="winter"?-.03:0,ot=ke(n.envIntensity,i.envIntensity,a)+tt,nt=Math.max(.65,Math.min(1.15,ot)),st=ke(n.sunIntensity,i.sunIntensity,a),M=ke(.05,.72,me),D=ke(n.hemiIntensity,i.hemiIntensity,a),R=ke(n.exposure,i.exposure,a),P=ke(n.fogDensity,i.fogDensity,a),E=.55+.65*oe+.35*me;return{hours:t,season:e,activeKeyframe:Io(t),sunElevationDeg:f,sunAzimuthDeg:v,sunDirection:L,moonDirection:ee,sunAltitudeFactor:he,goldenFactor:oe,blueHourFactor:$,nightFactor:me,interiorWarmthFactor:G,starVisibility:A,cityGlowIntensity:de,sunIntensity:st,moonIntensity:M,hemiIntensity:D,envIntensity:nt,exposure:R,fogDensity:P,specularGlitterStrength:E,zenithColorHex:ue(Me),midSkyColorHex:ue(pe),horizonColorHex:ue(De),fogColorHex:ue(De),sunColorHex:ue(Ie),moonColorHex:"#9bb8eb",ambientSkyHex:ue(qe),ambientGroundHex:ue(Ne),cloudTintHex:ue(Qe),cityGlowColorHex:"#ff9d52",waterDeepHex:ue(Je),waterShallowHex:ue(et)}}function Po(s,e,o,t,n,i=.035){const r=new Tt,a=[],l=new Ye(48,32,20),h=new ze({side:Gt,depthWrite:!1,uniforms:{uZenith:{value:new T(e)},uHorizon:{value:new T(o)},uGround:{value:new T(t)}},vertexShader:`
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
    `}),c=new k(l,h);r.add(c),a.push(l,h);const d=new Ee(1,1);a.push(d);for(const m of n){const f=new T(m.colorHex).multiplyScalar(m.intensity),p=new X({color:f,side:ae,toneMapped:!1}),w=new k(d,p);w.position.set(m.position[0],m.position[1],m.position[2]),w.scale.set(m.size[0],m.size[1],1),w.lookAt(m.lookAt[0],m.lookAt[1],m.lookAt[2]),r.add(w),a.push(p)}const u=s.fromScene(r,i);for(const m of a)m.dispose();return u}class ko{targets;lastKeyframe=null;lastShadowHours=null;lastShadowSeason=null;isDisposed=!1;constructor(e,o="vernal"){const t=new jt(e);t.compileEquirectangularShader(),this.targets={dawn:this.bakeKeyframe(t,"dawn",o),noon:this.bakeKeyframe(t,"noon",o),golden:this.bakeKeyframe(t,"golden",o),night:this.bakeKeyframe(t,"night",o)},t.dispose()}bakeKeyframe(e,o,t){const n=St(zo[o],t),[i,r,a]=n.sunDirection,l=[i*24,Math.max(r*24,3.2),a*24],h=[];if(o==="night"){const[c,d,u]=n.moonDirection;h.push({position:[c*24,d*24,u*24],lookAt:[0,0,0],size:[7.5,7.5],colorHex:"#a8c6ff",intensity:3.4},{position:[-18,2.2,-16],lookAt:[0,2,0],size:[26,4.2],colorHex:"#ffab5e",intensity:1.55},{position:[18,2.4,-14],lookAt:[0,2,0],size:[22,3.6],colorHex:"#4f9eff",intensity:1.15},{position:[0,22,0],lookAt:[0,0,0],size:[18,18],colorHex:"#182b54",intensity:.9})}else o==="golden"?h.push({position:l,lookAt:[0,0,0],size:[11,11],colorHex:"#ffba6b",intensity:5.2},{position:[l[0]*.9,3,l[2]*.9],lookAt:[0,2,0],size:[30,8],colorHex:"#f5924d",intensity:1.85},{position:[-l[0],11,-l[2]],lookAt:[0,0,0],size:[22,12],colorHex:"#6a82bd",intensity:1.15}):o==="dawn"?h.push({position:l,lookAt:[0,0,0],size:[10,10],colorHex:"#ffc794",intensity:4.4},{position:[l[0]*.85,3.2,l[2]*.85],lookAt:[0,2,0],size:[28,7.5],colorHex:"#f0a67d",intensity:1.65},{position:[-l[0],12,-l[2]],lookAt:[0,0,0],size:[20,12],colorHex:"#7e97d1",intensity:1.1}):h.push({position:l,lookAt:[0,0,0],size:[10,10],colorHex:"#fff9eb",intensity:4.9},{position:[0,24,0],lookAt:[0,0,0],size:[26,26],colorHex:"#b8dbfa",intensity:1.35},{position:[20,6,12],lookAt:[0,2,0],size:[24,8],colorHex:"#e6f1fa",intensity:1.1});return Po(e,n.zenithColorHex,n.horizonColorHex,n.ambientGroundHex,h,.032)}getKeyframeTexture(e){return this.targets[e].texture}applyToScene(e,o,t,n="vernal",i){const r=St(t,n);if(!this.isDisposed&&this.lastKeyframe!==r.activeKeyframe&&(e.environment=this.targets[r.activeKeyframe].texture,this.lastKeyframe=r.activeKeyframe),e.environmentIntensity=r.envIntensity,o.toneMappingExposure=r.exposure,i){const a=i.sunDistance??180;if(i.sunLight){const[l,h,c]=r.sunDirection;i.sunLight.position.set(l*a,Math.max(h*a,12),c*a),i.sunLight.color.set(r.sunColorHex),i.sunLight.intensity=r.sunIntensity,!o.shadowMap.autoUpdate&&(this.lastShadowHours===null||Math.abs(this.lastShadowHours-t)>.001||this.lastShadowSeason!==n)&&(o.shadowMap.needsUpdate=!0,this.lastShadowHours=t,this.lastShadowSeason=n)}if(i.moonLight){const[l,h,c]=r.moonDirection;i.moonLight.position.set(l*a,h*a,c*a),i.moonLight.color.set(r.moonColorHex),i.moonLight.intensity=r.moonIntensity}i.hemiLight&&(i.hemiLight.color.set(r.ambientSkyHex),i.hemiLight.groundColor.set(r.ambientGroundHex),i.hemiLight.intensity=r.hemiIntensity),i.fog&&(i.fog.color.set(r.fogColorHex),i.fog instanceof Ht&&(i.fog.density=r.fogDensity))}return r}dispose(){this.isDisposed||(this.isDisposed=!0,this.targets.dawn.dispose(),this.targets.noon.dispose(),this.targets.golden.dispose(),this.targets.night.dispose())}}class Ro{resources=new Set;trackedTextures=0;track(e){return this.resources.has(e)||(this.resources.add(e),e instanceof Ke&&(this.trackedTextures+=1)),e}trackMany(e){for(const o of e)this.track(o)}get count(){return this.resources.size}get textureCount(){return this.trackedTextures}disposeAll(){for(const e of this.resources)e.dispose();this.resources.clear(),this.trackedTextures=0}}function ye(s,e,o,t){const n=(s%o+o)%o,i=(e%o+o)%o;let r=n*374761393+i*668265263+t*1442695041|0;return r=(r^r>>>13)*1274126177|0,r=r^r>>>16,(r>>>0)/4294967295}function Ct(s){return s*s*s*(s*(s*6-15)+10)}function Zt(s,e,o,t){const n=Math.max(1,Math.round(o)),i=s*n,r=e*n,a=Math.floor(i),l=Math.floor(r),h=Ct(i-a),c=Ct(r-l),d=ye(a,l,n,t),u=ye(a+1,l,n,t),m=ye(a,l+1,n,t),f=ye(a+1,l+1,n,t),p=d+(u-d)*h,w=m+(f-m)*h;return p+(w-p)*c}function Ce(s,e,o,t,n,i=.5){let r=0,a=.5,l=0,h=o;for(let c=0;c<t;c++)r+=a*Zt(s,e,h,n+c*97),l+=a,h*=2,a*=i;return l>0?r/l:0}function mt(s,e,o,t){const n=Math.max(1,Math.round(o)),i=s*n,r=e*n,a=Math.floor(i),l=Math.floor(r);let h=9,c=9,d=0;for(let u=-1;u<=1;u++)for(let m=-1;m<=1;m++){const f=a+m,p=l+u,w=ye(f,p,n,t+17),v=ye(f,p,n,t+53),y=f+w-i,b=p+v-r,S=Math.hypot(y,b);S<h?(c=h,h=S,d=ye(f,p,n,t+131)):S<c&&(c=S)}return{f1:Math.min(1,h),f2MinusF1:Math.min(1,c-h),cellId:d}}function U(s){const e=Math.round(s*255);return e<0?0:e>255?255:e}function re(s){return s<0?0:s>1?1:s}function We(s,e,o){return s+(e-s)*o}function ce(s){return new Uint8Array(new ArrayBuffer(s*s*4))}function Ao(s,e,o){const t=ce(e),n=e-1,i=(e&n)===0,r=(a,l)=>{const h=i?a&n:(a%e+e)%e,c=i?l&n:(l%e+e)%e;return s[c*e+h]};for(let a=0;a<e;a++)for(let l=0;l<e;l++){const h=r(l-1,a-1),c=r(l,a-1),d=r(l+1,a-1),u=r(l-1,a),m=r(l+1,a),f=r(l-1,a+1),p=r(l,a+1),w=r(l+1,a+1),v=(d+2*m+w-(h+2*u+f))*o,y=(f+2*p+w-(h+2*c+d))*o,b=-v,S=-y,I=1,C=1/Math.hypot(b,S,I),z=(a*e+l)*4;t[z]=U(b*C*.5+.5),t[z+1]=U(S*C*.5+.5),t[z+2]=U(I*C*.5+.5),t[z+3]=255}return t}function Be(s,e,o,t,n){const i=new Ft(s,e,e,Et,Lt);return i.colorSpace=o,i.wrapS=wt,i.wrapT=wt,i.repeat.set(t,n),i.magFilter=Wt,i.minFilter=Nt,i.generateMipmaps=!0,i.anisotropy=8,i.needsUpdate=!0,i}function je(s,e,o,t,n,i,r,a,l=!1){const h=i.repeatX??1,c=i.repeatY??1,d=i.normalStrength??2.4,u=Ao(t,e,d),m=Be(o,e,pt,h,c),f=Be(u,e,Le,h,c),p=Be(n,e,Le,h,c),w=r?Be(r,e,Le,h,c):void 0,v=void 0,y=[m,f,p];w&&y.push(w),i.registry&&i.registry.trackMany(y);const b={id:s,size:e,map:m,normalMap:f,roughnessMap:p,metalnessMap:w,emissiveMap:v,heightData:l?t:void 0,setRepeat(S,I){for(const C of y)C.repeat.set(S,I);return b},dispose(){for(const S of y)S.dispose()}};return b}function Ho(s={}){const e=s.size??512,o=s.seed??101,t=ce(e),n=ce(e),i=new Float32Array(e*e);for(let r=0;r<e;r++){const a=r/e;for(let l=0;l<e;l++){const h=l/e,c=Ce(h,a,4,4,o,.55)*.18,d=.5+.35*Math.sin((a*14+c*10)*Math.PI*2)+.15*Math.sin((a*34-c*16)*Math.PI*2),u=Ce(h,a,16,4,o+31,.52),m=mt(h*2,a*.65,18,o+73),f=m.f1<.14?(.14-m.f1)/.14:0,p=h*2%1,w=a*4%1,v=p<.008||w<.01?1:0,y=re(d*.65+u*.35),b=We(.76,.91,y)-f*.16-v*.18,S=We(.71,.87,y)-f*.15-v*.17,I=We(.62,.78,y)-f*.13-v*.15,C=re(.58+(y-.5)*.22-f*.42-v*.52),z=re(.42+(1-y)*.18+f*.28+v*.3),L=(r*e+l)*4;t[L]=U(b),t[L+1]=U(S),t[L+2]=U(I),t[L+3]=255;const F=U(z);n[L]=F,n[L+1]=F,n[L+2]=F,n[L+3]=255,i[r*e+l]=C}}return je("italian-travertine",e,t,i,n,{normalStrength:2.2,...s})}function To(s={}){const e=s.size??512,o=s.seed??202,t=ce(e),n=ce(e),i=new Float32Array(e*e),r=8;for(let a=0;a<e;a++){const l=a/e,h=Math.floor(l*r),c=l*r%1,d=ye(h,3,64,o)*.08-.04,u=c<.025||c>.975?1:0;for(let m=0;m<e;m++){const f=m/e,p=Ce(f,l,12,5,o+11,.55),w=Ce(f,l,3,3,o+47,.5),v=Ce(f*.5,l*4,8,3,o+89+h*7,.5),y=(f*2+.25)%1-.5,b=(l*4+.5)%1-.5,S=Math.hypot(y,b*.5),I=S<.032?1-S/.032:0,C=.52+d+(w-.5)*.14+(p-.5)*.12,z=re(C-u*.14-I*.22),L=re(.55+(p-.5)*.24+(v-.5)*.1-u*.35-I*.55),F=re(.68+(1-p)*.2+u*.12),W=(a*e+m)*4;t[W]=U(z*.99),t[W+1]=U(z*.98),t[W+2]=U(z*.95),t[W+3]=255;const J=U(F);n[W]=J,n[W+1]=J,n[W+2]=J,n[W+3]=255,i[a*e+m]=L}}return je("architectural-concrete",e,t,i,n,{normalStrength:2.6,...s})}function Go(s={}){const e=s.size??512,o=s.seed??303,t=s.preset??"fluted-bronze",n=s.flutedRibs??(t==="fluted-bronze"?24:0),r={"fluted-bronze":{base:[.62,.47,.31],metal:.92,roughBase:.28},"champagne-gold":{base:[.84,.72,.52],metal:.95,roughBase:.22},"brushed-titanium":{base:[.68,.71,.74],metal:.94,roughBase:.24},"anodized-obsidian":{base:[.16,.18,.22],metal:.86,roughBase:.31}}[t],a=ce(e),l=ce(e),h=ce(e),c=new Float32Array(e*e);for(let d=0;d<e;d++){const u=d/e;for(let m=0;m<e;m++){const f=m/e,p=Ce(f*12,u*.35,8,4,o,.52),w=Zt(f*48,u*1.5,4,o+41),v=n>0?.5+.5*Math.cos(f*n*Math.PI*2):.5,y=Ce(f,u,4,3,o+83,.5),b=.86+p*.18+(v-.5)*.14-(1-y)*.06,S=(d*e+m)*4;a[S]=U(r.base[0]*b),a[S+1]=U(r.base[1]*b),a[S+2]=U(r.base[2]*b),a[S+3]=255;const I=re(r.roughBase+(p-.5)*.14+(w-.5)*.08+(1-v)*.08),C=U(I);l[S]=C,l[S+1]=C,l[S+2]=C,l[S+3]=255;const z=U(re(r.metal-(1-y)*.08));h[S]=z,h[S+1]=z,h[S+2]=z,h[S+3]=255,c[d*e+m]=re(.45+v*.42+(p-.5)*.14)}}return je(`brushed-metal-${t}`,e,a,c,l,{normalStrength:n>0?3.2:1.6,...s},h)}function Fo(s={}){const e=s.size??512,o=s.seed??505,t=s.pattern??"forged",n=ce(e),i=ce(e),r=ce(e),a=new Float32Array(e*e);for(let l=0;l<e;l++){const h=l/e;for(let c=0;c<e;c++){const d=c/e;let u=.5,m=.5;if(t==="twill"){const y=Math.floor(d*48),b=Math.floor(h*48),S=(y+b)%4<2,I=d*48%1,C=h*48%1,z=Math.sin(S?I*Math.PI:C*Math.PI);u=(S?.35:.72)*(.65+.35*z),m=.35+z*.55}else{const y=mt(d,h,14,o),b=mt(d+.37,h+.61,22,o+43),S=y.cellId*Math.PI*2,I=d*Math.cos(S)+h*Math.sin(S),C=.5+.5*Math.sin(I*120),z=y.cellId*.55+b.cellId*.45;u=re(.22+z*.52+C*.16),m=re(.4+y.f2MinusF1*.35+C*.18)}const f=(l*e+c)*4,p=We(.06,.22,u);n[f]=U(p),n[f+1]=U(p*1.02),n[f+2]=U(p*1.08),n[f+3]=255;const w=U(We(.16,.44,1-u));i[f]=w,i[f+1]=w,i[f+2]=w,i[f+3]=255;const v=U(.25+u*.35);r[f]=v,r[f+1]=v,r[f+2]=v,r[f+3]=255,a[l*e+c]=m}}return je(`forged-carbon-${t}`,e,n,a,i,{normalStrength:2.2,...s},r)}const Eo=`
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
`,Lo=`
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
`;function Wo(s={}){const e=[],o=[],t=s.reflectors??[];for(let r=0;r<12;r++){const a=t[r];a?(e.push(new Te(a.x,a.z,a.width,a.heightWeight)),o.push(new T(a.colorHex))):(e.push(new Te(0,0,1,0)),o.push(new T(0)))}const n=[new Te(0,0,0,0),new Te(0,0,0,0),new Te(0,0,0,0)],i=new ze({vertexShader:Eo,fragmentShader:Lo,uniforms:{uTime:{value:0},uWaveScale:{value:s.waveScale??.22},uWaveSpeed:{value:s.waveSpeed??1},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new H(.55,.56,.62).normalize()},uMoonColor:{value:new T("#9bb8eb")},uNightFactor:{value:0},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uWaterDeepColor:{value:new T("#10243b")},uWaterShallowColor:{value:new T("#2b495f")},uSpecularGlitter:{value:1.1},uFogDensity:{value:54e-5},uShorelineZ:{value:s.shorelineZ??0},uShorelineWidth:{value:s.shorelineWidth??3.5},uReflectorCount:{value:Math.min(t.length,12)},uReflectors:{value:e},uReflectorColors:{value:o},uBoatPos:{value:n}}});return i.userData.tvtCustomShader="WaterFresnelGLSL",i}function zt(s,e,o,t){const n=s.uniforms;if(n.uTime.value=o,n.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),n.uSunColor.value.set(e.sunColorHex),n.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),n.uMoonColor.value.set(e.moonColorHex),n.uNightFactor.value=e.nightFactor,n.uHorizonColor.value.set(e.horizonColorHex),n.uZenithColor.value.set(e.zenithColorHex),n.uWaterDeepColor.value.set(e.waterDeepHex),n.uWaterShallowColor.value.set(e.waterShallowHex),n.uSpecularGlitter.value=e.specularGlitterStrength,n.uFogDensity.value=e.fogDensity,t){const i=n.uBoatPos.value;for(let r=0;r<3;r++){const a=t[r];a?i[r].set(a[0],a[1],a[2],a[3]):i[r].set(0,0,0,0)}}}const No=`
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
`;function Uo(s=.62){const e=new ze({side:Gt,depthWrite:!1,vertexShader:No,fragmentShader:Bo,uniforms:{uTime:{value:0},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new H(.55,.56,.62).normalize()},uZenithColor:{value:new T("#23345e")},uMidSkyColor:{value:new T("#7d566d")},uHorizonColor:{value:new T("#f39c55")},uCloudTint:{value:new T("#ffc184")},uCityGlowColor:{value:new T("#ff9d52")},uCityGlowIntensity:{value:.15},uStarVisibility:{value:0},uGoldenFactor:{value:.9},uCloudCoverage:{value:s}}});return e.userData.tvtCustomShader="AtmosphericSkyGLSL",e}function Dt(s,e,o){const t=s.uniforms;t.uTime.value=o,t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex),t.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),t.uZenithColor.value.set(e.zenithColorHex),t.uMidSkyColor.value.set(e.midSkyColorHex),t.uHorizonColor.value.set(e.horizonColorHex),t.uCloudTint.value.set(e.cloudTintHex),t.uCityGlowColor.value.set(e.cityGlowColorHex),t.uCityGlowIntensity.value=e.cityGlowIntensity,t.uStarVisibility.value=e.starVisibility,t.uGoldenFactor.value=e.goldenFactor}const Oo=`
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
`;function It(s={}){const e=new ze({vertexShader:Oo,fragmentShader:Vo,uniforms:{uGridScale:{value:new j(s.gridCols??6,s.gridRows??12)},uRoomDepth:{value:s.roomDepth??.68},uSeed:{value:s.seed??42},uOccupancyRatio:{value:s.occupancyRatio??.68},uNightWarmth:{value:.72},uMullionWidth:{value:s.mullionWidth??.045},uTransomWidth:{value:s.transomWidth??.04},uMullionColor:{value:new T(s.mullionColorHex??"#2b241d")},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uOverlayTint:{value:new T("#d4a853")},uOverlayStrength:{value:0}}});return e.userData.tvtCustomShader="InteriorParallaxGLSL",e}function _o(s,e,o){const t=s.uniforms;t.uNightWarmth.value=e.interiorWarmthFactor,t.uHorizonColor.value.set(e.horizonColorHex),t.uZenithColor.value.set(e.zenithColorHex),t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex)}const Kt={"fresnel-barrier":0,"von-mises-fea":1,"streamline-ribbon":2,"tokamak-plasma":3},Xo=`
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
`;function Ze(s={}){const e=s.mode??"fresnel-barrier",o=s.additive??(e==="tokamak-plasma"||e==="streamline-ribbon"),t=new ze({transparent:!0,depthWrite:e==="von-mises-fea",side:ae,blending:o?qt:Qt,vertexShader:Xo,fragmentShader:Zo,uniforms:{uTime:{value:0},uFieldMode:{value:Kt[e]},uPrimaryColor:{value:new T(s.primaryColorHex??"#2dd4bf")},uAccentColor:{value:new T(s.accentColorHex??"#f59e0b")},uOpacity:{value:s.opacity??.85},uStressScale:{value:s.stressScale??1},uPulseOrigin:{value:new H(0,0,0)},uPulseRadius:{value:0}}});return t.userData.tvtCustomShader=`VolumetricFieldGLSL:${e}`,t}function Ue(s,e,o){const t=s.uniforms;t.uTime.value=e,o?.mode&&(t.uFieldMode.value=Kt[o.mode]),o?.stressScale!==void 0&&(t.uStressScale.value=o.stressScale),o?.pulseRadius!==void 0&&(t.uPulseRadius.value=o.pulseRadius),o?.pulseOrigin&&t.uPulseOrigin.value.set(o.pulseOrigin[0],o.pulseOrigin[1],o.pulseOrigin[2])}const Pt=/swiftshader|llvmpipe|softpipe|mesa\s+offscreen|microsoft\s+basic\s+render|virtualbox|vmware|swrast/i;function Ko(s){let e="unknown",o="unknown";if(s)try{const n=s.getExtension("WEBGL_debug_renderer_info");if(n){const i=s.getParameter(n.UNMASKED_RENDERER_WEBGL),r=s.getParameter(n.UNMASKED_VENDOR_WEBGL);typeof i=="string"&&(e=i),typeof r=="string"&&(o=r)}else{const i=s.getParameter(s.RENDERER),r=s.getParameter(s.VENDOR);typeof i=="string"&&(e=i),typeof r=="string"&&(o=r)}}catch{}return!s||Pt.test(e)||Pt.test(o)?{tier:"balanced-swiftshader",rendererString:e,vendorString:o,maxDpr:1,shadowMapSize:512,enableBloom:!1,minFrameIntervalMs:145,shadowAutoUpdate:!1}:{tier:"high-gpu",rendererString:e,vendorString:o,maxDpr:2,shadowMapSize:2048,enableBloom:!0,minFrameIntervalMs:0,shadowAutoUpdate:!0}}function Yo(){return{vec3A:new H,vec3B:new H,vec3C:new H,vec3D:new H,vec2A:new j,vec2B:new j,mat4A:new gt,mat4B:new gt,quatA:new Ut,colorA:new T,colorB:new T,raycaster:new ao,box3A:new io,frustumA:new so}}function kt(s,e=.05){return!Number.isFinite(s)||s<=0?0:s>e?e:s}function Yt(s,e){return 1-Math.exp(-Math.max(0,s)*Math.max(0,e))}function $o(s,e,o,t){return s+(e-s)*Yt(o,t)}function Rt(s,e,o,t){const n=Yt(o,t);return s.x+=(e.x-s.x)*n,s.y+=(e.y-s.y)*n,s.z+=(e.z-s.z)*n,s}function jo(s,e,o,t={}){const n=t.resolutionScale??.5,i=s.getSize(new j),r=new ro(s),a=new co(e,o),l=new lo(new j(Math.max(1,Math.floor(i.x*n)),Math.max(1,Math.floor(i.y*n))),t.strength??.28,t.radius??.45,t.threshold??1.05),h=new ho;return r.addPass(a),r.addPass(l),r.addPass(h),{render(c){r.render(c)},setSize(c,d){r.setSize(c,d),l.resolution.set(Math.max(1,Math.floor(c*n)),Math.max(1,Math.floor(d*n)))},dispose(){l.dispose(),h.dispose(),r.dispose()}}}const $t=["map","normalMap","roughnessMap","metalnessMap","bumpMap","emissiveMap","aoMap","clearcoatNormalMap","clearcoatRoughnessMap","sheenColorMap","transmissionMap"];function qo(s){const e=s.getIndex();if(e)return Math.floor(e.count/3);const o=s.getAttribute("position");return o?Math.floor(o.count/3):0}function Qo(s,e,o){const t=new Set,n=new Set;let i=0,r=!1;s.environment instanceof Ke&&n.add(s.environment.uuid),s.traverse(h=>{if(h.visible&&(h instanceof uo&&h.castShadow&&(r=!0),h instanceof k)){(h.castShadow||h.receiveShadow)&&(r=!0);const c=qo(h.geometry);h instanceof O?i+=c*h.count:i+=c;const d=Array.isArray(h.material)?h.material:[h.material];for(const u of d){if(!u)continue;if(u instanceof ze||u.userData?.tvtCustomShader){const f=typeof u.userData?.tvtCustomShader=="string"?u.userData.tvtCustomShader:u.uuid;t.add(f)}const m=u;for(const f of $t){const p=m[f];p instanceof Ke&&n.add(p.uuid)}}}});const a=e.info.render.triangles,l=e.info.render.calls;return{mode:o.mode??"threejs",sceneHasEnvironment:s.environment!==null&&s.environment!==void 0,totalTriangles:a>0?a:i,drawCalls:l,activeCustomShaders:t.size,pbrTextureCount:n.size,hasShadows:e.shadowMap.enabled&&r,hasRaycast:o.hasRaycast,renderTier:o.renderTier,fpsRolling:Math.round(o.fpsRolling*10)/10,disposed:o.disposed}}function Jo(s){typeof window<"u"&&(window.__TVT_STAGE_METRICS__=s)}class en{container;scene;camera;renderer;tierProfile;registry=new Ro;scratch=Yo();ownsRenderer;mode;swiftshaderMinFrameIntervalMs;swiftshaderMaxDpr;onResizeCallback;postProcessor=null;activeTier;hasRaycast;rafId=null;frameCallback=null;lastTimestampMs=0;lastRenderMs=0;elapsedSec=0;frameCounter=0;fpsEma=60;frameMsEma=16.6;slowFrameStreak=0;isDocumentHidden=!1;isInViewport=!0;isDisposed=!1;resizeObserver=null;intersectionObserver=null;hwDprScale=1;isModalPaused=!1;resizeRafId=null;activeFence=null;fenceIssuedAtMs=0;scrollingUntilMs=0;paceTimerId=null;constructor(e){this.container=e.container,this.scene=e.scene,this.camera=e.camera,this.hasRaycast=e.hasRaycast??!0,this.mode=e.mode??"threejs",this.swiftshaderMinFrameIntervalMs=e.swiftshaderMinFrameIntervalMs??95,this.swiftshaderMaxDpr=e.swiftshaderMaxDpr??1,this.onResizeCallback=e.onResize,e.renderer?(this.renderer=e.renderer,this.ownsRenderer=!1):(this.renderer=new Jt({antialias:e.antialias??!0,alpha:e.alpha??!1,powerPreference:"high-performance",preserveDrawingBuffer:e.preserveDrawingBuffer??!1}),this.ownsRenderer=!0);const o=this.renderer.getContext();this.tierProfile=Ko(o),this.activeTier=this.tierProfile.tier,this.renderer.outputColorSpace=pt,this.renderer.toneMapping=eo,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,this.renderer.shadowMap.type=this.activeTier==="high-gpu"?to:oo,this.renderer.shadowMap.autoUpdate=this.activeTier==="high-gpu",this.renderer.shadowMap.needsUpdate=!0;const t=this.renderer.domElement;t.parentElement||(t.style.display="block",t.style.width="100%",t.style.height="100%",this.container.appendChild(t)),this.activeTier==="high-gpu"&&!this.isIntegratedHardwareGpu()&&e.enablePostBloomOnHighGpu===!0&&(this.postProcessor=jo(this.renderer,this.scene,this.camera,e.bloomOptions)),this.resize(),this.attachLifecycleObservers()}setHasRaycast(e){this.hasRaycast=e}get renderTier(){return this.activeTier}invalidateShadows(){this.isDisposed||(this.renderer.shadowMap.needsUpdate=!0)}resize(){if(this.isDisposed)return;const e=this.container.getBoundingClientRect(),o=Math.max(1,Math.floor(e.width||this.container.clientWidth||1280)),t=Math.max(1,Math.floor(e.height||this.container.clientHeight||720)),n=typeof window<"u"&&window.devicePixelRatio||1,i=this.activeTier==="high-gpu"?Math.min(n,this.tierProfile.maxDpr):Math.min(n,this.swiftshaderMaxDpr),r=this.activeTier==="high-gpu"?Math.max(.85,Math.min(i,this.isIntegratedHardwareGpu()?1.25:1.5)*this.hwDprScale):i;this.renderer.setPixelRatio(r),this.renderer.setSize(o,t,!1),this.invalidateShadows(),this.camera instanceof Bt&&(this.camera.aspect=o/t,this.camera.updateProjectionMatrix()),this.postProcessor&&this.postProcessor.setSize(o,t),this.onResizeCallback?.(o,t,i)}start(e){this.isDisposed||(this.frameCallback=e,this.lastTimestampMs=performance.now(),this.scheduleNextFrame())}renderSingleFrame(e=.016){if(this.isDisposed)return this.publishTelemetrySnapshot();const o=kt(e);return this.elapsedSec+=o,this.frameCallback?.(o,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(o):this.renderer.render(this.scene,this.camera),this.publishTelemetrySnapshot()}publishTelemetrySnapshot(){const e=Qo(this.scene,this.renderer,{hasRaycast:this.hasRaycast,renderTier:this.activeTier,fpsRolling:this.fpsEma,disposed:this.isDisposed,mode:this.mode});return Jo(e),e}handleScrollBurst=()=>{this.scrollingUntilMs=performance.now()+220};isIntegratedHardwareGpu(){return/intel|uhd|iris|radeon\s+graphics|radeon\(tm\)\s+vega|vega\s+\d|mali|adreno|powervr/i.test(this.tierProfile.rendererString||"")}handleModalPause=e=>{const o=!!e.detail?.paused;o!==this.isModalPaused&&(this.isModalPaused=o,!o&&!this.isDisposed&&this.handleVisibilityChange())};stepDownHardwareQuality(){this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0;const e=this;if(e.postProcessor){e.postProcessor.dispose(),e.postProcessor=null;return}const o=this.hwDprScale>.86?.85:this.hwDprScale>.73?.72:this.hwDprScale;o<this.hwDprScale&&(this.hwDprScale=o,this.resize())}handleVisibilityChange=()=>{typeof document>"u"||(this.isDocumentHidden=document.hidden,!this.isDocumentHidden&&this.isInViewport&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))};attachLifecycleObservers(){typeof document<"u"&&(this.isDocumentHidden=document.hidden,document.addEventListener("visibilitychange",this.handleVisibilityChange),typeof window<"u"&&window.addEventListener("tvt:pause-bg-webgl",this.handleModalPause)),typeof window<"u"&&(window.addEventListener("wheel",this.handleScrollBurst,{passive:!0}),window.addEventListener("scroll",this.handleScrollBurst,{passive:!0})),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>{this.resizeRafId!==null||this.isDisposed||(this.resizeRafId=requestAnimationFrame(()=>{this.resizeRafId=null,this.resize()}))}),this.resizeObserver.observe(this.container)),typeof IntersectionObserver<"u"&&(this.intersectionObserver=new IntersectionObserver(e=>{const o=e[0];o&&(this.isInViewport=o.isIntersecting,this.isInViewport&&!this.isDocumentHidden&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))},{threshold:.05}),this.intersectionObserver.observe(this.container))}scheduleNextFrame(){if(!(this.isDisposed||this.rafId!==null||this.paceTimerId!==null)){if(this.activeTier==="balanced-swiftshader"&&this.frameCounter>=2&&typeof window<"u"){const e=Math.max(95,this.swiftshaderMinFrameIntervalMs);this.paceTimerId=window.setTimeout(()=>{this.paceTimerId=null,!this.isDisposed&&!this.isDocumentHidden&&this.isInViewport&&this.rafId===null&&(this.rafId=requestAnimationFrame(this.tick))},e);return}this.rafId=requestAnimationFrame(this.tick)}}tick=e=>{if(this.rafId=null,this.isDisposed||this.isModalPaused||this.isDisposed||this.isDocumentHidden||!this.isInViewport)return;if(this.frameCounter>=2&&e<this.scrollingUntilMs){this.lastTimestampMs=e,this.scheduleNextFrame();return}if(this.activeFence!==null){const a=this.renderer.getContext();if(typeof WebGL2RenderingContext<"u"&&a instanceof WebGL2RenderingContext){const l=a.clientWaitSync(this.activeFence,0,0),h=e-this.fenceIssuedAtMs>160;if(l===a.TIMEOUT_EXPIRED&&!h){this.scheduleNextFrame();return}a.deleteSync(this.activeFence)}this.activeFence=null}if(this.activeTier==="balanced-swiftshader"&&this.frameCounter>0&&e-this.lastRenderMs<this.swiftshaderMinFrameIntervalMs){this.scheduleNextFrame();return}const o=e-this.lastTimestampMs;this.lastTimestampMs=e,this.lastRenderMs=e;const t=o*.001,n=kt(t,.05);this.elapsedSec+=n;const i=performance.now();this.frameCallback?.(n,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(n):this.renderer.render(this.scene,this.camera);const r=Math.max(4,performance.now()-i);if(this.activeTier==="balanced-swiftshader"){const a=this.renderer.getContext();typeof WebGL2RenderingContext<"u"&&a instanceof WebGL2RenderingContext&&(this.activeFence=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0),this.fenceIssuedAtMs=e),this.lastRenderMs=performance.now();const l=Math.min(250,Math.max(16.7,r));this.frameMsEma=this.frameMsEma*.85+l*.15;const h=Math.min(60,1e3/Math.max(this.frameMsEma,16.7));this.fpsEma=this.fpsEma*.85+h*.15}else if(o>.5&&o<1e3){this.frameMsEma=this.frameMsEma*.9+o*.1;const a=1e3/Math.max(this.frameMsEma,1);this.fpsEma=this.fpsEma*.85+a*.15,this.activeTier==="high-gpu"&&this.frameMsEma>24?(this.slowFrameStreak+=1,this.slowFrameStreak>=6&&(this.slowFrameStreak=0,this.stepDownHardwareQuality())):this.slowFrameStreak=0}this.frameCounter+=1,(this.frameCounter===1||this.frameCounter===3||this.frameCounter===5||this.frameCounter%90===0)&&this.publishTelemetrySnapshot(),this.scheduleNextFrame()};dispose(){if(!this.isDisposed){if(this.isDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.paceTimerId!==null&&typeof window<"u"&&(window.clearTimeout(this.paceTimerId),this.paceTimerId=null),typeof window<"u"&&(window.removeEventListener("wheel",this.handleScrollBurst),window.removeEventListener("scroll",this.handleScrollBurst)),this.activeFence!==null){const e=this.renderer.getContext();typeof WebGL2RenderingContext<"u"&&e instanceof WebGL2RenderingContext&&e.deleteSync(this.activeFence),this.activeFence=null}if(typeof document<"u"&&(document.removeEventListener("visibilitychange",this.handleVisibilityChange),typeof window<"u"&&window.removeEventListener("tvt:pause-bg-webgl",this.handleModalPause),this.resizeRafId!==null&&(cancelAnimationFrame(this.resizeRafId),this.resizeRafId=null)),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.intersectionObserver?.disconnect(),this.intersectionObserver=null,this.postProcessor?.dispose(),this.postProcessor=null,this.registry.disposeAll(),this.scene.traverse(e=>{if(e instanceof k||e instanceof $e||e instanceof no){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o){if(!t)continue;const n=t;for(const i of $t){const r=n[i];r instanceof Ke&&r.dispose()}t.dispose()}}}),this.ownsRenderer){this.renderer.dispose();const e=this.renderer.domElement;e.parentElement===this.container&&this.container.removeChild(e)}this.publishTelemetrySnapshot()}}}function tn(s,e,o,t,n,i=24){n.set(s[0],s[1],s[2]);const r=e.position.distanceTo(n);n.project(e);const a=n.z>1||n.z<-1,l=(n.x*.5+.5)*o,h=(-n.y*.5+.5)*t,c=!a&&l>=-i&&l<=o+i&&h>=-i&&h<=t+i;return{x:l,y:h,ndcX:n.x,ndcY:n.y,visible:c,behindCamera:a,distanceM:r}}class on{scratch=new H;projectVisiblePins(e,o,t,n,i,r=14){const a=o.maxCompared??3,l=new Set((o.comparedIds??[]).slice(0,a)),h=[];for(const d of e){let u=null;if(o.hoveredId===d.id?u="hovered":o.selectedId===d.id?u="selected":l.has(d.id)&&(u="compared"),!u)continue;const m=tn(d.worldPos,t,n,i,this.scratch);if(!m.visible)continue;const f=d.widthPx??176,p=d.heightPx??48,w=Math.min(Math.max(m.x+18,r),Math.max(r,n-f-r)),v=Math.min(Math.max(m.y-p-14,r),Math.max(r,i-p-r));h.push({anchor:d,role:u,proj:m,w:f,h:p,cx:w,cy:v})}const c=8;for(let d=0;d<4;d++)for(let u=0;u<h.length;u++)for(let m=u+1;m<h.length;m++){const f=h[u],p=h[m],w=Math.min(f.cx+f.w,p.cx+p.w)-Math.max(f.cx,p.cx)+c,v=Math.min(f.cy+f.h,p.cy+p.h)-Math.max(f.cy,p.cy)+c;if(w>0&&v>0){const y=v*.55;f.cy<=p.cy?(f.cy=Math.max(r,f.cy-y),p.cy=Math.min(Math.max(r,i-p.h-r),p.cy+y)):(p.cy=Math.max(r,p.cy-y),f.cy=Math.min(Math.max(r,i-f.h-r),f.cy+y))}}return h.map(d=>({id:d.anchor.id,anchorX:d.proj.x,anchorY:d.proj.y,cardX:d.cx,cardY:d.cy,widthPx:d.w,heightPx:d.h,role:d.role,title:d.anchor.title,subtitle:d.anchor.subtitle,badge:d.anchor.badge}))}}function rt(s,e=15){const o=Math.max(0,Math.min(1,e/100));if(s==="DAWN_BREAK"){const n={hours:6.15+o*.55,season:"summer",activeKeyframe:"dawn",sunElevationDeg:10.5,sunAzimuthDeg:80,sunDirection:[.94,.22,-.26],moonDirection:[-.55,.48,.68],sunAltitudeFactor:.46,goldenFactor:.82,blueHourFactor:.22,nightFactor:.14,interiorWarmthFactor:.52,starVisibility:0,cityGlowIntensity:.36,sunIntensity:2.55,moonIntensity:.12,hemiIntensity:.92,envIntensity:1.08,exposure:1.12,fogDensity:.0029,specularGlitterStrength:1.18,zenithColorHex:"#193563",midSkyColorHex:"#4b6c94",horizonColorHex:"#d99364",fogColorHex:"#d99364",sunColorHex:"#ffd199",moonColorHex:"#9bb8eb",ambientSkyHex:"#89add6",ambientGroundHex:"#253142",cloudTintHex:"#f0b892",cityGlowColorHex:"#3c394d",waterDeepHex:"#112f4f",waterShallowHex:"#246285"};return{preset:s,labelEn:"Dawn Clearing",labelVi:"Bình Minh",atmosphere:n,cloudCoverage:.42,rainIntensity:.04,asphaltWetness:.55,floodReflectBoost:.92}}if(s==="TWILIGHT_CLEAR"){const n={hours:18.4+o*.4,season:"autumnal",activeKeyframe:"dawn",sunElevationDeg:6.5,sunAzimuthDeg:264,sunDirection:[-.88,.18,.44],moonDirection:[.58,.54,-.61],sunAltitudeFactor:.3,goldenFactor:.32,blueHourFactor:.88,nightFactor:.46,interiorWarmthFactor:.84,starVisibility:.25,cityGlowIntensity:.55,sunIntensity:1.85,moonIntensity:.52,hemiIntensity:.82,envIntensity:.98,exposure:1.14,fogDensity:.0033,specularGlitterStrength:1.22,zenithColorHex:"#0d2042",midSkyColorHex:"#20406e",horizonColorHex:"#436996",fogColorHex:"#436996",sunColorHex:"#9cc8f5",moonColorHex:"#a8cdfa",ambientSkyHex:"#5a82b8",ambientGroundHex:"#142033",cloudTintHex:"#6c8ab5",cityGlowColorHex:"#243c5e",waterDeepHex:"#0a2645",waterShallowHex:"#1b587d"};return{preset:s,labelEn:"Blue Hour",labelVi:"Chạng Vạng",atmosphere:n,cloudCoverage:.5,rainIntensity:.22,asphaltWetness:.78,floodReflectBoost:1}}return s==="STORM_MIDNIGHT"?{preset:s,labelEn:"Storm Night",labelVi:"Đêm Bão",atmosphere:{hours:21.2,season:"winter",activeKeyframe:"night",sunElevationDeg:-12,sunAzimuthDeg:285,sunDirection:[-.62,.18,.77],moonDirection:[.46,.62,-.63],sunAltitudeFactor:.08,goldenFactor:0,blueHourFactor:.25,nightFactor:.95,interiorWarmthFactor:1,starVisibility:.55,cityGlowIntensity:.75,sunIntensity:.75,moonIntensity:.98,hemiIntensity:.54,envIntensity:.86,exposure:1.16,fogDensity:.0038,specularGlitterStrength:1.38,zenithColorHex:"#030a17",midSkyColorHex:"#0a1b36",horizonColorHex:"#163054",fogColorHex:"#163054",sunColorHex:"#5e96d4",moonColorHex:"#8ec5fc",ambientSkyHex:"#2f507d",ambientGroundHex:"#0a1322",cloudTintHex:"#213a61",cityGlowColorHex:"#152947",waterDeepHex:"#051529",waterShallowHex:"#113a5e"},cloudCoverage:.8,rainIntensity:.95,asphaltWetness:1,floodReflectBoost:1.25}:{preset:"MONSOON_SQUALL",labelEn:"Monsoon Squall",labelVi:"Mưa Giông",atmosphere:{hours:18.2+o*.45,season:"summer",activeKeyframe:"night",sunElevationDeg:13.5,sunAzimuthDeg:242,sunDirection:[-.74,.34,-.58],moonDirection:[.58,.55,.6],sunAltitudeFactor:.34,goldenFactor:.12,blueHourFactor:.94,nightFactor:.66,interiorWarmthFactor:.94,starVisibility:.08,cityGlowIntensity:.52,sunIntensity:1.95,moonIntensity:.85,hemiIntensity:.82,envIntensity:1.04,exposure:1.16,fogDensity:.0036,specularGlitterStrength:1.36,zenithColorHex:"#08162e",midSkyColorHex:"#132e54",horizonColorHex:"#284d78",fogColorHex:"#284d78",sunColorHex:"#93ccf5",moonColorHex:"#7dd3fc",ambientSkyHex:"#4c7cb3",ambientGroundHex:"#101d30",cloudTintHex:"#3a5d87",cityGlowColorHex:"#1e395c",waterDeepHex:"#0a2745",waterShallowHex:"#1d5d82"},cloudCoverage:.84,rainIntensity:.85,asphaltWetness:.96,floodReflectBoost:1.15}}const ct=192;function Ae(s){return s<0?0:s>1?1:s}function Se(s){const e=Math.round(s*255);return e<0?0:e>255?255:e}function Oe(s,e){let o=s*374761393+e*668265263+1442695041|0;return o=(o^o>>>13)*1274126177|0,o=o^o>>>16,(o>>>0)/4294967295}function lt(s,e){const o=Math.floor(s),t=Math.floor(e),n=s-o,i=e-t,r=n*n*(3-2*n),a=i*i*(3-2*i),l=Oe(o,t),h=Oe(o+1,t),c=Oe(o,t+1),d=Oe(o+1,t+1);return l+(h-l)*r+(c-l)*a+(l-h-c+d)*r*a}function ht(s,e){return lt(s,e)*.62+lt(s*2.07+13.4,e*2.07-7.1)*.28+lt(s*4.19-5.2,e*4.19+19.3)*.1}function nn(s,e){let o=1/0;for(let t=0;t<it.length-1;t++){const n=it[t],i=it[t+1],r=_t(s,e,n.x,n.z,i.x,i.z);r<o&&(o=r)}return o}function sn(s,e,o){const t=new Uint8Array(new ArrayBuffer(e*e*4)),n=(i,r)=>{const a=i<0?0:i>=e?e-1:i,l=r<0?0:r>=e?e-1:r;return s[l*e+a]};for(let i=0;i<e;i++)for(let r=0;r<e;r++){const a=n(r-1,i-1),l=n(r,i-1),h=n(r+1,i-1),c=n(r-1,i),d=n(r+1,i),u=n(r-1,i+1),m=n(r,i+1),f=n(r+1,i+1),p=(h+2*d+f-(a+2*c+u))*o,w=(u+2*m+f-(a+2*l+h))*o,v=-p,y=-w,b=1,S=1/Math.hypot(v,y,b),I=(i*e+r)*4;t[I]=Se(v*S*.5+.5),t[I+1]=Se(y*S*.5+.5),t[I+2]=Se(b*S*.5+.5),t[I+3]=255}return t}function dt(s,e,o){const t=new Ft(s,e,e,Et,Lt);return t.colorSpace=o,t.wrapS=yt,t.wrapT=yt,t.magFilter=Wt,t.minFilter=Nt,t.generateMipmaps=!0,t.anisotropy=8,t.needsUpdate=!0,t}function an(s,e,o,t=512){const n=new Map(s.map(v=>[v.id,v])),i=[];for(const v of e){if(v.roadClass==="BRIDGE")continue;const y=n.get(v.from),b=n.get(v.to);!y||!b||i.push({ax:y.x,az:y.z,bx:b.x,bz:b.z,halfWidth:v.roadClass==="EXPRESSWAY"?1.55:1.05,isExpress:v.roadClass==="EXPRESSWAY"})}const r=new Uint8Array(new ArrayBuffer(t*t*4)),a=new Uint8Array(new ArrayBuffer(t*t*4)),l=new Float32Array(t*t),h=new Float32Array(t*t),c=ct*.5;for(let v=0;v<t;v++){const b=(v/(t-1)-.5)*ct;for(let S=0;S<t;S++){const C=(S/(t-1)-.5)*ct,z=nn(C,b),L=ht(C*.045+11,b*.045-8),F=ht(C*.28-4,b*.28+7),W=ht(C*.16+31,b*.16+17),J=Math.max(0,Math.hypot(C,b)-47);let xe=Math.min(2.6,J*.055*(.45+L*.9));if(z<4.2){const G=Ae((z-2.6)/1.6);xe=-.95*(1-G*G*(3-2*G))}let le=99,ee=1.1,he=!1;if(Math.abs(C)<46&&Math.abs(b)<46&&z>3.2)for(let G=0;G<i.length;G++){const A=i[G],de=(A.ax<A.bx?A.ax:A.bx)-2.2,Me=(A.ax>A.bx?A.ax:A.bx)+2.2;if(C<de||C>Me)continue;const pe=(A.az<A.bz?A.az:A.bz)-2.2,De=(A.az>A.bz?A.az:A.bz)+2.2;if(b<pe||b>De)continue;const Ie=_t(C,b,A.ax,A.az,A.bx,A.bz);Ie<le&&(le=Ie,ee=A.halfWidth,he=A.isExpress)}const te=(v*t+S)*4;let Y=.13,oe=.16,q=.21,Z=.54,$=.5+(F-.5)*.16;if(z<3.45)Y=.03+F*.02,oe=.09+F*.04,q=.16+F*.05,Z=.82,$=.25;else if(z<4.55){const G=Math.abs(Math.sin(C*2.2))<.06||Math.abs(Math.sin(b*2.2))<.06?.05:0;Y=.14+F*.04-G,oe=.19+F*.05-G,q=.26+F*.06-G,Z=.24+F*.14,$=.72-G*2}else if(le<=ee){const G=le/ee,A=G<.08&&Math.sin((C+b)*1.9)>-.15,de=G>.86,Me=W>.5?.07:.16;if(A)Y=he?.66:.44,oe=he?.52:.56,q=he?.22:.68,Z=.22,$=.58;else if(de)Y=.15,oe=.2,q=.27,Z=.36,$=.74;else{const pe=(F-.5)*.03;Y=.055+pe,oe=.078+pe,q=.115+pe,Z=Me+F*.08,$=.42+F*.08}}else if(J>2.5||z>=4.55&&z<6.4&&L>.4){const G=.45+L*.55;Y=.045+G*.035,oe=.125+G*.085,q=.115+G*.065,Z=.58+F*.18,$=.58+L*.22}else{const G=Math.abs(C*.5%1)<.04||Math.abs(b*.5%1)<.04?.028:0,A=W>.64?Ae((W-.64)*4.5):0;Y=(.078+F*.035-G)*(1-A*.35),oe=(.11+F*.042-G)*(1-A*.24),q=(.162+F*.052-G)*(1-A*.1),Z=(.44+F*.14)*(1-A*.84)+A*.06,$=.55-G*2.5-A*.18}r[te]=Se(Y),r[te+1]=Se(oe),r[te+2]=Se(q),r[te+3]=255;const me=Se(Ae(Z));a[te]=me,a[te+1]=me,a[te+2]=me,a[te+3]=255,l[v*t+S]=xe,h[v*t+S]=Ae($)}}const d=sn(h,t,2.5),u=dt(r,t,pt),m=dt(d,t,Le),f=dt(a,t,Le),p=[u,m,f];o?.trackMany(p);const w={id:"saigon-monsoon-terrain",size:t,map:u,normalMap:m,roughnessMap:f,heightData:l,setRepeat(){return w},dispose(){for(const v of p)v.dispose()}};return{textures:w,terrainHalfSize:c,heightData:l,size:t}}function rn(s,e=112){const o=new Ee(s.terrainHalfSize*2,s.terrainHalfSize*2,e,e);o.rotateX(-Math.PI/2);const t=o.attributes.position,n=o.attributes.uv,i=s.size,r=s.heightData;for(let a=0;a<t.count;a++){const l=Ae(n.getX(a)),h=Ae(1-n.getY(a)),c=Math.min(i-1,Math.round(l*(i-1))),d=Math.min(i-1,Math.round(h*(i-1)));t.setY(a,r[d*i+c])}for(let a=0;a<n.count;a++)n.setY(a,1-n.getY(a));return t.needsUpdate=!0,n.needsUpdate=!0,o.computeVertexNormals(),o}const g=new mo,Ge=new H,Fe=new H,ut=new H(4,3.2,2),Ve=new j,cn=new wo(new H(0,1,0),0),ft=new H,ln=`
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
`;function dn(){const s=new ze({vertexShader:ln,fragmentShader:hn,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uDeepColor:{value:new T("#092947")},uHorizonColor:{value:new T("#3886b8")},uEdgeColor:{value:new T("#f87171")}}});return s.userData.tvtCustomShader="FloodWaterGLSL",s}const Re=[[0,0,0,1],[0,0,0,1],[0,0,0,0]];function _e(s){s.traverse(e=>{if(e instanceof k||e instanceof $e){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o)t&&!t.userData?.sharedMaterial&&t.dispose()}})}function un(s,e=112,o=6,t=3.55){const n=s.map(p=>new H(p.x,-.22,p.z)),i=new Ot(n),r=[],a=[],l=[],h=[],c=new H,d=new H,u=new H;for(let p=0;p<=e;p++){const w=p/e;i.getPoint(w,c),i.getTangent(w,d).normalize(),u.set(-d.z,0,d.x).normalize();for(let v=0;v<=o;v++){const y=v/o,b=(y-.5)*2*t;r.push(c.x+u.x*b,-.22,c.z+u.z*b),a.push(0,1,0),l.push(w*12,y)}}const m=o+1;for(let p=0;p<e;p++)for(let w=0;w<o;w++){const v=p*m+w,y=v+1,b=(p+1)*m+w,S=b+1;h.push(v,b,y,y,b,S)}const f=new vt;return f.setAttribute("position",new Xe(r,3)),f.setAttribute("normal",new Xe(a,3)),f.setAttribute("uv",new Xe(l,2)),f.setIndex(h),{geometry:f,curve:i}}function At(){const o=new xo;o.moveTo(-.5+.085,-.5),o.lineTo(.5-.085,-.5),o.lineTo(.5,-.5+.085),o.lineTo(.5,.5-.085),o.lineTo(.5-.085,.5),o.lineTo(-.5+.085,.5),o.lineTo(-.5,.5-.085),o.lineTo(-.5,-.5+.085),o.closePath();const t=new Mo(o,{depth:1,bevelEnabled:!1,curveSegments:1});return t.rotateX(-Math.PI/2),t.computeVertexNormals(),t}function fn(s,e,o,t){const n=new Q;n.position.set(s.x,0,s.z);const i=[[9.2,12.6,15.8,12.2,8.8],[13.4,18.2,22.1,17.5,12.4],[16.2,22.6,26.2,21.4,15.2],[12.8,17.8,21.6,16.8,11.8],[8.6,12,15,11.6,8.2]],r=new B(.84,1,.84),a=new B(.92,1,.14),l=new O(r,e,25),h=new O(a,o,25);l.castShadow=!0,l.receiveShadow=!0;let c=0;for(let f=0;f<5;f++)for(let p=0;p<5;p++){const w=(p-2)*.88,v=(f-2)*.88,y=i[f][p];g.position.set(w,y*.5,v),g.rotation.set(0,0,0),g.scale.set(1,y,1),g.updateMatrix(),l.setMatrixAt(c,g.matrix),g.position.set(w,y*.5+.08,v),g.scale.set(1,y+.15,1),g.updateMatrix(),h.setMatrixAt(c,g.matrix),c+=1}l.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,n.add(l,h);const d=new k(new B(5.6,1.8,5.6),t);d.position.y=.9,d.castShadow=!0,d.receiveShadow=!0,n.add(d);const u=new k(new V(.05,.22,4.4,10),o);u.position.set(0,28.2,0),n.add(u);const m=new k(new Ye(.18,10,10),new X({color:16281969}));return m.position.set(0,30.5,0),n.add(m),n}function mn(s,e,o,t){const n=new Q;n.position.set(s.x,0,s.z);const i=[new j(2.25,0),new j(2.18,3.2),new j(2.02,7.2),new j(1.78,11.4),new j(1.42,15.2),new j(.95,17.6),new j(.52,18.4),new j(.01,18.55)],r=new yo(i,18);r.scale(1.08,1,.82);const a=new k(r,e);a.castShadow=!0,a.receiveShadow=!0,n.add(a);const l=new k(new V(2.55,2.75,1.4,16),t);l.scale.set(1.05,1,.85),l.position.y=.7,l.receiveShadow=!0,n.add(l);const h=[],c=new V(1.38,1.24,.24,18);c.translate(2.55,12.6,0),h.push(c);for(const m of[-.52,.52]){const f=new V(.09,.11,2.55,7);f.rotateZ(-.68),f.translate(1.85,11.65,m),h.push(f)}const d=new k(fe(h),o);d.castShadow=!0,n.add(d);const u=new k(new ge(.95,1.18,18),new X({color:3718648,side:ae}));return u.rotation.x=-Math.PI/2,u.position.set(2.55,12.74,0),n.add(u),n}function pn(s,e,o){const t=new Q,n=[],i=new B(15.2,.36,2.15);i.translate(7,1.05,0),n.push(i);for(const C of[2.6,8.6,12.4]){const z=new V(.42,.54,1.9,8);z.translate(C,.15,0),n.push(z)}const r=new k(fe(n),s);r.castShadow=!0,r.receiveShadow=!0,t.add(r);const a=[];for(const C of[-.95,.95]){const z=new V(.26,.42,9.8,10);z.rotateX(C>0?-.1:.1),z.rotateZ(-.24),z.translate(8.8,5.4,C*.52),a.push(z)}const l=new B(.75,.55,1.05);l.rotateZ(-.24),l.translate(9.95,9.95,0),a.push(l);const h=new k(fe(a),e);h.castShadow=!0,t.add(h);const c=[1.4,2.6,3.8,5,6.2,7.4,10.6,11.8,13],d=new V(.032,.032,1,6),u=new O(d,e,c.length*2),m=new H,f=new H,p=new H,w=new H,v=new H(0,1,0),y=new Ut;let b=0;for(let C=0;C<c.length;C++){const z=c[C],L=9.7-Math.abs(C-3.5)*.32,F=8.8+(L-5.4)*.24;for(const W of[-.92,.92]){m.set(F,L,W*.18),f.set(z,1.22,W),p.addVectors(m,f).multiplyScalar(.5),w.subVectors(f,m);const J=w.length();y.setFromUnitVectors(v,w.normalize()),g.position.copy(p),g.quaternion.copy(y),g.scale.set(1,J,1),g.updateMatrix(),u.setMatrixAt(b++,g.matrix)}}u.instanceMatrix.needsUpdate=!0,t.add(u);const S=new B(.28,.1,.14),I=new O(S,o,12);for(let C=0;C<6;C++){const z=1+C*2.4;for(let L=0;L<2;L++)g.position.set(z,1.52,L===0?-.96:.96),g.rotation.set(0,0,0),g.scale.set(1,1,1),g.updateMatrix(),I.setMatrixAt(C*2+L,g.matrix)}return I.instanceMatrix.needsUpdate=!0,t.add(I),t}function vn(s,e,o,t){const n=new Q;n.position.set(s.x,0,s.z);const i=new k(new V(3.55,3.95,s.height*.62,8),e);i.position.y=s.height*.31,i.castShadow=!0,i.receiveShadow=!0,n.add(i);const r=new k(new V(3.38,3.45,s.height*.38,8),t);r.position.y=s.height*.81,r.castShadow=!0,n.add(r);const a=new k(new V(4.15,3.85,.38,16),o);a.position.y=s.height+.19,a.castShadow=!0,a.receiveShadow=!0,n.add(a);const l=new k(new ge(2.65,3.1,32),new X({color:1096065,side:ae}));l.rotation.x=-Math.PI/2,l.position.y=s.height+.42,n.add(l);const h=new k(new ge(1.1,1.4,24),new X({color:3718648,side:ae}));return h.rotation.x=-Math.PI/2,h.position.y=s.height+.43,n.add(h),n}function fe(s){const e=s.map(t=>{const n=t.index?t.toNonIndexed():t.clone();if(n.getAttribute("normal")||n.computeVertexNormals(),!n.getAttribute("uv")){const i=n.getAttribute("position").count;n.setAttribute("uv",new Xe(new Float32Array(i*2),2))}return n}),o=go(e,!1);for(const t of s)t.dispose();for(const t of e)t.dispose();if(!o)throw new Error("Failed to merge procedural parts");return o}function wn(s,e,o,t,n){const i=new Q;i.scale.setScalar(1.36);const r=[],a=new B(1.18,.24,2.75);a.translate(0,.28,0),r.push(a);for(const[b,S]of[[-.6,.82],[.6,.82],[-.6,-.84],[.6,-.84]]){const I=new V(.22,.22,.18,10);I.rotateZ(Math.PI/2),I.translate(b,.22,S),r.push(I)}const l=new k(fe(r),t);l.castShadow=!0,i.add(l);const h=new k(new B(1.24,.94,1.88),e);h.position.set(0,.88,-.36),h.castShadow=!0,h.receiveShadow=!0,h.userData={unitKind:"VAN",unitId:s.vehicleId},i.add(h);const c=new B(1.14,.72,.82);c.translate(0,.76,.96);const d=new B(.86,.26,.56);d.translate(0,1.44,.24);const u=new k(fe([c,d]),o);u.castShadow=!0,i.add(u);const m=new B(.22,.12,.08);m.translate(-.36,.52,1.38);const f=new B(.22,.12,.08);f.translate(.36,.52,1.38),i.add(new k(fe([m,f]),n));const p=new X({color:new T(s.color)}),w=new k(new V(.18,.22,.16,8),p);w.position.set(0,1.62,.24),i.add(w);const v=Ze({mode:"fresnel-barrier",primaryColorHex:s.coldChainClass==="FROZEN"?"#22d3ee":"#38bdf8",accentColorHex:"#ef4444",opacity:.42,additive:!0}),y=new k(new Ye(1.75,12,8),v);return y.position.set(0,.85,-.15),y.scale.set(.95,.72,1.35),y.visible=!1,i.add(y),{vehicleId:s.vehicleId,root:i,strobeMat:p,thermalAura:y,thermalAuraMat:v,hitMesh:h,lastPos:new H,lastHeading:0}}function gn(s,e,o,t){const n=new Q;n.scale.setScalar(1.48);const i=new T(s.color),r=[[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]],a=[],l=new V(.46,.56,.34,8);l.scale(1.1,1,1.35),a.push(l);for(const[I,C]of r){const z=new V(.055,.065,1.42,6);z.rotateZ(Math.PI/2),z.rotateY(I*C>0?-Math.PI/4:Math.PI/4),z.translate(I*.5,.05,C*.5),a.push(z)}const h=new k(fe(a),e);h.castShadow=!0,h.userData={unitKind:"DRONE",unitId:s.droneId},n.add(h);const c=[];for(const[I,C]of r){const z=new bo(.48,.055,6,12);z.rotateX(Math.PI/2),z.translate(I,.14,C),c.push(z)}const d=new _({color:988970,emissive:i,emissiveIntensity:.52,metalness:.72,roughness:.25});n.add(new k(fe(c),d));const u=new k(new B(.66,.42,.86),o);u.position.set(0,-.36,0),n.add(u);const m=new B(.82,.03,.12),f=new X({color:14870768}),p=new O(m,f,4);r.forEach(([I,C],z)=>{g.position.set(I,.18,C),g.rotation.set(0,z*.7,0),g.scale.set(1,1,1),g.updateMatrix(),p.setMatrixAt(z,g.matrix)}),p.instanceMatrix.needsUpdate=!0,n.add(p),t.add(n);const w=new vt().setFromPoints([new H(0,.08,0),new H(0,8,0)]),v=new Vt({color:i,dashSize:.65,gapSize:.45,transparent:!0,opacity:.6}),y=new $e(w,v);y.computeLineDistances(),t.add(y);const b=new X({color:i,transparent:!0,opacity:.65,side:ae}),S=new k(new ge(.68,1.04,16),b);return S.rotation.x=-Math.PI/2,S.position.y=.09,t.add(S),{droneId:s.droneId,root:n,rotorInstanced:p,rotorOffsets:r,rotorAngle:0,dropLine:y,dropLineMat:v,groundRing:S,groundRingMat:b,hitMesh:h,lastPos:new H,lastHeading:0,lastAltM:s.peakAltitudeM}}class Mn{runtime;scene;camera;pmrem;sunLight;moonLight;hemiLight;fog;skyMat;riverMat;parallaxMats=[];corridorVolMats=[];nfzMat;terrainMat;riverCurve;bargeMeshes=[];rainInstanced;rainSeeds=[];trafficInstanced;trafficAgents=[];routesGroup=new Q;stopsGroup=new Q;hazardsGroup=new Q;droneArcsGroup=new Q;geofenceGroup=new Q;vanBundles=[];droneBundles=[];floodBundles=[];hitMeshes=[];calloutManager=new on;twinState;weatherPreset="MONSOON_SQUALL";shiftProgressPct=15;cameraMode="ISOMETRIC";followedUnit={kind:"DRONE",id:"DRN-01"};overlays={cvrpRoutes:!0,floodInundation:!0,thermalDrift:!1,droneGeofences:!0};reeferFaultActive=!1;running=!0;speedMultiplier=1;hoveredId=null;selectedId=null;simClock=12.5;hudSyncAccum=0;yaw=.56;pitch=.62;distance=82;orbitTarget=new H(5,3,0);isPointerDown=!1;didDrag=!1;downX=0;downY=0;startYaw=.56;startPitch=.62;callbacks;constructor(e,o,t){this.twinState=o,this.callbacks=t,this.scene=new Tt;const n=e.getBoundingClientRect(),i=Math.max(320,n.width||960),r=Math.max(240,n.height||640);this.camera=new Bt(44,i/r,.5,420),this.runtime=new en({container:e,scene:this.scene,camera:this.camera,hasRaycast:!0,enablePostBloomOnHighGpu:!0,bloomOptions:{strength:.24,radius:.42,threshold:1.08},preserveDrawingBuffer:!1});const a=this.runtime.registry;this.pmrem=new ko(this.runtime.renderer,"summer"),a.track(this.pmrem),this.fog=new Ht("#3c5a7d",.0031),this.scene.fog=this.fog,this.hemiLight=new fo("#4f7cb0","#1a2333",.86),this.scene.add(this.hemiLight),this.sunLight=new xt("#8ec5f0",1.85),this.sunLight.position.set(-68,56,-52),this.sunLight.castShadow=!0;const l=this.runtime.tierProfile.shadowMapSize;this.sunLight.shadow.mapSize.set(l,l),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=220,this.sunLight.shadow.camera.left=-56,this.sunLight.shadow.camera.right=56,this.sunLight.shadow.camera.top=56,this.sunLight.shadow.camera.bottom=-56,this.sunLight.shadow.bias=-6e-4,this.scene.add(this.sunLight),this.moonLight=new xt("#7dd3fc",.78),this.moonLight.position.set(58,48,54),this.scene.add(this.moonLight),this.skyMat=Uo(.84),a.track(this.skyMat);const h=a.track(new Ye(270,20,14)),c=new k(h,this.skyMat);c.frustumCulled=!1,this.scene.add(c);const d=an(o.nodes,o.edges,a,512),u=a.track(rn(d,112));this.terrainMat=a.track(new _({map:d.textures.map,normalMap:d.textures.normalMap,normalScale:new j(.85,.85),roughnessMap:d.textures.roughnessMap,roughness:.74,metalness:.16}));const m=new k(u,this.terrainMat);m.receiveShadow=!0,this.scene.add(m);const f=a.track(new Ee(660,660));f.rotateX(-Math.PI/2);const p=a.track(new _({color:727340,roughness:.76,metalness:.12})),w=new k(f,p);w.position.y=-.32,this.scene.add(w);const v=To({size:256,repeatX:2,repeatY:2,registry:a}),y=Go({preset:"brushed-titanium",size:256,registry:a}),b=Ho({size:256,repeatX:2,repeatY:2,registry:a}),S=Fo({pattern:"twill",size:256,registry:a}),I=a.track(new _({map:v.map,normalMap:v.normalMap,roughnessMap:v.roughnessMap,color:9741240,roughness:.76,metalness:.12})),C=a.track(new _({map:y.map,normalMap:y.normalMap,roughnessMap:y.roughnessMap,metalnessMap:y.metalnessMap,roughness:.34,metalness:.86})),z=a.track(new _({map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,color:9082278,roughness:.62,metalness:.1})),L=a.track(new _({map:S.map,normalMap:S.normalMap,roughnessMap:S.roughnessMap,metalnessMap:S.metalnessMap,roughness:.32,metalness:.52}));this.riverMat=Wo({waveScale:.34,waveSpeed:1.25,shorelineZ:0,shorelineWidth:2.2,reflectors:[{x:15.5,z:-11.5,width:4.5,heightWeight:2.4,colorHex:"#ffba6b"},{x:-4.2,z:5.5,width:3.8,heightWeight:1.9,colorHex:"#60c4ff"},{x:19.5,z:6.5,width:4.2,heightWeight:2,colorHex:"#2dd4bf"},{x:8.8,z:0,width:6.5,heightWeight:1.35,colorHex:"#f5b041"},{x:19.2,z:-21.5,width:4.6,heightWeight:1.1,colorHex:"#10b981"},{x:-12,z:-10,width:5,heightWeight:1.2,colorHex:"#f4a261"}]}),a.track(this.riverMat);const{geometry:F,curve:W}=un(o.riverPoints,72,4,3.7);this.riverCurve=W,a.track(F);const J=new k(F,this.riverMat);this.scene.add(J);const He=a.track(new _({color:1976635,roughness:.55,metalness:.4})),xe=a.track(new _({color:1013358,roughness:.48,metalness:.35})),le=a.track(new _({color:11817737,roughness:.5,metalness:.3}));for(let M=0;M<2;M++){const D=new Q,R=new B(1.15,.36,3.1);R.translate(0,.08,0);const P=new Mt(.62,.9,4);P.rotateX(Math.PI/2),P.rotateY(Math.PI/4),P.translate(0,.08,1.95),D.add(new k(fe([R,P]),He));const E=new B(.86,.44,1.1);E.translate(0,.46,.35);const N=new B(.86,.44,.95);N.translate(0,.46,-.78),D.add(new k(fe([E,N]),M===0?xe:le)),this.scene.add(D),this.bargeMeshes.push(D)}const ee=It({gridCols:4,gridRows:10,roomDepth:.65,seed:19,occupancyRatio:.6,mullionWidth:.055,transomWidth:.045,mullionColorHex:"#0d192c"}),he=It({gridCols:2,gridRows:5,roomDepth:.62,seed:73,occupancyRatio:.52,mullionWidth:.06,transomWidth:.05,mullionColorHex:"#0c1626"});a.trackMany([ee,he]),this.parallaxMats.push(ee,he);const te=a.track(new X({color:16498468}));this.scene.add(pn(I,C,te));const Y=new Map(o.nodes.map(M=>[M.id,M])),oe=a.track(new B(1,.3,1.75)),q=o.edges.filter(M=>M.roadClass==="BRIDGE"&&M.name!=="Ba Son Bridge");if(q.length>0){const M=new O(oe,I,q.length);M.castShadow=!0,M.receiveShadow=!0,q.forEach((D,R)=>{const P=Y.get(D.from),E=Y.get(D.to);if(!P||!E)return;const N=Math.hypot(E.x-P.x,E.z-P.z);g.position.set((P.x+E.x)*.5,.85,(P.z+E.z)*.5),g.rotation.set(0,-Math.atan2(E.z-P.z,E.x-P.x),0),g.scale.set(N,1,1),g.updateMatrix(),M.setMatrixAt(R,g.matrix)}),M.instanceMatrix.needsUpdate=!0,this.scene.add(M)}const Z=[],$=[];for(const M of o.buildings)if(M.tier==="LANDMARK")if(M.landmarkKind==="LANDMARK_81")this.scene.add(fn(M,ee,C,I));else if(M.landmarkKind==="BITEXCO")this.scene.add(mn(M,ee,C,I));else if(M.landmarkKind==="VERTIPORT_HUB")this.scene.add(vn(M,I,C,ee));else{const D=new Q;D.position.set(M.x,0,M.z);const R=a.track(At()),P=new k(R,ee);P.scale.set(2.8,M.height,2.8),P.position.set(-1.1,0,-.3),P.castShadow=!0,P.receiveShadow=!0;const E=new k(R,ee);E.scale.set(2.3,M.height*.72,2.5),E.position.set(1.5,0,.4),E.castShadow=!0,E.receiveShadow=!0;const N=new k(a.track(new B(6,1.5,4.2)),z);N.position.set(.2,.75,.05),D.add(P,E,N),this.scene.add(D)}else M.tier==="HIGHRISE"||M.tier==="MIDRISE"?Z.push(M):$.push(M);const me=a.track(At());if(Z.length>0){const M=new O(me,he,Z.length);M.castShadow=!0,M.receiveShadow=!0;const D=a.track(new B(.45,.55,.45)),R=new O(D,C,Z.length);Z.forEach((P,E)=>{g.position.set(P.x,0,P.z),g.rotation.set(0,0,0),g.scale.set(P.width,P.height,P.depth),g.updateMatrix(),M.setMatrixAt(E,g.matrix),g.position.set(P.x+P.width*.14,P.height+.27,P.z-P.depth*.12),g.scale.set(P.width*.45,1,P.depth*.42),g.updateMatrix(),R.setMatrixAt(E,g.matrix)}),M.instanceMatrix.needsUpdate=!0,R.instanceMatrix.needsUpdate=!0,this.scene.add(M,R)}if($.length>0){const M=a.track(new B(1,1,1)),D=new O(M,z,$.length);D.castShadow=!0,D.receiveShadow=!0,$.forEach((R,P)=>{g.position.set(R.x,R.height*.5,R.z),g.rotation.set(0,0,0),g.scale.set(R.width,R.height,R.depth),g.updateMatrix(),D.setMatrixAt(P,g.matrix)}),D.instanceMatrix.needsUpdate=!0,this.scene.add(D)}const G=[];for(let M=4;M<96;M+=4){const D=M/100,R=W.getPoint(D),P=W.getTangent(D).normalize(),E=-P.z,N=P.x,ne=M%8===0?1:-1,ve=R.x+E*4.9*ne,se=R.z+N*4.9*ne;Math.abs(ve)<42&&Math.abs(se)<42&&Math.abs(se)>2.8&&G.push([ve,se])}if(G.length>0){const M=a.track(new V(.08,.16,2.3,7)),D=a.track(new _({color:3878694,roughness:.85})),R=a.track(new Mt(.95,.58,6)),P=a.track(new _({color:1394484,roughness:.72,metalness:.05})),E=new O(M,D,G.length),N=new O(R,P,G.length*2);G.forEach(([ne,ve],se)=>{const Pe=(se%5-2)*.05;g.position.set(ne,1.15,ve),g.rotation.set(Pe,se*1.1,Pe*.8),g.scale.set(1,.9+se%3*.14,1),g.updateMatrix(),E.setMatrixAt(se,g.matrix),g.position.set(ne+Pe*1.1,2.35,ve+Pe*.8),g.rotation.set(0,se*.9,0),g.scale.set(1.15,.85,1.15),g.updateMatrix(),N.setMatrixAt(se*2,g.matrix),g.position.set(ne+Pe*1.1,2.68,ve+Pe*.8),g.rotation.set(0,se*.9+.5,0),g.scale.set(.75,.95,.75),g.updateMatrix(),N.setMatrixAt(se*2+1,g.matrix)}),E.instanceMatrix.needsUpdate=!0,N.instanceMatrix.needsUpdate=!0,this.scene.add(E,N)}const A=[];for(const M of o.edges){if(M.roadClass!=="EXPRESSWAY")continue;const D=Y.get(M.from),R=Y.get(M.to);!D||!R||(A.push([(D.x+R.x)*.5,(D.z+R.z)*.5]),this.trafficAgents.push({ax:D.x,az:D.z,bx:R.x,bz:R.z,offset:this.trafficAgents.length*.19%1,speed:.18+this.trafficAgents.length%4*.04,laneOffset:.42,isTail:!1},{ax:R.x,az:R.z,bx:D.x,bz:D.z,offset:(this.trafficAgents.length*.37+.4)%1,speed:.16+this.trafficAgents.length%3*.05,laneOffset:.42,isTail:!0}))}const de=A.slice(0,44);if(de.length>0){const M=a.track(new V(.04,.06,2.2,5)),D=a.track(new po(.14,0)),R=new O(M,C,de.length),P=new O(D,te,de.length);de.forEach(([E,N],ne)=>{g.position.set(E+1.4,1.1,N+1.4),g.rotation.set(0,0,0),g.scale.set(1,1,1),g.updateMatrix(),R.setMatrixAt(ne,g.matrix),g.position.set(E+1.4,2.24,N+1.4),g.updateMatrix(),P.setMatrixAt(ne,g.matrix)}),R.instanceMatrix.needsUpdate=!0,P.instanceMatrix.needsUpdate=!0,this.scene.add(R,P)}const Me=this.trafficAgents.slice(0,42);this.trafficAgents.length=0,this.trafficAgents.push(...Me);const pe=a.track(new B(.28,.12,1.35)),De=a.track(new X({color:16777215}));this.trafficInstanced=new O(pe,De,Math.max(1,this.trafficAgents.length));const Ie=new T(16498468),qe=new T(16347926);this.trafficAgents.forEach((M,D)=>{this.trafficInstanced.setColorAt(D,M.isTail?qe:Ie)}),this.trafficInstanced.instanceColor&&(this.trafficInstanced.instanceColor.needsUpdate=!0),this.scene.add(this.trafficInstanced);const Ne=110,Qe=a.track(new Ee(.05,1.75)),Je=a.track(new X({color:12575743,transparent:!0,opacity:.24,depthWrite:!1,side:ae}));this.rainInstanced=new O(Qe,Je,Ne);for(let M=0;M<Ne;M++){const D=M*73.13%92-46,R=M*41.79%92-46,P=M*17.3%36;this.rainSeeds.push({x:D,y:P,z:R,speed:22+M%7*2.8,len:.8+M%4*.25})}this.scene.add(this.rainInstanced),this.nfzMat=Ze({mode:"fresnel-barrier",primaryColorHex:"#f59e0b",accentColorHex:"#fbbf24",opacity:.32,additive:!0}),a.track(this.nfzMat);for(const M of o.noFlyZones){const D=new k(a.track(new V(M.radiusUnits,M.radiusUnits,10.5,32,1,!0)),this.nfzMat);D.position.set(M.x,5.25,M.z),this.geofenceGroup.add(D);const R=new k(a.track(new ge(M.radiusUnits-.35,M.radiusUnits,48)),a.track(new X({color:16096779,side:ae,transparent:!0,opacity:.65})));R.rotation.x=-Math.PI/2,R.position.set(M.x,.08,M.z),this.geofenceGroup.add(R)}this.scene.add(this.geofenceGroup),this.scene.add(this.routesGroup,this.stopsGroup,this.hazardsGroup,this.droneArcsGroup);const et=a.track(new _({map:y.map,normalMap:y.normalMap,roughnessMap:y.roughnessMap,color:15266296,roughness:.28,metalness:.36})),tt=a.track(new _({color:1976635,roughness:.32,metalness:.62})),ot=a.track(new _({color:988970,roughness:.78,metalness:.2})),nt=a.track(new X({color:16708551})),st=a.track(new _({color:14742270,roughness:.24,metalness:.3}));for(const M of o.vans){const D=wn(M,et,tt,ot,nt);this.scene.add(D.root),this.vanBundles.push(D),this.hitMeshes.push(D.hitMesh)}for(const M of o.drones){const D=gn(M,L,st,this.scene);this.droneBundles.push(D),this.hitMeshes.push(D.hitMesh)}this.rebuildDynamicLayers(o),this.applyAtmosphere(0),this.camera.position.set(42,46,56),this.camera.lookAt(ut),this.attachPointerListeners(),this.runtime.start((M,D)=>this.onFrame(M,D)),this.runtime.renderSingleFrame(.016)}updateTwinState(e){this.twinState=e,this.rebuildDynamicLayers(e),this.runtime.invalidateShadows()}setWeatherPreset(e){this.weatherPreset=e,this.applyAtmosphere(this.simClock),this.runtime.invalidateShadows()}setShiftProgressPct(e){this.shiftProgressPct=Math.max(0,Math.min(100,e)),this.applyAtmosphere(this.simClock)}setCameraMode(e){this.cameraMode=e,this.selectedId=e==="ISOMETRIC"?null:this.followedUnit.id}setFollowedUnit(e,o){this.followedUnit={kind:e,id:o},this.cameraMode!=="ISOMETRIC"&&(this.selectedId=o)}setOverlays(e){this.overlays=e,this.routesGroup.visible=e.cvrpRoutes,this.hazardsGroup.visible=e.floodInundation,this.geofenceGroup.visible=e.droneGeofences;for(const o of this.vanBundles)o.thermalAura.visible=e.thermalDrift||this.reeferFaultActive}setReeferFaultActive(e){this.reeferFaultActive=e;for(const o of this.vanBundles){const t=e&&o.vehicleId==="VEH-F01";o.thermalAura.visible=this.overlays.thermalDrift||t,o.thermalAuraMat.uniforms.uPrimaryColor.value.set(t?"#ef4444":"#22d3ee"),t&&o.strobeMat.color.set("#ef4444")}}setSimulationMotion(e,o){this.running=e,this.speedMultiplier=o}resetCamera(){this.yaw=.56,this.pitch=.62,this.distance=82,this.orbitTarget.set(5,3,0),this.cameraMode="ISOMETRIC"}applyAtmosphere(e){const o=rt(this.weatherPreset,this.shiftProgressPct),t=o.atmosphere;this.pmrem.applyToScene(this.scene,this.runtime.renderer,t.hours,t.season,{sunLight:this.sunLight,moonLight:this.moonLight,hemiLight:this.hemiLight,fog:this.fog,sunDistance:120}),this.sunLight.color.set(t.sunColorHex),this.sunLight.intensity=t.sunIntensity,this.moonLight.color.set(t.moonColorHex),this.moonLight.intensity=t.moonIntensity,this.hemiLight.color.set(t.ambientSkyHex),this.hemiLight.groundColor.set(t.ambientGroundHex),this.hemiLight.intensity=t.hemiIntensity,this.fog.color.set(t.fogColorHex),this.fog.density=t.fogDensity,this.scene.environmentIntensity=t.envIntensity,this.runtime.renderer.toneMappingExposure=t.exposure,this.skyMat.uniforms.uCloudCoverage.value=o.cloudCoverage,Dt(this.skyMat,t,e),zt(this.riverMat,t,e,Re);for(const i of this.parallaxMats)_o(i,t);this.terrainMat.roughness=.92-o.asphaltWetness*.34;const n=this.rainInstanced.material;n.opacity=o.rainIntensity*.28,this.rainInstanced.visible=o.rainIntensity>.1;for(const i of this.floodBundles)i.waterMat&&(i.waterMat.uniforms.uTime.value=e,i.waterMat.uniforms.uDeepColor.value.set(t.waterDeepHex),i.waterMat.uniforms.uHorizonColor.value.set(t.horizonColorHex))}rebuildDynamicLayers(e){for(;this.routesGroup.children.length>0;){const t=this.routesGroup.children[0];this.routesGroup.remove(t),_e(t)}for(;this.stopsGroup.children.length>0;){const t=this.stopsGroup.children[0];this.stopsGroup.remove(t),_e(t)}for(;this.hazardsGroup.children.length>0;){const t=this.hazardsGroup.children[0];this.hazardsGroup.remove(t),_e(t)}for(;this.droneArcsGroup.children.length>0;){const t=this.droneArcsGroup.children[0];this.droneArcsGroup.remove(t),_e(t)}this.corridorVolMats.length=0,this.floodBundles=[];const o=rt(this.weatherPreset,this.shiftProgressPct).atmosphere;for(const t of e.vans){if(t.waypointsXZ.length>=2){const i=t.waypointsXZ.map(h=>new H(h.x,.26,h.z)),r=new Ot(i,!1,"catmullrom",.12),a=new bt(r,Math.max(16,i.length*5),t.isRerouted?.28:.2,5,!1),l=new X({color:t.isRerouted?1096065:new T(t.color).getHex(),transparent:!0,opacity:t.isRerouted?.92:.78});this.routesGroup.add(new k(a,l))}if(t.isRerouted&&t.baselineWaypointsXZ.length>=2){const i=t.baselineWaypointsXZ.map(a=>new H(a.x,.18,a.z)),r=new $e(new vt().setFromPoints(i),new Vt({color:15680580,dashSize:.9,gapSize:.6,transparent:!0,opacity:.72}));r.computeLineDistances(),this.routesGroup.add(r)}const n=this.vanBundles.find(i=>i.vehicleId===t.vehicleId);if(n){const i=this.reeferFaultActive&&t.vehicleId==="VEH-F01";n.strobeMat.color.set(i?"#ef4444":t.isRerouted?"#f59e0b":t.color)}}if(e.stops.length>0){const t=new V(.18,.34,1,6),n=new _({color:16777215,emissive:959977,emissiveIntensity:.35,roughness:.3,metalness:.35}),i=new O(t,n,e.stops.length),r=new ge(.58,1,14);r.rotateX(-Math.PI/2);const a=new X({color:16777215,side:ae,transparent:!0,opacity:.8}),l=new O(r,a,e.stops.length),h=this.runtime.scratch.colorA;e.stops.forEach((c,d)=>{const u=c.isCustom?1096065:c.coldChainClass==="FROZEN"?2282478:3718648,m=c.isCustom?3.8:1.7;g.position.set(c.x,m*.5,c.z),g.rotation.set(0,0,0),g.scale.set(1,m,1),g.updateMatrix(),i.setMatrixAt(d,g.matrix),h.setHex(u),i.setColorAt(d,h);const f=c.isCustom?1.45:1;g.position.set(c.x,.09,c.z),g.scale.set(f,1,f),g.updateMatrix(),l.setMatrixAt(d,g.matrix),l.setColorAt(d,h)}),i.instanceMatrix.needsUpdate=!0,l.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),l.instanceColor&&(l.instanceColor.needsUpdate=!0),this.stopsGroup.add(i,l)}for(const t of e.hazards){const n=t.kind==="FLOOD_ZONE",i=new Q;i.position.set(t.x,0,t.z);let r;if(n){r=dn(),r.uniforms.uTime.value=this.simClock,r.uniforms.uDeepColor.value.set(o.waterDeepHex),r.uniforms.uHorizonColor.value.set(o.horizonColorHex);const c=new Ee(t.radiusUnits*2,t.radiusUnits*2);c.rotateX(-Math.PI/2);const d=new k(c,r);d.position.y=.11,i.add(d)}const a=Ze({mode:"fresnel-barrier",primaryColorHex:n?"#0ea5e9":"#f59e0b",accentColorHex:n?"#ef4444":"#fde047",opacity:n?.42:.44,additive:!0}),l=new k(new V(t.radiusUnits,t.radiusUnits*1.02,n?1.35:1.9,20,1,!0),a);l.position.y=n?.72:.96,i.add(l);const h=new k(new ge(t.radiusUnits*.88,t.radiusUnits,24),new X({color:n?16281969:16498468,transparent:!0,opacity:.82,side:ae,depthWrite:!1}));h.rotation.x=-Math.PI/2,h.position.y=.14,i.add(h),this.hazardsGroup.add(i),this.floodBundles.push({hazardId:t.id,kind:t.kind,root:i,ringMesh:h,barrierMat:a,waterMat:r})}if(e.drones.length>0){const t=new ge(1.02,1.56,18);t.rotateX(-Math.PI/2);const n=new X({color:16777215,transparent:!0,opacity:.82,side:ae}),i=new O(t,n,e.drones.length),r=this.runtime.scratch.colorA;e.drones.forEach((a,l)=>{const[h,c,d,u]=a.controlPoints3D,m=new vo(new H(h.x,h.y,h.z),new H(c.x,c.y,c.z),new H(d.x,d.y,d.z),new H(u.x,u.y,u.z)),f=a.status==="FLOOD_AIR_BYPASS",p=f?"#059669":"#0284c7",w=f?"#34d399":"#38bdf8",v=Ze({mode:"streamline-ribbon",primaryColorHex:p,accentColorHex:w,opacity:f?.78:.64,additive:!1});this.corridorVolMats.push(v);const y=new k(new bt(m,28,f?.21:.16,6,!1),v);this.droneArcsGroup.add(y),g.position.set(a.destination.x,.12,a.destination.z),g.rotation.set(0,0,0),g.scale.set(1,1,1),g.updateMatrix(),i.setMatrixAt(l,g.matrix),r.set(w),i.setColorAt(l,r);const b=this.droneBundles.find(S=>S.droneId===a.droneId);b&&(b.dropLineMat.color.set(w),b.groundRingMat.color.set(w))}),i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),this.droneArcsGroup.add(i)}this.routesGroup.visible=this.overlays.cvrpRoutes,this.hazardsGroup.visible=this.overlays.floodInundation,this.geofenceGroup.visible=this.overlays.droneGeofences}onFrame(e,o){const t=this.runtime.scratch;this.running&&(this.simClock+=e*(.62+this.speedMultiplier*.24));const n=this.twinState;for(let c=0;c<this.bargeMeshes.length;c++){const d=(this.simClock*.018+c*.48)%.88+.06;this.riverCurve.getPoint(d,t.vec3A),this.riverCurve.getTangent(d,t.vec3B).normalize();const u=Math.atan2(t.vec3B.x,t.vec3B.z);this.bargeMeshes[c].position.set(t.vec3A.x,-.18,t.vec3A.z),this.bargeMeshes[c].rotation.y=u,Re[c][0]=t.vec3A.x,Re[c][1]=t.vec3A.z,Re[c][2]=Math.atan2(t.vec3B.z,t.vec3B.x),Re[c][3]=.92}const r=rt(this.weatherPreset,this.shiftProgressPct).atmosphere;Dt(this.skyMat,r,o),zt(this.riverMat,r,o,Re),Ue(this.nfzMat,o,{pulseRadius:o*2.5%12});for(let c=0;c<this.corridorVolMats.length;c++)Ue(this.corridorVolMats[c],o);for(let c=0;c<this.floodBundles.length;c++){const d=this.floodBundles[c];Ue(d.barrierMat,o,{pulseRadius:(o*2.2+c*2.1)%8.5}),d.waterMat&&(d.waterMat.uniforms.uTime.value=o);const u=(o*.55+c*.31)%1,m=.7+u*.42;d.ringMesh.scale.set(m,m,1),d.ringMesh.material.opacity=(1-u)*.85}for(let c=0;c<this.trafficAgents.length;c++){const d=this.trafficAgents[c],u=(d.offset+this.simClock*d.speed)%1,m=d.bx-d.ax,f=d.bz-d.az,p=Math.hypot(m,f)||1,w=-f/p*d.laneOffset,v=m/p*d.laneOffset;g.position.set(d.ax+m*u+w,.14,d.az+f*u+v),g.rotation.set(0,Math.atan2(m,f),0),g.scale.set(1,1,1),g.updateMatrix(),this.trafficInstanced.setMatrixAt(c,g.matrix)}if(this.trafficInstanced.instanceMatrix.needsUpdate=!0,this.rainInstanced.visible){for(let c=0;c<this.rainSeeds.length;c++){const d=this.rainSeeds[c];let u=(d.y-o*d.speed)%36;u<0&&(u+=36);const m=(36-u)*.14;g.position.set(d.x+m,u,d.z+m*.4),g.rotation.set(.06,0,-.14),g.scale.set(1,d.len,1),g.updateMatrix(),this.rainInstanced.setMatrixAt(c,g.matrix)}this.rainInstanced.instanceMatrix.needsUpdate=!0}const a=this.shiftProgressPct*.008;for(let c=0;c<n.vans.length;c++){const d=n.vans[c],u=this.vanBundles[c];if(!u||d.waypointsXZ.length<2)continue;const m=d.speedKmh/44*.017,f=(d.progressOffset+a+this.simClock*m)%1,p=So(d.waypointsXZ,f);u.root.position.set(p.x,.08,p.z),u.root.rotation.y=p.headingRad,u.lastPos.set(p.x,.08,p.z),u.lastHeading=p.headingRad,u.thermalAura.visible&&Ue(u.thermalAuraMat,o,{pulseRadius:o*1.6%2.2})}for(let c=0;c<n.drones.length;c++){const d=n.drones[c],u=this.droneBundles[c];if(!u||d.sampledArc3D.length<2)continue;const m=d.phaseOffset*Math.PI*2+this.simClock*.34,f=.22+.58*(.5-.5*Math.cos(m)),p=Math.sin(m)>=0,w=Co(d.sampledArc3D,f),v=p?w.headingRad:w.headingRad+Math.PI;u.root.position.set(w.x,w.y,w.z),u.root.rotation.y=v,u.root.rotation.x=.14,u.lastPos.set(w.x,w.y,w.z),u.lastHeading=v,u.lastAltM=w.altitudeM,u.rotorAngle+=e*32;for(let b=0;b<u.rotorOffsets.length;b++){const[S,I]=u.rotorOffsets[b];g.position.set(S,.18,I),g.rotation.set(0,b%2===0?u.rotorAngle:-u.rotorAngle,0),g.scale.set(1,1,1),g.updateMatrix(),u.rotorInstanced.setMatrixAt(b,g.matrix)}u.rotorInstanced.instanceMatrix.needsUpdate=!0;const y=u.dropLine.geometry.attributes.position;y.setXYZ(0,w.x,.08,w.z),y.setXYZ(1,w.x,w.y-.52,w.z),y.needsUpdate=!0,u.dropLine.computeLineDistances(),u.groundRing.position.set(w.x,.09,w.z)}let l=86,h=142;if(this.cameraMode==="DRONE_FOLLOW"){const c=this.droneBundles.find(d=>this.followedUnit.kind==="DRONE"&&d.droneId===this.followedUnit.id)??this.droneBundles[0];if(c){const d=-Math.sin(c.lastHeading)*19,u=-Math.cos(c.lastHeading)*19,m=Math.cos(c.lastHeading)*11.2,f=-Math.sin(c.lastHeading)*11.2;Ge.set(c.lastPos.x+d+m,c.lastPos.y+9.5,c.lastPos.z+u+f),Fe.set(c.lastPos.x+Math.sin(c.lastHeading)*4.5,c.lastPos.y-3.6,c.lastPos.z+Math.cos(c.lastHeading)*4.5),l=c.lastAltM,h=Math.round((c.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="STREET_CHASE"){const c=this.vanBundles.find(d=>this.followedUnit.kind==="VAN"&&d.vehicleId===this.followedUnit.id)??this.vanBundles[0];if(c){const d=-Math.sin(c.lastHeading)*11.5,u=-Math.cos(c.lastHeading)*11.5,m=Math.cos(c.lastHeading)*4.8,f=-Math.sin(c.lastHeading)*4.8;Ge.set(c.lastPos.x+d+m,7.2,c.lastPos.z+u+f),Fe.set(c.lastPos.x+Math.sin(c.lastHeading)*5,1.4,c.lastPos.z+Math.cos(c.lastHeading)*5),h=Math.round((c.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="GIS_SYNC")Ge.set(4,102,22),Fe.set(4,0,2);else{const c=this.distance*Math.cos(this.pitch),d=this.distance*Math.sin(this.pitch);Ge.set(this.orbitTarget.x+Math.sin(this.yaw)*c,d,this.orbitTarget.z+Math.cos(this.yaw)*c),Fe.copy(this.orbitTarget)}if(Rt(this.camera.position,Ge,6.2,e),Rt(ut,Fe,6.2,e),this.camera.lookAt(ut),this.hudSyncAccum+=e,this.hudSyncAccum>=.35){this.hudSyncAccum=0;const c=window.__TVT_STAGE_METRICS__,d=c?Math.round(c.fpsRolling):60,u=d>0?1e3/d:16.7,m=[];for(const w of this.vanBundles){const v=n.vans.find(y=>y.vehicleId===w.vehicleId);v&&m.push({id:v.vehicleId,worldPos:[w.lastPos.x,w.lastPos.y+2.5,w.lastPos.z],title:v.plate,subtitle:`${v.currentTempC.toFixed(1)}°C · ${v.speedKmh} km/h`,badge:v.isRerouted?"A* DETOUR":v.coldChainClass})}for(const w of this.droneBundles){const v=n.drones.find(y=>y.droneId===w.droneId);v&&m.push({id:v.droneId,worldPos:[w.lastPos.x,w.lastPos.y+1.8,w.lastPos.z],title:`${v.droneId} · ${v.callsign}`,subtitle:`ALT ${w.lastAltM.toFixed(0)}m · ${v.coldBoxTempC.toFixed(1)}°C`,badge:v.status==="FLOOD_AIR_BYPASS"?"AIR-BYPASS":"EXPRESS"})}const f=this.runtime.container.getBoundingClientRect(),p=this.calloutManager.projectVisiblePins(m,{hoveredId:this.hoveredId,selectedId:this.selectedId,maxCompared:0},this.camera,Math.max(320,f.width),Math.max(240,f.height));this.callbacks.onTelemetryTick({fps:d,frameTimeMs:u,altitudeM:Number($o(l,l,1,e).toFixed(1)),headingDeg:h,calloutPins:p})}}handlePointerDown=e=>{e.button===0&&(this.isPointerDown=!0,this.didDrag=!1,this.downX=e.clientX,this.downY=e.clientY,this.startYaw=this.yaw,this.startPitch=this.pitch)};lastHoverRaycastMs=0;handlePointerMove=e=>{if(this.isPointerDown){const a=e.clientX-this.downX,l=e.clientY-this.downY;Math.hypot(a,l)>5&&(this.didDrag=!0,this.cameraMode==="ISOMETRIC"&&(this.yaw=this.startYaw-a*.006,this.pitch=Math.max(.26,Math.min(1.18,this.startPitch+l*.005))));return}const o=performance.now();if(o-this.lastHoverRaycastMs<45)return;this.lastHoverRaycastMs=o;const n=this.runtime.renderer.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0||e.clientX<n.left||e.clientX>n.right||e.clientY<n.top||e.clientY>n.bottom)return;Ve.set((e.clientX-n.left)/n.width*2-1,-((e.clientY-n.top)/n.height)*2+1),this.runtime.scratch.raycaster.setFromCamera(Ve,this.camera);const i=this.runtime.scratch.raycaster.intersectObjects(this.hitMeshes,!1),r=i.length>0?i[0].object.userData.unitId??null:null;r!==this.hoveredId&&(this.hoveredId=r,this.callbacks.onHoverChanged(r))};handlePointerUp=e=>{const o=this.didDrag,t=this.isPointerDown;if(this.isPointerDown=!1,!t||o)return;const i=this.runtime.renderer.domElement.getBoundingClientRect();if(i.width<=0||i.height<=0||e.clientX<i.left||e.clientX>i.right||e.clientY<i.top||e.clientY>i.bottom)return;Ve.set((e.clientX-i.left)/i.width*2-1,-((e.clientY-i.top)/i.height)*2+1);const r=this.runtime.scratch.raycaster;r.setFromCamera(Ve,this.camera);const a=r.intersectObjects(this.hitMeshes,!1);if(a.length>0){const l=a[0].object.userData;if(l.unitKind&&l.unitId){this.selectedId=l.unitId,this.callbacks.onUnitPicked(l.unitKind,l.unitId);return}}if(r.ray.intersectPlane(cn,ft)){const l=Number(Math.max(-42,Math.min(42,ft.x)).toFixed(2)),h=Number(Math.max(-42,Math.min(42,ft.z)).toFixed(2));this.callbacks.onGroundClicked(l,h)}};handleWheel=e=>{(e.ctrlKey||e.metaKey||e.altKey)&&(e.preventDefault(),this.distance=Math.max(32,Math.min(126,this.distance+(e.deltaY>0?4.5:-4.5))))};attachPointerListeners(){const e=this.runtime.renderer.domElement;e.addEventListener("pointerdown",this.handlePointerDown),window.addEventListener("pointermove",this.handlePointerMove,{passive:!0}),window.addEventListener("pointerup",this.handlePointerUp),e.addEventListener("wheel",this.handleWheel,{passive:!1})}dispose(){const e=this.runtime.renderer.domElement;e.removeEventListener("pointerdown",this.handlePointerDown),window.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),e.removeEventListener("wheel",this.handleWheel),this.runtime.dispose()}}export{Mn as S};
