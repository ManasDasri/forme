"use client";
import { ShaderCanvas } from "./shader-canvas";

// Four colors dyed into one length of cloth. The folds come from a warped wave, and its slope decides
// what is lit and what falls into shade.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform float u_time;uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 warp(vec2 p,float t){
 p+=.22*vec2(sin(p.y*2.1+t),cos(p.x*1.9-t*.8));
 p+=.11*vec2(sin(p.y*4.3-t*1.2+1.),cos(p.x*3.7+t*.9+2.));
 return p;
}
float cloth(vec2 p,float t){
 vec2 q=warp(p,t);
 float a=q.x*.8+q.y*1.25;
 return .5*sin(a*4.2+t*.5)+.22*sin(a*8.1-q.x*2.2-t*.4)+.1*sin(q.x*7.-q.y*3.+t*.7);
}
void main(){
 vec2 uv=gl_FragCoord.xy/u_resolution;
 float s=min(u_resolution.x,u_resolution.y*1.5);
 vec2 p=gl_FragCoord.xy/s*1.25;
 float t=u_time*.16,e=.012;
 float h=cloth(p,t);
 vec2 g=vec2(cloth(p+vec2(e,0.),t)-h,cloth(p+vec2(0.,e),t)-h)/e;
 vec2 q=uv+.16*(warp(p,t)-p)+g*.018;
 float x=smoothstep(.12,.88,q.x+.12*sin(q.y*3.+t)),y=smoothstep(.1,.9,q.y+.12*cos(q.x*2.6-t*.8));
 // Blended as light rather than as screen values, so the middles stay clean.
 vec3 a=u_palette[0]*u_palette[0],b=u_palette[1]*u_palette[1],c0=u_palette[2]*u_palette[2],d=u_palette[3]*u_palette[3];
 vec3 c=sqrt(mix(mix(a,b,x),mix(d,c0,x),y));
 vec3 n=normalize(vec3(-g*.34,1.));
 float lit=dot(n,normalize(vec3(-.45,.65,.75)));
 // Shade deepens the dye instead of adding black, so no fold turns muddy.
 c=mix(c*(.32+.68*c),c,smoothstep(.3,.95,lit));
 c+=(1.-c)*.3*pow(max(lit,0.),18.);
 c+=(hash(gl_FragCoord.xy+fract(u_time))-.5)*.03;
 gl_FragColor=vec4(c,1.);
}`;

/** Four colors drifting through softly folded cloth. */
export function MeshGradientShader({
  colors = ["#2b3fd0", "#e9492b", "#f2be3e", "#f2bfc4"],
  speed = 1,
  label = "Folded cloth in four colors",
}: {
  /** Bottom left, bottom right, top right, top left. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={colors[0]} palette={colors} speed={speed} label={label} interactive={false} />;
}
