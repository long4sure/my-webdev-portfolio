/**
 * Runs inline in <head>, before anything is painted. Applies the saved theme,
 * and skips the opening sequence once it has been shown in this session.
 * Reading storage can throw when it is blocked, so each part has its own guard.
 */
export const beforePaintScript = `
try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
try{if(sessionStorage.getItem("booted"))document.documentElement.classList.add("no-boot");else sessionStorage.setItem("booted","1")}catch(e){}
`.trim();
