"use client";
import { ShaderCanvas } from "./shader-canvas";

// Looking up from under the sea: a bright rippling surface, soft shafts reaching down, and motes that
// catch the light only while they cross one.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform float u_time;uniform float u_ratio;uniform vec3 u_color;uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float shafts(vec2 p,float t){
 vec2 d=p-vec2(-.25,1.75);
 float a=d.x/-d.y,v=0.;
 v+=pow(noise(vec2(a*5.+t*.12,t*.16)),2.)*.8;
 v+=pow(noise(vec2(a*13.-t*.16,t*.22+4.)),2.4)*.75;
 v+=pow(noise(vec2(a*31.+t*.1,t*.3+9.)),3.)*.35;
 return v*smoothstep(-1.15,.1,a)*smoothstep(1.5,.2,a);
}
void main(){
 vec2 uv=gl_FragCoord.xy/u_resolution;
 float ar=u_resolution.x/u_resolution.y,t=u_time;
 vec2 p=vec2((uv.x-.5)*ar,uv.y);
 float deep=1.-uv.y;
 vec3 c=mix(u_palette[1],u_palette[0],pow(deep,.62));
 float near=exp(-deep*3.2-.8*abs(p.x+.12));
 c=mix(c,u_color,near*.62);
 float ray=shafts(p,t)*mix(1.,.12,smoothstep(.0,1.05,deep));
 c=mix(c,u_color,clamp(ray*.8,0.,.92));
 float roof=(uv.y-.8)/.2;
 if(roof>0.){
  float z=1./(1.16-roof);
  float r=noise(vec2(p.x*(9./z)+t*.25,z*3.-t*.4))*.6+noise(vec2(p.x*(20./z)-t*.3,z*7.+t*.35))*.4;
  c=mix(c,mix(u_color,vec3(1.),.35),smoothstep(.52,.72,r)*roof*roof*.7);
 }
 for(int i=0;i<3;i++){
  float k=float(i),n=9.+k*6.;
  vec2 q=p*n+vec2(t*(.1+.05*k)+k*7.,-t*(.16+.04*k));
  vec2 id=floor(q);
  float pick=hash(id+k*31.);
  vec2 at=.5+.32*vec2(sin(t*.5+pick*40.),cos(t*.4+pick*70.));
  float r=length(fract(q)-at)/n*u_resolution.y;
  float dot1=step(.72,pick)*smoothstep((2.1-k*.4)*u_ratio,(.7-k*.1)*u_ratio,r);
  c+=u_color*dot1*(.08+ray*.9);
 }
 c+=(hash(gl_FragCoord.xy+fract(t))-.5)*.014;
 gl_FragColor=vec4(c,1.);
}`;

/** Sunlight reaching down through deep water, with motes that shine as they cross it. */
export function LightRaysShader({
  color = "#cfe6f2",
  colors = ["#0b1450", "#2b3fd0"],
  speed = 1,
  label = "Sunlight through deep water",
}: {
  /** The light. */
  color?: string;
  /** The water, from the deep to the surface. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={color} palette={colors} speed={speed} label={label} interactive={false} maxPixelRatio={1.5} />;
}
