'use strict';
//progressbar til oversigt over hvor meget plads der er tilbage i en sti.

export function ProgressBar (percentage=0) {
    percentage = Math.min(Math.max(percentage, 0), 100); //sikrer at de er mellem 0 og 100
    
    const wrapper = document.createElement("div"); 
    wrapper.classList.add("progress-bar"); 

    const fill = document.createElement("div"); 
    fill.classList.add("progress-fill"); 
    fill.style.width= `${percentage}%`; 

    const red= Math.round(255*(percentage/100));
    const green= Math.round(255*(1-percentage/100)); 
    fill.style.backgroundColor= `rgb(${red}, ${green}, 0)`;

    const text = document.createElement("span"); 
    text.classList.add("progress-text");
    text.textContent= `${percentage}%`;

    wrapper.append(fill, text);
    return wrapper; 
}