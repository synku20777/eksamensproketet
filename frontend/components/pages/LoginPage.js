'use strict'; 
//login siden

import { Logo } from "../atoms/logo.js";
import { Button } from "../atoms/buttons.js";
import { InputForm } from "../molecules/inputForm.js";


export function LoginPage(onLogin=null, onRegister=null) {
    const page= document.createElement("div"); 
    page.classList.add("login-page"); 
    const loginContainer = document.createElement("div"); 
    loginContainer.classList.add("login-container"); 

    const logo= Logo(false); 

    const emailField = InputForm("Email", "email", "eksempel@mail.dk");

    const passwordField = InputForm("Adgangskode", "password", "*********");

    const loginButton = Button("Log ind", "primary", () => {
        if (onLogin) {
            onLogin(emailField.input.value, passwordField.input.value); 
        }
    }); 

    const registerButton = Button("Opret bruger", "secondary", onRegister); 
    
    loginContainer.append(emailField.container, passwordField.container);

    page.append(logo, loginContainer, loginButton, registerButton); 
    return page; 
}