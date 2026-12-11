'use strict'; 
//dropdown menu, som viser en liste af mulighederne. 


export function DropDown(options=[]) {
    const select = document.createElement("select"); 
    select.classList.add("select-dropdown"); 

    options.forEach((optionText) => {
        const option = document.createElement("option"); 
        option.value = optionText; 
        option.textContent = optionText;
        select.append(option);
    });
    return select;
}