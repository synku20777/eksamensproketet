'use strict'; 
//side der viser hvad der er i en specifik stald. 

import { PenCard } from "../molecules/PenCard.js";
import { Header } from "../molecules/header.js";
import { Button } from "../atoms/buttons.js";
import { BackArrow } from "../atoms/BackArrow.js";
import { SearchBar } from "../molecules/searchbar.js";

export function StaldOverblik(barn, pens=[], sows=[], userName, onLogout=null, onAddSow=null, onBack=null) {
    const page= document.createElement("div"); 
    page.classList.add("stald-overblik-page");
    
    const header = Header(userName, onLogout); 
    
    const tilbageKnap = BackArrow(onBack); 

    const searchBar = SearchBar(()=>{}, sows); //mangler ting lige nu

    const title = document.createElement("h1"); 
    title.textContent= barn.name;
    
    page.append(header, tilbageKnap, searchBar, title);

    const pensInBarn= pens.filter(pen=>pen.barnId===barn.id); 
    pensInBarn.forEach((pen)=>{
        const sowsInPen= sows.filter(sow=>sow.penId===pen.id);
        const penCard = PenCard(pen, sowsInPen);
        page.append(penCard);
    });

    const addButton = Button("Tilføj ny so", "primary", onAddSow); //onAddSow er en funktion der skal håndtere tilføjelsen af en ny so.

    page.append(addButton); 

    return page;

}