'use strict';
//card over stalde 

import { ProgressBar } from "../atoms/ProgressBar.js";
import { ArrowButton } from "../atoms/ArrowButton.js";

export function BarnCard(barn, pens=[], sows=[], onClick=null){
    const penInBarn = pens.filter(pen=>pen.barnId ===barn.id); 
    const penCount = penInBarn.length; 
    const totalCapacity = penInBarn.reduce((sum, pen) => sum+pen.capacity, 0); 
    
    const sowsInBarn = sows.filter(sow=>penInBarn.some(pen=>pen.id===sow.penId)); 
    const sowCount = sowsInBarn.length; 

    const occupancy= totalCapacity===0?0: Math.round((sowCount/totalCapacity)*100); 

    const card = document.createElement("div"); 
    card.classList.add("barn-card"); 

    const title = document.createElement("h2"); 
    title.textContent= `${barn.name}`; 

    const info = document.createElement("p"); 
    info.textContent= `${sowCount} / ${totalCapacity} Pladser · ${penCount} Stier`; 

    const progress = ProgressBar(occupancy); 

    const arrow = ArrowButton(onClick); 

    const header = document.createElement("div"); 
    header.classList.add("barn-card-header");
    header.append(title, arrow); 

    card.append(header, info, progress); 

    return card; 
}

