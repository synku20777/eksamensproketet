'use strict'; 
//header
//husk at skrive ind når vi har hvordan man får username
import { Logo } from "../atoms/logo.js";
import { Button } from "../atoms/buttons.js";

export function Header (userName, onLogout) {
    const header = document.createElement("header"); 
    header.classList.add("header"); 

    const logo = Logo(); 

    const user = document.createElement("h2"); 
    user.textContent = userName; 
    user.classList.add("user-name-header"); 

    const logoutButton = Button("Log ud", "secondary", onLogout); 

    header.append(logo, user, logoutButton); 

    return header;

}