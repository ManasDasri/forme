"use client";
import { ShaderCanvas } from "./shader-canvas";

// Three rotated dot screens, multiplied like process inks on paper, over a slowly rolling form.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution; uniform vec2 u_mouse; uniform float u_time; uniform float u_ratio; uniform vec3 u_palette[4];
float tone(vec2 p,float ar,float t,float k){
 vec2 c=vec2(ar*.5+.16*sin(t+k*.5),.5+.1*cos(t*.8+k));
 vec2 l=(u_mouse-.5)*.5+vec2(-.16,.2);
 float d=length(p-c);
 float ball=smoothstep(.41,.4,d);
 float lit=clamp(1.-length(p-c-l)*1.35,0.,1.);
 float sky=.16+.2*sin(p.x*3.2+t+k*1.4)*cos(p.y*2.6-t*.7);
 return mix(sky,1.-lit*lit,ball);
}
float screen(vec2 px,float a,float size,float v){
 float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*px/size;
 float d=length(fract(q)-.5);
 float r=sqrt(clamp(v,0.,1.))*.68;
 return smoothstep(r+.09,r-.09,d);
}
void main(){
 float ar=u_resolution.x/u_resolution.y,t=u_time*.35;
 vec2 p=gl_FragCoord.xy/u_resolution*vec2(ar,1.);
 float size=9.*u_ratio;
 vec3 c=u_palette[0];
 c*=mix(vec3(1.),u_palette[1],screen(gl_FragCoord.xy,.26,size,tone(p,ar,t,0.)*.85));
 c*=mix(vec3(1.),u_palette[2],screen(gl_FragCoord.xy,1.31,size,tone(p+vec2(.03,0.),ar,t,1.)*.75));
 c*=mix(vec3(1.),u_palette[3],screen(gl_FragCoord.xy,.79,size,pow(tone(p,ar,t,2.),2.2)*.7));
 gl_FragColor=vec4(c,1.);
}`;

/** A sphere printed in overlapping dot screens. The light on it follows the pointer. */
export function HalftoneShader({
  colors = ["#f6f3ea", "#ffb8a0", "#5fa8e8", "#2a2f6e"],
  speed = 1,
  label = "Halftone print",
}: {
  /** Paper first, then three inks from light to dark. They multiply where they overlap. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={colors[0]} palette={colors} speed={speed} label={label} maxPixelRatio={2} />;
}
