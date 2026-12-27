"use client";
import { ShaderCanvas } from "./shader-canvas";

// A relief map cut from card. The height field is sliced into flat sheets, and each sheet drops a soft
// shadow on the ones below it, found by looking toward the light for higher ground.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform vec2 u_mouse;uniform float u_time;uniform float u_ratio;uniform vec3 u_color;uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float land(vec2 p){
 float t=u_time*.035;
 vec2 w=vec2(noise(p*.9+t),noise(p*.9+vec2(4.7,1.9)-t));
 float h=.62*noise(p*1.05+w*1.1+vec2(t,-t*.6))+.27*noise(p*2.3-w*.8+3.1)+.11*noise(p*4.7+w+8.3);
 return clamp((h-.2)*1.72,0.,.999);
}
const float N=8.;
vec3 sheet(float k){
 float x=k/(N-1.)*4.;
 vec3 c=mix(u_color,u_palette[0],clamp(x,0.,1.));
 c=mix(c,u_palette[1],clamp(x-1.,0.,1.));
 c=mix(c,u_palette[2],clamp(x-2.,0.,1.));
 return mix(c,u_palette[3],clamp(x-3.,0.,1.));
}
void main(){
 float s=1.9/min(u_resolution.y,u_resolution.x*1.1);
 vec2 p=(gl_FragCoord.xy-.5*u_resolution)*s+vec2(3.4,1.3);
 float h=land(p)*N,k=floor(h);
 float e=s*u_ratio;
 vec2 g=vec2(land(p+vec2(e,0.))-land(p-vec2(e,0.)),land(p+vec2(0.,e))-land(p-vec2(0.,e)))*N/(2.*e);
 float px=max(length(g)*s,1e-4);
 // Shadow: how far do higher sheets stand over this spot, looking toward the light?
 vec2 sun=normalize(vec2(-.55,.8)+(u_mouse-.5)*vec2(1.4,1.));
 float shade=0.,jit=hash(gl_FragCoord.xy)-.5;
 for(int i=1;i<=6;i++){
  float r=(float(i)+jit)*.0125;
  float over=land(p+sun*r)*N-(k+1.);
  shade=max(shade,smoothstep(0.,.1,over)*(1.-(float(i)+jit)/8.));
 }
 vec3 c=sheet(k)*(1.-.34*shade);
 // The sheet above, blended over the last pixel so its cut edge is smooth, with a bright bevel on it.
 float f=h-k;
 c=mix(c,sheet(min(k+1.,N-1.)),smoothstep(1.-px,1.,f)*.5);
 float lit=.5+.5*dot(normalize(g+1e-5),-sun);
 c+=.13*lit*(1.-smoothstep(0.,px*1.6,f))*step(.5,k);
 c*=.985+.03*hash(floor(gl_FragCoord.xy/u_ratio));
 gl_FragColor=vec4(c,1.);
}`;

/** A map cut from stacked card, slowly changing shape. The pointer moves the lamp, and the shadows follow. */
export function ContoursShader({
  color = "#17493b",
  colors = ["#3f8a6c", "#a9cbe6", "#f7f7f4", "#f2be3e"],
  speed = 1,
  label = "A relief map cut from card",
}: {
  /** The lowest sheet. */
  color?: string;
  /** Four colors for the sheets above it, from low ground to the summits. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={color} palette={colors} speed={speed} label={label} maxPixelRatio={2} />;
}
