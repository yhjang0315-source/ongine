// Close-up stage. A picture per look is bent in a fragment shader: the head turns on the neck, the tail swings from its root,
// lids close over the eyes and the chest breathes. It is drawn small, one dot per canvas pixel, and shown enlarged, so it sits in the pixel world. img/dog/marks.json gives eyes, nose and tail in percent of each picture.
const TRICK = [
  ['pet', '쓰다듬기'],
  ['tilt', '갸우뚱'],
  ['bow', '인사'],
  ['wink', '윙크'],
  ['shake', '털기'],
  ['sniff', '킁킁'],
  ['play', '놀자'],
];
// pictures in img/tools.webp that show a bowl or a can; the rest is eaten from the hand
const BOWLS = [0, 1, 2, 3, 4, 9, 23],
  toolAt = (i) => `--x:${i % 5};--y:${(i / 5) | 0}`,
  foodsOf = (globalThis.foodsOf = (W, kind) => W.foods.filter((f) => f[6].includes(kind)));
const DID = {
  tilt: '고개를 갸우뚱. 뭐라고 했는지 궁금한가 봐요.',
  bow: '고개를 푹 숙였다 들어요.',
  wink: '한쪽 눈만 깜빡.',
  shake: '온몸을 부르르 털어요.',
  sniff: '코를 씰룩씰룩',
  play: '엉덩이를 들고 꼬리를 흔들어요. 놀자!',
  bath: '따뜻한 물로 흙을 씻겨요.',
  brush: '엉킨 털을 살살 빗어요.',
  med: '치즈에 싸서 먹였어요. 이번엔 안 뱉었어요.',
  ball: '공 튈 때마다 눈이 왔다 갔다 해요.',
  nap: '곯아떨어졌어요.',
  water: '찹찹찹 물을 마셔요.',
};
// The other animals: eyes, nose, tail root and tip in percent of the picture. In a side view one eye is only a helper point; the last two numbers then say which lids exist. The shelter's newcomers have theirs in data/new.json.
const PETPIC = {
  gyul: [12.5, 20.5, 21.2, 20.5, 14.2, 25.8, 78, 53.8, 88.8, 73.2],
  bam: [12.5, 34.2, 21.5, 34.2, 14.5, 38.8, 75, 59.5, 95, 32],
  chorong: [13, 28.5, 23, 28.5, 14.5, 33.8, 62.5, 76.2, 86.2, 87.5, 0, 1],
  mochi: [20, 33.2, 32, 33.2, 20.5, 41.2, 79.5, 77.5, 82, 79.5, 0, 1],
  draco: [13, 16.2, 23, 16.2, 7.5, 17.5, 82.5, 53.8, 42.5, 87.5, 0, 1],
  corn: [18, 18.2, 28, 18.2, 16.5, 17, 70, 70, 74, 68, 0, 0],
};
const PETACT = {
  cat: [
    ['pet', '쓰다듬기'],
    ['wink', '눈인사'],
    ['purr', '골골'],
    ['tilt', '갸우뚱'],
    ['sniff', '킁킁'],
    ['play', '놀자'],
    ['nap', '낮잠'],
  ],
  bird: [
    ['pet', '쓰다듬기'],
    ['sing', '휘파람'],
    ['tilt', '갸우뚱'],
    ['bow', '인사'],
    ['shake', '깃털 털기'],
    ['nap', '낮잠'],
  ],
  rabbit: [
    ['pet', '쓰다듬기'],
    ['sniff', '코 씰룩'],
    ['tilt', '귀 기울이기'],
    ['play', '깡충'],
    ['shake', '털기'],
    ['nap', '낮잠'],
  ],
  lizard: [
    ['pet', '쓰다듬기'],
    ['lick', '혀 날름'],
    ['bow', '끄덕'],
    ['tilt', '갸우뚱'],
    ['nap', '볕 쬐기'],
  ],
  snake: [
    ['pet', '쓰다듬기'],
    ['lick', '혀 날름'],
    ['tilt', '두리번'],
    ['nap', '쉬기'],
  ],
  small: [
    ['pet', '쓰다듬기'],
    ['sniff', '킁킁'],
    ['tilt', '갸우뚱'],
    ['shake', '털기'],
    ['nap', '낮잠'],
  ],
  turtle: [
    ['pet', '쓰다듬기'],
    ['bow', '끄덕'],
    ['tilt', '갸우뚱'],
    ['nap', '볕 쬐기'],
  ],
  amphibian: [
    ['tilt', '두리번'],
    ['nap', '쉬기'],
  ],
  fish: [
    ['tilt', '두리번'],
    ['nap', '쉬기'],
  ],
  bug: [
    ['tilt', '두리번'],
    ['nap', '쉬기'],
  ],
};
const PETDID = {
  cat: {
    wink: '눈을 천천히 감았다 떠요. 고양이끼리 하는 인사예요.',
    purr: '목에서 골골골 소리가 나요.',
    tilt: '고개를 갸우뚱. 손끝만 봐요.',
    play: '엉덩이를 씰룩씰룩. 덮칠 준비!',
  },
  bird: {
    sing: '고개까지 흔들면서 불러요.',
    bow: '고개를 푹 숙여요. 뒷목 긁어 달래요.',
    shake: '깃털을 빵빵하게 부풀렸다가 털어요.',
    tilt: '한쪽 눈으로 빤히 봐요.',
    nap: '깃털을 부풀리고 눈을 감았어요.',
  },
  rabbit: {
    sniff: '코를 쉬지 않고 씰룩여요. 편하고 궁금할 때 그래요.',
    tilt: '귀만 이쪽으로 돌려요.',
    play: '제자리에서 깡충! 기분 좋을 때만 나와요.',
    nap: '앉은 채로 졸아요.',
  },
  lizard: {
    lick: '혀로 공기 맛을 봐요.',
    bow: '고개를 천천히 끄덕끄덕',
    tilt: '고개를 기울이고 올려다봐요.',
    nap: '눈 감고 볕 쬐는 중',
  },
  snake: {
    lick: '혀를 날름. 뱀은 혀로 냄새를 맡아요.',
    tilt: '고개를 천천히 돌려요.',
    nap: '눈 뜨고 쉬는 중이에요. 뱀은 눈꺼풀이 없거든요.',
  },
  small: {
    sniff: '코랑 수염이 같이 씰룩여요.',
    tilt: '뒷발로 서서 이쪽을 봐요.',
    shake: '온몸을 부르르 털고 세수해요.',
    nap: '몸을 말고 잠들었어요.',
  },
  turtle: {
    bow: '목을 넣었다 뺐다 해요.',
    tilt: '목을 길게 빼고 올려다봐요.',
    nap: '다리를 쭉 펴고 볕을 쬐어요.',
  },
  amphibian: { tilt: '눈을 번갈아 끔뻑여요.', nap: '턱 밑만 불룩불룩 움직여요.' },
  fish: { tilt: '몸을 돌려서 한쪽 눈으로 봐요.', nap: '물 가운데 가만히 떠 있어요.' },
  bug: { tilt: '더듬이를 이쪽으로 돌려요.', nap: '다리를 모으고 가만히 있어요.' },
};
const PETSAY = {
  gyul: { hi: ['문 닫지 마. 안 나가. 그냥 열어 둬.', '창가는 내 자리야. 비켜.'], pet: '거기 말고 턱 밑. 조금 왼쪽.' },
  bam: { hi: ['상자 버리지 마. 내 거야.', '생선 오면 깨워 줘.'], pet: '작게 골골거리면서 손에 얼굴을 비벼요.' },
  chorong: {
    hi: ['삐익, 삑. 이거 따라 해 봐.', '어깨에 앉아도 돼? 이미 앉았어.'],
    pet: '뒷목 깃을 세워요. 더 긁으래요.',
  },
  mochi: {
    hi: ['쿵쿵 걷지 마. 놀랐잖아.', '종 쳤어? 밥 아니야?'],
    pet: '납작 엎드려서 이를 살살 갈아요. 기분 좋을 때 나는 소리예요.',
  },
  draco: { hi: ['여기 따뜻해. 안 비켜.', '상추 말고 청경채 있어?'], pet: '눈을 지그시 감고 턱을 내밀어요.' },
  corn: { hi: ['손 차가워. 데워서 와.', '너 아까 귤 먹었지?'], pet: '손가락 사이로 스르르 지나가요.' },
};
const CAREBTN = [
    ['bath', '목욕'],
    ['brush', '빗질'],
    ['med', '약'],
    ['water', '물'],
    ['ball', '공놀이'],
    ['nap', '낮잠'],
  ],
  SECS = {
    pet: 3.2,
    tilt: 2.4,
    bow: 1.8,
    wink: 1.6,
    shake: 1.5,
    sniff: 2.6,
    play: 2.8,
    eat: 4.4,
    sing: 3.4,
    purr: 3.4,
    lick: 2.2,
    bath: 4.2,
    brush: 3.6,
    med: 2.6,
    water: 3.6,
    ball: 4,
    nap: 5,
  };
