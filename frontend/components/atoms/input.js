'use strict';
//input felt. 
//type: text, password, email, number, search.
//placeholder: grå tekst. 



export function Input(type="text",placeholder="") {
    const input = document.createElement("input"); 
    input.type=type; 
    input.placeholder=placeholder;
    input.classList.add("input"); //måske tilføje ínput-${variant}`for at style forskellige typer input felter.

    return input; 
}