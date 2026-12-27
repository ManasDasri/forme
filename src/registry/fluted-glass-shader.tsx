"use client";
import { ShaderCanvas } from "./shader-canvas";

// Soft color blobs seen through vertical glass ribs. Each rib is a small lens that bends its own slice.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution; uniform vec2 u_mouse; uniform float u_time; uniform float u_ratio; uniform float u_amount; uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 scene(vec2 p,float ar,float t){
 vec3 c=u_palette[0];
 vec2 a=vec2(ar*(.3+.16*sin(t*.8)),.62+.16*cos(t*.6));
 vec2 b=vec2(ar*(.72+.12*cos(t*.7)),.36+.2*sin(t*.9));
 vec2 d=mix(vec2(ar*(.5+.2*sin(t*.5+2.)),.12),u_mouse*vec2(ar,1.),.45);
 c=mix(c,u_palette[1],smoothstep(.52,.12,length(p-a)));
 c=mix(c,u_palette[2],smoothstep(.46,.1,length(p-b)));
 c=mix(c,u_palette[3],smoothstep(.36,.06,length(p-d)));
 return c;
}
void main(){
 float ar=u_resolution.x/u_resolution.y,t=u_time*.4;
 vec2 p=gl_FragCoord.xy/u_resolution*vec2(ar,1.);
 float w=u_amount*u_ratio/u_resolution.y;
 float rib=p.x/w,f=fract(rib)-.5;
 float bend=f*f*f*4.+f*.5;
 vec2 s=vec2((floor(rib)+.5)*w-bend*w*7.,p.y+f*.012);
 vec3 c=scene(s,ar,t);
 float n=f*2.;
 c*=.86+.2*sqrt(max(0.,1.-n*n));
 c+=.16*smoothstep(.16,0.,abs(f+.27))*(.5+.5*p.y);
 c-=.1*smoothstep(.42,.5,abs(f));
 c+=(hash(gl_FragCoord.xy)-.5)*.035;
 gl_FragColor=vec4(c,1.);
}`;

/** Color drifting behind reeded glass. The pointer carries one of the lights. */
export function FlutedGlassShader({
  colors = ["#f1e4d3", "#ff5a36", "#3548e0", "#ffc24a"],
  speed = 1,
  rib = 34,
  label = "Fluted glass",
}: {
  colors?: string[];
  speed?: number;
  /** Width of one rib of glass, in pixels. */
  rib?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} amount={Math.max(4, rib)} color={colors[0]} palette={colors} speed={speed} label={label} maxPixelRatio={2} />;
}
