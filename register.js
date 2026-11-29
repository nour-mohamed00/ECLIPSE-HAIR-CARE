let username = document.querySelector("#username")
let lastname = document.querySelector("#lastname")
let email = document.querySelector("#email")
let password = document.querySelector("#password")
let registerBtn = document.querySelector("#regis")

registerBtn.addEventListener("click",function(e){
    e.preventDefault()
    if(username.value.trim() === "" || lastname.value.trim() === "" || email.value.trim() === "" || password.value.trim() === ""){
        alert("please fill data");
    }
    else{
        localStorage.setItem("username", username.value.trim())
        localStorage.setItem("lastname", lastname.value.trim())
        localStorage.setItem("email", email.value.trim())
        localStorage.setItem("password", password.value.trim())

        setTimeout(() => {
            window.location = "login.html";
        }, 1500)
    }
});