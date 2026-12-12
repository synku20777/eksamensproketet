'use strict';
//hovedfil til frontend. - navigation mellem siderne 

//loading alle siderne: 
import { LoginPage } from "./components/pages/LoginPage.js";
import { HomePage } from "./components/pages/HomePage.js";
import { StaldOverblik } from "./components/pages/StaldOverblikPage.js";
import { AddSowPage } from "./components/pages/AddsowPage.js";
import { OpretBrugerPage } from "./components/pages/OpretBrugerPage.js";

//grundlæggende
const app = document.getElementById("app"); 
function showPage(page) {
    app.replaceChildren(page); 
}



//login
function showLoginPage() {
    showPage(
        LoginPage(
            ()=>{showHomePage();}
        )
     );
}

//OpretBruger side
function showOpretBrugerPage() {
    showPage(
        OpretBrugerPage(
           //onRegister, //skal kodes/sættes sammen med resten
          // onCancel //skal kodes/sættes sammen med resten
        )
    );
}


//homepage
function showHomePage() {
    showPage( 
        HomePage(
            farmData, 
            "forsøgsnavn", //indsæt hvad end det bliver kaldt (evt. currentUser.username) men er ikke sikker endnu
            handleLogout//skal skrives 
        )
    ); 
}

//staldoverblik
function showStaldOverblik(barn){
    showPage(
        StaldOverblik(
            barn,
            farmData.pens, 
            farmData.sows, 
            "forsøgsnavn",
            handleLogout,
            ()=>{showAddSowPage()}, //showAddSowPage
            ()=>{showHomePage()} //showHomePage

        )
    );

}


//add sow page
function showAddSowPage() {
    showPage(
        AddSowPage(
            farmData.barns, 
            farmData.pens, 
            "forsøgsnavn", 
            handleLogout,
            handleAddSow, 
            ()=>{showHomePage()} //ved cancel / kan også kaldes showHomePage, hvis vi laver genvej. 

        )
    );
}

//navigations events
document.addEventListener("goHome", showHomePage); //linker logo til homepage


app.append(
    showLoginPage()
);

