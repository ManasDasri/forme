"use client";
import { ShaderCanvas } from "./shader-canvas";

// Domain-warped rings, combed like ink on water. Colors settle into bands with dark hairlines between.
const fragment = `#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution; uniform vec2 u_mouse; uniform float u_time; uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 ink(float k){k=mod(k,4.);return k<1.?u_palette[0]:k<2.?u_palette[1]:k<3.?u_palette[2]:u_palette[3];}
void main(){
 float ar=u_resolution.x/u_resolution.y;
 vec2 p=(gl_FragCoord.xy/u_resolution-.5)*vec2(ar,1.);
 vec2 m=(u_mouse-.5)*vec2(ar,1.);
 float t=u_time*.05;
 vec2 d=p-m;p+=d*.22*exp(-dot(d,d)*9.);
 vec2 q=vec2(fbm(p*1.7+t),fbm(p*1.7+vec2(5.2,1.3)-t));
 vec2 r=vec2(fbm(p*1.5+3.2*q+vec2(1.7,9.2)+t*.8),fbm(p*1.5+3.2*q+vec2(8.3,2.8)-t*.6));
 float v=fbm(p*1.3+3.4*r)*15.+t*2.;
 float band=floor(v),f=fract(v);
#ifdef GL_OES_standard_derivatives
 float px=clamp(fwidth(v),.001,.5);
#else
 float px=clamp(30./u_resolution.y,.02,.12);
#endif
 vec3 c=mix(ink(band),ink(band+1.),smoothstep(1.-px,1.,f));
 float edge=min(f,1.-f);
 // A hairline of settled ink, always about a pixel wide however the bands stretch.
 c*=mix(.8,1.,smoothstep(0.,px*1.6,edge));
 c+=(hash(gl_FragCoord.xy)-.5)*.03;
 gl_FragColor=vec4(c,1.);
}`;

/** Suminagashi: ink rings on water, drifting and folding. The pointer parts them gently. */
export function MarbleShader({
  colors = ["#1b2a6b", "#f3eee2", "#d9472b", "#8fb7d9"],
  speed = 1,
  label = "Marbled ink",
}: {
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={colors[0]} palette={colors} speed={speed} label={label} maxPixelRatio={1.75} />;
}
