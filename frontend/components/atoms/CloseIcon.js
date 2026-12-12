'use strict'; 
//lukke ikon, bruges også som slet. 


export function CloseIcon(onClick=null){
    const button = document.createElement("button"); 
    button.type="button"; 
    button.classList.add("close-icon"); 
    button.textContent="✖"; 

    if (onClick) {
        button.addEventListener("click", onClick); 
    }

    return button;
}