'use strict'; 
//labels til input felterne. 

export function Label(text) {
    const label = document.createElement("label"); 
    label.textContent = text; 
    label.classList.add("label"); 
    return label;
}