'use strict';
//et kort der viser information om en sti (pen - fra json)

import { SowCard } from "../atoms/sowCard.js";



export function PenCard(pen, sowsInPen=[]) {
    const card = document.createElement("div"); 
    card.classList.add("pen-card"); 

    const title= document.createElement("h2"); 
    title.textContent= `Sti: ${pen.code}`; 

    const capacity = document.createElement("p"); 
    capacity.textContent= `Kapacitet: ${sowsInPen.length}/${pen.capacity}`;

    card.append(title, capacity); 



    sowsInPen.forEach((sow) => {
        const sowCard = SowCard(sow); 
        card.append(sowCard); 
    }); 
return card; 
}