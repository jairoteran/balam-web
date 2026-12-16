"use client";
// Adapted from Vengeance UI FlipText, Copyright (c) 2025-2026 Ashutosh_7x7.
// MIT licence: /licenses/VengeanceUI-MIT.txt. CSS Modules and reduced motion added for BALAM.
import type { CSSProperties } from "react";
import f from "./library-motion.module.css";
export function FlipText({ children, delay = 0 }: { children: string; delay?: number }) {
 const words=children.split(" ");
 return <span className={f.flip} aria-hidden="true">{words.map((word,wordIndex)=>{
  const offset=words.slice(0,wordIndex).reduce((sum,item)=>sum+item.length+1,0);
  return <span className={f.word} key={wordIndex}>{[...word].map((char,index)=><span className={f.character} key={index} style={{"--flip-delay":`${Math.sin((offset+index)/children.length*Math.PI/2)*.18+delay}s`} as CSSProperties}>{char}</span>)}{wordIndex<words.length-1 && "\u00a0"}</span>;
 })}</span>;
}
