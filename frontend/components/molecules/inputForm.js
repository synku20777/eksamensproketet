'use strict'; 
//form som har input og label. 

import { Input } from "../atoms/input.js";
import { Label } from "../atoms/label.js";

export function InputForm(labelText, inputType="text", placeholder="") {
    const container = document.createElement("div"); 
    container.classList.add("form-group"); 

    const label = Label(labelText);
    const input = Input(inputType, placeholder);

    container.append(label, input); 

    return {container, input}; //begge dele fordi man skal kunne tilgå input feltet for at få værdien.
}