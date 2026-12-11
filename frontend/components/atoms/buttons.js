'use strict'; 
//buttons 





export function Button(text, variant="primary", onClick= null, disabled = false, id="") {
    const button = document.createElement("button");
    button.type="button"; 
    button.textContent = text; 
    button.classList.add("btn", `btn-${variant}`);
    if (onClick) {
        button.addEventListener("click", onClick); 
    }
  button.disabled = disabled; 
    if (id) {button.id = id};
    return button; 
 }
    