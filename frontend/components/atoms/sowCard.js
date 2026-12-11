'use strict'; 
//et kort der visr informationen om en so.


export function SowCard(sow) {
    const card = document.createElement("div"); 
    card.classList.add("sow-card"); 

    const name= document.createElement("h3"); 
    name.textContent = sow.name; 
    const tag = document.createElement("p"); 
    tag.textContent = `#${sow.tag}`; 
    const age = document.createElement("p"); 
    age.textContent = `Alder: ${sow.ageYears} år`; 

    card.append(name, tag, age); 
    return card; 
}