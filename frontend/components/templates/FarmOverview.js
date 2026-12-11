'use strict'; 
//Gårdoverblik, som viser information om alle staldene, stierne og søerne. 

import { BarnCard } from "../organisms/BarnCard.js";



export function FarmOverview(farmData, onBarnSelect=null) {
    const container = document.createElement("div"); 
    container.classList.add("farm-overview");

    farmData.barns.forEach((barn) => {
        const card = BarnCard(barn, farmData.pens, farmData.sows, ()=> {
            if(onBarnSelect) {
                onBarnSelect(barn); 
            }
        });
        container.append(card); 
    }); 
    return container; 
}