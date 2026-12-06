import{j as jt,F as Tt,k as Gt,S as qe,l as ze,h as T,m as Ft,b as A,P as Ee,a as X,D as ae,n as Ye,o as Et,p as Lt,U as Wt,q as wt,L as Nt,r as Bt,s as pt,N as Le,V as H,t as Te,u as $,A as Qt,v as Jt,W as eo,w as to,x as oo,y as no,z as Ut,E as $e,H as so,I as io,J as ao,K as ro,Q as Ot,X as gt,Y as co,Z as lo,_ as ho,$ as uo,a0 as fo,a1 as O,a2 as yt,G as Q,a3 as mo,a4 as xt,M as _,B,f as Mt,a5 as po,C as V,O as vo,R as ge,c as Vt,d as bt,a6 as vt,a7 as _t,e as wo,a8 as go,a9 as Ze,aa as yo,ab as xo,ac as Mo,ad as bo,T as So}from"./vendor-three-C6UWaBm7.js";import{j as Xt,S as at,l as Co,m as zo,s as Do,n as St,t as Io,o as Po,q as Ao,v as ko}from"./engine-core-Bvv71wkt.js";const rt={dawnToNoon:8.5,noonToGolden:15.25,goldenToNight:18.75},Ro={dawn:6,noon:12.5,golden:17.25,night:20.5},Ho={vernal:0,summer:21.5,autumnal:-2,winter:-21.5};function M(n){const e=n.replace("#",""),o=parseInt(e,16);return{r:(o>>16&255)/255,g:(o>>8&255)/255,b:(o&255)/255}}function ue(n){const e=Math.round(ie(n.r)*255),o=Math.round(ie(n.g)*255),t=Math.round(ie(n.b)*255);return`#${e.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${t.toString(16).padStart(2,"0")}`}function ie(n){return n<0?0:n>1?1:n}function Zt(n){const e=ie(n);return e*e*(3-2*e)}function Ae(n,e,o){return n+(e-n)*o}function we(n,e,o){return{r:n.r+(e.r-n.r)*o,g:n.g+(e.g-n.g)*o,b:n.b+(e.b-n.b)*o}}function K(n,e,o){return e===n?o<n?0:1:Zt((o-n)/(e-n))}const be=[{hour:4.5,zenith:M("#070d1c"),midSky:M("#0f1a33"),horizon:M("#1c2a48"),sun:M("#6c84b8"),ambientSky:M("#1a2a4c"),ambientGround:M("#111622"),cloudTint:M("#243352"),waterDeep:M("#06101f"),waterShallow:M("#112238"),sunIntensity:.12,hemiIntensity:.36,envIntensity:.72,exposure:.94,fogDensity:72e-5},{hour:6,zenith:M("#223868"),midSky:M("#676898"),horizon:M("#f0a173"),sun:M("#ffbe88"),ambientSky:M("#95a3cb"),ambientGround:M("#473b36"),cloudTint:M("#f6c3a4"),waterDeep:M("#11263d"),waterShallow:M("#24475e"),sunIntensity:2.15,hemiIntensity:.78,envIntensity:.92,exposure:1.04,fogDensity:58e-5},{hour:8.5,zenith:M("#1f5aa8"),midSky:M("#5d96d6"),horizon:M("#c8dff2"),sun:M("#fff0d6"),ambientSky:M("#a6c9ee"),ambientGround:M("#59564e"),cloudTint:M("#f6f8fc"),waterDeep:M("#0e3252"),waterShallow:M("#1f5c78"),sunIntensity:3.05,hemiIntensity:.96,envIntensity:1.02,exposure:1.06,fogDensity:44e-5},{hour:12.5,zenith:M("#1450a3"),midSky:M("#4c8fd8"),horizon:M("#c9e4f7"),sun:M("#fff9ee"),ambientSky:M("#b8d7f5"),ambientGround:M("#68645a"),cloudTint:M("#ffffff"),waterDeep:M("#0c385a"),waterShallow:M("#1c6985"),sunIntensity:3.55,hemiIntensity:1.08,envIntensity:1.12,exposure:1.05,fogDensity:38e-5},{hour:15.25,zenith:M("#1d5299"),midSky:M("#6491c4"),horizon:M("#e7cfb4"),sun:M("#ffe2b5"),ambientSky:M("#b6c8de"),ambientGround:M("#63584b"),cloudTint:M("#fff0dc"),waterDeep:M("#0e314d"),waterShallow:M("#245a73"),sunIntensity:3.15,hemiIntensity:.96,envIntensity:1.04,exposure:1.08,fogDensity:46e-5},{hour:17.25,zenith:M("#23345e"),midSky:M("#7d566d"),horizon:M("#f39c55"),sun:M("#ffb464"),ambientSky:M("#c49888"),ambientGround:M("#503d32"),cloudTint:M("#ffc184"),waterDeep:M("#10243b"),waterShallow:M("#2b495f"),sunIntensity:2.95,hemiIntensity:.84,envIntensity:.98,exposure:1.12,fogDensity:54e-5},{hour:18.75,zenith:M("#0d1936"),midSky:M("#21315c"),horizon:M("#6f4f5c"),sun:M("#d87b56"),ambientSky:M("#465a8a"),ambientGround:M("#222129"),cloudTint:M("#7d5e72"),waterDeep:M("#091529"),waterShallow:M("#162c47"),sunIntensity:.68,hemiIntensity:.56,envIntensity:.82,exposure:1.04,fogDensity:66e-5},{hour:20.5,zenith:M("#050a18"),midSky:M("#0c1730"),horizon:M("#202f4d"),sun:M("#7b96cc"),ambientSky:M("#263a66"),ambientGround:M("#141720"),cloudTint:M("#223254"),waterDeep:M("#040c1a"),waterShallow:M("#0d1e36"),sunIntensity:.24,hemiIntensity:.44,envIntensity:.72,exposure:.98,fogDensity:74e-5},{hour:24,zenith:M("#050916"),midSky:M("#0a142a"),horizon:M("#192742"),sun:M("#6d88bf"),ambientSky:M("#1f3159"),ambientGround:M("#10131c"),cloudTint:M("#1d2c4a"),waterDeep:M("#040b17"),waterShallow:M("#0b1b30"),sunIntensity:.18,hemiIntensity:.38,envIntensity:.68,exposure:.95,fogDensity:76e-5}];function To(n){return n<rt.dawnToNoon?n<4.75?"night":"dawn":n<rt.noonToGolden?"noon":n<rt.goldenToNight?"golden":"night"}function Ct(n,e="vernal",o=10.77){const t=(n%24+24)%24;let s=be[0],i=be[be.length-1];for(let N=0;N<be.length-1;N++){const ne=be[N],ve=be[N+1];if(t>=ne.hour&&t<=ve.hour){s=ne,i=ve;break}}const r=Math.max(i.hour-s.hour,1e-4),a=t<be[0].hour?0:Zt((t-s.hour)/r),c=Ho[e]*Math.PI/180,h=o*Math.PI/180,m=(t-12.15)*15*Math.PI/180,p=Math.sin(h)*Math.sin(c)+Math.cos(h)*Math.cos(c)*Math.cos(m),l=Math.max(-1,Math.min(1,p)),u=Math.asin(l),d=u*180/Math.PI,f=Math.max(Math.cos(u),1e-4),x=Math.max(-1,Math.min(1,(Math.sin(c)-Math.sin(h)*l)/(Math.cos(h)*f)));let g=Math.acos(x)*180/Math.PI;m>0&&(g=360-g);const v=g*Math.PI/180,y=Math.max(u,-12*Math.PI/180),S=Math.cos(y)*Math.sin(v),I=Math.sin(y),C=-Math.cos(y)*Math.cos(v),z=Math.hypot(S,I,C)||1,L=[S/z,I/z,C/z],F=v+Math.PI*.78,W=34*Math.PI/180,J=Math.cos(W)*Math.sin(F),He=Math.sin(W),xe=-Math.cos(W)*Math.cos(F),le=Math.hypot(J,He,xe)||1,ee=[J/le,He/le,xe/le],he=ie((d+4)/72),te=K(5.2,6.1,t)*(1-K(6.8,8.2,t)),Y=K(15.6,17.2,t)*(1-K(17.7,18.8,t)),oe=ie(Math.max(te,Y)),j=K(4.7,5.4,t)*(1-K(5.7,6.4,t)),Z=K(17.9,18.65,t)*(1-K(19.1,20.1,t)),q=ie(Math.max(j,Z)),me=ie(Math.max(1-K(5.1,6.2,t),K(18,19.6,t))),G=ie(Math.max(1-K(5.8,7.2,t),.18+.82*K(16.2,18.9,t))),R=ie(Math.max(1-K(4.8,5.7,t),K(18.6,20.2,t))),de=ie(Math.max(1-K(5,6.1,t),K(17.6,19.5,t))),Me=we(s.zenith,i.zenith,a),pe=we(s.midSky,i.midSky,a),De=we(s.horizon,i.horizon,a),Ie=we(s.sun,i.sun,a),Qe=we(s.ambientSky,i.ambientSky,a),Ne=we(s.ambientGround,i.ambientGround,a),Je=we(s.cloudTint,i.cloudTint,a),et=we(s.waterDeep,i.waterDeep,a),tt=we(s.waterShallow,i.waterShallow,a),ot=e==="summer"?.03:e==="winter"?-.03:0,nt=Ae(s.envIntensity,i.envIntensity,a)+ot,st=Math.max(.65,Math.min(1.15,nt)),it=Ae(s.sunIntensity,i.sunIntensity,a),b=Ae(.05,.72,me),D=Ae(s.hemiIntensity,i.hemiIntensity,a),k=Ae(s.exposure,i.exposure,a),P=Ae(s.fogDensity,i.fogDensity,a),E=.55+.65*oe+.35*me;return{hours:t,season:e,activeKeyframe:To(t),sunElevationDeg:d,sunAzimuthDeg:g,sunDirection:L,moonDirection:ee,sunAltitudeFactor:he,goldenFactor:oe,blueHourFactor:q,nightFactor:me,interiorWarmthFactor:G,starVisibility:R,cityGlowIntensity:de,sunIntensity:it,moonIntensity:b,hemiIntensity:D,envIntensity:st,exposure:k,fogDensity:P,specularGlitterStrength:E,zenithColorHex:ue(Me),midSkyColorHex:ue(pe),horizonColorHex:ue(De),fogColorHex:ue(De),sunColorHex:ue(Ie),moonColorHex:"#9bb8eb",ambientSkyHex:ue(Qe),ambientGroundHex:ue(Ne),cloudTintHex:ue(Je),cityGlowColorHex:"#ff9d52",waterDeepHex:ue(et),waterShallowHex:ue(tt)}}function Go(n,e,o,t,s,i=.035){const r=new Gt,a=[],c=new qe(48,32,20),h=new ze({side:Ft,depthWrite:!1,uniforms:{uZenith:{value:new T(e)},uHorizon:{value:new T(o)},uGround:{value:new T(t)}},vertexShader:`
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
    `}),m=new A(c,h);r.add(m),a.push(c,h);const p=new Ee(1,1);a.push(p);for(const u of s){const d=new T(u.colorHex).multiplyScalar(u.intensity),f=new X({color:d,side:ae,toneMapped:!1}),x=new A(p,f);x.position.set(u.position[0],u.position[1],u.position[2]),x.scale.set(u.size[0],u.size[1],1),x.lookAt(u.lookAt[0],u.lookAt[1],u.lookAt[2]),r.add(x),a.push(f)}const l=n.fromScene(r,i);for(const u of a)u.dispose();return l}class Fo{targets;lastKeyframe=null;lastShadowHours=null;lastShadowSeason=null;isDisposed=!1;constructor(e,o="vernal"){const t=new jt(e);t.compileEquirectangularShader(),this.targets={dawn:this.bakeKeyframe(t,"dawn",o),noon:this.bakeKeyframe(t,"noon",o),golden:this.bakeKeyframe(t,"golden",o),night:this.bakeKeyframe(t,"night",o)},t.dispose()}bakeKeyframe(e,o,t){const s=Ct(Ro[o],t),[i,r,a]=s.sunDirection,c=[i*24,Math.max(r*24,3.2),a*24],h=[];if(o==="night"){const[m,p,l]=s.moonDirection;h.push({position:[m*24,p*24,l*24],lookAt:[0,0,0],size:[7.5,7.5],colorHex:"#a8c6ff",intensity:3.4},{position:[-18,2.2,-16],lookAt:[0,2,0],size:[26,4.2],colorHex:"#ffab5e",intensity:1.55},{position:[18,2.4,-14],lookAt:[0,2,0],size:[22,3.6],colorHex:"#4f9eff",intensity:1.15},{position:[0,22,0],lookAt:[0,0,0],size:[18,18],colorHex:"#182b54",intensity:.9})}else o==="golden"?h.push({position:c,lookAt:[0,0,0],size:[11,11],colorHex:"#ffba6b",intensity:5.2},{position:[c[0]*.9,3,c[2]*.9],lookAt:[0,2,0],size:[30,8],colorHex:"#f5924d",intensity:1.85},{position:[-c[0],11,-c[2]],lookAt:[0,0,0],size:[22,12],colorHex:"#6a82bd",intensity:1.15}):o==="dawn"?h.push({position:c,lookAt:[0,0,0],size:[10,10],colorHex:"#ffc794",intensity:4.4},{position:[c[0]*.85,3.2,c[2]*.85],lookAt:[0,2,0],size:[28,7.5],colorHex:"#f0a67d",intensity:1.65},{position:[-c[0],12,-c[2]],lookAt:[0,0,0],size:[20,12],colorHex:"#7e97d1",intensity:1.1}):h.push({position:c,lookAt:[0,0,0],size:[10,10],colorHex:"#fff9eb",intensity:4.9},{position:[0,24,0],lookAt:[0,0,0],size:[26,26],colorHex:"#b8dbfa",intensity:1.35},{position:[20,6,12],lookAt:[0,2,0],size:[24,8],colorHex:"#e6f1fa",intensity:1.1});return Go(e,s.zenithColorHex,s.horizonColorHex,s.ambientGroundHex,h,.032)}getKeyframeTexture(e){return this.targets[e].texture}applyToScene(e,o,t,s="vernal",i){const r=Ct(t,s);if(!this.isDisposed&&this.lastKeyframe!==r.activeKeyframe&&(e.environment=this.targets[r.activeKeyframe].texture,this.lastKeyframe=r.activeKeyframe),e.environmentIntensity=r.envIntensity,o.toneMappingExposure=r.exposure,i){const a=i.sunDistance??180;if(i.sunLight){const[c,h,m]=r.sunDirection;i.sunLight.position.set(c*a,Math.max(h*a,12),m*a),i.sunLight.color.set(r.sunColorHex),i.sunLight.intensity=r.sunIntensity,!o.shadowMap.autoUpdate&&(this.lastShadowHours===null||Math.abs(this.lastShadowHours-t)>.001||this.lastShadowSeason!==s)&&(o.shadowMap.needsUpdate=!0,this.lastShadowHours=t,this.lastShadowSeason=s)}if(i.moonLight){const[c,h,m]=r.moonDirection;i.moonLight.position.set(c*a,h*a,m*a),i.moonLight.color.set(r.moonColorHex),i.moonLight.intensity=r.moonIntensity}i.hemiLight&&(i.hemiLight.color.set(r.ambientSkyHex),i.hemiLight.groundColor.set(r.ambientGroundHex),i.hemiLight.intensity=r.hemiIntensity),i.fog&&(i.fog.color.set(r.fogColorHex),i.fog instanceof Tt&&(i.fog.density=r.fogDensity))}return r}dispose(){this.isDisposed||(this.isDisposed=!0,this.targets.dawn.dispose(),this.targets.noon.dispose(),this.targets.golden.dispose(),this.targets.night.dispose())}}class Eo{resources=new Set;trackedTextures=0;track(e){return this.resources.has(e)||(this.resources.add(e),e instanceof Ye&&(this.trackedTextures+=1)),e}trackMany(e){for(const o of e)this.track(o)}get count(){return this.resources.size}get textureCount(){return this.trackedTextures}disposeAll(){for(const e of this.resources)e.dispose();this.resources.clear(),this.trackedTextures=0}}function ye(n,e,o,t){const s=(n%o+o)%o,i=(e%o+o)%o;let r=s*374761393+i*668265263+t*1442695041|0;return r=(r^r>>>13)*1274126177|0,r=r^r>>>16,(r>>>0)/4294967295}function zt(n){return n*n*n*(n*(n*6-15)+10)}function Kt(n,e,o,t){const s=Math.max(1,Math.round(o)),i=n*s,r=e*s,a=Math.floor(i),c=Math.floor(r),h=zt(i-a),m=zt(r-c),p=ye(a,c,s,t),l=ye(a+1,c,s,t),u=ye(a,c+1,s,t),d=ye(a+1,c+1,s,t),f=p+(l-p)*h,x=u+(d-u)*h;return f+(x-f)*m}function Ce(n,e,o,t,s,i=.5){let r=0,a=.5,c=0,h=o;for(let m=0;m<t;m++)r+=a*Kt(n,e,h,s+m*97),c+=a,h*=2,a*=i;return c>0?r/c:0}function mt(n,e,o,t){const s=Math.max(1,Math.round(o)),i=n*s,r=e*s,a=Math.floor(i),c=Math.floor(r);let h=9,m=9,p=0;for(let l=-1;l<=1;l++)for(let u=-1;u<=1;u++){const d=a+u,f=c+l,x=ye(d,f,s,t+17),g=ye(d,f,s,t+53),v=d+x-i,y=f+g-r,S=Math.hypot(v,y);S<h?(m=h,h=S,p=ye(d,f,s,t+131)):S<m&&(m=S)}return{f1:Math.min(1,h),f2MinusF1:Math.min(1,m-h),cellId:p}}function U(n){const e=Math.round(n*255);return e<0?0:e>255?255:e}function re(n){return n<0?0:n>1?1:n}function We(n,e,o){return n+(e-n)*o}function ce(n){return new Uint8Array(new ArrayBuffer(n*n*4))}function Lo(n,e,o){const t=ce(e),s=e-1,i=(e&s)===0,r=(a,c)=>{const h=i?a&s:(a%e+e)%e,m=i?c&s:(c%e+e)%e;return n[m*e+h]};for(let a=0;a<e;a++)for(let c=0;c<e;c++){const h=r(c-1,a-1),m=r(c,a-1),p=r(c+1,a-1),l=r(c-1,a),u=r(c+1,a),d=r(c-1,a+1),f=r(c,a+1),x=r(c+1,a+1),g=(p+2*u+x-(h+2*l+d))*o,v=(d+2*f+x-(h+2*m+p))*o,y=-g,S=-v,I=1,C=1/Math.hypot(y,S,I),z=(a*e+c)*4;t[z]=U(y*C*.5+.5),t[z+1]=U(S*C*.5+.5),t[z+2]=U(I*C*.5+.5),t[z+3]=255}return t}function Be(n,e,o,t,s){const i=new Et(n,e,e,Lt,Wt);return i.colorSpace=o,i.wrapS=wt,i.wrapT=wt,i.repeat.set(t,s),i.magFilter=Nt,i.minFilter=Bt,i.generateMipmaps=!0,i.anisotropy=8,i.needsUpdate=!0,i}function je(n,e,o,t,s,i,r,a,c=!1){const h=i.repeatX??1,m=i.repeatY??1,p=i.normalStrength??2.4,l=Lo(t,e,p),u=Be(o,e,pt,h,m),d=Be(l,e,Le,h,m),f=Be(s,e,Le,h,m),x=r?Be(r,e,Le,h,m):void 0,g=void 0,v=[u,d,f];x&&v.push(x),i.registry&&i.registry.trackMany(v);const y={id:n,size:e,map:u,normalMap:d,roughnessMap:f,metalnessMap:x,emissiveMap:g,heightData:c?t:void 0,setRepeat(S,I){for(const C of v)C.repeat.set(S,I);return y},dispose(){for(const S of v)S.dispose()}};return y}function Wo(n={}){const e=n.size??512,o=n.seed??101,t=ce(e),s=ce(e),i=new Float32Array(e*e);for(let r=0;r<e;r++){const a=r/e;for(let c=0;c<e;c++){const h=c/e,m=Ce(h,a,4,4,o,.55)*.18,p=.5+.35*Math.sin((a*14+m*10)*Math.PI*2)+.15*Math.sin((a*34-m*16)*Math.PI*2),l=Ce(h,a,16,4,o+31,.52),u=mt(h*2,a*.65,18,o+73),d=u.f1<.14?(.14-u.f1)/.14:0,f=h*2%1,x=a*4%1,g=f<.008||x<.01?1:0,v=re(p*.65+l*.35),y=We(.76,.91,v)-d*.16-g*.18,S=We(.71,.87,v)-d*.15-g*.17,I=We(.62,.78,v)-d*.13-g*.15,C=re(.58+(v-.5)*.22-d*.42-g*.52),z=re(.42+(1-v)*.18+d*.28+g*.3),L=(r*e+c)*4;t[L]=U(y),t[L+1]=U(S),t[L+2]=U(I),t[L+3]=255;const F=U(z);s[L]=F,s[L+1]=F,s[L+2]=F,s[L+3]=255,i[r*e+c]=C}}return je("italian-travertine",e,t,i,s,{normalStrength:2.2,...n})}function No(n={}){const e=n.size??512,o=n.seed??202,t=ce(e),s=ce(e),i=new Float32Array(e*e),r=8;for(let a=0;a<e;a++){const c=a/e,h=Math.floor(c*r),m=c*r%1,p=ye(h,3,64,o)*.08-.04,l=m<.025||m>.975?1:0;for(let u=0;u<e;u++){const d=u/e,f=Ce(d,c,12,5,o+11,.55),x=Ce(d,c,3,3,o+47,.5),g=Ce(d*.5,c*4,8,3,o+89+h*7,.5),v=(d*2+.25)%1-.5,y=(c*4+.5)%1-.5,S=Math.hypot(v,y*.5),I=S<.032?1-S/.032:0,C=.52+p+(x-.5)*.14+(f-.5)*.12,z=re(C-l*.14-I*.22),L=re(.55+(f-.5)*.24+(g-.5)*.1-l*.35-I*.55),F=re(.68+(1-f)*.2+l*.12),W=(a*e+u)*4;t[W]=U(z*.99),t[W+1]=U(z*.98),t[W+2]=U(z*.95),t[W+3]=255;const J=U(F);s[W]=J,s[W+1]=J,s[W+2]=J,s[W+3]=255,i[a*e+u]=L}}return je("architectural-concrete",e,t,i,s,{normalStrength:2.6,...n})}function Bo(n={}){const e=n.size??512,o=n.seed??303,t=n.preset??"fluted-bronze",s=n.flutedRibs??(t==="fluted-bronze"?24:0),r={"fluted-bronze":{base:[.62,.47,.31],metal:.92,roughBase:.28},"champagne-gold":{base:[.84,.72,.52],metal:.95,roughBase:.22},"brushed-titanium":{base:[.68,.71,.74],metal:.94,roughBase:.24},"anodized-obsidian":{base:[.16,.18,.22],metal:.86,roughBase:.31}}[t],a=ce(e),c=ce(e),h=ce(e),m=new Float32Array(e*e);for(let p=0;p<e;p++){const l=p/e;for(let u=0;u<e;u++){const d=u/e,f=Ce(d*12,l*.35,8,4,o,.52),x=Kt(d*48,l*1.5,4,o+41),g=s>0?.5+.5*Math.cos(d*s*Math.PI*2):.5,v=Ce(d,l,4,3,o+83,.5),y=.86+f*.18+(g-.5)*.14-(1-v)*.06,S=(p*e+u)*4;a[S]=U(r.base[0]*y),a[S+1]=U(r.base[1]*y),a[S+2]=U(r.base[2]*y),a[S+3]=255;const I=re(r.roughBase+(f-.5)*.14+(x-.5)*.08+(1-g)*.08),C=U(I);c[S]=C,c[S+1]=C,c[S+2]=C,c[S+3]=255;const z=U(re(r.metal-(1-v)*.08));h[S]=z,h[S+1]=z,h[S+2]=z,h[S+3]=255,m[p*e+u]=re(.45+g*.42+(f-.5)*.14)}}return je(`brushed-metal-${t}`,e,a,m,c,{normalStrength:s>0?3.2:1.6,...n},h)}function Uo(n={}){const e=n.size??512,o=n.seed??505,t=n.pattern??"forged",s=ce(e),i=ce(e),r=ce(e),a=new Float32Array(e*e);for(let c=0;c<e;c++){const h=c/e;for(let m=0;m<e;m++){const p=m/e;let l=.5,u=.5;if(t==="twill"){const v=Math.floor(p*48),y=Math.floor(h*48),S=(v+y)%4<2,I=p*48%1,C=h*48%1,z=Math.sin(S?I*Math.PI:C*Math.PI);l=(S?.35:.72)*(.65+.35*z),u=.35+z*.55}else{const v=mt(p,h,14,o),y=mt(p+.37,h+.61,22,o+43),S=v.cellId*Math.PI*2,I=p*Math.cos(S)+h*Math.sin(S),C=.5+.5*Math.sin(I*120),z=v.cellId*.55+y.cellId*.45;l=re(.22+z*.52+C*.16),u=re(.4+v.f2MinusF1*.35+C*.18)}const d=(c*e+m)*4,f=We(.06,.22,l);s[d]=U(f),s[d+1]=U(f*1.02),s[d+2]=U(f*1.08),s[d+3]=255;const x=U(We(.16,.44,1-l));i[d]=x,i[d+1]=x,i[d+2]=x,i[d+3]=255;const g=U(.25+l*.35);r[d]=g,r[d+1]=g,r[d+2]=g,r[d+3]=255,a[c*e+m]=u}}return je(`forged-carbon-${t}`,e,s,a,i,{normalStrength:2.2,...n},r)}const Oo=`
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
`,Vo=`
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
`;function _o(n={}){const e=[],o=[],t=n.reflectors??[];for(let r=0;r<12;r++){const a=t[r];a?(e.push(new Te(a.x,a.z,a.width,a.heightWeight)),o.push(new T(a.colorHex))):(e.push(new Te(0,0,1,0)),o.push(new T(0)))}const s=[new Te(0,0,0,0),new Te(0,0,0,0),new Te(0,0,0,0)],i=new ze({vertexShader:Oo,fragmentShader:Vo,uniforms:{uTime:{value:0},uWaveScale:{value:n.waveScale??.22},uWaveSpeed:{value:n.waveSpeed??1},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new H(.55,.56,.62).normalize()},uMoonColor:{value:new T("#9bb8eb")},uNightFactor:{value:0},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uWaterDeepColor:{value:new T("#10243b")},uWaterShallowColor:{value:new T("#2b495f")},uSpecularGlitter:{value:1.1},uFogDensity:{value:54e-5},uShorelineZ:{value:n.shorelineZ??0},uShorelineWidth:{value:n.shorelineWidth??3.5},uReflectorCount:{value:Math.min(t.length,12)},uReflectors:{value:e},uReflectorColors:{value:o},uBoatPos:{value:s}}});return i.userData.tvtCustomShader="WaterFresnelGLSL",i}function Dt(n,e,o,t){const s=n.uniforms;if(s.uTime.value=o,s.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),s.uSunColor.value.set(e.sunColorHex),s.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),s.uMoonColor.value.set(e.moonColorHex),s.uNightFactor.value=e.nightFactor,s.uHorizonColor.value.set(e.horizonColorHex),s.uZenithColor.value.set(e.zenithColorHex),s.uWaterDeepColor.value.set(e.waterDeepHex),s.uWaterShallowColor.value.set(e.waterShallowHex),s.uSpecularGlitter.value=e.specularGlitterStrength,s.uFogDensity.value=e.fogDensity,t){const i=s.uBoatPos.value;for(let r=0;r<3;r++){const a=t[r];a?i[r].set(a[0],a[1],a[2],a[3]):i[r].set(0,0,0,0)}}}const Xo=`
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,Zo=`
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
`;function Ko(n=.62){const e=new ze({side:Ft,depthWrite:!1,vertexShader:Xo,fragmentShader:Zo,uniforms:{uTime:{value:0},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uMoonDirection:{value:new H(.55,.56,.62).normalize()},uZenithColor:{value:new T("#23345e")},uMidSkyColor:{value:new T("#7d566d")},uHorizonColor:{value:new T("#f39c55")},uCloudTint:{value:new T("#ffc184")},uCityGlowColor:{value:new T("#ff9d52")},uCityGlowIntensity:{value:.15},uStarVisibility:{value:0},uGoldenFactor:{value:.9},uCloudCoverage:{value:n}}});return e.userData.tvtCustomShader="AtmosphericSkyGLSL",e}function It(n,e,o){const t=n.uniforms;t.uTime.value=o,t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex),t.uMoonDirection.value.set(e.moonDirection[0],e.moonDirection[1],e.moonDirection[2]),t.uZenithColor.value.set(e.zenithColorHex),t.uMidSkyColor.value.set(e.midSkyColorHex),t.uHorizonColor.value.set(e.horizonColorHex),t.uCloudTint.value.set(e.cloudTintHex),t.uCityGlowColor.value.set(e.cityGlowColorHex),t.uCityGlowIntensity.value=e.cityGlowIntensity,t.uStarVisibility.value=e.starVisibility,t.uGoldenFactor.value=e.goldenFactor}const Yo=`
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
`,qo=`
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
`;function Pt(n={}){const e=new ze({vertexShader:Yo,fragmentShader:qo,uniforms:{uGridScale:{value:new $(n.gridCols??6,n.gridRows??12)},uRoomDepth:{value:n.roomDepth??.68},uSeed:{value:n.seed??42},uOccupancyRatio:{value:n.occupancyRatio??.68},uNightWarmth:{value:.72},uMullionWidth:{value:n.mullionWidth??.045},uTransomWidth:{value:n.transomWidth??.04},uMullionColor:{value:new T(n.mullionColorHex??"#2b241d")},uHorizonColor:{value:new T("#f39c55")},uZenithColor:{value:new T("#23345e")},uSunDirection:{value:new H(-.85,.24,-.45).normalize()},uSunColor:{value:new T("#ffb464")},uOverlayTint:{value:new T("#d4a853")},uOverlayStrength:{value:0}}});return e.userData.tvtCustomShader="InteriorParallaxGLSL",e}function $o(n,e,o){const t=n.uniforms;t.uNightWarmth.value=e.interiorWarmthFactor,t.uHorizonColor.value.set(e.horizonColorHex),t.uZenithColor.value.set(e.zenithColorHex),t.uSunDirection.value.set(e.sunDirection[0],e.sunDirection[1],e.sunDirection[2]),t.uSunColor.value.set(e.sunColorHex)}const Yt={"fresnel-barrier":0,"von-mises-fea":1,"streamline-ribbon":2,"tokamak-plasma":3},jo=`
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
`,Qo=`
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
`;function Ke(n={}){const e=n.mode??"fresnel-barrier",o=n.additive??(e==="tokamak-plasma"||e==="streamline-ribbon"),t=new ze({transparent:!0,depthWrite:e==="von-mises-fea",side:ae,blending:o?Qt:Jt,vertexShader:jo,fragmentShader:Qo,uniforms:{uTime:{value:0},uFieldMode:{value:Yt[e]},uPrimaryColor:{value:new T(n.primaryColorHex??"#2dd4bf")},uAccentColor:{value:new T(n.accentColorHex??"#f59e0b")},uOpacity:{value:n.opacity??.85},uStressScale:{value:n.stressScale??1},uPulseOrigin:{value:new H(0,0,0)},uPulseRadius:{value:0}}});return t.userData.tvtCustomShader=`VolumetricFieldGLSL:${e}`,t}function Ue(n,e,o){const t=n.uniforms;t.uTime.value=e,o?.mode&&(t.uFieldMode.value=Yt[o.mode]),o?.stressScale!==void 0&&(t.uStressScale.value=o.stressScale),o?.pulseRadius!==void 0&&(t.uPulseRadius.value=o.pulseRadius),o?.pulseOrigin&&t.uPulseOrigin.value.set(o.pulseOrigin[0],o.pulseOrigin[1],o.pulseOrigin[2])}const At=/swiftshader|llvmpipe|softpipe|mesa\s+offscreen|microsoft\s+basic\s+render|virtualbox|vmware|swrast/i;function Jo(n){let e="unknown",o="unknown";if(n)try{const s=n.getExtension("WEBGL_debug_renderer_info");if(s){const i=n.getParameter(s.UNMASKED_RENDERER_WEBGL),r=n.getParameter(s.UNMASKED_VENDOR_WEBGL);typeof i=="string"&&(e=i),typeof r=="string"&&(o=r)}else{const i=n.getParameter(n.RENDERER),r=n.getParameter(n.VENDOR);typeof i=="string"&&(e=i),typeof r=="string"&&(o=r)}}catch{}return!n||At.test(e)||At.test(o)?{tier:"balanced-swiftshader",rendererString:e,vendorString:o,maxDpr:1,shadowMapSize:512,enableBloom:!1,minFrameIntervalMs:145,shadowAutoUpdate:!1}:{tier:"high-gpu",rendererString:e,vendorString:o,maxDpr:2,shadowMapSize:2048,enableBloom:!0,minFrameIntervalMs:0,shadowAutoUpdate:!0}}function en(){return{vec3A:new H,vec3B:new H,vec3C:new H,vec3D:new H,vec2A:new $,vec2B:new $,mat4A:new gt,mat4B:new gt,quatA:new Ot,colorA:new T,colorB:new T,raycaster:new ro,box3A:new ao,frustumA:new io}}function kt(n,e=.05){return!Number.isFinite(n)||n<=0?0:n>e?e:n}function qt(n,e){return 1-Math.exp(-Math.max(0,n)*Math.max(0,e))}function tn(n,e,o,t){return n+(e-n)*qt(o,t)}function Rt(n,e,o,t){const s=qt(o,t);return n.x+=(e.x-n.x)*s,n.y+=(e.y-n.y)*s,n.z+=(e.z-n.z)*s,n}function on(n,e,o,t={}){const s=t.resolutionScale??.5,i=n.getSize(new $),r=new co(n),a=new lo(e,o),c=new ho(new $(Math.max(1,Math.floor(i.x*s)),Math.max(1,Math.floor(i.y*s))),t.strength??.28,t.radius??.45,t.threshold??1.05),h=new uo;return r.addPass(a),r.addPass(c),r.addPass(h),{render(m){r.render(m)},setSize(m,p){r.setSize(m,p),c.resolution.set(Math.max(1,Math.floor(m*s)),Math.max(1,Math.floor(p*s)))},dispose(){c.dispose(),h.dispose(),r.dispose()}}}const $t=["map","normalMap","roughnessMap","metalnessMap","bumpMap","emissiveMap","aoMap","clearcoatNormalMap","clearcoatRoughnessMap","sheenColorMap","transmissionMap"];function nn(n){const e=n.getIndex();if(e)return Math.floor(e.count/3);const o=n.getAttribute("position");return o?Math.floor(o.count/3):0}function sn(n,e,o){const t=new Set,s=new Set;let i=0,r=!1;n.environment instanceof Ye&&s.add(n.environment.uuid),n.traverse(h=>{if(h.visible&&(h instanceof fo&&h.castShadow&&(r=!0),h instanceof A)){(h.castShadow||h.receiveShadow)&&(r=!0);const m=nn(h.geometry);h instanceof O?i+=m*h.count:i+=m;const p=Array.isArray(h.material)?h.material:[h.material];for(const l of p){if(!l)continue;if(l instanceof ze||l.userData?.tvtCustomShader){const d=typeof l.userData?.tvtCustomShader=="string"?l.userData.tvtCustomShader:l.uuid;t.add(d)}const u=l;for(const d of $t){const f=u[d];f instanceof Ye&&s.add(f.uuid)}}}});const a=e.info.render.triangles,c=e.info.render.calls;return{mode:o.mode??"threejs",sceneHasEnvironment:n.environment!==null&&n.environment!==void 0,totalTriangles:a>0?a:i,drawCalls:c,activeCustomShaders:t.size,pbrTextureCount:s.size,hasShadows:e.shadowMap.enabled&&r,hasRaycast:o.hasRaycast,renderTier:o.renderTier,fpsRolling:Math.round(o.fpsRolling*10)/10,disposed:o.disposed}}function an(n){typeof window<"u"&&(window.__TVT_STAGE_METRICS__=n)}class rn{container;scene;camera;renderer;tierProfile;registry=new Eo;scratch=en();ownsRenderer;mode;swiftshaderMinFrameIntervalMs;swiftshaderMaxDpr;onResizeCallback;postProcessor=null;activeTier;hasRaycast;rafId=null;frameCallback=null;lastTimestampMs=0;lastRenderMs=0;elapsedSec=0;frameCounter=0;fpsEma=60;frameMsEma=16.6;slowFrameStreak=0;isDocumentHidden=!1;isInViewport=!0;isDisposed=!1;resizeObserver=null;intersectionObserver=null;hwDprScale=1;isModalPaused=!1;resizeRafId=null;activeFence=null;fenceIssuedAtMs=0;scrollingUntilMs=0;paceTimerId=null;constructor(e){this.container=e.container,this.scene=e.scene,this.camera=e.camera,this.hasRaycast=e.hasRaycast??!0,this.mode=e.mode??"threejs",this.swiftshaderMinFrameIntervalMs=e.swiftshaderMinFrameIntervalMs??95,this.swiftshaderMaxDpr=e.swiftshaderMaxDpr??1,this.onResizeCallback=e.onResize,e.renderer?(this.renderer=e.renderer,this.ownsRenderer=!1):(this.renderer=new eo({antialias:e.antialias??!0,alpha:e.alpha??!1,powerPreference:"high-performance",preserveDrawingBuffer:e.preserveDrawingBuffer??!1}),this.ownsRenderer=!0);const o=this.renderer.getContext();this.tierProfile=Jo(o),this.activeTier=this.tierProfile.tier,this.renderer.outputColorSpace=pt,this.renderer.toneMapping=to,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,this.renderer.shadowMap.type=this.activeTier==="high-gpu"?oo:no,this.renderer.shadowMap.autoUpdate=this.activeTier==="high-gpu",this.renderer.shadowMap.needsUpdate=!0;const t=this.renderer.domElement;t.parentElement||(t.style.display="block",t.style.width="100%",t.style.height="100%",this.container.appendChild(t)),this.activeTier==="high-gpu"&&!this.isIntegratedHardwareGpu()&&e.enablePostBloomOnHighGpu===!0&&(this.postProcessor=on(this.renderer,this.scene,this.camera,e.bloomOptions)),this.resize(),this.attachLifecycleObservers()}setHasRaycast(e){this.hasRaycast=e}get renderTier(){return this.activeTier}invalidateShadows(){this.isDisposed||(this.renderer.shadowMap.needsUpdate=!0)}resize(){if(this.isDisposed)return;const e=this.container.getBoundingClientRect(),o=Math.max(1,Math.floor(e.width||this.container.clientWidth||1280)),t=Math.max(1,Math.floor(e.height||this.container.clientHeight||720)),s=typeof window<"u"&&window.devicePixelRatio||1,i=this.activeTier==="high-gpu"?Math.min(s,this.tierProfile.maxDpr):Math.min(s,this.swiftshaderMaxDpr),r=this.activeTier==="high-gpu"?Math.max(.85,Math.min(i,this.isIntegratedHardwareGpu()?1.25:1.5)*this.hwDprScale):i;this.renderer.setPixelRatio(r),this.renderer.setSize(o,t,!1),this.invalidateShadows(),this.camera instanceof Ut&&(this.camera.aspect=o/t,this.camera.updateProjectionMatrix()),this.postProcessor&&this.postProcessor.setSize(o,t),this.onResizeCallback?.(o,t,i)}start(e){this.isDisposed||(this.frameCallback=e,this.lastTimestampMs=performance.now(),this.scheduleNextFrame())}renderSingleFrame(e=.016){if(this.isDisposed)return this.publishTelemetrySnapshot();const o=kt(e);return this.elapsedSec+=o,this.frameCallback?.(o,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(o):this.renderer.render(this.scene,this.camera),this.publishTelemetrySnapshot()}publishTelemetrySnapshot(){const e=sn(this.scene,this.renderer,{hasRaycast:this.hasRaycast,renderTier:this.activeTier,fpsRolling:this.fpsEma,disposed:this.isDisposed,mode:this.mode});return an(e),e}handleScrollBurst=()=>{this.scrollingUntilMs=performance.now()+220};isIntegratedHardwareGpu(){return/intel|uhd|iris|radeon\s+graphics|radeon\(tm\)\s+vega|vega\s+\d|mali|adreno|powervr/i.test(this.tierProfile.rendererString||"")}handleModalPause=e=>{const o=!!e.detail?.paused;o!==this.isModalPaused&&(this.isModalPaused=o,!o&&!this.isDisposed&&this.handleVisibilityChange())};stepDownHardwareQuality(){this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0;const e=this;if(e.postProcessor){e.postProcessor.dispose(),e.postProcessor=null;return}const o=this.hwDprScale>.86?.85:this.hwDprScale>.73?.72:this.hwDprScale;o<this.hwDprScale&&(this.hwDprScale=o,this.resize())}handleVisibilityChange=()=>{typeof document>"u"||(this.isDocumentHidden=document.hidden,!this.isDocumentHidden&&this.isInViewport&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))};attachLifecycleObservers(){typeof document<"u"&&(this.isDocumentHidden=document.hidden,document.addEventListener("visibilitychange",this.handleVisibilityChange),typeof window<"u"&&window.addEventListener("tvt:pause-bg-webgl",this.handleModalPause)),typeof window<"u"&&(window.addEventListener("wheel",this.handleScrollBurst,{passive:!0}),window.addEventListener("scroll",this.handleScrollBurst,{passive:!0})),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>{this.resizeRafId!==null||this.isDisposed||(this.resizeRafId=requestAnimationFrame(()=>{this.resizeRafId=null,this.resize()}))}),this.resizeObserver.observe(this.container)),typeof IntersectionObserver<"u"&&(this.intersectionObserver=new IntersectionObserver(e=>{const o=e[0];o&&(this.isInViewport=o.isIntersecting,this.isInViewport&&!this.isDocumentHidden&&this.frameCallback&&this.rafId===null&&(this.lastTimestampMs=performance.now(),this.scheduleNextFrame()))},{threshold:.05}),this.intersectionObserver.observe(this.container))}scheduleNextFrame(){if(!(this.isDisposed||this.rafId!==null||this.paceTimerId!==null)){if(this.activeTier==="balanced-swiftshader"&&this.frameCounter>=2&&typeof window<"u"){const e=Math.max(95,this.swiftshaderMinFrameIntervalMs);this.paceTimerId=window.setTimeout(()=>{this.paceTimerId=null,!this.isDisposed&&!this.isDocumentHidden&&this.isInViewport&&this.rafId===null&&(this.rafId=requestAnimationFrame(this.tick))},e);return}this.rafId=requestAnimationFrame(this.tick)}}tick=e=>{if(this.rafId=null,this.isDisposed||this.isModalPaused||this.isDisposed||this.isDocumentHidden||!this.isInViewport)return;if(this.frameCounter>=2&&e<this.scrollingUntilMs){this.lastTimestampMs=e,this.scheduleNextFrame();return}if(this.activeFence!==null){const a=this.renderer.getContext();if(typeof WebGL2RenderingContext<"u"&&a instanceof WebGL2RenderingContext){const c=a.clientWaitSync(this.activeFence,0,0),h=e-this.fenceIssuedAtMs>160;if(c===a.TIMEOUT_EXPIRED&&!h){this.scheduleNextFrame();return}a.deleteSync(this.activeFence)}this.activeFence=null}if(this.activeTier==="balanced-swiftshader"&&this.frameCounter>0&&e-this.lastRenderMs<this.swiftshaderMinFrameIntervalMs){this.scheduleNextFrame();return}const o=e-this.lastTimestampMs;this.lastTimestampMs=e,this.lastRenderMs=e;const t=o*.001,s=kt(t,.05);this.elapsedSec+=s;const i=performance.now();this.frameCallback?.(s,this.elapsedSec,this.scratch),this.postProcessor?this.postProcessor.render(s):this.renderer.render(this.scene,this.camera);const r=Math.max(4,performance.now()-i);if(this.activeTier==="balanced-swiftshader"){const a=this.renderer.getContext();typeof WebGL2RenderingContext<"u"&&a instanceof WebGL2RenderingContext&&(this.activeFence=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0),this.fenceIssuedAtMs=e),this.lastRenderMs=performance.now();const c=Math.min(250,Math.max(16.7,r));this.frameMsEma=this.frameMsEma*.85+c*.15;const h=Math.min(60,1e3/Math.max(this.frameMsEma,16.7));this.fpsEma=this.fpsEma*.85+h*.15}else if(o>.5&&o<1e3){this.frameMsEma=this.frameMsEma*.9+o*.1;const a=1e3/Math.max(this.frameMsEma,1);this.fpsEma=this.fpsEma*.85+a*.15,this.activeTier==="high-gpu"&&this.frameMsEma>24?(this.slowFrameStreak+=1,this.slowFrameStreak>=6&&(this.slowFrameStreak=0,this.stepDownHardwareQuality())):this.slowFrameStreak=0}this.frameCounter+=1,(this.frameCounter===1||this.frameCounter===3||this.frameCounter===5||this.frameCounter%90===0)&&this.publishTelemetrySnapshot(),this.scheduleNextFrame()};dispose(){if(!this.isDisposed){if(this.isDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.paceTimerId!==null&&typeof window<"u"&&(window.clearTimeout(this.paceTimerId),this.paceTimerId=null),typeof window<"u"&&(window.removeEventListener("wheel",this.handleScrollBurst),window.removeEventListener("scroll",this.handleScrollBurst)),this.activeFence!==null){const e=this.renderer.getContext();typeof WebGL2RenderingContext<"u"&&e instanceof WebGL2RenderingContext&&e.deleteSync(this.activeFence),this.activeFence=null}if(typeof document<"u"&&(document.removeEventListener("visibilitychange",this.handleVisibilityChange),typeof window<"u"&&window.removeEventListener("tvt:pause-bg-webgl",this.handleModalPause),this.resizeRafId!==null&&(cancelAnimationFrame(this.resizeRafId),this.resizeRafId=null)),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.intersectionObserver?.disconnect(),this.intersectionObserver=null,this.postProcessor?.dispose(),this.postProcessor=null,this.registry.disposeAll(),this.scene.traverse(e=>{if(e instanceof A||e instanceof $e||e instanceof so){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o){if(!t)continue;const s=t;for(const i of $t){const r=s[i];r instanceof Ye&&r.dispose()}t.dispose()}}}),this.ownsRenderer){this.renderer.dispose();const e=this.renderer.domElement;e.parentElement===this.container&&this.container.removeChild(e)}this.publishTelemetrySnapshot()}}}function cn(n,e,o,t,s,i=24){s.set(n[0],n[1],n[2]);const r=e.position.distanceTo(s);s.project(e);const a=s.z>1||s.z<-1,c=(s.x*.5+.5)*o,h=(-s.y*.5+.5)*t,m=!a&&c>=-i&&c<=o+i&&h>=-i&&h<=t+i;return{x:c,y:h,ndcX:s.x,ndcY:s.y,visible:m,behindCamera:a,distanceM:r}}class ln{scratch=new H;projectVisiblePins(e,o,t,s,i,r=14){const a=o.maxCompared??3,c=new Set((o.comparedIds??[]).slice(0,a)),h=[];for(const p of e){let l=null;if(o.hoveredId===p.id?l="hovered":o.selectedId===p.id?l="selected":c.has(p.id)&&(l="compared"),!l)continue;const u=cn(p.worldPos,t,s,i,this.scratch);if(!u.visible)continue;const d=p.widthPx??176,f=p.heightPx??48,x=Math.min(Math.max(u.x+18,r),Math.max(r,s-d-r)),g=Math.min(Math.max(u.y-f-14,r),Math.max(r,i-f-r));h.push({anchor:p,role:l,proj:u,w:d,h:f,cx:x,cy:g})}const m=8;for(let p=0;p<4;p++)for(let l=0;l<h.length;l++)for(let u=l+1;u<h.length;u++){const d=h[l],f=h[u],x=Math.min(d.cx+d.w,f.cx+f.w)-Math.max(d.cx,f.cx)+m,g=Math.min(d.cy+d.h,f.cy+f.h)-Math.max(d.cy,f.cy)+m;if(x>0&&g>0){const v=g*.55;d.cy<=f.cy?(d.cy=Math.max(r,d.cy-v),f.cy=Math.min(Math.max(r,i-f.h-r),f.cy+v)):(f.cy=Math.max(r,f.cy-v),d.cy=Math.min(Math.max(r,i-d.h-r),d.cy+v))}}return h.map(p=>({id:p.anchor.id,anchorX:p.proj.x,anchorY:p.proj.y,cardX:p.cx,cardY:p.cy,widthPx:p.w,heightPx:p.h,role:p.role,title:p.anchor.title,subtitle:p.anchor.subtitle,badge:p.anchor.badge}))}}function ct(n,e=15){const o=Math.max(0,Math.min(1,e/100));if(n==="DAWN_BREAK"){const s={hours:6.15+o*.55,season:"summer",activeKeyframe:"dawn",sunElevationDeg:10.5,sunAzimuthDeg:80,sunDirection:[.94,.22,-.26],moonDirection:[-.55,.48,.68],sunAltitudeFactor:.46,goldenFactor:.82,blueHourFactor:.22,nightFactor:.14,interiorWarmthFactor:.52,starVisibility:0,cityGlowIntensity:.36,sunIntensity:2.55,moonIntensity:.12,hemiIntensity:.92,envIntensity:1.08,exposure:1.12,fogDensity:.0029,specularGlitterStrength:1.18,zenithColorHex:"#193563",midSkyColorHex:"#4b6c94",horizonColorHex:"#d99364",fogColorHex:"#d99364",sunColorHex:"#ffd199",moonColorHex:"#9bb8eb",ambientSkyHex:"#89add6",ambientGroundHex:"#253142",cloudTintHex:"#f0b892",cityGlowColorHex:"#3c394d",waterDeepHex:"#112f4f",waterShallowHex:"#246285"};return{preset:n,labelEn:"Dawn Clearing",labelVi:"Bình Minh",atmosphere:s,cloudCoverage:.42,rainIntensity:.04,asphaltWetness:.55,floodReflectBoost:.92}}if(n==="TWILIGHT_CLEAR"){const s={hours:18.4+o*.4,season:"autumnal",activeKeyframe:"dawn",sunElevationDeg:6.5,sunAzimuthDeg:264,sunDirection:[-.88,.18,.44],moonDirection:[.58,.54,-.61],sunAltitudeFactor:.3,goldenFactor:.32,blueHourFactor:.88,nightFactor:.46,interiorWarmthFactor:.84,starVisibility:.25,cityGlowIntensity:.55,sunIntensity:1.85,moonIntensity:.52,hemiIntensity:.82,envIntensity:.98,exposure:1.14,fogDensity:.0033,specularGlitterStrength:1.22,zenithColorHex:"#0d2042",midSkyColorHex:"#20406e",horizonColorHex:"#436996",fogColorHex:"#436996",sunColorHex:"#9cc8f5",moonColorHex:"#a8cdfa",ambientSkyHex:"#5a82b8",ambientGroundHex:"#142033",cloudTintHex:"#6c8ab5",cityGlowColorHex:"#243c5e",waterDeepHex:"#0a2645",waterShallowHex:"#1b587d"};return{preset:n,labelEn:"Blue Hour",labelVi:"Chạng Vạng",atmosphere:s,cloudCoverage:.5,rainIntensity:.22,asphaltWetness:.78,floodReflectBoost:1}}return n==="STORM_MIDNIGHT"?{preset:n,labelEn:"Storm Night",labelVi:"Đêm Bão",atmosphere:{hours:21.2,season:"winter",activeKeyframe:"night",sunElevationDeg:-12,sunAzimuthDeg:285,sunDirection:[-.62,.18,.77],moonDirection:[.46,.62,-.63],sunAltitudeFactor:.08,goldenFactor:0,blueHourFactor:.25,nightFactor:.95,interiorWarmthFactor:1,starVisibility:.55,cityGlowIntensity:.75,sunIntensity:.75,moonIntensity:.98,hemiIntensity:.54,envIntensity:.86,exposure:1.16,fogDensity:.0038,specularGlitterStrength:1.38,zenithColorHex:"#030a17",midSkyColorHex:"#0a1b36",horizonColorHex:"#163054",fogColorHex:"#163054",sunColorHex:"#5e96d4",moonColorHex:"#8ec5fc",ambientSkyHex:"#2f507d",ambientGroundHex:"#0a1322",cloudTintHex:"#213a61",cityGlowColorHex:"#152947",waterDeepHex:"#051529",waterShallowHex:"#113a5e"},cloudCoverage:.8,rainIntensity:.95,asphaltWetness:1,floodReflectBoost:1.25}:{preset:"MONSOON_SQUALL",labelEn:"Monsoon Squall",labelVi:"Mưa Giông",atmosphere:{hours:18.2+o*.45,season:"summer",activeKeyframe:"night",sunElevationDeg:13.5,sunAzimuthDeg:242,sunDirection:[-.74,.34,-.58],moonDirection:[.58,.55,.6],sunAltitudeFactor:.34,goldenFactor:.12,blueHourFactor:.94,nightFactor:.66,interiorWarmthFactor:.94,starVisibility:.08,cityGlowIntensity:.52,sunIntensity:1.95,moonIntensity:.85,hemiIntensity:.82,envIntensity:1.04,exposure:1.16,fogDensity:.0036,specularGlitterStrength:1.36,zenithColorHex:"#08162e",midSkyColorHex:"#132e54",horizonColorHex:"#284d78",fogColorHex:"#284d78",sunColorHex:"#93ccf5",moonColorHex:"#7dd3fc",ambientSkyHex:"#4c7cb3",ambientGroundHex:"#101d30",cloudTintHex:"#3a5d87",cityGlowColorHex:"#1e395c",waterDeepHex:"#0a2745",waterShallowHex:"#1d5d82"},cloudCoverage:.84,rainIntensity:.85,asphaltWetness:.96,floodReflectBoost:1.15}}const lt=192;function Re(n){return n<0?0:n>1?1:n}function Se(n){const e=Math.round(n*255);return e<0?0:e>255?255:e}function Oe(n,e){let o=n*374761393+e*668265263+1442695041|0;return o=(o^o>>>13)*1274126177|0,o=o^o>>>16,(o>>>0)/4294967295}function ht(n,e){const o=Math.floor(n),t=Math.floor(e),s=n-o,i=e-t,r=s*s*(3-2*s),a=i*i*(3-2*i),c=Oe(o,t),h=Oe(o+1,t),m=Oe(o,t+1),p=Oe(o+1,t+1);return c+(h-c)*r+(m-c)*a+(c-h-m+p)*r*a}function dt(n,e){return ht(n,e)*.62+ht(n*2.07+13.4,e*2.07-7.1)*.28+ht(n*4.19-5.2,e*4.19+19.3)*.1}function hn(n,e){let o=1/0;for(let t=0;t<at.length-1;t++){const s=at[t],i=at[t+1],r=Xt(n,e,s.x,s.z,i.x,i.z);r<o&&(o=r)}return o}function dn(n,e,o){const t=new Uint8Array(new ArrayBuffer(e*e*4)),s=(i,r)=>{const a=i<0?0:i>=e?e-1:i,c=r<0?0:r>=e?e-1:r;return n[c*e+a]};for(let i=0;i<e;i++)for(let r=0;r<e;r++){const a=s(r-1,i-1),c=s(r,i-1),h=s(r+1,i-1),m=s(r-1,i),p=s(r+1,i),l=s(r-1,i+1),u=s(r,i+1),d=s(r+1,i+1),f=(h+2*p+d-(a+2*m+l))*o,x=(l+2*u+d-(a+2*c+h))*o,g=-f,v=-x,y=1,S=1/Math.hypot(g,v,y),I=(i*e+r)*4;t[I]=Se(g*S*.5+.5),t[I+1]=Se(v*S*.5+.5),t[I+2]=Se(y*S*.5+.5),t[I+3]=255}return t}function ut(n,e,o){const t=new Et(n,e,e,Lt,Wt);return t.colorSpace=o,t.wrapS=yt,t.wrapT=yt,t.magFilter=Nt,t.minFilter=Bt,t.generateMipmaps=!0,t.anisotropy=8,t.needsUpdate=!0,t}function un(n,e,o,t=512){const s=new Map(n.map(g=>[g.id,g])),i=[];for(const g of e){if(g.roadClass==="BRIDGE")continue;const v=s.get(g.from),y=s.get(g.to);!v||!y||i.push({ax:v.x,az:v.z,bx:y.x,bz:y.z,halfWidth:g.roadClass==="EXPRESSWAY"?1.55:1.05,isExpress:g.roadClass==="EXPRESSWAY"})}const r=new Uint8Array(new ArrayBuffer(t*t*4)),a=new Uint8Array(new ArrayBuffer(t*t*4)),c=new Float32Array(t*t),h=new Float32Array(t*t),m=lt*.5;for(let g=0;g<t;g++){const y=(g/(t-1)-.5)*lt;for(let S=0;S<t;S++){const C=(S/(t-1)-.5)*lt,z=hn(C,y),L=dt(C*.045+11,y*.045-8),F=dt(C*.28-4,y*.28+7),W=dt(C*.16+31,y*.16+17),J=Math.max(0,Math.hypot(C,y)-47);let xe=Math.min(2.6,J*.055*(.45+L*.9));if(z<4.2){const G=Re((z-2.6)/1.6);xe=-.95*(1-G*G*(3-2*G))}let le=99,ee=1.1,he=!1;if(Math.abs(C)<46&&Math.abs(y)<46&&z>3.2)for(let G=0;G<i.length;G++){const R=i[G],de=(R.ax<R.bx?R.ax:R.bx)-2.2,Me=(R.ax>R.bx?R.ax:R.bx)+2.2;if(C<de||C>Me)continue;const pe=(R.az<R.bz?R.az:R.bz)-2.2,De=(R.az>R.bz?R.az:R.bz)+2.2;if(y<pe||y>De)continue;const Ie=Xt(C,y,R.ax,R.az,R.bx,R.bz);Ie<le&&(le=Ie,ee=R.halfWidth,he=R.isExpress)}const te=(g*t+S)*4;let Y=.13,oe=.16,j=.21,Z=.54,q=.5+(F-.5)*.16;if(z<3.45)Y=.03+F*.02,oe=.09+F*.04,j=.16+F*.05,Z=.82,q=.25;else if(z<4.55){const G=Math.abs(Math.sin(C*2.2))<.06||Math.abs(Math.sin(y*2.2))<.06?.05:0;Y=.14+F*.04-G,oe=.19+F*.05-G,j=.26+F*.06-G,Z=.24+F*.14,q=.72-G*2}else if(le<=ee){const G=le/ee,R=G<.08&&Math.sin((C+y)*1.9)>-.15,de=G>.86,Me=W>.5?.07:.16;if(R)Y=he?.66:.44,oe=he?.52:.56,j=he?.22:.68,Z=.22,q=.58;else if(de)Y=.15,oe=.2,j=.27,Z=.36,q=.74;else{const pe=(F-.5)*.03;Y=.055+pe,oe=.078+pe,j=.115+pe,Z=Me+F*.08,q=.42+F*.08}}else if(J>2.5||z>=4.55&&z<6.4&&L>.4){const G=.45+L*.55;Y=.045+G*.035,oe=.125+G*.085,j=.115+G*.065,Z=.58+F*.18,q=.58+L*.22}else{const G=Math.abs(C*.5%1)<.04||Math.abs(y*.5%1)<.04?.028:0,R=W>.64?Re((W-.64)*4.5):0;Y=(.078+F*.035-G)*(1-R*.35),oe=(.11+F*.042-G)*(1-R*.24),j=(.162+F*.052-G)*(1-R*.1),Z=(.44+F*.14)*(1-R*.84)+R*.06,q=.55-G*2.5-R*.18}r[te]=Se(Y),r[te+1]=Se(oe),r[te+2]=Se(j),r[te+3]=255;const me=Se(Re(Z));a[te]=me,a[te+1]=me,a[te+2]=me,a[te+3]=255,c[g*t+S]=xe,h[g*t+S]=Re(q)}}const p=dn(h,t,2.5),l=ut(r,t,pt),u=ut(p,t,Le),d=ut(a,t,Le),f=[l,u,d];o?.trackMany(f);const x={id:"saigon-monsoon-terrain",size:t,map:l,normalMap:u,roughnessMap:d,heightData:c,setRepeat(){return x},dispose(){for(const g of f)g.dispose()}};return{textures:x,terrainHalfSize:m,heightData:c,size:t}}function fn(n,e=112){const o=new Ee(n.terrainHalfSize*2,n.terrainHalfSize*2,e,e);o.rotateX(-Math.PI/2);const t=o.attributes.position,s=o.attributes.uv,i=n.size,r=n.heightData;for(let a=0;a<t.count;a++){const c=Re(s.getX(a)),h=Re(1-s.getY(a)),m=Math.min(i-1,Math.round(c*(i-1))),p=Math.min(i-1,Math.round(h*(i-1)));t.setY(a,r[p*i+m])}for(let a=0;a<s.count;a++)s.setY(a,1-s.getY(a));return t.needsUpdate=!0,s.needsUpdate=!0,o.computeVertexNormals(),o}const w=new po,Ge=new H,Fe=new H,Ve=new H(6,4.5,4),_e=new $,mn=new go(new H(0,1,0),0),ft=new H,pn=`
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,vn=`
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
`;function wn(){const n=new ze({vertexShader:pn,fragmentShader:vn,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uDeepColor:{value:new T("#092947")},uHorizonColor:{value:new T("#3886b8")},uEdgeColor:{value:new T("#f87171")}}});return n.userData.tvtCustomShader="FloodWaterGLSL",n}const ke=[[0,0,0,1],[0,0,0,1],[0,0,0,0]];function Xe(n){n.traverse(e=>{if(e instanceof A||e instanceof $e){e.geometry?.dispose();const o=Array.isArray(e.material)?e.material:[e.material];for(const t of o)t&&!t.userData?.sharedMaterial&&t.dispose()}})}function gn(n,e=112,o=6,t=3.55){const s=n.map(f=>new H(f.x,-.22,f.z)),i=new Vt(s),r=[],a=[],c=[],h=[],m=new H,p=new H,l=new H;for(let f=0;f<=e;f++){const x=f/e;i.getPoint(x,m),i.getTangent(x,p).normalize(),l.set(-p.z,0,p.x).normalize();for(let g=0;g<=o;g++){const v=g/o,y=(v-.5)*2*t;r.push(m.x+l.x*y,-.22,m.z+l.z*y),a.push(0,1,0),c.push(x*12,v)}}const u=o+1;for(let f=0;f<e;f++)for(let x=0;x<o;x++){const g=f*u+x,v=g+1,y=(f+1)*u+x,S=y+1;h.push(g,y,v,v,y,S)}const d=new vt;return d.setAttribute("position",new Ze(r,3)),d.setAttribute("normal",new Ze(a,3)),d.setAttribute("uv",new Ze(c,2)),d.setIndex(h),{geometry:d,curve:i}}function Ht(){const o=new Mo;o.moveTo(-.5+.085,-.5),o.lineTo(.5-.085,-.5),o.lineTo(.5,-.5+.085),o.lineTo(.5,.5-.085),o.lineTo(.5-.085,.5),o.lineTo(-.5+.085,.5),o.lineTo(-.5,.5-.085),o.lineTo(-.5,-.5+.085),o.closePath();const t=new bo(o,{depth:1,bevelEnabled:!1,curveSegments:1});return t.rotateX(-Math.PI/2),t.computeVertexNormals(),t}function yn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const i=[[9.2,12.6,15.8,12.2,8.8],[13.4,18.2,22.1,17.5,12.4],[16.2,22.6,26.2,21.4,15.2],[12.8,17.8,21.6,16.8,11.8],[8.6,12,15,11.6,8.2]],r=new B(.84,1,.84),a=new B(.92,1,.14),c=new O(r,e,25),h=new O(a,o,25);c.castShadow=!0,c.receiveShadow=!0;let m=0;for(let d=0;d<5;d++)for(let f=0;f<5;f++){const x=(f-2)*.88,g=(d-2)*.88,v=i[d][f];w.position.set(x,v*.5,g),w.rotation.set(0,0,0),w.scale.set(1,v,1),w.updateMatrix(),c.setMatrixAt(m,w.matrix),w.position.set(x,v*.5+.08,g),w.scale.set(1,v+.15,1),w.updateMatrix(),h.setMatrixAt(m,w.matrix),m+=1}c.instanceMatrix.needsUpdate=!0,h.instanceMatrix.needsUpdate=!0,s.add(c,h);const p=new A(new B(5.6,1.8,5.6),t);p.position.y=.9,p.castShadow=!0,p.receiveShadow=!0,s.add(p);const l=new A(new V(.05,.22,4.4,10),o);l.position.set(0,28.2,0),s.add(l);const u=new A(new qe(.18,10,10),new X({color:16281969}));return u.position.set(0,30.5,0),s.add(u),s}function xn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const i=[new $(2.25,0),new $(2.18,3.2),new $(2.02,7.2),new $(1.78,11.4),new $(1.42,15.2),new $(.95,17.6),new $(.52,18.4),new $(.01,18.55)],r=new xo(i,18);r.scale(1.08,1,.82);const a=new A(r,e);a.castShadow=!0,a.receiveShadow=!0,s.add(a);const c=new A(new V(2.55,2.75,1.4,16),t);c.scale.set(1.05,1,.85),c.position.y=.7,c.receiveShadow=!0,s.add(c);const h=[],m=new V(1.38,1.24,.24,18);m.translate(2.55,12.6,0),h.push(m);for(const u of[-.52,.52]){const d=new V(.09,.11,2.55,7);d.rotateZ(-.68),d.translate(1.85,11.65,u),h.push(d)}const p=new A(fe(h),o);p.castShadow=!0,s.add(p);const l=new A(new ge(.95,1.18,18),new X({color:3718648,side:ae}));return l.rotation.x=-Math.PI/2,l.position.set(2.55,12.74,0),s.add(l),s}function Mn(n,e,o){const t=new Q,s=[],i=new B(15.2,.36,2.15);i.translate(7,1.05,0),s.push(i);for(const C of[2.6,8.6,12.4]){const z=new V(.42,.54,1.9,8);z.translate(C,.15,0),s.push(z)}const r=new A(fe(s),n);r.castShadow=!0,r.receiveShadow=!0,t.add(r);const a=[];for(const C of[-.95,.95]){const z=new V(.26,.42,9.8,10);z.rotateX(C>0?-.1:.1),z.rotateZ(-.24),z.translate(8.8,5.4,C*.52),a.push(z)}const c=new B(.75,.55,1.05);c.rotateZ(-.24),c.translate(9.95,9.95,0),a.push(c);const h=new A(fe(a),e);h.castShadow=!0,t.add(h);const m=[1.4,2.6,3.8,5,6.2,7.4,10.6,11.8,13],p=new V(.032,.032,1,6),l=new O(p,e,m.length*2),u=new H,d=new H,f=new H,x=new H,g=new H(0,1,0),v=new Ot;let y=0;for(let C=0;C<m.length;C++){const z=m[C],L=9.7-Math.abs(C-3.5)*.32,F=8.8+(L-5.4)*.24;for(const W of[-.92,.92]){u.set(F,L,W*.18),d.set(z,1.22,W),f.addVectors(u,d).multiplyScalar(.5),x.subVectors(d,u);const J=x.length();v.setFromUnitVectors(g,x.normalize()),w.position.copy(f),w.quaternion.copy(v),w.scale.set(1,J,1),w.updateMatrix(),l.setMatrixAt(y++,w.matrix)}}l.instanceMatrix.needsUpdate=!0,t.add(l);const S=new B(.28,.1,.14),I=new O(S,o,12);for(let C=0;C<6;C++){const z=1+C*2.4;for(let L=0;L<2;L++)w.position.set(z,1.52,L===0?-.96:.96),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),I.setMatrixAt(C*2+L,w.matrix)}return I.instanceMatrix.needsUpdate=!0,t.add(I),t}function bn(n,e,o,t){const s=new Q;s.position.set(n.x,0,n.z);const i=new A(new V(3.55,3.95,n.height*.62,8),e);i.position.y=n.height*.31,i.castShadow=!0,i.receiveShadow=!0,s.add(i);const r=new A(new V(3.38,3.45,n.height*.38,8),t);r.position.y=n.height*.81,r.castShadow=!0,s.add(r);const a=new A(new V(4.15,3.85,.38,16),o);a.position.y=n.height+.19,a.castShadow=!0,a.receiveShadow=!0,s.add(a);const c=new A(new ge(2.65,3.1,32),new X({color:1096065,side:ae}));c.rotation.x=-Math.PI/2,c.position.y=n.height+.42,s.add(c);const h=new A(new ge(1.1,1.4,24),new X({color:3718648,side:ae}));return h.rotation.x=-Math.PI/2,h.position.y=n.height+.43,s.add(h),s}function fe(n){const e=n.map(t=>{const s=t.index?t.toNonIndexed():t.clone();if(s.getAttribute("normal")||s.computeVertexNormals(),!s.getAttribute("uv")){const i=s.getAttribute("position").count;s.setAttribute("uv",new Ze(new Float32Array(i*2),2))}return s}),o=yo(e,!1);for(const t of n)t.dispose();for(const t of e)t.dispose();if(!o)throw new Error("Failed to merge procedural parts");return o}function Sn(n,e,o,t,s){const i=new Q;i.scale.setScalar(1.36);const r=[],a=new B(1.18,.24,2.75);a.translate(0,.28,0),r.push(a);for(const[y,S]of[[-.6,.82],[.6,.82],[-.6,-.84],[.6,-.84]]){const I=new V(.22,.22,.18,10);I.rotateZ(Math.PI/2),I.translate(y,.22,S),r.push(I)}const c=new A(fe(r),t);c.castShadow=!0,i.add(c);const h=new A(new B(1.24,.94,1.88),e);h.position.set(0,.88,-.36),h.castShadow=!0,h.receiveShadow=!0,h.userData={unitKind:"VAN",unitId:n.vehicleId},i.add(h);const m=new B(1.14,.72,.82);m.translate(0,.76,.96);const p=new B(.86,.26,.56);p.translate(0,1.44,.24);const l=new A(fe([m,p]),o);l.castShadow=!0,i.add(l);const u=new B(.22,.12,.08);u.translate(-.36,.52,1.38);const d=new B(.22,.12,.08);d.translate(.36,.52,1.38),i.add(new A(fe([u,d]),s));const f=new X({color:new T(n.color)}),x=new A(new V(.18,.22,.16,8),f);x.position.set(0,1.62,.24),i.add(x);const g=Ke({mode:"fresnel-barrier",primaryColorHex:n.coldChainClass==="FROZEN"?"#22d3ee":"#38bdf8",accentColorHex:"#ef4444",opacity:.42,additive:!0}),v=new A(new qe(1.75,12,8),g);return v.position.set(0,.85,-.15),v.scale.set(.95,.72,1.35),v.visible=!1,i.add(v),{vehicleId:n.vehicleId,root:i,strobeMat:f,thermalAura:v,thermalAuraMat:g,hitMesh:h,lastPos:new H,lastHeading:0}}function Cn(n,e,o,t){const s=new Q;s.scale.setScalar(1.48);const i=new T(n.color),r=[[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]],a=[],c=new V(.46,.56,.34,8);c.scale(1.1,1,1.35),a.push(c);for(const[I,C]of r){const z=new V(.055,.065,1.42,6);z.rotateZ(Math.PI/2),z.rotateY(I*C>0?-Math.PI/4:Math.PI/4),z.translate(I*.5,.05,C*.5),a.push(z)}const h=new A(fe(a),e);h.castShadow=!0,h.userData={unitKind:"DRONE",unitId:n.droneId},s.add(h);const m=[];for(const[I,C]of r){const z=new So(.48,.055,6,12);z.rotateX(Math.PI/2),z.translate(I,.14,C),m.push(z)}const p=new _({color:988970,emissive:i,emissiveIntensity:.52,metalness:.72,roughness:.25});s.add(new A(fe(m),p));const l=new A(new B(.66,.42,.86),o);l.position.set(0,-.36,0),s.add(l);const u=new B(.82,.03,.12),d=new X({color:14870768}),f=new O(u,d,4);r.forEach(([I,C],z)=>{w.position.set(I,.18,C),w.rotation.set(0,z*.7,0),w.scale.set(1,1,1),w.updateMatrix(),f.setMatrixAt(z,w.matrix)}),f.instanceMatrix.needsUpdate=!0,s.add(f),t.add(s);const x=new vt().setFromPoints([new H(0,.08,0),new H(0,8,0)]),g=new _t({color:i,dashSize:.65,gapSize:.45,transparent:!0,opacity:.6}),v=new $e(x,g);v.computeLineDistances(),t.add(v);const y=new X({color:i,transparent:!0,opacity:.65,side:ae}),S=new A(new ge(.68,1.04,16),y);return S.rotation.x=-Math.PI/2,S.position.y=.09,t.add(S),{droneId:n.droneId,root:s,rotorInstanced:f,rotorOffsets:r,rotorAngle:0,dropLine:v,dropLineMat:g,groundRing:S,groundRingMat:y,hitMesh:h,lastPos:new H,lastHeading:0,lastAltM:n.peakAltitudeM}}class In{runtime;scene;camera;pmrem;sunLight;moonLight;hemiLight;fog;skyMat;riverMat;parallaxMats=[];corridorVolMats=[];nfzMat;terrainMat;riverCurve;bargeMeshes=[];rainInstanced;rainSeeds=[];trafficInstanced;trafficAgents=[];routesGroup=new Q;stopsGroup=new Q;hazardsGroup=new Q;droneArcsGroup=new Q;geofenceGroup=new Q;vanBundles=[];droneBundles=[];floodBundles=[];hitMeshes=[];calloutManager=new ln;livingActors;twinState;activityState=Co({initialPhase:"PEAK_DISPATCH",autoCycle:!0});weatherPreset="MONSOON_SQUALL";shiftProgressPct=15;cameraMode="ISOMETRIC";followedUnit={kind:"DRONE",id:"DRN-01"};overlays={cvrpRoutes:!0,floodInundation:!0,thermalDrift:!1,droneGeofences:!0};reeferFaultActive=!1;running=!0;speedMultiplier=1;hoveredId=null;selectedId=null;simClock=12.5;hudSyncAccum=0;yaw=.54;pitch=.52;distance=76;orbitTarget=new H(6,4.5,4);isPointerDown=!1;didDrag=!1;downX=0;downY=0;startYaw=.54;startPitch=.52;callbacks;constructor(e,o,t){this.twinState=o,this.callbacks=t,this.scene=new Gt;const s=e.getBoundingClientRect(),i=Math.max(320,s.width||960),r=Math.max(240,s.height||640);this.camera=new Ut(44,i/r,.5,420),this.runtime=new rn({container:e,scene:this.scene,camera:this.camera,hasRaycast:!0,enablePostBloomOnHighGpu:!0,bloomOptions:{strength:.24,radius:.42,threshold:1.08},preserveDrawingBuffer:!1});const a=this.runtime.registry;this.pmrem=new Fo(this.runtime.renderer,"summer"),a.track(this.pmrem),this.fog=new Tt("#3c5a7d",.0031),this.scene.fog=this.fog,this.hemiLight=new mo("#4f7cb0","#1a2333",.86),this.scene.add(this.hemiLight),this.sunLight=new xt("#8ec5f0",1.85),this.sunLight.position.set(-68,56,-52),this.sunLight.castShadow=!0;const c=this.runtime.tierProfile.shadowMapSize;this.sunLight.shadow.mapSize.set(c,c),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=220,this.sunLight.shadow.camera.left=-56,this.sunLight.shadow.camera.right=56,this.sunLight.shadow.camera.top=56,this.sunLight.shadow.camera.bottom=-56,this.sunLight.shadow.bias=-6e-4,this.scene.add(this.sunLight),this.moonLight=new xt("#7dd3fc",.78),this.moonLight.position.set(58,48,54),this.scene.add(this.moonLight),this.skyMat=Ko(.84),a.track(this.skyMat);const h=a.track(new qe(270,20,14)),m=new A(h,this.skyMat);m.frustumCulled=!1,this.scene.add(m);const p=un(o.nodes,o.edges,a,512),l=a.track(fn(p,112));this.terrainMat=a.track(new _({map:p.textures.map,normalMap:p.textures.normalMap,normalScale:new $(.85,.85),roughnessMap:p.textures.roughnessMap,roughness:.74,metalness:.16}));const u=new A(l,this.terrainMat);u.receiveShadow=!0,this.scene.add(u);const d=a.track(new Ee(660,660));d.rotateX(-Math.PI/2);const f=a.track(new _({color:727340,roughness:.76,metalness:.12})),x=new A(d,f);x.position.y=-.32,this.scene.add(x);const g=No({size:256,repeatX:2,repeatY:2,registry:a}),v=Bo({preset:"brushed-titanium",size:256,registry:a}),y=Wo({size:256,repeatX:2,repeatY:2,registry:a}),S=Uo({pattern:"twill",size:256,registry:a}),I=a.track(new _({map:g.map,normalMap:g.normalMap,roughnessMap:g.roughnessMap,color:9741240,roughness:.76,metalness:.12})),C=a.track(new _({map:v.map,normalMap:v.normalMap,roughnessMap:v.roughnessMap,metalnessMap:v.metalnessMap,roughness:.34,metalness:.86})),z=a.track(new _({map:y.map,normalMap:y.normalMap,roughnessMap:y.roughnessMap,color:9082278,roughness:.62,metalness:.1})),L=a.track(new _({map:S.map,normalMap:S.normalMap,roughnessMap:S.roughnessMap,metalnessMap:S.metalnessMap,roughness:.32,metalness:.52}));this.riverMat=_o({waveScale:.34,waveSpeed:1.25,shorelineZ:0,shorelineWidth:2.2,reflectors:[{x:15.5,z:-11.5,width:4.5,heightWeight:2.4,colorHex:"#ffba6b"},{x:-4.2,z:5.5,width:3.8,heightWeight:1.9,colorHex:"#60c4ff"},{x:19.5,z:6.5,width:4.2,heightWeight:2,colorHex:"#2dd4bf"},{x:8.8,z:0,width:6.5,heightWeight:1.35,colorHex:"#f5b041"},{x:19.2,z:-21.5,width:4.6,heightWeight:1.1,colorHex:"#10b981"},{x:-12,z:-10,width:5,heightWeight:1.2,colorHex:"#f4a261"}]}),a.track(this.riverMat);const{geometry:F,curve:W}=gn(o.riverPoints,72,4,3.7);this.riverCurve=W,a.track(F);const J=new A(F,this.riverMat);this.scene.add(J);const He=a.track(new _({color:1976635,roughness:.55,metalness:.4})),xe=a.track(new _({color:1013358,roughness:.48,metalness:.35})),le=a.track(new _({color:11817737,roughness:.5,metalness:.3}));for(let b=0;b<2;b++){const D=new Q,k=new B(1.15,.36,3.1);k.translate(0,.08,0);const P=new Mt(.62,.9,4);P.rotateX(Math.PI/2),P.rotateY(Math.PI/4),P.translate(0,.08,1.95),D.add(new A(fe([k,P]),He));const E=new B(.86,.44,1.1);E.translate(0,.46,.35);const N=new B(.86,.44,.95);N.translate(0,.46,-.78),D.add(new A(fe([E,N]),b===0?xe:le)),this.scene.add(D),this.bargeMeshes.push(D)}const ee=Pt({gridCols:4,gridRows:10,roomDepth:.65,seed:19,occupancyRatio:.6,mullionWidth:.055,transomWidth:.045,mullionColorHex:"#0d192c"}),he=Pt({gridCols:2,gridRows:5,roomDepth:.62,seed:73,occupancyRatio:.52,mullionWidth:.06,transomWidth:.05,mullionColorHex:"#0c1626"});a.trackMany([ee,he]),this.parallaxMats.push(ee,he);const te=a.track(new X({color:16498468}));this.scene.add(Mn(I,C,te));const Y=new Map(o.nodes.map(b=>[b.id,b])),oe=a.track(new B(1,.3,1.75)),j=o.edges.filter(b=>b.roadClass==="BRIDGE"&&b.name!=="Ba Son Bridge");if(j.length>0){const b=new O(oe,I,j.length);b.castShadow=!0,b.receiveShadow=!0,j.forEach((D,k)=>{const P=Y.get(D.from),E=Y.get(D.to);if(!P||!E)return;const N=Math.hypot(E.x-P.x,E.z-P.z);w.position.set((P.x+E.x)*.5,.85,(P.z+E.z)*.5),w.rotation.set(0,-Math.atan2(E.z-P.z,E.x-P.x),0),w.scale.set(N,1,1),w.updateMatrix(),b.setMatrixAt(k,w.matrix)}),b.instanceMatrix.needsUpdate=!0,this.scene.add(b)}const Z=[],q=[];for(const b of o.buildings)if(b.tier==="LANDMARK")if(b.landmarkKind==="LANDMARK_81")this.scene.add(yn(b,ee,C,I));else if(b.landmarkKind==="BITEXCO")this.scene.add(xn(b,ee,C,I));else if(b.landmarkKind==="VERTIPORT_HUB")this.scene.add(bn(b,I,C,ee));else{const D=new Q;D.position.set(b.x,0,b.z);const k=a.track(Ht()),P=new A(k,ee);P.scale.set(2.8,b.height,2.8),P.position.set(-1.1,0,-.3),P.castShadow=!0,P.receiveShadow=!0;const E=new A(k,ee);E.scale.set(2.3,b.height*.72,2.5),E.position.set(1.5,0,.4),E.castShadow=!0,E.receiveShadow=!0;const N=new A(a.track(new B(6,1.5,4.2)),z);N.position.set(.2,.75,.05),D.add(P,E,N),this.scene.add(D)}else b.tier==="HIGHRISE"||b.tier==="MIDRISE"?Z.push(b):q.push(b);const me=a.track(Ht());if(Z.length>0){const b=new O(me,he,Z.length);b.castShadow=!0,b.receiveShadow=!0;const D=a.track(new B(.45,.55,.45)),k=new O(D,C,Z.length);Z.forEach((P,E)=>{w.position.set(P.x,0,P.z),w.rotation.set(0,0,0),w.scale.set(P.width,P.height,P.depth),w.updateMatrix(),b.setMatrixAt(E,w.matrix),w.position.set(P.x+P.width*.14,P.height+.27,P.z-P.depth*.12),w.scale.set(P.width*.45,1,P.depth*.42),w.updateMatrix(),k.setMatrixAt(E,w.matrix)}),b.instanceMatrix.needsUpdate=!0,k.instanceMatrix.needsUpdate=!0,this.scene.add(b,k)}if(q.length>0){const b=a.track(new B(1,1,1)),D=new O(b,z,q.length);D.castShadow=!0,D.receiveShadow=!0,q.forEach((k,P)=>{w.position.set(k.x,k.height*.5,k.z),w.rotation.set(0,0,0),w.scale.set(k.width,k.height,k.depth),w.updateMatrix(),D.setMatrixAt(P,w.matrix)}),D.instanceMatrix.needsUpdate=!0,this.scene.add(D)}const G=[];for(let b=4;b<96;b+=4){const D=b/100,k=W.getPoint(D),P=W.getTangent(D).normalize(),E=-P.z,N=P.x,ne=b%8===0?1:-1,ve=k.x+E*4.9*ne,se=k.z+N*4.9*ne;Math.abs(ve)<42&&Math.abs(se)<42&&Math.abs(se)>2.8&&G.push([ve,se])}if(G.length>0){const b=a.track(new V(.08,.16,2.3,7)),D=a.track(new _({color:3878694,roughness:.85})),k=a.track(new Mt(.95,.58,6)),P=a.track(new _({color:1394484,roughness:.72,metalness:.05})),E=new O(b,D,G.length),N=new O(k,P,G.length*2);G.forEach(([ne,ve],se)=>{const Pe=(se%5-2)*.05;w.position.set(ne,1.15,ve),w.rotation.set(Pe,se*1.1,Pe*.8),w.scale.set(1,.9+se%3*.14,1),w.updateMatrix(),E.setMatrixAt(se,w.matrix),w.position.set(ne+Pe*1.1,2.35,ve+Pe*.8),w.rotation.set(0,se*.9,0),w.scale.set(1.15,.85,1.15),w.updateMatrix(),N.setMatrixAt(se*2,w.matrix),w.position.set(ne+Pe*1.1,2.68,ve+Pe*.8),w.rotation.set(0,se*.9+.5,0),w.scale.set(.75,.95,.75),w.updateMatrix(),N.setMatrixAt(se*2+1,w.matrix)}),E.instanceMatrix.needsUpdate=!0,N.instanceMatrix.needsUpdate=!0,this.scene.add(E,N)}const R=[];for(const b of o.edges){if(b.roadClass!=="EXPRESSWAY")continue;const D=Y.get(b.from),k=Y.get(b.to);!D||!k||(R.push([(D.x+k.x)*.5,(D.z+k.z)*.5]),this.trafficAgents.push({ax:D.x,az:D.z,bx:k.x,bz:k.z,offset:this.trafficAgents.length*.19%1,speed:.18+this.trafficAgents.length%4*.04,laneOffset:.42,isTail:!1},{ax:k.x,az:k.z,bx:D.x,bz:D.z,offset:(this.trafficAgents.length*.37+.4)%1,speed:.16+this.trafficAgents.length%3*.05,laneOffset:.42,isTail:!0}))}const de=R.slice(0,44);if(de.length>0){const b=a.track(new V(.04,.06,2.2,5)),D=a.track(new vo(.14,0)),k=new O(b,C,de.length),P=new O(D,te,de.length);de.forEach(([E,N],ne)=>{w.position.set(E+1.4,1.1,N+1.4),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),k.setMatrixAt(ne,w.matrix),w.position.set(E+1.4,2.24,N+1.4),w.updateMatrix(),P.setMatrixAt(ne,w.matrix)}),k.instanceMatrix.needsUpdate=!0,P.instanceMatrix.needsUpdate=!0,this.scene.add(k,P)}const Me=this.trafficAgents.slice(0,42);this.trafficAgents.length=0,this.trafficAgents.push(...Me);const pe=a.track(new B(.28,.12,1.35)),De=a.track(new X({color:16777215}));this.trafficInstanced=new O(pe,De,Math.max(1,this.trafficAgents.length));const Ie=new T(16498468),Qe=new T(16347926);this.trafficAgents.forEach((b,D)=>{this.trafficInstanced.setColorAt(D,b.isTail?Qe:Ie)}),this.trafficInstanced.instanceColor&&(this.trafficInstanced.instanceColor.needsUpdate=!0),this.scene.add(this.trafficInstanced);const Ne=110,Je=a.track(new Ee(.05,1.75)),et=a.track(new X({color:12575743,transparent:!0,opacity:.24,depthWrite:!1,side:ae}));this.rainInstanced=new O(Je,et,Ne);for(let b=0;b<Ne;b++){const D=b*73.13%92-46,k=b*41.79%92-46,P=b*17.3%36;this.rainSeeds.push({x:D,y:P,z:k,speed:22+b%7*2.8,len:.8+b%4*.25})}this.scene.add(this.rainInstanced),this.nfzMat=Ke({mode:"fresnel-barrier",primaryColorHex:"#f59e0b",accentColorHex:"#fbbf24",opacity:.32,additive:!0}),a.track(this.nfzMat);for(const b of o.noFlyZones){const D=new A(a.track(new V(b.radiusUnits,b.radiusUnits,10.5,32,1,!0)),this.nfzMat);D.position.set(b.x,5.25,b.z),this.geofenceGroup.add(D);const k=new A(a.track(new ge(b.radiusUnits-.35,b.radiusUnits,48)),a.track(new X({color:16096779,side:ae,transparent:!0,opacity:.65})));k.rotation.x=-Math.PI/2,k.position.set(b.x,.08,b.z),this.geofenceGroup.add(k)}this.scene.add(this.geofenceGroup),this.scene.add(this.routesGroup,this.stopsGroup,this.hazardsGroup,this.droneArcsGroup);const tt=a.track(new _({map:v.map,normalMap:v.normalMap,roughnessMap:v.roughnessMap,color:15266296,roughness:.28,metalness:.36})),ot=a.track(new _({color:1976635,roughness:.32,metalness:.62})),nt=a.track(new _({color:988970,roughness:.78,metalness:.2})),st=a.track(new X({color:16708551})),it=a.track(new _({color:14742270,roughness:.24,metalness:.3}));for(const b of o.vans){const D=Sn(b,tt,ot,nt,st);this.scene.add(D.root),this.vanBundles.push(D),this.hitMeshes.push(D.hitMesh)}for(const b of o.drones){const D=Cn(b,L,it,this.scene);this.droneBundles.push(D),this.hitMeshes.push(D.hitMesh)}this.livingActors=zo(this.scene,a),this.rebuildDynamicLayers(o),this.applyAtmosphere(0),this.camera.position.set(39.9,37.8,60.6),Ve.set(6,4.5,4),this.camera.lookAt(Ve),this.attachPointerListeners(),this.runtime.start((b,D)=>this.onFrame(b,D)),this.runtime.renderSingleFrame(.016)}setActivityPhase(e){this.activityState=Do(this.activityState,e),this.callbacks.onActivityStateChanged?.(this.activityState),this.livingActors.update(.016,this.simClock,St(this.activityState),!0)}toggleActivityAutoCycle(){this.activityState=Io(this.activityState),this.callbacks.onActivityStateChanged?.(this.activityState)}getActivityState(){return this.activityState}updateTwinState(e){this.twinState=e,this.rebuildDynamicLayers(e),this.runtime.invalidateShadows()}setWeatherPreset(e){this.weatherPreset=e,this.applyAtmosphere(this.simClock),this.runtime.invalidateShadows()}setShiftProgressPct(e){this.shiftProgressPct=Math.max(0,Math.min(100,e)),this.applyAtmosphere(this.simClock)}setCameraMode(e){this.cameraMode=e,this.selectedId=e==="ISOMETRIC"?null:this.followedUnit.id}setFollowedUnit(e,o){this.followedUnit={kind:e,id:o},this.cameraMode!=="ISOMETRIC"&&(this.selectedId=o)}setOverlays(e){this.overlays=e,this.routesGroup.visible=e.cvrpRoutes,this.hazardsGroup.visible=e.floodInundation,this.geofenceGroup.visible=e.droneGeofences;for(const o of this.vanBundles)o.thermalAura.visible=e.thermalDrift||this.reeferFaultActive}setReeferFaultActive(e){this.reeferFaultActive=e;for(const o of this.vanBundles){const t=e&&o.vehicleId==="VEH-F01";o.thermalAura.visible=this.overlays.thermalDrift||t,o.thermalAuraMat.uniforms.uPrimaryColor.value.set(t?"#ef4444":"#22d3ee"),t&&o.strobeMat.color.set("#ef4444")}}setSimulationMotion(e,o){this.running=e,this.speedMultiplier=o}resetCamera(){this.yaw=.54,this.pitch=.52,this.distance=76,this.orbitTarget.set(6,4.5,4),this.cameraMode="ISOMETRIC"}applyAtmosphere(e){const o=ct(this.weatherPreset,this.shiftProgressPct),t=o.atmosphere;this.pmrem.applyToScene(this.scene,this.runtime.renderer,t.hours,t.season,{sunLight:this.sunLight,moonLight:this.moonLight,hemiLight:this.hemiLight,fog:this.fog,sunDistance:120}),this.sunLight.color.set(t.sunColorHex),this.sunLight.intensity=t.sunIntensity,this.moonLight.color.set(t.moonColorHex),this.moonLight.intensity=t.moonIntensity,this.hemiLight.color.set(t.ambientSkyHex),this.hemiLight.groundColor.set(t.ambientGroundHex),this.hemiLight.intensity=t.hemiIntensity,this.fog.color.set(t.fogColorHex),this.fog.density=t.fogDensity,this.scene.environmentIntensity=t.envIntensity,this.runtime.renderer.toneMappingExposure=t.exposure,this.skyMat.uniforms.uCloudCoverage.value=o.cloudCoverage,It(this.skyMat,t,e),Dt(this.riverMat,t,e,ke);for(const i of this.parallaxMats)$o(i,t);this.terrainMat.roughness=.92-o.asphaltWetness*.34;const s=this.rainInstanced.material;s.opacity=o.rainIntensity*.28,this.rainInstanced.visible=o.rainIntensity>.1;for(const i of this.floodBundles)i.waterMat&&(i.waterMat.uniforms.uTime.value=e,i.waterMat.uniforms.uDeepColor.value.set(t.waterDeepHex),i.waterMat.uniforms.uHorizonColor.value.set(t.horizonColorHex))}rebuildDynamicLayers(e){for(;this.routesGroup.children.length>0;){const t=this.routesGroup.children[0];this.routesGroup.remove(t),Xe(t)}for(;this.stopsGroup.children.length>0;){const t=this.stopsGroup.children[0];this.stopsGroup.remove(t),Xe(t)}for(;this.hazardsGroup.children.length>0;){const t=this.hazardsGroup.children[0];this.hazardsGroup.remove(t),Xe(t)}for(;this.droneArcsGroup.children.length>0;){const t=this.droneArcsGroup.children[0];this.droneArcsGroup.remove(t),Xe(t)}this.corridorVolMats.length=0,this.floodBundles=[];const o=ct(this.weatherPreset,this.shiftProgressPct).atmosphere;for(const t of e.vans){if(t.waypointsXZ.length>=2){const i=t.waypointsXZ.map(h=>new H(h.x,.26,h.z)),r=new Vt(i,!1,"catmullrom",.12),a=new bt(r,Math.max(16,i.length*5),t.isRerouted?.28:.2,5,!1),c=new X({color:t.isRerouted?1096065:new T(t.color).getHex(),transparent:!0,opacity:t.isRerouted?.92:.78});this.routesGroup.add(new A(a,c))}if(t.isRerouted&&t.baselineWaypointsXZ.length>=2){const i=t.baselineWaypointsXZ.map(a=>new H(a.x,.18,a.z)),r=new $e(new vt().setFromPoints(i),new _t({color:15680580,dashSize:.9,gapSize:.6,transparent:!0,opacity:.72}));r.computeLineDistances(),this.routesGroup.add(r)}const s=this.vanBundles.find(i=>i.vehicleId===t.vehicleId);if(s){const i=this.reeferFaultActive&&t.vehicleId==="VEH-F01";s.strobeMat.color.set(i?"#ef4444":t.isRerouted?"#f59e0b":t.color)}}if(e.stops.length>0){const t=new V(.18,.34,1,6),s=new _({color:16777215,emissive:959977,emissiveIntensity:.35,roughness:.3,metalness:.35}),i=new O(t,s,e.stops.length),r=new ge(.58,1,14);r.rotateX(-Math.PI/2);const a=new X({color:16777215,side:ae,transparent:!0,opacity:.8}),c=new O(r,a,e.stops.length),h=this.runtime.scratch.colorA;e.stops.forEach((m,p)=>{const l=m.isCustom?1096065:m.coldChainClass==="FROZEN"?2282478:3718648,u=m.isCustom?3.8:1.7;w.position.set(m.x,u*.5,m.z),w.rotation.set(0,0,0),w.scale.set(1,u,1),w.updateMatrix(),i.setMatrixAt(p,w.matrix),h.setHex(l),i.setColorAt(p,h);const d=m.isCustom?1.45:1;w.position.set(m.x,.09,m.z),w.scale.set(d,1,d),w.updateMatrix(),c.setMatrixAt(p,w.matrix),c.setColorAt(p,h)}),i.instanceMatrix.needsUpdate=!0,c.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),c.instanceColor&&(c.instanceColor.needsUpdate=!0),this.stopsGroup.add(i,c)}for(const t of e.hazards){const s=t.kind==="FLOOD_ZONE",i=new Q;i.position.set(t.x,0,t.z);let r;if(s){r=wn(),r.uniforms.uTime.value=this.simClock,r.uniforms.uDeepColor.value.set(o.waterDeepHex),r.uniforms.uHorizonColor.value.set(o.horizonColorHex);const m=new Ee(t.radiusUnits*2,t.radiusUnits*2);m.rotateX(-Math.PI/2);const p=new A(m,r);p.position.y=.11,i.add(p)}const a=Ke({mode:"fresnel-barrier",primaryColorHex:s?"#0ea5e9":"#f59e0b",accentColorHex:s?"#ef4444":"#fde047",opacity:s?.42:.44,additive:!0}),c=new A(new V(t.radiusUnits,t.radiusUnits*1.02,s?1.35:1.9,20,1,!0),a);c.position.y=s?.72:.96,i.add(c);const h=new A(new ge(t.radiusUnits*.88,t.radiusUnits,24),new X({color:s?16281969:16498468,transparent:!0,opacity:.82,side:ae,depthWrite:!1}));h.rotation.x=-Math.PI/2,h.position.y=.14,i.add(h),this.hazardsGroup.add(i),this.floodBundles.push({hazardId:t.id,kind:t.kind,root:i,ringMesh:h,barrierMat:a,waterMat:r})}if(e.drones.length>0){const t=new ge(1.02,1.56,18);t.rotateX(-Math.PI/2);const s=new X({color:16777215,transparent:!0,opacity:.82,side:ae}),i=new O(t,s,e.drones.length),r=this.runtime.scratch.colorA;e.drones.forEach((a,c)=>{const[h,m,p,l]=a.controlPoints3D,u=new wo(new H(h.x,h.y,h.z),new H(m.x,m.y,m.z),new H(p.x,p.y,p.z),new H(l.x,l.y,l.z)),d=a.status==="FLOOD_AIR_BYPASS",f=d?"#059669":"#0284c7",x=d?"#34d399":"#38bdf8",g=Ke({mode:"streamline-ribbon",primaryColorHex:f,accentColorHex:x,opacity:d?.78:.64,additive:!1});this.corridorVolMats.push(g);const v=new A(new bt(u,28,d?.21:.16,6,!1),g);this.droneArcsGroup.add(v),w.position.set(a.destination.x,.12,a.destination.z),w.rotation.set(0,0,0),w.scale.set(1,1,1),w.updateMatrix(),i.setMatrixAt(c,w.matrix),r.set(x),i.setColorAt(c,r);const y=this.droneBundles.find(S=>S.droneId===a.droneId);y&&(y.dropLineMat.color.set(x),y.groundRingMat.color.set(x))}),i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),this.droneArcsGroup.add(i)}this.routesGroup.visible=this.overlays.cvrpRoutes,this.hazardsGroup.visible=this.overlays.floodInundation,this.geofenceGroup.visible=this.overlays.droneGeofences}onFrame(e,o){const t=this.runtime.scratch;this.running&&(this.simClock+=e*(.62+this.speedMultiplier*.24));const s=this.activityState.activePhase,i=Po(this.activityState,this.running?e:e*.35);this.activityState=i,i.activePhase!==s&&this.callbacks.onActivityStateChanged?.(i),this.livingActors.update(e,o,St(i));const r=this.twinState;for(let l=0;l<this.bargeMeshes.length;l++){const u=(this.simClock*.018+l*.48)%.88+.06;this.riverCurve.getPoint(u,t.vec3A),this.riverCurve.getTangent(u,t.vec3B).normalize();const d=Math.atan2(t.vec3B.x,t.vec3B.z);this.bargeMeshes[l].position.set(t.vec3A.x,-.18,t.vec3A.z),this.bargeMeshes[l].rotation.y=d,ke[l][0]=t.vec3A.x,ke[l][1]=t.vec3A.z,ke[l][2]=Math.atan2(t.vec3B.z,t.vec3B.x),ke[l][3]=.92}const c=ct(this.weatherPreset,this.shiftProgressPct).atmosphere;It(this.skyMat,c,o),Dt(this.riverMat,c,o,ke),Ue(this.nfzMat,o,{pulseRadius:o*2.5%12});for(let l=0;l<this.corridorVolMats.length;l++)Ue(this.corridorVolMats[l],o);for(let l=0;l<this.floodBundles.length;l++){const u=this.floodBundles[l];Ue(u.barrierMat,o,{pulseRadius:(o*2.2+l*2.1)%8.5}),u.waterMat&&(u.waterMat.uniforms.uTime.value=o);const d=(o*.55+l*.31)%1,f=.7+d*.42;u.ringMesh.scale.set(f,f,1),u.ringMesh.material.opacity=(1-d)*.85}for(let l=0;l<this.trafficAgents.length;l++){const u=this.trafficAgents[l],d=(u.offset+this.simClock*u.speed)%1,f=u.bx-u.ax,x=u.bz-u.az,g=Math.hypot(f,x)||1,v=-x/g*u.laneOffset,y=f/g*u.laneOffset;w.position.set(u.ax+f*d+v,.14,u.az+x*d+y),w.rotation.set(0,Math.atan2(f,x),0),w.scale.set(1,1,1),w.updateMatrix(),this.trafficInstanced.setMatrixAt(l,w.matrix)}if(this.trafficInstanced.instanceMatrix.needsUpdate=!0,this.rainInstanced.visible){for(let l=0;l<this.rainSeeds.length;l++){const u=this.rainSeeds[l];let d=(u.y-o*u.speed)%36;d<0&&(d+=36);const f=(36-d)*.14;w.position.set(u.x+f,d,u.z+f*.4),w.rotation.set(.06,0,-.14),w.scale.set(1,u.len,1),w.updateMatrix(),this.rainInstanced.setMatrixAt(l,w.matrix)}this.rainInstanced.instanceMatrix.needsUpdate=!0}const h=this.shiftProgressPct*.008;for(let l=0;l<r.vans.length;l++){const u=r.vans[l],d=this.vanBundles[l];if(!d||u.waypointsXZ.length<2)continue;const f=u.speedKmh/44*.017,x=(u.progressOffset+h+this.simClock*f)%1,g=Ao(u.waypointsXZ,x);d.root.position.set(g.x,.08,g.z),d.root.rotation.y=g.headingRad,d.lastPos.set(g.x,.08,g.z),d.lastHeading=g.headingRad,d.thermalAura.visible&&Ue(d.thermalAuraMat,o,{pulseRadius:o*1.6%2.2})}for(let l=0;l<r.drones.length;l++){const u=r.drones[l],d=this.droneBundles[l];if(!d||u.sampledArc3D.length<2)continue;const f=u.phaseOffset*Math.PI*2+this.simClock*.34,x=.22+.58*(.5-.5*Math.cos(f)),g=Math.sin(f)>=0,v=ko(u.sampledArc3D,x),y=g?v.headingRad:v.headingRad+Math.PI;d.root.position.set(v.x,v.y,v.z),d.root.rotation.y=y,d.root.rotation.x=.14,d.lastPos.set(v.x,v.y,v.z),d.lastHeading=y,d.lastAltM=v.altitudeM,d.rotorAngle+=e*32;for(let I=0;I<d.rotorOffsets.length;I++){const[C,z]=d.rotorOffsets[I];w.position.set(C,.18,z),w.rotation.set(0,I%2===0?d.rotorAngle:-d.rotorAngle,0),w.scale.set(1,1,1),w.updateMatrix(),d.rotorInstanced.setMatrixAt(I,w.matrix)}d.rotorInstanced.instanceMatrix.needsUpdate=!0;const S=d.dropLine.geometry.attributes.position;S.setXYZ(0,v.x,.08,v.z),S.setXYZ(1,v.x,v.y-.52,v.z),S.needsUpdate=!0,d.dropLine.computeLineDistances(),d.groundRing.position.set(v.x,.09,v.z)}let m=86,p=142;if(this.cameraMode==="DRONE_FOLLOW"){const l=this.droneBundles.find(u=>this.followedUnit.kind==="DRONE"&&u.droneId===this.followedUnit.id)??this.droneBundles[0];if(l){const u=-Math.sin(l.lastHeading)*19,d=-Math.cos(l.lastHeading)*19,f=Math.cos(l.lastHeading)*11.2,x=-Math.sin(l.lastHeading)*11.2;Ge.set(l.lastPos.x+u+f,l.lastPos.y+9.5,l.lastPos.z+d+x),Fe.set(l.lastPos.x+Math.sin(l.lastHeading)*4.5,l.lastPos.y-3.6,l.lastPos.z+Math.cos(l.lastHeading)*4.5),m=l.lastAltM,p=Math.round((l.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="STREET_CHASE"){const l=this.vanBundles.find(u=>this.followedUnit.kind==="VAN"&&u.vehicleId===this.followedUnit.id)??this.vanBundles[0];if(l){const u=-Math.sin(l.lastHeading)*11.5,d=-Math.cos(l.lastHeading)*11.5,f=Math.cos(l.lastHeading)*4.8,x=-Math.sin(l.lastHeading)*4.8;Ge.set(l.lastPos.x+u+f,7.2,l.lastPos.z+d+x),Fe.set(l.lastPos.x+Math.sin(l.lastHeading)*5,1.4,l.lastPos.z+Math.cos(l.lastHeading)*5),p=Math.round((l.lastHeading*180/Math.PI+360)%360)}}else if(this.cameraMode==="GIS_SYNC")Ge.set(4,102,22),Fe.set(4,0,2);else{const l=this.distance*Math.cos(this.pitch),u=this.distance*Math.sin(this.pitch);Ge.set(this.orbitTarget.x+Math.sin(this.yaw)*l,u,this.orbitTarget.z+Math.cos(this.yaw)*l),Fe.copy(this.orbitTarget)}if(Rt(this.camera.position,Ge,6.2,e),Rt(Ve,Fe,6.2,e),this.camera.lookAt(Ve),this.hudSyncAccum+=e,this.hudSyncAccum>=.35){this.hudSyncAccum=0;const l=window.__TVT_STAGE_METRICS__,u=l?Math.round(l.fpsRolling):60,d=u>0?1e3/u:16.7,f=[];for(const v of this.vanBundles){const y=r.vans.find(S=>S.vehicleId===v.vehicleId);y&&f.push({id:y.vehicleId,worldPos:[v.lastPos.x,v.lastPos.y+2.5,v.lastPos.z],title:y.plate,subtitle:`${y.currentTempC.toFixed(1)}°C · ${y.speedKmh} km/h`,badge:y.isRerouted?"A* DETOUR":y.coldChainClass})}for(const v of this.droneBundles){const y=r.drones.find(S=>S.droneId===v.droneId);y&&f.push({id:y.droneId,worldPos:[v.lastPos.x,v.lastPos.y+1.8,v.lastPos.z],title:`${y.droneId} · ${y.callsign}`,subtitle:`ALT ${v.lastAltM.toFixed(0)}m · ${y.coldBoxTempC.toFixed(1)}°C`,badge:y.status==="FLOOD_AIR_BYPASS"?"AIR-BYPASS":"EXPRESS"})}const x=this.runtime.container.getBoundingClientRect(),g=this.calloutManager.projectVisiblePins(f,{hoveredId:this.hoveredId,selectedId:this.selectedId,maxCompared:0},this.camera,Math.max(320,x.width),Math.max(240,x.height));this.callbacks.onTelemetryTick({fps:u,frameTimeMs:d,altitudeM:Number(tn(m,m,1,e).toFixed(1)),headingDeg:p,calloutPins:g})}}handlePointerDown=e=>{e.button===0&&(this.isPointerDown=!0,this.didDrag=!1,this.downX=e.clientX,this.downY=e.clientY,this.startYaw=this.yaw,this.startPitch=this.pitch)};lastHoverRaycastMs=0;handlePointerMove=e=>{if(this.isPointerDown){const a=e.clientX-this.downX,c=e.clientY-this.downY;Math.hypot(a,c)>5&&(this.didDrag=!0,this.cameraMode==="ISOMETRIC"&&(this.yaw=this.startYaw-a*.006,this.pitch=Math.max(.26,Math.min(1.18,this.startPitch+c*.005))));return}const o=performance.now();if(o-this.lastHoverRaycastMs<45)return;this.lastHoverRaycastMs=o;const s=this.runtime.renderer.domElement.getBoundingClientRect();if(s.width<=0||s.height<=0||e.clientX<s.left||e.clientX>s.right||e.clientY<s.top||e.clientY>s.bottom)return;_e.set((e.clientX-s.left)/s.width*2-1,-((e.clientY-s.top)/s.height)*2+1),this.runtime.scratch.raycaster.setFromCamera(_e,this.camera);const i=this.runtime.scratch.raycaster.intersectObjects(this.hitMeshes,!1),r=i.length>0?i[0].object.userData.unitId??null:null;r!==this.hoveredId&&(this.hoveredId=r,this.callbacks.onHoverChanged(r))};handlePointerUp=e=>{const o=this.didDrag,t=this.isPointerDown;if(this.isPointerDown=!1,!t||o)return;const i=this.runtime.renderer.domElement.getBoundingClientRect();if(i.width<=0||i.height<=0||e.clientX<i.left||e.clientX>i.right||e.clientY<i.top||e.clientY>i.bottom)return;_e.set((e.clientX-i.left)/i.width*2-1,-((e.clientY-i.top)/i.height)*2+1);const r=this.runtime.scratch.raycaster;r.setFromCamera(_e,this.camera);const a=r.intersectObjects(this.hitMeshes,!1);if(a.length>0){const c=a[0].object.userData;if(c.unitKind&&c.unitId){this.selectedId=c.unitId,this.callbacks.onUnitPicked(c.unitKind,c.unitId);return}}if(r.ray.intersectPlane(mn,ft)){const c=Number(Math.max(-42,Math.min(42,ft.x)).toFixed(2)),h=Number(Math.max(-42,Math.min(42,ft.z)).toFixed(2));this.callbacks.onGroundClicked(c,h)}};handleWheel=e=>{(e.ctrlKey||e.metaKey||e.altKey)&&(e.preventDefault(),this.distance=Math.max(32,Math.min(126,this.distance+(e.deltaY>0?4.5:-4.5))))};attachPointerListeners(){const e=this.runtime.renderer.domElement;e.addEventListener("pointerdown",this.handlePointerDown),window.addEventListener("pointermove",this.handlePointerMove,{passive:!0}),window.addEventListener("pointerup",this.handlePointerUp),e.addEventListener("wheel",this.handleWheel,{passive:!1})}dispose(){const e=this.runtime.renderer.domElement;e.removeEventListener("pointerdown",this.handlePointerDown),window.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),e.removeEventListener("wheel",this.handleWheel),this.livingActors.dispose(),this.runtime.dispose()}}export{In as S};
