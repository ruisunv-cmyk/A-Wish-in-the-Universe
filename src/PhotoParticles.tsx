import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
uniform float uTime;
uniform vec2 uMouse;
attribute vec3 aTarget;
attribute vec2 aUv;
varying vec2 vUv;
varying float vForce;
void main(){
  vUv=aUv;
  vec3 p=aTarget;
  vec2 delta=p.xy-uMouse*vec2(2.5,1.65);
  float d=length(delta);
  float f=(1.0-smoothstep(0.0,.9,d));
  vec2 dir=delta/(d+.0001);
  p.xy+=dir*f*.78;
  p.z+=f*.42+sin(uTime*1.5+p.x*5.0+p.y*4.0)*.025;
  p.xy+=vec2(sin(uTime+p.y*3.0),cos(uTime*.8+p.x*3.0))*f*.08;
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(2.8*(28.0/-mv.z),1.1,5.2);
  vForce=f;
}`
const fragmentShader = `
uniform sampler2D uPhoto;
varying vec2 vUv;
varying float vForce;
void main(){
  vec2 c=gl_PointCoord-.5;
  if(dot(c,c)>.24)discard;
  vec4 photo=texture2D(uPhoto,vUv);
  vec3 gold=vec3(1.0,.62,.25);
  gl_FragColor=vec4(mix(photo.rgb,gold,vForce*.82),photo.a);
}`

export function PhotoParticles({imageUrl}:{imageUrl:string}){
 const [texture,setTexture]=useState<THREE.Texture|null>(null)
 const uniforms=useMemo(()=>({uTime:{value:0},uMouse:{value:new THREE.Vector2()},uPhoto:{value:null as THREE.Texture|null}}),[])
 useEffect(()=>{let live=true;new THREE.TextureLoader().load(imageUrl,t=>{if(!live){t.dispose();return}t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearFilter;setTexture(t)});return()=>{live=false}},[imageUrl])
 useEffect(()=>{if(texture)uniforms.uPhoto.value=texture;return()=>{texture?.dispose()}},[texture,uniforms])
 const geometry=useMemo(()=>{
  const w=156,h=104,positions:number[]=[],targets:number[]=[],uvs:number[]=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/(w-1),v=y/(h-1);positions.push((u-.5)*3.3,(v-.5)*2.2,(Math.random()-.5)*.04);targets.push((u-.5)*3.3,(v-.5)*2.2,0);uvs.push(u,1-v)}
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  g.setAttribute('aTarget',new THREE.Float32BufferAttribute(targets,3))
  g.setAttribute('aUv',new THREE.Float32BufferAttribute(uvs,2))
  return g
 },[])
 useFrame(({clock,pointer})=>{uniforms.uTime.value=clock.elapsedTime;uniforms.uMouse.value.lerp(new THREE.Vector2(pointer.x,pointer.y),.09)})
 return <points geometry={geometry}><shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent depthWrite={false}/></points>
}