const LOOKSAY = {
  puppy: '낑. 여기 어디야? 배고파.',
  fat: '소파가 왜 이렇게 멀어졌어.',
  thin: '더 있어? 더 줘도 돼.',
  dirty: '웅덩이가 거기 있길래.',
  ill: '오늘은 못 일어나겠어. 옆에 있어.',
};
const LOOKNAME = {
  adult: '건강',
  puppy: '아기',
  old: '노령',
  fat: '통통',
  thin: '마름',
  dirty: '흙투성이',
  ill: '아픔',
};
// paper: small folded triangles, each of one colour, finer around the eyes and the nose
const MOSAIC = `float h2(vec2 a){return fract(sin(dot(a,vec2(12.99,78.23)))*43758.55);}
vec2 knot(vec2 i){return i+(vec2(h2(i),h2(i+31.7))-.5)*.56;}
float side(vec2 a,vec2 b,vec2 p){vec2 e=b-a;return (e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e);}
void main(){vec2 p=view.xy+(v-.5)*view.zw;float u=view.w/24.,d=distance(mB[0],mB[1]);
vec2 k=(floor(p/u)+.5)*u;float m=min(min(distance(k,mB[0]),distance(k,mB[1])),distance(k,mB[2]+vec2(0.,d*.12)));if(m<d*1.5)u*=.5;if(m<d*.62)u*=.5;if(m<d*.4)u*=.5;
vec2 q=p/u,i=floor(q),A,B,C;float best=-9.,seam=1.;
for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),a=knot(c),b=knot(c+vec2(1,0)),e=knot(c+vec2(1,1)),f=knot(c+vec2(0,1));bool o=h2(c+7.)<.5;
for(int t=0;t<2;t++){vec2 P=t==0?a:(o?b:a),Q=t==0?b:e,R=t==0?(o?f:e):f;float z=min(min(side(P,Q,q),side(Q,R,q)),side(R,P,q));if(z>best){best=z;A=P;B=Q;C=R;}}}
vec2 g=(A+B+C)/3.;vec4 c=at(g*u)*.4;c+=(at(mix(g,A,.5)*u)+at(mix(g,B,.5)*u)+at(mix(g,C,.5)*u))*.2;
float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(c.rgb,vec3(l)*vec3(.98,.97,.95),dull*.38);
float w=view.w/px.y/u;c.rgb*=1.+(h2(floor(g*97.))-.5)*mix(.14,.05,smoothstep(.72,.84,l));c.rgb=mix(c.rgb,c.rgb*1.08+.02,smoothstep(w*1.6,0.,best)*.6);c.rgb*=.985+.03*h2(floor(gl_FragCoord.xy/1.5));gl_FragColor=vec4(clamp(c.rgb,0.,1.),1.);}`,
  DOTS = `void main(){vec2 p=view.xy+(v-.5)*view.zw,s=view.zw/px;vec4 mid=at(p),c=mid;for(int i=0;i<8;i++){int j=i<4?i:i+1;c+=at(p+(vec2(mod(float(j),3.),float(j/3))-1.)*s*.33);}c/=9.;c=clamp(c+(mid-c)*.7,0.,1.);
 float g=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(c.rgb,vec3(g)*vec3(.98,.97,.95),dull*.38);float w=weave(gl_FragCoord.xy*.5)*.25+weave(gl_FragCoord.xy),q=max(dot(c.rgb,vec3(.3,.59,.11)),.02),n=14.;c.rgb*=mix(floor(q*n+.5+(w-.6)*.55)/n/q,1.,smoothstep(.72,.84,q));gl_FragColor=vec4(c.rgb,1.);}`;
const bend = new T.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    px: { value: new T.Vector2(1, 1) },
    tP: { value: null },
    own: { value: new T.Vector2() },
    tA: { value: null },
    tB: { value: null },
    cA: { value: new T.Vector4() },
    cB: { value: new T.Vector4() },
    mA: { value: [] },
    mB: { value: [] },
    mixv: { value: 1 },
    view: { value: new T.Vector4() },
    tilt: { value: 0 },
    move: { value: new T.Vector2() },
    wag: { value: 0 },
    lid: { value: new T.Vector2() },
    chew: { value: 0 },
    air: { value: 0 },
    ear: { value: 0 },
    squash: { value: 0 },
    grey: { value: 0 },
    wide: { value: 0 },
    dull: { value: 0 },
  },
  vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D tA,tB,tP;uniform vec2 own;uniform vec4 cA,cB,view;uniform vec2 mA[5],mB[5],move,lid;uniform vec2 px;uniform float mixv,tilt,wag,chew,air,ear,squash,grey,wide,dull;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
