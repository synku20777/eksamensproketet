'use strict'; 
//form som har dropdown og label.

import { DropDown } from "../atoms/dropDown.js";
import { Label } from "../atoms/label.js";

export function DropDownForm(labelText, options=[]) {
    const container = document.createElement("div"); 
    container.classList.add("dropdown-form");

    const label = Label(labelText); 
    const dropdown = DropDown (options); 

    container.append(label, dropdown);

    return {container, dropdown}; //returnere begge dele fordi man skal kunne tilgå dropdown for at få værdien.
}