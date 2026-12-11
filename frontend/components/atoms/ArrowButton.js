'use strict'; 
//lille pil ikon der kan bruges som knap til at vise mere information om en sti.

export function ArrowButton(onClick=null) {
    const button=document.createElement("button"); 
    button.classList.add("arrow-button"); 
    button.textContent="›";

    if(onClick) {
        button.addEventListener("click", onClick); 
    }

    return button; 
}