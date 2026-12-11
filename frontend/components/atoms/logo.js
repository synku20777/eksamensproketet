'use strict';
//logo til header


export function Logo(clickable=true) {
    const logo= document.createElement("img"); 
    logo.src = "img/farm logo.png"; 
    logo.alt = "Farm logo - sender dig til forsiden";

    logo.classList.add("logo"); 

    if (clickable) {
        logo.addEventListener("click", ()=> {
            window.location.href = "index.html"; 
        });
    }
    return logo; 

}