'use strict'; 
//opret bruger siden. 

import { Logo } from "../atoms/logo.js";
import { Button } from "../atoms/buttons.js";
import { InputForm } from "../molecules/inputForm.js";
import { Header } from "../molecules/header.js";
import { SelectedBarnCard } from "../molecules/SelectedBarnCard.js";


export function OpretBrugerPage() {
    const page= document.createElement("div"); 
    page.classList.add("opret-bruger-page");

    const container = document.createElement("div"); 
    container.classList.add("opret-bruger-container");
    const logo= Logo(); 

    const title = document.createElement("h1"); 
    title.textContent="Opret bruger"; 

    const username= InputForm("Indsæt navn", "text", "John Johnson"); 

    //valg af rolle.
    const roleContainer = document.createElement("div");
    roleContainer.classList.add("role-container");
    const ownerButton = Button("Jeg er gårdejer", "tertiary");///tilføj funktion
    const employeeButton = Button("Jeg er medarbejder", "tertiary");//tilføj funktion
    roleContainer.append(ownerButton, employeeButton); 


    //sektion for gårdejere
    const ownerSection = document.createElement("div"); 
    ownerSection.classList.add("owner-section");

    //tilføj stalde
    const barnTitle = document.createElement("h2"); 
    barnTitle.textContent= "Tilføj stalde"; 

    const barnContainer = document.createElement("div"); 
    barnContainer.classList.add("barn-container"); 
    const addBarnButton = Button("Tilføj stald", "secondary"); //tilføj funktion

    ownerSection.append(barnTitle, barnContainer, addBarnButton); 

    //sektion for tilføjelse af søer. 
    const addSowSection = document.createElement("div"); 
    addSowSection.classList.add("add-sow-section");

    const addSowTitle = document.createElement("h2"); 
    addSowTitle.textContent= "Vil du tilføje søer?"; 
    const addSowButton= Button("Tilføj søer", "primary"); //tilføj funktion
    const addSowLaterButton = Button("Tilføj senere", "secondary"); //tilføj funktion

    addSowSection.append(addSowTitle, addSowButton, addSowLaterButton); 

    ownerSection.append(addSowSection); 


    //medarbejder sektion
    const employeeSection = document.createElement("div"); 
    employeeSection.classList.add("employee-section");

    const ownerEmailField = InputForm("Indsæt gårdejerens email", "email", "gaardejer@email.com"); //hvis vi kører med at det connecter med deres chef

    employeeSection.append(ownerEmailField.container); 


    //login oprettelses info
    const emailField = InputForm("Email", "email", "bruger@email.com"); 
    const passwordField= InputForm("Adgangskode", "password", "*********"); 

    const createUserButton= Button("Opret bruger", "primary"); //tilføj funktion

    //samling af credentials
    const credentialContainer = document.createElement("div"); 
    credentialContainer.classList.add("credential-container"); 
    credentialContainer.append(emailField.container, passwordField.container, createUserButton);

    container.append(
        logo, 
        title, 
        username.container, 
        roleContainer, 
        ownerSection, 
        employeeSection,
        credentialContainer
    );
    page.append(container);


    return page;


}