"use client";
import { ShaderCanvas } from "./shader-canvas";

// A sun going down over water, printed the way early computers drew pictures: a few flat inks and an
// 8 by 8 threshold pattern to mix them. Every tone you see is only dots.
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;uniform vec2 u_mouse;uniform float u_time;uniform float u_ratio;uniform vec3 u_color;uniform vec3 u_palette[4];
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
float bayer(vec2 a){return b4(.5*a)*.25+b2(a)+.0078;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.7;a*=.5;}return v;}
void main(){
 float px=3.*u_ratio;
 vec2 cell=floor(gl_FragCoord.xy/px);
 vec2 uv=(cell+.5)*px/u_resolution;
 float ar=u_resolution.x/u_resolution.y,t=u_time;
 vec2 p=vec2((uv.x-.5)*ar,uv.y);
 float edge=bayer(cell);
 float sea=.36;
 vec2 sun=vec2((u_mouse.x-.5)*.5*ar+.12*ar,.56+(u_mouse.y-.5)*.2);
 float size=.2*min(1.,.55+ar*.45);
 vec3 paper=u_palette[0],glow=u_palette[1],ball=u_palette[2];
 vec3 c;
 if(p.y>sea){
  float up=(p.y-sea)/(1.-sea);
  float warm=1.05-up*1.15-.35*length(p-sun);
  c=edge<warm?glow:paper;
  float cloud=fbm(vec2(p.x*1.5-t*.025,p.y*7.+3.));
  if(edge<smoothstep(.5,.78,cloud)*.85*smoothstep(.02,.25,up))c=paper;
  if(edge<smoothstep(.42,1.5,up)*.95)c=u_color;
  float d=length(p-sun);
  if(d<size&&edge>smoothstep(.55,.8,cloud)*.5)c=ball;
 }else{
  float down=(sea-p.y)/sea;
  float far=1./(down+.07);
  float swell=sin(p.x*far*1.6+t*.5+noise(vec2(p.x*far*.6,far*2.+t*.15))*6.)*.5+.5;
  float chop=noise(vec2(p.x*far*2.2+t*.22,far*5.-t*.5));
  float light=.16+.3*swell*chop;
  float road=exp(-pow((p.x-sun.x)/(size*(.5+down*1.1)),2.));
  float glint=road*smoothstep(.36,.62,chop+.12*swell);
  c=edge<light?glow:u_color;
  if(edge<glint*1.1)c=bayer(cell+3.)>down*1.15-.1?ball:glow;
  if(down<.02)c=u_color;
 }
 gl_FragColor=vec4(c,1.);
}`;

/** A sunset over water in four flat inks, mixed only by a dot pattern. The pointer moves the sun. */
export function DitherShader({
  color = "#2b3fd0",
  colors = ["#f7f7f4", "#f2bfc4", "#e9492b"],
  speed = 1,
  label = "A dithered sunset over water",
}: {
  /** The sea and the top of the sky. */
  color?: string;
  /** Paper, the glow in the sky, and the sun. */
  colors?: string[];
  speed?: number;
  label?: string;
}) {
  return <ShaderCanvas fragment={fragment} color={color} palette={colors} speed={speed} label={label} maxPixelRatio={2} />;
}
