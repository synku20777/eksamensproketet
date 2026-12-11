'use strict';
//searchbar til at søge grisene frem 

import { Input } from "../atoms/input.js";
import { Button } from "../atoms/buttons.js";
import { SuggestionList } from "./SuggestionList.js";




export function SearchBar(onSearch, sows=[]) {
    const wrapper = document.createElement("div"); 
    wrapper.classList.add("search-bar"); 


    const input= Input(
        "search", "Søg med navn eller ID"
    ); 
    const suggestionContainer = document.createElement("div"); 




    input.addEventListener("input", ()=> {
        suggestionContainer.innerHTML=""; 
        if(!input.value.trim()) {
            return; 
        }
        const matches = sows.filter((sow) => {
            return (
                sow.name.toLowerCase().includes(input.value.toLowerCase()) || sow.tag.includes(input.value)); 
        }); 


        const suggestionComponent= SuggestionList(matches, (selectedSow) => {
            input.value = selectedSow.name; 
            suggestionContainer.innerHTML=""; 
            onSearch(input.value.trim());
        }); 
        suggestionContainer.append(suggestionComponent);
    });





    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && input.value.trim()) {
        onSearch(input.value.trim());
    }
    });



    const button = Button(
        "Søg", "primary", () => {
            if (input.value.trim()) {
                onSearch(input.value.trim());
            }
        }
    ); 




    wrapper.append(input, button, suggestionContainer); 

    return wrapper; 
}