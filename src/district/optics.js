import {
  Mesh,
  PlaneGeometry,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  DepthTexture,
  SRGBColorSpace,
} from "three";

// A single depth-aware composite shared by the street and aerial cameras.
// Keep the page/UI and the portrait on the pier outside this render target.
export function districtLens(renderer) {
  const screen = new Scene(),
    ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const size = new Vector2();
  const buffer = new WebGLRenderTarget(1, 1, {
    colorSpace: SRGBColorSpace,
    depthTexture: new DepthTexture(1, 1),
    samples:
      innerWidth < 820 && devicePixelRatio >= 2 ? 0 : Math.min(4, renderer.capabilities.maxSamples),
  });
  const uniforms = {
    plate: { value: buffer.texture },
    depth: { value: buffer.depthTexture },
    px: { value: new Vector2() },
    span: { value: 1 },
    nearPlane: { value: 0 },
    farPlane: { value: 1 },
    cityDepth: { value: 0 },
    night: { value: 0 },
    sunset: { value: 0 },
    perspective: { value: false },
  };
  const material = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 v;
    uniform sampler2D plate,depth;
    uniform vec2 px;
    uniform float nearPlane,farPlane,cityDepth,span,night,sunset;
    uniform bool perspective;
    float distanceAt(vec2 point){
      float d=texture2D(depth,point).x;
      return perspective?nearPlane*farPlane/(farPlane-d*(farPlane-nearPlane)):mix(nearPlane,farPlane,d);
    }
    vec3 bright(vec3 c){return c*smoothstep(.24,.89,max(c.r,max(c.b,c.g)));}
    void main(){
      vec4 src=texture2D(plate,v);
      float z=distanceAt(v);
      vec3 color=src.rgb;
      float scale=perspective?max(1.,z*1.2):span;
      float radius=clamp(.159/(px.y*scale),2.1,10.);
      vec3 halo=vec3(0.);
      float occ=0.;
      for(int i=0;i<8;i++){
        float angle=float(i)*2.39996;
        vec2 direction=vec2(cos(angle),sin(angle));
        float reach=.5+float(i)*.22;
        float dz=z-distanceAt(v+direction*px*radius*reach);
        occ+=smoothstep(.026,.16,dz)*(1.-smoothstep(.19,1.09,dz));
        if(i<4) halo+=bright(texture2D(plate,v+direction*px*1.35).rgb);
      }
      color*=1.-.084*occ;
      color+=halo*(.016+.03*night);
      // Distance haze separates the overlapping silhouettes on the far shore.
      float aerial=perspective?smoothstep(9.,54.,z):smoothstep(-4.,31.,z-cityDepth);
      vec3 atmosphere=mix(mix(vec3(.36,.462,.5),vec3(.63,.32,.183),sunset),vec3(.035,.08,.138),night);
      color=mix(color,atmosphere,aerial*.247*(1.-step(farPlane*.99,z)));
      float luma=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(luma),color,.85);
      color*=mix(vec3(.92,1.01,1.036),vec3(1.1,1.031,.96),smoothstep(.09,.64,luma));
      vec2 dv=(v-.5)*2.;
      color*=1.106-.121*dot(dv,dv);
      color=pow(max(color,vec3(.0)),vec3(1.034));
      gl_FragColor=vec4(color,src.a);
      #include <colorspace_fragment>
    }`,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  screen.add(quad);
  return (scene, cam, level) => {
    renderer.getDrawingBufferSize(size);
    buffer.setSize(size.x, size.y);
    uniforms.px.value.set(1 / size.x, 1 / size.y);
    uniforms.perspective.value = !!cam.isPerspectiveCamera;
    uniforms.nearPlane.value = cam.near;
    uniforms.farPlane.value = cam.far;
    uniforms.cityDepth.value = cam.position.y / Math.max(0.01, cam.matrixWorld.elements[9]);
    uniforms.span.value = cam.isOrthographicCamera ? cam.top - cam.bottom : 1;
    uniforms.night.value = +(level === 3);
    uniforms.sunset.value = +(level === 2);
    renderer.setRenderTarget(buffer);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(screen, ortho);
  };
}
