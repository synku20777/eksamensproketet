'use strict';
//suggestion liste, som viser foreslag til søgninger.

export function SuggestionList(suggestions=[], onSelect){
    const list = document.createElement("ul"); 
    list.classList.add("suggestion-list"); 

    suggestions.forEach((sow) => {
        const item= document.createElement("li");
        item.textContent = `${sow.name} (${sow.tag})`;
        item.classList.add("suggestion-item");
        item.addEventListener("click", ()=> {
            onSelect(sow); 
        });
        list.append(item); 
    });
    return list;
}