vec4 tex(sampler2D t,vec4 c,vec2 p){return texture2D(t,c.xy+clamp(p,.004,.996)*c.zw);}
vec4 look(sampler2D t,vec4 c,vec2 el,vec2 er,vec2 no,vec2 tb,vec2 tt,vec2 p,float mine){
 float d=distance(el,er);vec2 hc=(el+er)*.5-vec2(0.,d*.1),pv=hc+vec2(0.,d*1.9);
 p.y=.93-(.93-p.y)/(1.+squash);
 float low=smoothstep(hc.y+d*1.2,hc.y+d*2.3,p.y),cx=(hc.x+tb.x)*.5;p.x=cx+(p.x-cx)/(1.+wide*.3*low);
 p.x=cx+(p.x-cx)/(1.+air*.008*low);p.y+=air*.0025*(1.-smoothstep(.6,.92,p.y));
 vec2 ax=tt-tb;float L=length(ax),s=dot(p-tb,ax)/(L*L);
 p=tb+rot(p-tb,wag*smoothstep(0.,.5,s)*smoothstep(L*1.25,L*.55,distance(p,tb+ax*.6))*smoothstep(-.04,.02,(p.x-tb.x)*(ax.x<-.06?-1.:1.)));
 float h=smoothstep(d*3.,d*1.85,distance(p,hc));p=pv+rot(p-pv,-tilt*h)-move*h;
 float m=exp(-dot(p-no,p-no)/(d*d*.42));p-=move*vec2(.45,.2)*m;p.y-=chew*d*.1*exp(-dot(p-no-vec2(0.,d*.55),p-no-vec2(0.,d*.55))/(d*d*.16));
 float e=exp(-dot(p-hc-vec2(d*1.15,-d),p-hc-vec2(d*1.15,-d))/(d*d*.4))-exp(-dot(p-hc+vec2(d*1.15,d),p-hc+vec2(d*1.15,d))/(d*d*.4));p.x-=ear*d*.14*e;
 vec4 k=tex(t,c,p);if(mine>.5){float a=smoothstep(.04,.13,k.b-k.r),lum=dot(k.rgb,vec3(.3,.59,.11));k.rgb=mix(k.rgb,texture2D(tP,(p-vec2(hc.x-d*1.5,hc.y+d*2.))/(d*3.3)).rgb*clamp(lum/.66,0.,1.25),a);}
 for(int i=0;i<2;i++){vec2 o=i==0?el:er,q=rot(p-o,-atan(er.y-el.y,er.x-el.x))/vec2(d*.27,d*.225);float l=i==0?lid.x:lid.y,r=dot(q,q);if(l<.02||r>1.3)continue;
  float half_=1.-smoothstep(.65,.95,l),edge=mix(-1.05,.62,l)+mix(-.5*l,.4,half_)*q.x*q.x+half_*.16*(i==0?-q.x:q.x),W=0.,an=atan(er.y-el.y,er.x-el.x);vec4 f=vec4(0.);
  // lid colour: fur around the eye filled inward, plus fine hair borrowed from the cheek
  for(int j=0;j<12;j++){float a=float(j)*.5236;vec2 b=vec2(cos(a),sin(a))*1.22;float g=1./(.05+dot(q-b,q-b));f+=g*tex(t,c,o+rot(b*vec2(d*.27,d*.225),an));W+=g;}f/=W;
  vec2 z=p+vec2(i==0?-d*.12:d*.16,d*.62);f+=(tex(t,c,z)-.25*(tex(t,c,z+vec2(d*.05,0.))+tex(t,c,z-vec2(d*.05,0.))+tex(t,c,z+vec2(0.,d*.05))+tex(t,c,z-vec2(0.,d*.05))))*.8;
  f.rgb=mix(f.rgb,f.rgb*.22,(1.-half_*.45)*smoothstep(.24-half_*.08,.05,abs(q.y-edge))*smoothstep(1.,.75,abs(q.x)));
  k=mix(k,f,smoothstep(1.3,1.05,r)*smoothstep(edge+.1,edge-.04,q.y)*smoothstep(0.,.12,l));}
 float g=dot(k.rgb,vec3(.3,.59,.11)),fur=grey*exp(-dot(p-no-vec2(0.,d*.2),p-no-vec2(0.,d*.2))/(d*d*.55))*smoothstep(.05,.2,g);k.rgb=mix(k.rgb,vec3(g*.62+.36),fur*.62);return k;}
