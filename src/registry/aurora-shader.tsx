"use client";
import { ShaderCanvas } from "./shader-canvas";

// Curtains of light over a line of hills, and the same sky again in a still lake. The brightest edge of
// each curtain sits low, like the real thing.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform float u_time;uniform float u_ratio;uniform vec3 u_color;uniform vec3 u_palette[4];
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.7;a*=.5;}return v;}
const float SHORE=.27;
vec3 sky(vec2 p){
 float t=u_time*.05;
 vec3 c=mix(u_palette[1],u_palette[0],smoothstep(SHORE,.95,p.y));
 for(int i=0;i<3;i++){
  float k=float(i);
  float fold=fbm(vec2(p.x*.75+k*4.1,t*1.4+k))*1.5;
  float base=.4+k*.1+.09*sin(p.x*1.5+fold*2.4+t*3.+k*2.);
  float up=p.y-base;
  float curtain=smoothstep(-.035,.015,up)*exp(-max(up,0.)*(4.6-k*.7));
  float rays=.5+.5*noise(vec2((p.x+fold*.35)*22.,t*5.+k*9.))*noise(vec2((p.x+fold*.35)*7.,k*3.-t*3.))*1.7;
  vec3 tint=mix(u_color,u_palette[2],clamp(k*.42+up*1.3,0.,1.));
  c+=tint*curtain*rays*(.95-k*.24)*(1.-c);
 }
 return c;
}
float ridge(float x,float f,float h,float s){return SHORE+h*pow(fbm(vec2(x*f+s,s)),1.6);}
void main(){
 vec2 uv=gl_FragCoord.xy/u_resolution;
 float ar=u_resolution.x/u_resolution.y,t=u_time;
 vec2 p=vec2((uv.x-.5)*ar+4.,uv.y);
 float under=SHORE-p.y;
 vec2 q=p;
 if(under>0.){
  float z=1./(under+.03);
  q.y=SHORE+under*1.45;
  q.x+=(noise(vec2(p.x*z*.5,z*2.2+t*.35))-.5)*.05*(.4+under*4.);
  q.y+=(noise(vec2(p.x*z*.35+9.,z*3.-t*.4))-.5)*.05;
 }
 vec3 c=sky(q);
 vec3 far=mix(u_palette[1],u_palette[0],.45),close=u_palette[0]*.42;
 float px=1.5/u_resolution.y;
 c=mix(c,far,smoothstep(px,-px,q.y-ridge(q.x,1.5,.4,2.)));
 c=mix(c,close,smoothstep(px,-px,q.y-ridge(q.x,2.6,.2,7.)));
 if(under>0.){
  c=mix(c,u_palette[0],.22+.3*under/SHORE);
  c*=.9+.2*noise(vec2(p.x*3./(under+.04),18.*log(under+.02)+t*.3));
 }else{
  vec2 g=gl_FragCoord.xy/(9.*u_ratio),id=floor(g);
  float star=step(.93,hash(id))*smoothstep(1.3/9.,.4/9.,length(fract(g)-.2-.6*vec2(hash(id+3.),hash(id+5.))));
  c+=star*smoothstep(.5,.95,uv.y)*(.35+.3*sin(t*1.4+hash(id+7.)*40.));
 }
 c+=(hash(gl_FragCoord.xy+fract(t))-.5)*.014;
 gl_FragColor=vec4(c,1.);
}`;

/** The northern lights over a lake, with their reflection. */
export function AuroraShader({
  color = "#86e0a4",
  colors = ["#0d1b3f", "#23407c", "#6f8fe6"],
  speed = 1,
  label = "Northern lights over a lake",
}: {
  /** The bright lower edge of the light. */
  color?: string;
  /** Night sky, the paler sky near the hills, and the tint high in the curtains. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={color} palette={colors} speed={speed} label={label} interactive={false} maxPixelRatio={1.5} />;
}
