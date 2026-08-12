async function login(){

const login=document.getElementById("login").value.trim();
const password=document.getElementById("password").value.trim();

const msg=document.getElementById("message");

msg.innerHTML="";

if(!login || !password){
msg.innerHTML='<p class="error">Please fill all fields.</p>';
return;
}

const users=getUsers();

const hashed=await hashPassword(password);

const user=users.find(u=>
(u.username===login || u.email===login)
&&
u.password===hashed
);

if(!user){
msg.innerHTML='<p class="error">Invalid username/email or password.</p>';
return;
}

localStorage.setItem("session",user.username);

location.href="dashboard.html";

}
