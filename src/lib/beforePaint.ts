/**
 * Runs inline in <head>, before anything is painted. Applies the saved theme,
 * and skips the opening sequence once it has been shown in this session.
 * Then, until the fonts are in, stops the browser from moving the page to make up
 * for text that changes size, which would spoil the position a reload restores,
 * and from gliding to that position.
 * Reading storage can throw when it is blocked, so each part has its own guard.
 */
export const beforePaintScript = `
try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
try{if(sessionStorage.getItem("booted"))document.documentElement.classList.add("no-boot");else sessionStorage.setItem("booted","1")}catch(e){}
try{var r=document.documentElement;r.style.overflowAnchor="none";r.style.scrollBehavior="auto";addEventListener("load",function(){document.fonts.ready.then(function(){setTimeout(function(){r.style.overflowAnchor=r.style.scrollBehavior=""},300)})})}catch(e){}
`.trim();