vec4 at(vec2 p){vec4 c=look(tB,cB,mB[0],mB[1],mB[2],mB[3],mB[4],p,own.y);return mixv<1.?mix(look(tA,cA,mA[0],mA[1],mA[2],mA[3],mA[4],p,own.x),c,mixv):c;}
// The mean of nine points keeps the fur calm and the middle point keeps it crisp; then the light falls into steps with a fine weave between them, except on the pale backdrop.
float weave(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
${PAPER ? MOSAIC : DOTS}`,
});
// a small note that rises and fades: how much an act added to the bond
const pop = (host, r, x, y) => {
  const e = document.createElement('span');
  e.className = 'pop';
  e.textContent = r.full ? `♥ ${r.name}` : r.add ? `♥ +${r.add}` : '이건 그만. 딴거 하자';
  if (x != null) {
    e.style.left = x + 'px';
    e.style.top = y + 'px';
  }
  host.append(e);
  if (r.up) SND.fx('up', { v: 0.45, at: 0.35 });
  setTimeout(() => e.remove(), 1700);
};
const bendS = new T.Scene();
bendS.add(new T.Mesh(new T.PlaneGeometry(2, 2), bend));
const TX = {},
  tex = (u) =>
    (TX[u] ||= new T.TextureLoader().loadAsync(u).then(
      (t) => {
        t.flipY = false;
        t.generateMipmaps = false;
        t.minFilter = T.LinearFilter;
        return t;
      },
      (e) => {
        delete TX[u];
        throw e;
      },
    ));
const pic = (u) =>
  new Promise((y, n) => {
    const i = new Image();
    i.onload = () => y(i);
    i.onerror = n;
    i.src = u;
  });
async function closeup(W, X, N, { $, view, seg, still, family }) {
  const marks = await (await fetch('img/dog/marks.json')).json(),
    cv = $('close'),
    ctx = cv.getContext('2d'),
    off = document.createElement('canvas'),
    og = off.getContext('2d'),
    u = bend.uniforms;
  let tools = null;
  let id = '',
    pup = null,
    run = 0,
    A = null,
    B = null,
    mix = 1,
    cam = null,
    act = null,
    t0 = 0,
    now = 0,
    prev = 0,
    food = 0,
    mouse = null,
    love = -9,
    bub = [];
  const P = { tilt: 0, x: 0, y: 0, wag: 0, l: 0, r: 0, ear: 0 },
    all = G.all,
    who = (k) => all.find((d) => d.id == k),
    info = () => who(id),
    isDog = (k = id) => !!G.st[k],
    st = () => G.st[id] || { bond: G.tieOf('a:' + id).bond },
    CALM = { look: 'adult', grey: 0, wide: 0, dull: 0, tired: 0 },
    read = (k = id) => (isDog(k) ? G.read(k) : CALM);
  const say = (t, who) => {
    $('who').textContent = who ?? info().name;
    const el = $('say');
    clearInterval(el.tm);
    el.setAttribute('aria-label', t);
    if (still) return void (el.textContent = t);
    let n = 0;
    el.textContent = '';
    el.tm = setInterval(() => {
      el.textContent = t.slice(0, ++n);
      if (n >= t.length) clearInterval(el.tm);
    }, 28);
  };
  // a drawn cloth has no picture of its own: the blue vest is recoloured with the player's dots, its folds and seams kept
  const dots = document.createElement('canvas');
  dots.width = dots.height = 16;
  const dotT = new T.CanvasTexture(dots);
  dotT.flipY = false;
  dotT.generateMipmaps = false;
  dotT.magFilter = dotT.minFilter = T.NearestFilter;
  dotT.wrapS = dotT.wrapT = T.RepeatWrapping;
  u.tP.value = dotT;
  const cloth = () => {
    const g = dots.getContext('2d');
    for (let i = 0; i < 256; i++) {
      g.fillStyle = dotOf(G.craft.cloth || BLANK, i % 16, (i / 16) | 0);
      g.fillRect(i % 16, (i / 16) | 0, 1, 1);
    }
    dotT.needsUpdate = true;
  };
  const worn = () => {
    if (!isDog() || who(id).more >= 0) return -1;
    const r = G.read(id),
      i = W.shop.find((s) => s[0] == (st().wear == 'mine' ? 'cool' : st().wear));
    return i && r.fits ? i[6] : -1;
  };
  // pick the picture that fits the state, then cross-fade to it
  const pts = (m) => [0, 1, 2, 3, 4].map((i) => new T.Vector2(m[2 * i] / 100, m[2 * i + 1] / 100)),
    petPic = async (k) => {
      const n = who(k).more ?? -1,
        // a breed of the guide has its picture there, and no marks: its eyes stay open
        b = who(k).pic,
        i = b ? b[3] : n < 0 ? X.pets.findIndex((p) => p.id == k) : n,
        [cols, rows] = b ? [b[1], b[2]] : n < 0 ? [2, 3] : [8, 7],
        p = b ? [30, 35, 45, 35, 37, 45, 70, 60, 80, 50, 0, 0] : n < 0 ? PETPIC[k] : N.marks[n];
      return {
        id: k,
        t: await tex(b ? `img/breeds/${b[0]}.webp` : n < 0 ? 'img/pets.webp' : 'img/new.webp'),
        look: 'adult',
        w: -1,
        own: 0,
        c: [(i % cols) / cols, ((i / cols) | 0) / rows, 1 / cols, 1 / rows],
        m: pts(p),
        eye: p[11] == null ? [1, 1] : p.slice(10),
        still: !!b || /lizard|snake|rabbit/.test(kindOf(k)),
        near: 0.64, // any closer and a dot of the picture is larger than a dot of the canvas
      };
    };
  const refresh = async () => {
    if (!id) return;
    if (!isDog()) {
      show(CALM);
      if (B?.key == id) return;
      const me = ++run,
        n = { ...(await petPic(id)), key: id };
      if (me != run) return;
      A = B;
      B = n;
      mix = A && !still ? 0 : 1;
      $('brew').hidden = true;
      v.need = true;
      return;
    }
    const r = G.read(id),
      w = worn(),
      own = w >= 0 && st().wear == 'mine',
      key = id + (w < 0 ? r.look : 'w' + w) + (own ? 'own' + G.craft.v : '');
    if (own) cloth();
    show(r);
    if (B?.key == key) return;
    const me = ++run;
    if (who(id).more >= 0) {
      const n = { ...(await petPic(id)), key };
      if (me != run) return;
      A = B;
      B = n;
      mix = A && !still ? 0 : 1;
      $('brew').hidden = true;
      v.need = true;
      return;
    }
    const t = await tex(`img/dog/${id}-${w < 0 ? r.look : 'wear'}.webp`);
    if (me != run) return;
    const m = w < 0 ? marks[id][r.look] : marks[id].wear[w],
      n = {
        key,
        id,
        t,
        look: r.look,
        w,
        own: own ? 1 : 0,
        c: w < 0 ? [0, 0, 1, 1] : [(w % 5) / 5, ((w / 5) | 0) / 4, 0.2, 0.25],
        m: pts(m),
        eye: w == 15 ? [0, 0] : [1, 1],
      };
    A = B;
    B = n;
    mix = A && !still ? 0 : 1;
    $('brew').hidden = true;
    v.need = true;
  };
  const bar = (k, n, lo, hi, low, high, best) =>
    `<div><span>${n}</span><meter id="v-${k}" min="${lo}" max="${hi}" low="${low}" high="${high}" optimum="${best}" aria-label="${n}"></meter><b id="o-${k}"></b></div>`;
  $('vital').innerHTML =
    bar('weight', '몸무게', 60, 160, 88, 112, 100) +
    [
      ['energy', '기운'],
      ['health', '건강'],
      ['clean', '청결'],
      ['mood', '기분'],
    ]
      .map(([k, n]) => bar(k, n, 0, 100, 30, 60, 100))
      .join('');
  // affection: the act's gain floats up; a new level is announced once the dog has finished its own line
  const tie = (act, me = id) => {
    const r = isDog(me) ? G.tie(me, act) : G.link('a:' + me, act, BOND),
      n = who(me).name;
    if (!isDog(me)) r.up /= 2;
    if (me == id) {
      pop(cv.parentNode, r);
      if (r.up) {
        love = now + 0.3;
        setTimeout(() => me == id && say(tieText(r), n), still ? 0 : 2200);
      }
    }
  };
  const LEARN = [
    ['버릇', 'first'],
    ['지난 이야기', 'past'],
    ['좋아하는 먹이', 'fav'],
    ['필요한 공간', 'need'],
    ['달라지는 날', 'change'],
    ['속마음', 'bond'],
  ];
  let hi = 0;
  const hello = () => {
    if (!isDog()) {
      const l = PETSAY[id].hi;
      return l[hi++ % l.length];
    }
    const l = info().line,
      b = bondOf(st().bond).i,
      sky = hi++ % 2 == 0 && l[AIR.kind];
    return LOOKSAY[G.read(id).look] || sky || (b ? l.bond[b - 1] : l.hi);
  };
  const show = (r) => {
    const s = st(),
      b = bondOf(s.bond),
      d = info(),
      dg = isDog();
    for (const e of document.querySelectorAll('#closeup .dogonly')) e.hidden = !dg;
    larder();
    if (dg) for (const k of ['weight', 'clean', 'energy', 'health', 'mood']) $('v-' + k).value = s[k];
    $('bond').innerHTML =
      `${hearts(b.p)}<b>${b.name}</b><i style="--f:${b.part * 100}%"></i><span>${b.next ? `다음까지 ${b.next - b.p}` : '다 친해졌어요'}</span>`;
    $('ties').innerHTML = LEARN.filter(([, k]) => dg || k != 'bond')
      .map(([t, k], i) => {
        const on = i <= b.i,
          v = k == 'fav' ? W.foods.find((f) => f[0] == d.fav)[1] : k == 'bond' ? d.line.bond[4] : d[k];
        return `<li class="${on ? 'on' : ''}"><small>${BOND[i][0]}, ${BOND[i][1]}</small><h4>${t}</h4><p>${on ? v : '아직 몰라요.'}</p></li>`;
      })
      .join('');
    if (!dg) return;
    $('o-weight').textContent = ((G.KG[id] * s.weight) / 100).toFixed(1) + ' kg';
    for (const k of ['clean', 'energy', 'health', 'mood']) $('o-' + k).textContent = Math.round(s[k]);
    $('stage').textContent = `${r.stage}, ${LOOKNAME[r.look]} 상태`;
    $('read').innerHTML = r.notes.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('');
  };
  const start = (n, line) => {
    act = n;
    SND.act(n, id);
    t0 = now;
    v.need = true;
    if (line) say(line);
  };
  const doAct = (n) => {
    const own = G.feel(id, n),
      does = own.line ? tell(own.line, info().name) : null;
    if (own.k == 'like') love = now + 0.5;
    if (n == 'pet') {
      if (act == 'pet') {
        t0 = Math.max(t0, now - 1);
        return;
      }
      const shy = bondOf(st().bond).i == 0;
      if (!shy) love = now + 0.5;
      if (isDog()) care(st(), 'pet', G.mind(id));
      tie('pet');
      G.change();
      start(
        n,
        LOOKSAY[read().look] ??
          (own.k == 'wary' ? does : shy ? '몸을 움츠려요. 아직 손이 무섭대요.' : (info().line || PETSAY[id]).pet),
      );
    } else if (!isDog()) {
      if (n == 'purr') love = now + 0.6;
      start(n, does ?? PETDID[sortOf(id)][n] ?? DID[n]);
    } else if (CARE[n]) {
      start(n, does ?? DID[n]);
      const s = st(),
        me = id;
      setTimeout(
        () => {
          care(G.st[me], n, G.mind(me));
          tie(n, me);
          G.change();
        },
        still ? 0 : SECS[n] * 550,
      );
    } else start(n, does ?? DID[n]);
  };
  const feed = (f) => {
    if (act == 'eat') return;
    if (!G.food[f[0]]) return G.shop(f[0]);
    G.food[f[0]]--;
    food = f[7];
    const fav = info().fav == f[0],
      me = id,
      l = info().line;
    if (fav) love = now + 2.6;
    if (isDog()) care(st(), f[0], G.mind(id));
    start(
      'eat',
      l
        ? fav
          ? l.fav
          : l.eat
        : tell(fav ? '{이} 그릇 앞에 먼저 와 있어요. 이건 못 참죠.' : '{이} 남기지 않고 다 먹었어요.', info().name),
    );
    G.change();
    setTimeout(
      () => {
        tie(fav ? 'fav' : f[2] == '사료' ? 'meal' : 'snack', me);
        G.change();
      },
      still ? 0 : 2600,
    );
  };
  const keys = (el, l) =>
    ($(el).innerHTML = l.map(([n, t]) => `<button type="button" data-k="${n}">${t}</button>`).join(''));
  keys('ccare', CAREBTN);
  for (const el of ['cact', 'ccare'])
    $(el).onclick = (e) => {
      const b = e.target.closest('button');
      if (b && B) doAct(b.dataset.k);
    };
  // what this animal can eat, with the servings left
  const larder = () => {
    const l = foodsOf(W, sortOf(id));
    $('foods').innerHTML = ['사료', '간식']
      .filter((t) => l.some((f) => f[2] == t))
      .map(
        (t) =>
          `<div><h3>${t}</h3><div class="fgrid">${l
            .filter((f) => f[2] == t)
            .map(
              (f) =>
                `<button type="button" data-k="${f[0]}"><i class="tool" style="${toolAt(f[7])}"></i><b>${f[1]}</b><span>${f[3]}</span><span>${G.food[f[0]] ? `${G.food[f[0]]}번 남음` : '사러 가기'}</span></button>`,
            )
            .join('')}</div></div>`,
      )
      .join('');
  };
  $('foods').onclick = (e) => {
    const b = e.target.closest('button');
    if (b && B) feed(W.foods.find((f) => f[0] == b.dataset.k));
  };
  let down = false,
    moved = 0,
    was = [0, 0];
  cv.onpointerdown = (e) => {
    down = true;
    moved = 0;
    was = [e.clientX, e.clientY];
  };
  addEventListener('pointerup', () => (down = false));
  cv.onpointerleave = () => (mouse = null);
  cv.onpointermove = (e) => {
    const b = cv.getBoundingClientRect();
    mouse = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
    if (!down || !B) return;
    moved += Math.abs(e.clientX - was[0]) + Math.abs(e.clientY - was[1]);
    was = [e.clientX, e.clientY];
    if (moved > 30) {
      moved = 0;
      doAct('pet');
    }
  };
  cv.onclick = () => B && act != 'pet' && doAct('pet');
  const sp = (i, x, y, s, a = 0, al = 1) => {
    if (!tools) return;
    const c = tools.width / 5;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.drawImage(tools, (i % 5) * c, ((i / 5) | 0) * c, c, c, -s / 2, -s / 2, s, s);
    ctx.restore();
  };
  const v = {
    cv,
    fast: true,
    need: true,
    tick(t) {
      now = t;
    },
    draw() {
      if (!B || !id) return;
      const t = now,
        dt = Math.min(0.1, Math.max(0, t - prev));
      prev = t;
      const r = cv.getBoundingClientRect(),
        dp = PAPER ? 1 : r.width < 480 ? 1 / 3 : 1 / 4,
        w = Math.min(MAXW, (r.width * dp) | 0),
        h = Math.min(MAXH, (r.height * dp) | 0);
      if (!w || !h) return;
      if (cv.width != w || cv.height != h) {
        cv.width = off.width = w;
        cv.height = off.height = h;
        cam = null;
      }
      let q = act ? (t - t0) / SECS[act] : 2;
      if (q < 0 || q >= 1) {
        act = null;
        q = 0;
      }
      const n = act,
        f = n ? hold(q, 0.16) : 0,
        R = read(),
        ill = B.look == 'ill',
        weak = ill ? 0.35 : 1,
        [el, er, no, tb] = B.m,
        d = el.distanceTo(er),
        hx = (el.x + er.x) / 2,
        hy = (el.y + er.y) / 2 - d * 0.1,
        asp = w / h;
      const wide = n == 'play' || n == 'bath' || n == 'brush' || n == 'ball' || n == 'shake',
        full = Math.max(1.22, (Math.abs(tb.x - hx) + d * 5) / asp),
        near = Math.max(d * (B.w < 0 ? 6.2 : 7.6), (d * 5.2) / asp, B.near || 0),
        vh = wide ? full : near,
        k = (x) => (still ? 1 : 1 - Math.exp(-dt * x));
      const C = wide
        ? [0.52, vh * 0.5 - 0.05, vh]
        : [hx + d * 0.35, Math.min(hy + d * (ill ? 0.7 : 1.15), vh * 0.5 + Math.max(0, hy - d * 3.4)), vh];
      cam =
        cam && cam.id == B.id
          ? Object.assign(
              cam.map((a, i) => a + (C[i] - a) * k(4)),
              { id: B.id },
            )
          : Object.assign(C, { id: B.id });
      const X = (x) => ((x - cam[0]) / (cam[2] * asp) + 0.5) * w,
        Y = (y) => ((y - cam[1]) / cam[2] + 0.5) * h,
        U = h / cam[2];
      // targets: idle sway, the pointer, then whatever it is doing
      let tilt = 0.025 * S3(t * 0.6) + (S3(t * 0.37) > 0.9 ? 0.1 : 0),
        x = 0.006 * S3(t * 0.5 + 1),
        y = 0.004 * S3(t * 1.1),
        lv = bondOf(st().bond).i,
        pep = G.nature[id].pep * (0.6 + 0.4 * G.lively(id)),
        wag = (0.05 + 0.02 * lv) * pep * S3(t * (R.look == 'thin' ? 2 : 3 + lv * 0.5) * pep),
        l = R.tired * 0.5,
        rr = l,
        ear = S3(t * 0.9) > 0.97 ? 0.6 : 0,
        chew = 0,
        sq = 0;
      if (mouse && !n) {
        x += (mouse[0] - X(hx) / w) * 0.045;
        y += (mouse[1] - Y(hy) / h) * 0.04;
      }
      if (S3(t * 0.83) > 0.985 || S3(t * 1.31 + 2) > 0.993) l = rr = 1;
      const kind = kindOf(id),
        tongue =
          n == 'lick'
            ? f * Math.abs(S3(q * 25))
            : kind == 'snake' && !n
              ? Math.max(0, S3(t * 0.7) - 0.93) * 14 * Math.abs(S3(t * 16))
              : 0;
      if (kind == 'rabbit' && !n) chew = 0.3 * S3(t * 15);
      if (n) {
        wag = 0.2 * S3(t * 13);
        if (n == 'pet') {
          if (lv) {
            l = rr = f;
            tilt = f * (0.07 + 0.05 * S3(t * 4.2));
            y = f * 0.012 * S3(t * 4.2);
            ear = -f;
          } else {
            l = rr = f * 0.4;
            y = f * 0.022;
            x = f * 0.012;
            ear = -f;
            wag = 0;
          }
        }
        if (n == 'tilt') tilt = -0.2 * f;
        if (n == 'bow') y = 0.05 * f;
        if (n == 'wink') {
          l = f;
          tilt = 0.07 * f;
          if (kind == 'cat') {
            rr = f;
            tilt = 0;
          }
        }
        if (n == 'purr') {
          l = rr = f * 0.85;
          tilt = f * 0.04 * S3(t * 1.7);
          x = f * 0.0012 * S3(t * 55);
          wag = 0.08 * S3(t * 2);
        }
        if (n == 'sing') {
          y = -f * 0.012 + f * 0.012 * S3(t * 7);
          tilt = f * 0.09 * S3(t * 3.5);
          chew = f * (0.5 + 0.5 * S3(t * 14)) * 0.6;
          wag = 0.05 * S3(t * 7);
        }
        if (n == 'lick') wag = 0.03 * S3(t * 2);
        if (n == 'shake') {
          const a = f * (1 - q * 0.4);
          tilt = a * 0.15 * S3(t * 34);
          x = a * 0.012 * S3(t * 34 + 1);
          ear = a * S3(t * 34 + 2);
          l = rr = a;
          sq = a * 0.008 * S3(t * 34);
        }
        if (n == 'sniff') {
          y = f * (0.018 + 0.006 * S3(t * 22));
          x = f * 0.02 * S3(t * 2.4);
          chew = f * 0.35 * S3(t * 22);
        }
        if (n == 'play') {
          sq = f * 0.045 * S3(t * 15);
          tilt = f * 0.06 * S3(t * 7.5);
          wag = 0.3 * S3(t * 17);
        }
        if (n == 'eat' || n == 'water') {
          const b = n == 'water' || BOWLS.includes(food);
          y = f * (b ? 0.028 + 0.007 * S3(t * 9) : 0.008 + 0.006 * S3(t * 9));
          chew = f * (0.5 + 0.5 * S3(t * (b ? 9 : 13)));
          l = rr = b ? f * 0.55 : q > 0.75 ? f : 0;
        }
        if (n == 'med') {
          y = -0.012 * f;
          chew = q > 0.5 ? 0.6 + 0.6 * S3(t * 11) : 0;
          l = rr = q > 0.55 ? f : 0;
        }
        if (n == 'bath' || n == 'brush') {
          l = rr = f;
          tilt = f * 0.05 * S3(t * 3);
          wag = 0.08 * S3(t * 5);
        }
        if (n == 'ball') {
          const bx = S3(q * 9.4) * 0.5;
          x = bx * 0.05;
          y = -Math.abs(S3(t * 5)) * 0.016 + 0.01;
          tilt = bx * 0.08;
        }
        if (n == 'nap') {
          l = rr = f;
          y = f * 0.03;
          tilt = f * 0.07;
          wag = 0;
          chew = 0;
        }
      }
      const g = { tilt: tilt * weak, x: x * weak, y: y * (ill ? 0.12 : 1), wag: wag * (ill ? 0.25 : 1), l, r: rr, ear };
      for (const i in P)
        P[i] +=
          ((i == 'wag' && B.still ? 0 : g[i]) - P[i]) *
          k(i == 'l' || i == 'r' ? 26 : n == 'shake' ? 60 : i == 'wag' ? 30 : 9);
      mix = Math.min(1, mix + dt / 0.6);
      if (mix == 1) A = null;
      const a = A || B;
      u.tA.value = a.t;
      u.tB.value = B.t;
      u.cA.value.set(...a.c);
      u.cB.value.set(...B.c);
      u.own.value.set(a.own, B.own);
      u.mA.value = a.m;
      u.mB.value = B.m;
      u.mixv.value = A ? ease(mix) : 1;
      u.view.value.set(cam[0], cam[1], cam[2] * asp, cam[2]);
      u.px.value.set(w, h);
      u.tilt.value = P.tilt;
      u.move.value.set(P.x, P.y);
      u.wag.value = P.wag;
      u.lid.value.set(P.l * B.eye[0], P.r * B.eye[1]);
      u.chew.value = chew;
      u.ear.value = P.ear;
      u.squash.value = sq;
      u.air.value = S3(t * (n == 'nap' ? 1.4 : 2.2));
      u.grey.value = R.grey;
      u.wide.value = R.wide;
      u.dull.value = R.dull;
      roomFor(w, h);
      gl.setRenderTarget(null);
      gl.setViewport(0, 0, w, h);
      gl.setScissor(0, 0, w, h);
      gl.setScissorTest(true);
      gl.render(bendS, pc);
      gl.setScissorTest(false);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h);
      // where a point on the head is now
      const at = (px, py) => {
          const ox = hx,
            oy = hy + d * 1.9,
            c = Math.cos(P.tilt),
            s = S3(P.tilt),
            dx = px - ox + P.x,
            dy = py - oy + P.y;
          return [X(ox + c * dx - s * dy), Y(oy + s * dx + c * dy)];
        },
        D = d * U,
        [nx, ny] = at(no.x + P.x * 0.45, no.y + P.y * 0.2);
      if (n == 'eat' || n == 'water') {
        const i = n == 'water' ? 19 : food,
          b = n == 'water' || BOWLS.includes(food),
          S = D * (food == 3 && n == 'eat' ? 3.2 : 4.3),
          up = 1 - f;
        if (b) {
          const cx = X(no.x),
            cy = Y(no.y + d * 0.95) + S * 0.13 + up * h * 0.5,
            tp = cy - S * (food == 3 && n == 'eat' ? 0.02 : 0.13);
          sp(i, cx, cy, S);
          // the muzzle goes in front of the back rim and behind the front rim
          if (f > 0.5) {
            og.clearRect(0, 0, w, h);
            og.save();
            og.beginPath();
            og.ellipse(cx, tp, S * 0.31, S * 0.135, 0, 0, 7);
            og.rect(cx - S, 0, 2 * S, tp);
            og.clip();
            const e = og.createRadialGradient(0, 0, D * 0.36, 0, 0, D * 0.62);
            e.addColorStop(0, '#000');
            e.addColorStop(1, '#0000');
            og.translate(nx, ny + D * 0.22);
            og.scale(0.95, 1.12);
            og.fillStyle = e;
            og.fillRect(-D, -D, 2 * D, 2 * D);
            og.restore();
            og.globalCompositeOperation = 'source-in';
            og.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h);
            og.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = ease((f - 0.5) * 2);
            ctx.drawImage(off, 0, 0);
            ctx.globalAlpha = 1;
          }
        } else {
          const left = 1 - ease((q - 0.3) / 0.5),
            cx = nx + D * 0.25,
            cy = ny + D * 0.95 + up * h * 0.4;
          if (left > 0.04) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(cx - S * 0.5 + S * (1 - left) * 0.8, cy - S * 0.5, S, S);
            ctx.clip();
            sp(i, cx, cy, S * 0.62);
            ctx.restore();
          }
          if (q > 0.3 && q < 0.85)
            for (let j = 0; j < 7; j++) {
              const z = (t * 1.6 + j * 0.37) % 1;
              ctx.fillStyle = ['#c98a4b', '#8a5430', '#e8b06a'][j % 3];
              ctx.globalAlpha = 1 - z;
              ctx.fillRect(nx + (j - 3) * D * 0.12 + S3(j * 9) * D * 0.1, ny + D * (0.5 + z * 1.3), D * 0.05, D * 0.05);
            }
          ctx.globalAlpha = 1;
        }
      }
      if (n == 'pet') {
        const c = ((t - t0) * 1.05) % 1,
          g = c < 0.66 ? ease(c / 0.66) : 1 - ease((c - 0.66) / 0.34),
          lift = c < 0.66 ? 0 : S3(((c - 0.66) / 0.34) * Math.PI) * D * 0.5,
          [px, py] = at(hx - d * 0.15 + g * d * 1.15, hy - d * (1.02 - g * g * 0.42)),
          S = D * 4.2,
          o = 1 - ease(f * 1.3);
        ctx.save();
        ctx.translate(px + o * w * 0.4, py - lift - o * h * 0.25);
        ctx.rotate(-0.12 + g * 0.22);
        if (tools) {
          const c5 = tools.width / 5,
            sx = 2 * c5,
            sy = 2 * c5;
          ctx.drawImage(tools, sx, sy, c5, c5, -S * 0.36, -S * 0.66, S, S);
          ctx.save();
          ctx.translate(S * 0.63, 0);
          ctx.transform(1, -0.42, 0, 1, 0, 0);
          ctx.drawImage(tools, sx + c5 - 7, sy, 5, c5, 0, -S * 0.66, w, S);
          ctx.restore();
        }
        ctx.restore();
      }
      if (tongue > 0.05) {
        const s = Math.sign(no.x - hx) || 1,
          [a, b] = at(no.x + s * d * 0.16, no.y + d * 0.22),
          L = s * D * 0.75 * tongue;
        ctx.strokeStyle = kind == 'snake' ? '#7a2630' : '#d8737f';
        ctx.lineWidth = D * (kind == 'snake' ? 0.06 : 0.12);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(a + L * 0.6, b + D * 0.06);
        if (kind == 'snake') {
          ctx.lineTo(a + L, b - D * 0.07);
          ctx.moveTo(a + L * 0.6, b + D * 0.06);
          ctx.lineTo(a + L, b + D * 0.17);
        }
        ctx.stroke();
      }
      if (n == 'sing') {
        ctx.fillStyle = '#b3303c';
        for (let j = 0; j < 4; j++) {
          const z = (t * 0.55 + j * 0.25) % 1;
          ctx.globalAlpha = f * S3(z * Math.PI);
          ctx.font = `bold ${D * (0.9 + z * 0.4)}px Galmuri11`;
          ctx.fillText(j % 2 ? '♪' : '♬', nx + D * (0.5 + z * 0.7 + 0.25 * S3(z * 8 + j)), ny - D * (0.2 + z * 2.2));
        }
        ctx.globalAlpha = 1;
      }
      if (n == 'brush')
        sp(
          13,
          X(hx + d * (0.7 + 1.5 * ((t * 0.8) % 1))) + (1 - f) * w * 0.3,
          Y(hy + d * (2.1 + 1.9 * ((t * 0.8) % 1))),
          D * 3,
          0.9,
        );
      if (n == 'bath') {
        const sx = X(hx + d * 2.1) + (1 - f) * w * 0.3,
          sy = Y(hy - d * 1.2);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(-1, 1);
        sp(15, 0, 0, D * 4);
        ctx.restore();
        ctx.strokeStyle = '#bfe6f0cc';
        ctx.lineWidth = D * 0.035;
        if (f > 0.5)
          for (let j = 0; j < 26; j++) {
            const z = (t * 2.2 + j * 0.137) % 1,
              a = sx - D * (0.6 + (j % 7) * 0.22),
              b = sy + D * 0.2;
            ctx.beginPath();
            ctx.moveTo(a - z * D * 1.4, b + z * D * 4);
            ctx.lineTo(a - z * D * 1.4 - D * 0.07, b + z * D * 4 + D * 0.22);
            ctx.stroke();
          }
        for (let j = 0; j < 22; j++) {
          const z = (t * 0.35 + j * 0.31) % 1,
            bx = X(hx + d * (S3(j * 7.3) * 2.2 + 1)),
            by = Y(hy + d * (4.6 - z * 2.6 + S3(j * 3.1) * 1.2)),
            s = D * (0.16 + (j % 4) * 0.08) * S3(z * Math.PI) * f;
          ctx.fillStyle = '#ffffffb8';
          ctx.beginPath();
          ctx.arc(bx, by, s, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(bx - s * 0.35, by - s * 0.35, s * 0.22, 0, 7);
          ctx.fill();
        }
      }
      if (n == 'med') sp(17, nx + D * (1.9 + (1 - f) * 3), ny + D * 0.7, D * 3, -0.15);
      if (n == 'ball') {
        const s = D * 1.5;
        sp(
          18,
          X(hx + d * 0.6) + S3(q * 9.4) * w * 0.26,
          Y(0.9) - s * 0.5 - Math.abs(S3(t * 5)) * h * 0.3,
          s,
          t * 5,
          Math.min(1, f * 3),
        );
      }
      if (n == 'nap') {
        ctx.fillStyle = '#4a6a74';
        for (let j = 0; j < 3; j++) {
          const z = (t * 0.4 + j * 0.33) % 1;
          ctx.globalAlpha = f * S3(z * Math.PI);
          ctx.font = `bold ${D * (0.35 + z * 0.35)}px Galmuri11`;
          ctx.fillText('Z', X(hx + d * (1 + z * 0.8)), Y(hy - d * (1 + z * 1.2)));
        }
        ctx.globalAlpha = 1;
      }
      for (let j = 0; j < 5; j++) {
        const z = (t - love - j * 0.22) / 1.6;
        if (z <= 0 || z >= 1) continue;
        const s = D * 0.3 * S3(Math.min(1, z * 3) * 1.57),
          [a, b] = at(hx + (j - 2) * d * 0.5 + S3(z * 6 + j) * d * 0.1, hy - d * (0.9 + z * 1.5));
        ctx.globalAlpha = 1 - z * z;
        ctx.fillStyle = '#e8596b';
        ctx.beginPath();
        ctx.moveTo(a, b + s);
        ctx.bezierCurveTo(a - s * 1.6, b - s * 0.1, a - s * 0.8, b - s * 1.1, a, b - s * 0.3);
        ctx.bezierCurveTo(a + s * 0.8, b - s * 1.1, a + s * 1.6, b - s * 0.1, a, b + s);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    },
  };
  view(cv, null, {}, v.tick, v);
  // The small moving picture in a talk balloon and on the shelter card: the same bend, with its own quiet motion.
  const mini = document.createElement('canvas'),
    mc = mini.getContext('2d');
  let M = null,
    mt = 0,
    mrun = 0;
  const mv = view(mini, null, {}, (t) => (mt = t), {
    cv: mini,
    fast: true,
    need: true,
    draw() {
      if (!M) return;
      const t = mt,
        s = PAPER ? 216 : 72,
        [el, er] = M.m,
        d = el.distanceTo(er),
        hy = (el.y + er.y) / 2 + d * 0.7,
        vh = Math.max(d * 6.4, M.near ? 0.44 : 0),
        b = S3(t * 0.83) > 0.985 || S3(t * 1.31 + 2) > 0.993 ? 1 : 0,
        talk = mini.closest('[aria-busy]') ? 1 : 0;
      if (mini.width != s) mini.width = mini.height = s;
      u.tA.value = u.tB.value = M.t;
      u.cA.value.set(...M.c);
      u.cB.value.set(...M.c);
      u.own.value.set(0, 0);
      u.mA.value = u.mB.value = M.m;
      u.mixv.value = 1;
      u.view.value.set((el.x + er.x) / 2 + d * 0.15, Math.max(hy, vh / 2), vh, vh);
      u.px.value.set(s, s);
      u.tilt.value = 0.05 * S3(t * 0.8) + talk * 0.03 * S3(t * 7);
      u.move.value.set(0.006 * S3(t * 0.5), 0.004 * S3(t * 1.1) + talk * 0.005 * S3(t * 9));
      u.wag.value = M.still ? 0 : 0.1 * S3(t * 5);
      u.lid.value.set(b * M.eye[0], b * M.eye[1]);
      u.chew.value = talk * (0.4 + 0.4 * S3(t * 13));
      u.ear.value = S3(t * 0.9) > 0.97 ? 0.6 : 0;
      u.squash.value = 0;
      u.air.value = S3(t * 2.2);
      u.grey.value = u.wide.value = u.dull.value = 0;
      roomFor(s, s);
      gl.setRenderTarget(null);
      gl.setViewport(0, 0, s, s);
      gl.setScissor(0, 0, s, s);
      gl.setScissorTest(true);
      gl.render(bendS, pc);
      gl.setScissorTest(false);
      mc.drawImage(gl.domElement, 0, gl.domElement.height - s, s, s, 0, 0, s, s);
    },
  });
  const portrait = async (host, k) => {
    if (!host) return;
    const me = ++mrun;
    if (M?.id == k) return void host.append(mini);
    const r = isDog(k) && !(who(k).more >= 0) && G.read(k),
      n = r
        ? { id: k, t: await tex(`img/dog/${k}-${r.look}.webp`), c: [0, 0, 1, 1], m: pts(marks[k][r.look]), eye: [1, 1] }
        : await petPic(k);
    if (me != mrun) return;
    M = n;
    host.append(mini);
    // the canvas still holds the animal before this one
    mv.draw();
    mv.need = true;
  };
  // the row of animals to choose from: whoever lives here now
  const crew = () => {
    const L = family(),
      k = L + '';
    if (crew.k == k) return;
    crew.k = k;
    seg(
      'cdog',
      L.map((a) => [a, `<span data-who="${a}">${who(a).name}</span>`]),
      id,
      set,
    );
  };
  const open = () => {
    crew();
    const L = family();
    if (!L.length) {
      id = '';
      return;
    }
    if (!tools)
      pic('img/tools.webp').then((i) => {
        tools = i;
        v.need = true;
      });
    if (!L.includes(id) || !B) set(L.includes(id) ? id : L[0]);
    v.need = true;
  };
  const set = (k) => {
    id = k;
    if (isDog()) pup = k;
    keys('cact', PETACT[sortOf(k)] || TRICK);
    act = null;
    love = -9;
    crew();
    for (const b of $('cdog').children) b.setAttribute('aria-pressed', b.dataset.k == k);
    say(hello());
    return refresh().catch((e) => {
      console.error(e);
      $('brew').hidden = false;
      $('brew').textContent = '그림을 못 불러왔어요. 새로고침해 주세요.';
    });
  };
  crew();
  G.fn.push(() => {
    crew();
    if (!id) return;
    if (!family().includes(id)) return void (id = '');
    $('who').textContent = info().name;
    refresh().catch(console.error);
  });
  return {
    v,
    act: doAct,
    feed,
    set,
    open,
    portrait,
    id: () => id,
    // the dog that goods are tried on
    dog: () => (G.kin.includes(pup) ? pup : G.kin[0] || null),
    ready: () => !!B && mix == 1,
    resize() {
      v.need = true;
    },
    info: () => ({ B, act, P }),
  };
}
