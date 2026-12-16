"use client";
// Booking progression adapted for the BALAM client application; see third-party credits.
import { motion,useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import b from "./booking.module.css";
export function AnimatedStepProgress({names,active,complete}:{names:string[];active:number;complete:boolean}) { const reduce=useReducedMotion();return <ol className={b.stepper} aria-label="Progreso de la reserva">{names.map((name,index)=><li key={name} data-active={!complete&&index===active} data-done={complete||index<active} aria-current={!complete&&index===active?'step':undefined}><span className={b.stepNumber} aria-hidden="true">0{index+1}</span><span>{name}</span><motion.span className={b.progressTrack} aria-hidden="true" initial={false} animate={{scaleX:complete||index<=active?1:0}} transition={{duration:reduce?0:.22}}/></li>)}</ol>; }
export function AnimatedBookingStep({children,step,className}:{children:ReactNode;step:number;className:string}) {const reduce=useReducedMotion();return <motion.div key={step} className={className} initial={reduce?false:{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{duration:reduce?0:.18,ease:[.22,1,.36,1]}}>{children}</motion.div>;}
