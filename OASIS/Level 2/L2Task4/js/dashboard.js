const session=localStorage.getItem("session");

if(!session){
location.href="index.html";
}

document.getElementById("welcome").innerHTML="Welcome, "+session;

function logout(){

localStorage.removeItem("session");

location.href="index.html";

}
