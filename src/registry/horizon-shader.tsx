"use client";
import { ShaderCanvas } from "./shader-canvas";

// Early morning from very high up: layered bands of air over the curve of the earth, a sun about to clear
// it, and cloud tops catching the first light.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform vec2 u_mouse;uniform float u_time;uniform vec3 u_color;uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+7.7;a*=.5;}return v;}
void main(){
 float ar=u_resolution.x/u_resolution.y,t=u_time;
 vec2 p=vec2((gl_FragCoord.x/u_resolution.x-.5)*ar,gl_FragCoord.y/u_resolution.y);
 float R=1.6+ar*.7;
 vec2 mid=vec2(0.,.4-R);
 vec2 d=p-mid;
 float up=length(d)-R,a=atan(d.x,d.y);
 float sunA=((u_mouse.x-.5)*.7+.22+.05*sin(t*.1))*ar/R*.8;
 vec2 sun=mid+vec2(sin(sunA),cos(sunA))*(R+.035);
 float side=exp(-pow((a-sunA)*R/(ar*.55),2.));
 vec3 c;
 if(up>0.){
  float h=up/(.24+.3*side);
  c=mix(u_palette[2],u_palette[1],smoothstep(0.,.42,h));
  c=mix(c,u_palette[0],smoothstep(.25,1.,h));
  c=mix(c,u_color,smoothstep(.55,2.1,h));
  c=mix(c,u_color*.55,smoothstep(.45,1.05,up));
  float veil=fbm(vec2(a*R*2.2-t*.012,up*22.));
  c=mix(c,mix(u_palette[0],u_palette[1],.4),smoothstep(.56,.8,veil)*.55*smoothstep(.02,.08,up)*smoothstep(.36,.12,up));
  float s=length(p-sun);
  c=mix(c,mix(u_palette[2],vec3(1.),.72),smoothstep(.052,.049,s));
 }else{
  float down=-up;
  float z=1./(down+.045);
  vec2 g=vec2(a*R*z*.55,z*1.5);
  float cl=fbm(g+vec2(t*.02,-t*.03));
  float lit=fbm(g+vec2(t*.02+.12*sign(sunA-a),-t*.03+.16));
  vec3 ground=mix(u_color*.42,u_color*.24,smoothstep(0.,.42,down));
  vec3 cloud=mix(mix(u_color,u_palette[0],.38),mix(u_palette[1],u_palette[2],.35),clamp(side*exp(-down*3.4)*(1.+(cl-lit)*5.),0.,1.));
  c=mix(ground,cloud,smoothstep(.44,.72,cl)*(.9-.5*smoothstep(0.,.45,down))*smoothstep(.004,.07,down));
  c=mix(c,mix(u_palette[0],u_palette[2],side),exp(-down*34.)*(.35+.65*side));
 }
 // Softens the last pixel of the curve.
 c=mix(c,mix(u_palette[1],u_palette[2],side)*.72,.6*smoothstep(1.6/u_resolution.y,0.,abs(up)));
 c+=(hash(gl_FragCoord.xy+fract(t))-.5)*.016;
 gl_FragColor=vec4(c,1.);
}`;

/** First light along the curve of the earth, above a floor of cloud. The pointer moves the sun. */
export function HorizonShader({
  color = "#2b3fd0",
  colors = ["#f2bfc4", "#f0835a", "#f2be3e"],
  speed = 1,
  label = "Sunrise along the curve of the earth",
}: {
  /** The high sky. */
  color?: string;
  /** The bands of dawn, from the top one down to the horizon. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={color} palette={colors} speed={speed} label={label} maxPixelRatio={1.5} />;
}
