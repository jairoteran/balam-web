"use client";
// Adapted from Uilora Image Backed Tabs (TabsImage), Nitin Gupta / Uilora.
// https://www.uilora.com/get-started/web/components/special-elements/tabs/image
// Used under https://www.uilora.com/terms; controlled state, local photos and reduced motion added.
import { AnimatePresence, motion } from "motion/react";
export function ImageBackedVisual({ image, reducedMotion, position = "50% 50%", alt = "" }: { image:string; reducedMotion:boolean; position?:string; alt?:string }) {
 return <AnimatePresence initial={false} mode="sync"><motion.img key={image} src={`/${image}-960.webp`} srcSet={`/${image}-480.webp 480w, /${image}-960.webp 960w, /${image}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, 65vw" width="960" height="1200" alt={alt} style={{ objectPosition: position }} data-active="true" initial={reducedMotion ? false:{opacity:1,clipPath:"inset(0 0 0 100%)"}} animate={{opacity:1,clipPath:"inset(0 0 0 0%)"}} exit={{opacity:0}} transition={{duration:reducedMotion ? 0:.45,ease:[.22,1,.36,1]}} /></AnimatePresence>;
}
