import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
const vertex=`
uniform float uTime; uniform float uReveal; uniform vec2 uMouse;
attribute vec3 aTarget; attribute vec3 aScatter; attribute vec2 aUv;
varying vec2 vUv; varying float vForce;
void main(){
 float reveal=smoothstep(0.0,1.0,uReveal);
 vec3 p=mix(aScatter,aTarget,reveal);
 vec2 delta=p.xy-uMouse*vec2(2.45,1.55);float d=length(delta);
 float force=(1.0-smoothstep(0.0,.78,d));
 vec2 dir=delta/(d+.0001);
 p.xy+=dir*force*.66;
 p.z+=force*.34+sin(uTime*1.2+p.x*5.0+p.y*4.0)*.025;
 p.xy+=vec2(sin(uTime+p.y*3.0),cos(uTime*.8+p.x*3.0))*force*.06;
 vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(2.7*(29.0/-mv.z),1.0,5.5);vUv=aUv;vForce=force;
}`
const fragment=`
uniform sampler2D uPhoto; varying vec2 vUv; varying float vForce;
void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.24)discard;vec4 photo=texture2D(uPhoto,vUv);vec3 gold=vec3(1.0,.62,.25);gl_FragColor=vec4(mix(photo.rgb,gold,vForce*.78),photo.a);}`
export function PhotoParticles({imageUrl}:{imageUrl:string}){
 const [texture,setTexture]=useState<THREE.Texture|null>(null)
 const uniforms=useMemo(()=>({uTime:{value:0},uReveal:{value:0},uMouse:{value:new THREE.Vector2()},uPhoto:{value:null as THREE.Texture|null}}),[])
 useEffect(()=>{let live=true;const loader=new THREE.TextureLoader();loader.load(imageUrl,t=>{if(!live){t.dispose();return}t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;setTexture(t)});return()=>{live=false}},[imageUrl])
 useEffect(()=>{uniforms.uPhoto.value=texture;return()=>{texture?.dispose()}},[texture,uniforms])
 const geometry=useMemo(()=>{const w=172,h=116,pos:number[]=[],target:number[]=[],scatter:number[]=[],uv:number[]=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/(w-1),v=y/(h-1),tx=(u-.5)*3.45,ty=(v-.5)*2.3;pos.push(tx,ty,0);target.push(tx,ty,0);const a=Math.random()*Math.PI*2,r=2.2+Math.random()*3.2;scatter.push(Math.cos(a)*r,Math.sin(a)*r,(Math.random()-.5)*2.5);uv.push(u,1-v)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aTarget',new THREE.Float32BufferAttribute(target,3));g.setAttribute('aScatter',new THREE.Float32BufferAttribute(scatter,3));g.setAttribute('aUv',new THREE.Float32BufferAttribute(uv,2));return g},[])
 useFrame(({clock,pointer},delta)=>{uniforms.uTime.value=clock.elapsedTime;uniforms.uMouse.value.lerp(new THREE.Vector2(pointer.x,pointer.y),.09);uniforms.uReveal.value=Math.min(1,uniforms.uReveal.value+delta*.34)})
 return <points geometry={geometry}><shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false}/></points>
}