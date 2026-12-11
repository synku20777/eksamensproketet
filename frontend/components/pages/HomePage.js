'use strict'; 
//home page, som er deres forside efter login. 
import { Header } from "../molecules/header.js";
import { FarmOverview } from "../templates/FarmOverview.js";
import { SearchBar } from "../molecules/searchbar.js";


export function HomePage (farmData, userName, onLogout=null) {
    const page = document.createElement("div"); 
    page.classList.add("home-page"); 

    const header = Header(userName, onLogout); 

    const searchBar = SearchBar(()=>{},farmData.sows); //mangler ting lige nu

    const overview = FarmOverview(farmData); 

    //tilføj knap til at tilføje en so, som åbner en anden side hvor man kan. har ikke lavet den endnu, men indsæt knap her.

    page.append(header, searchBar, overview); 

    return page;
}
