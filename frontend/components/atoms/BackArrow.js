'use strict';
//tilbage pil knap halløj


export function BackArrow(onBack=null) {
    const button= document.createElement("button"); 
    button.classList.add("back-arrow"); 
    button.type="button"; 
    button.textContent="‹";

    if(onBack) {
        button.addEventListener("click", onBack); 
    }

    return button;
}