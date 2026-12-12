'use strict';
//logo til header


export function Logo(clickable=true) {
    const logo= document.createElement("img"); 
    logo.src = "/img/farm logo.png"; 
    logo.alt = "Farm logo - sender dig til forsiden";

    logo.classList.add("logo"); 

    if (clickable) {
        logo.addEventListener("click", ()=> {
            document.dispatchEvent(new CustomEvent("goHome")); //skal linke til homepage 
        });
    }
    return logo; 

}