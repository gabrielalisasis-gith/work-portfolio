// Real-time foreground for the fixed architectural camera. World units are metres.
import {
  Scene, WebGLRenderer, PerspectiveCamera, Vector3, Mesh, Group, SphereGeometry,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, Fog,
  CylinderGeometry, PlaneGeometry, ShaderMaterial, Color, Shape, ShapeGeometry,
  BufferGeometry, Float32BufferAttribute, DoubleSide, AdditiveBlending,
} from 'three';
import { Projector } from 'three/addons/renderers/Projector.js';
import { airCar } from './mobility.js';

const W=1672,H=941,focal=1280, horizon=252;
const sphere=new SphereGeometry(1,14,10);
const tube=new CylinderGeometry(1,1,1,10);
const paints=new Map();
function part(parent,geometry,color,x,y,z,w,h,d) {
  if (!paints.has(color)) paints.set(color,new MeshStandardMaterial({color,roughness:.51}));
  const obj=new Mesh(geometry,paints.get(color));
  obj.position.set(x,y,z);
  obj.scale.set(w,h,d);
  parent.add(obj);
  return obj;
}
function rod(parent,color,a,b,r) {
  const A=new Vector3(...a), B=new Vector3(...b), mid=A.clone().lerp(B,.5);
  const obj=part(parent,tube,color,mid.x,mid.y,mid.z,r,A.distanceTo(B),r);
  obj.quaternion.setFromUnitVectors(new Vector3(0,1,0),B.sub(A).normalize());
  return obj;
}
function shade(parent,x,y,z,w,d) {
  const mesh=new Mesh(sphere,new MeshBasicMaterial({color:0x09252e,transparent:true,opacity:.26,depthWrite:false}));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,.015,d);
  parent.add(mesh);
}
// A narrow double outrigger. The gunwales taper into the elevated prow.
function banca() {
  const boat=new Group();
  const profiles=[[-5,.06,.42],[-4,.6,.23],[-2,.96,.07],[.65,1.01,.03],[3,.76,.16],[4.95,.32,.63],[5.75,.015,1.02]];
  const hull=[], paint=[];
  const tints=[0x173944,0xf0f0e5,0x1a7174,0xfff6e5,0x775137].map(c=>new Color(c));
  for(const side of [-1,1]) {
    const section=([x,w,r])=>[
      [x,-.03,w*.6*side],[x,.20+r*.32,w*.77*side],[x,.59+r,w*side],
      [x,.68+r,1.02*w*side],[x,.75+r,1.03*w*side],[x,.54+r*.9,0]
    ];
    for(let i=1;i<profiles.length;i++) {
      const a=section(profiles[i-1]), b=section(profiles[i]);
      for(let j=0;j<5;j++) {
        hull.push(...a[j],...a[j+1],...b[j],...a[j+1],...b[j+1],...b[j]);
        for(let k=0;k<6;k++)paint.push(...tints[j].toArray());
      }
    }
    for(const x of [-2.65,1.8]) {
      rod(boat,0xe8e1c8,[x,.72,0],[x,.72,side*2.58],.064);
      rod(boat,0xe8e1c8,[x,.72,side*2.58],[x,.14,side*2.86],.053);
      rod(boat,0xfaf6e6,[x,.73,.8*side],[x-.13,2.04,.84*side],.04);
    }
    part(boat,sphere,0xfffcea,-.14,.14,side*2.85,4.07,.14,.16);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(hull,3));
  geo.setAttribute('color',new Float32BufferAttribute(paint,3));
  geo.computeVertexNormals();
  boat.add(new Mesh(geo,new MeshStandardMaterial({vertexColors:true,side:DoubleSide})));
  part(boat,sphere,0x17334b,-.5,1.28,0,2.44,.735,.84);
  part(boat,sphere,0xf2f5e9,-.53,2,0,2.94,.16,1.22);
  part(boat,sphere,0xc88a50,-.45,2.10,0,2.15,.085,1.02);
  rod(boat,0x243e46,[-2,2,0],[-2.34,3.13,0],.044);
  shade(boat,.36,0,.36,5.36,1.19);
  return boat;
}
// Articulated walk cycle at the promenade scale. Opposite arms and legs swing together.
function pedestrians() {
  const group=new Group(), swings=[];
  const hair=0x211b1b, skin=0xad6947, cotton=0xfffbef, denim=0x1d2d38;
  part(group,sphere,cotton,0,1.17,0,.158,.39,.236);
  part(group,sphere,skin,.014,1.615,0,.116,.155,.116);
  part(group,sphere,hair,0,1.698,0,.131,.11,.13);
  part(group,sphere,denim,-.145,1.205,0,.088,.24,.178);
  for(const side of [-1,1]) {
    const leg=new Group(), arm=new Group();
    group.add(leg,arm);
    leg.position.set(0,.885,side*.101);
    arm.position.set(0,1.395,side*.224);
    part(leg,sphere,denim,0,-.4,0,.09,.45,.094);
    part(leg,sphere,cotton,.05,-.824,0,.139,.064,.087);
    part(arm,sphere,cotton,0,-.102,0,.09,.182,.077);
    part(arm,sphere,skin,.03,-.387,0,.055,.247,.058);
    swings.push(t=>{leg.rotation.z=.43*side*Math.sin(t);arm.rotation.z=-.36*side*Math.sin(t)});
  }
  shade(group,.16,.006,.09,.47,.195);
  const dog=new Group();
  group.add(dog);
  dog.position.set(1.02,0,.31);
  const tan=0xc97927;
  part(dog,sphere,tan,0,.255,0,.319,.14,.132);
  part(dog,sphere,cotton,.22,.28,0,.116,.144,.14);
  part(dog,sphere,tan,.32,.391,0,.142,.125,.131);
  part(dog,sphere,cotton,.419,.356,0,.094,.065,.08);
  for(const side of [-1,1]) {
    part(dog,sphere,tan,.29,.515,.083*side,.056,.094,.036);
    for(const end of [-1,1]) {
      const leg=part(dog,sphere,cotton,end*.176,.102,.086*side,.043,.112,.039);
      swings.push(t=>{leg.rotation.z=Math.sin(t*2.18)*side*end*.54});
    }
  }
  shade(dog,.04,.006,.08,.401,.142);
  return {group,walk(t){for(const swing of swings)swing(t)}};
}
function wake() {
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0}},
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec2 v;uniform float time;
      void main(){
        float age=1.-v.x;
        float across=abs(v.y-.5)*2.;
        float ripple=.46+.27*sin(v.x*171.+time*7.+sin(41.*v.y))+.24*sin(v.y*137.+time*4.);
        float crest=1.-smoothstep(.0,.082,abs(across-.08-.91*age+.025*ripple));
        float foam=1.-smoothstep(.02,.12+.4*age,across);
        gl_FragColor=vec4(.88,1.,.99,(.73*crest+.61*foam)*ripple*(1.-age)*smoothstep(0.,.08,age));
      }`,
  });
  const obj=new Mesh(new PlaneGeometry(29,15),mat);
  obj.rotation.x=-Math.PI/2;
  return obj;
}
// Grazing sun reflections on short surface waves, restricted to the open bay.
function sunlight() {
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{time:{value:0}},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(19.63,70.21)))*4562.45);}
      void main(){
        float y=(1.-p.y)*.5;
        if(y<.69) discard;
        float edge=smoothstep(.68+.135*max(0.,.9-p.x-1.),.75+.079*max(0.,-p.x),y);
        float d=1./(y-.26);
        vec2 cell=vec2(p.x*112.*d,d*340.);
        float k=hash(floor(cell));
        float light=pow(.5+.5*sin(79.*k+time*(1.+k*2.)),7.);
        vec2 q=fract(cell)-.5;
        float spark=1.-smoothstep(.12,.45,length(q));
        float gain=.038+.42*pow(max(0.,1.-abs(p.x+.84)),7.);
        gl_FragColor=vec4(1.,.96,.81,edge*gain*spark*light*smoothstep(.67,.95,k));
      }`
  });
  const plane=new Mesh(new PlaneGeometry(2,2),mat);
  plane.frustumCulled=false;
  return plane;
}
// A small software renderer for machines without WebGL2. Project the same
// moving meshes at lower detail, using the skyline as a clip for distant traffic.
function harborCanvas(canvas,skyline,sun,trail) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return null;
  canvas.width=W;
  canvas.height=H;
  const project=new Projector(), tint=new Color(), point=new Vector3();
  const light=sun.position.clone().normalize();
  const outline=new Path2D();
  outline.rect(0,0,W,H);
  skyline.forEach(([x,y],i)=>outline[i?'lineTo':'moveTo'](x,y));
  outline.closePath();
  const X=p=>W*(.5+.5*p.x), Y=p=>H*(.5-.5*p.y);
  const small=new SphereGeometry(1,6,4);
  return {render(scene,camera){
    ctx.clearRect(0,0,W,H);
    ctx.save();
    ctx.clip(outline,'evenodd');
    ctx.lineWidth=.6;
    const time=trail.material.uniforms.time.value;
    const {elements}=project.projectScene(scene,camera,false,true);
    ctx.fillStyle='#dcf8f6';
    for(let i=0;i<660;i++) {
      const age=(i/660+time*.20)%1;
      const edge=i%3===0 ? .22*Math.sin(i*94) : i%2 ? 1 : -1;
      point.set(14.5-29*age,edge*(.6+6.9*age)+.46*Math.sin(i*7.5),0);
      point.applyMatrix4(trail.matrixWorld).project(camera);
      ctx.globalAlpha=(1-age)*(.42+.32*Math.sin(i*1.73+time*3));
      ctx.fillRect(X(point),Y(point),3.5,1.2);
    }
    for(const face of elements) {
      const m=face.material;
      if (!m.colorWrite || m.isShaderMaterial)continue;
      const a=face.v1.positionScreen,b=face.v2.positionScreen,c=face.v3.positionScreen;
      tint.copy(m.vertexColors ? face.color : m.color);
      if(!m.isMeshBasicMaterial)tint.multiplyScalar(.56+Math.max(0,face.normalModel.dot(light))*.84);
      if(a.w>360)tint.lerp(scene.fog.color,.27);
      ctx.fillStyle=ctx.strokeStyle=tint.getStyle();
      ctx.globalAlpha=m.opacity;
      ctx.beginPath();
      ctx.moveTo(X(a),Y(a));ctx.lineTo(X(b),Y(b));ctx.lineTo(X(c),Y(c));ctx.closePath();
      ctx.fill();
      if(m.opacity===1)ctx.stroke();
    }
    ctx.restore();
  },simplify(scene){
    scene.traverse(mesh=>{if(mesh.geometry===sphere)mesh.geometry=small});
  }};
}
export function animateHarbor(canvas) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new Scene();
  const camera=new PerspectiveCamera(360/Math.PI*Math.atan(.5*H/focal),W/H,1,2300);
  camera.position.set(0,68,0);
  camera.rotation.x=-Math.atan((H/2-horizon)/focal);
  camera.updateMatrixWorld();
  function ground(x,y,altitude=0) {
    const dir=new Vector3(2*x/W-1,1-2*y/H,.5).unproject(camera).sub(camera.position);
    return camera.position.clone().addScaledVector(dir,(altitude-camera.position.y)/dir.y);
  }
  const sun=new DirectionalLight(0xffeed3,2.35);
  sun.position.set(-4,5,-2);
  scene.add(sun,new HemisphereLight(0xe1f2ff,0x849f9c,2.1));
  scene.fog=new Fog(0xc5deee,240,1360);
  // A depth-only skyline puts the air train behind, and between, the towers.
  const skyline=[
    [445,441],[485,184],[498,180],[501,156],[564,171],[576,223],[580,253],[625,253],
    [625,215],[651,210],[670,182],[746,160],[752,429],[934,426],[952,351],[965,333],
    [1005,328],[1016,277],[1052,255],[1174,251],[1162,374],[1201,371],[1204,461],
    [1223,408],[1240,365],[1390,322],[1466,315],[1610,310],[1560,483],[1560,530],[445,530],
  ];
  const shape=new Shape();
  skyline.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo']((x-W/2)*360/focal,(H/2-y)*360/focal));
  shape.closePath();
  const mask=new Mesh(new ShapeGeometry(shape),new MeshBasicMaterial({colorWrite:false,side:DoubleSide}));
  mask.position.z=-360;
  mask.renderOrder=-1;
  camera.add(mask);scene.add(camera);
  const train=new Group();
  for(let n=0;n<4;n++) {
    const coach=airCar(n===0?1:n===3?-1:0);
    coach.position.z=(1.5-n)*1.59;
    train.add(coach);
  }
  train.scale.set(5.1,4.8,8.2);train.rotation.y=-Math.PI/2;
  const ferry=banca(), trail=wake(), glints=sunlight();
  const walkers=pedestrians();
  scene.add(train,ferry,trail,glints,walkers.group);
  let renderer;
  if(context) {
    renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setSize(W,H,false);
    renderer.setClearColor(0,0);
  } else {
    renderer=harborCanvas(canvas,skyline,sun,trail);
    if(!renderer)return null;
    renderer.simplify(scene);
  }
  const routeA=ground(-160,831),routeB=ground(1810,792);
  const route=routeB.clone().sub(routeA);
  const direction=route.clone().normalize();
  const bearing=Math.atan2(-direction.z,direction.x);
  trail.rotation.order='YXZ';trail.rotation.y=bearing;
  const start=ground(38,719,3.2),end=ground(335,679,3.2);
  const stretch=end.distanceTo(start);
  const walkAngle=Math.atan2(start.z-end.z,end.x-start.x);
  const airA=ground(-200,333,21),airB=ground(1860,313,21);
  let elapsed=0,last=0,req=0,still=true;
  function draw(time) {
    const travel=((time*6.8/route.length())+.39)%1;
    ferry.position.copy(routeA).addScaledVector(route,travel);
    ferry.position.y=.04*Math.sin(time*1.2);
    ferry.rotation.set(.025*Math.sin(time*1.63),bearing,.018*Math.sin(time*.83),'YXZ');
    trail.position.copy(ferry.position).addScaledVector(direction,-16.4);
    trail.material.uniforms.time.value=time;
    glints.material.uniforms.time.value=time;
    train.position.lerpVectors(airB,airA,(.57+time*.029)%1);
    train.rotation.y=Math.atan2(airA.x-airB.x,airA.z-airB.z);
    const distance=(time*1.27+stretch*.84)%(2*stretch);
    const forward=distance<stretch;
    walkers.group.position.lerpVectors(start,end,1-Math.abs(1-distance/stretch));
    walkers.group.rotation.y=walkAngle+(forward?0:Math.PI);
    walkers.walk(time*5.65);
    renderer.render(scene,camera);
  }
  function update(now) {
    if(still)return;
    req=requestAnimationFrame(update);
    if(now-last<1000/(context ? 31 : 21))return;
    elapsed+=Math.min((now-last)*.001,.085);
    last=now;
    draw(elapsed);
  }
  draw(0);
  return {pause(stop) {
    if(still===stop)return;
    still=stop;
    if(stop)cancelAnimationFrame(req);
    else {last=performance.now();req=requestAnimationFrame(update)}
  }};
}
