'use strict'; 
//en udvalgt stald / kan udvides. 
import { Button } from "../atoms/buttons.js";
import { CloseIcon } from "../atoms/CloseIcon.js";



export function SelectedBarnCard(barn, pens=[], onRemoveBarn=null, onAddPen=null, onRemovePen=null) {
    const details = document.createElement("details"); //så det kan udvides og foldes sammen
    details.classList.add("selected-barn-card");
    const summary = document.createElement("summary"); //overskriften på details-elementet
    summary.classList.add("selected-barn-card-summary");
  
    

    const title = document.createElement("h3"); 
    title.textContent=barn.name; 

    const removeBarnButton = CloseIcon(onRemoveBarn); 

    const penCount = document.createElement("span"); 
    penCount.textContent=`${pens.length} Stier`; 

    summary.append(title, penCount, removeBarnButton); 

    details.append(summary); 



    pens.forEach((pen) => {
        const penRow = document.createElement("div"); 
        penRow.classList.add("pen-row"); 

        const penName=document.createElement("span"); 
        penName.textContent=pen.code; 

        const removePenButton= CloseIcon(()=>{
            if(onRemovePen) {
                onRemovePen(pen);
            }
        }); 

        penRow.append(penName, removePenButton);
        details.append(penRow);
    });


    

    const addPenButton = Button("Tilføj sti", "tertiary", onAddPen);
    details.append(addPenButton); 



    return details;


}