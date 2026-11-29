let userInfo = document.querySelector("#user-info")
let userD = document.querySelector("#user")
let links = document.querySelector("#links")
let logoutBtn = document.querySelector("#logout-btn")

if(localStorage.getItem("username")){
    if(links) links.style.display = "none";
    if(userInfo) userInfo.style.display = "flex";
    if(userD) userD.innerHTML = `Hello, ${localStorage.getItem("username")}`;
}

if(logoutBtn){
    logoutBtn.addEventListener("click", function(){
        localStorage.removeItem("username")
        localStorage.removeItem("lastname")
        localStorage.removeItem("email")
        localStorage.removeItem("password")
        window.location = "js/login.js"
    })
}