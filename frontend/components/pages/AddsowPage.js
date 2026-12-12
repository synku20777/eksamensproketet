'use strict'; 
//siden hvor de kan tilføje nye grise. 

import { Header } from "../molecules/header.js";
import { InputForm } from "../molecules/inputForm.js";
import { Button } from "../atoms/buttons.js";
import { DropDownForm } from "../molecules/dropdownForm.js";

export function AddSowPage(barns=[], pens=[], userName, onLogout=null, onAdd=null, onCancel=null) {
    const page = document.createElement("div"); 
    page.classList.add("add-sow-page");

    const header = Header(userName, onLogout);

    const title = document.createElement("h1"); 
    title.textContent= "Tilføj ny so"; 

    const nameField = InputForm("Navn", "text", "Smørblomst"); 

    const tagField = InputForm("ID", "text", "0332"); 

    const ageField = InputForm("Alder", "number", "2"); 

    const barnNames = barns.map(barn=>barn.name); 
    const barnField= DropDownForm("Stalde", barnNames); 

    const penField= DropDownForm("Stier", []); 


    barnField.dropdown.addEventListener("change", ()=> {
        const selectedBarn = barns.find(barn=> barn.name===barnField.dropdown.value);
        const matchingPens= pens.filter(pen=>pen.barnId===selectedBarn.id); 
        penField.dropdown.innerHTML=""; 
        matchingPens.forEach(pen=> {
            const option= document.createElement("option"); 
            option.value= pen.id;
            option.textContent= pen.code; 
            penField.dropdown.append(option);
        });
    });
    

    const addButton = Button("Tilføj", "primary", ()=> {
        if(onAdd) {
            onAdd({
                name: nameField.input.value, 
                tag: tagField.input.value, 
                age: parseInt(ageField.input.value),
                barn: barnField.dropdown.value, 
                pen: penField.dropdown.value
            });
        }
    }); 
    const cancelButton = Button("Annuller", "tertiary", onCancel);
    
    //for at dropdown ikke er tom: 
    barnField.dropdown.dispatchEvent(new Event("change"));


    page.append(header,
        title, 
        nameField.container, 
        tagField.container, 
        ageField.container, 
        barnField.container, 
        penField.container, 
        addButton, 
        cancelButton);

    return page;
    
}