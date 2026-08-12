async function register(){

const username=document.getElementById("username").value.trim();
const email=document.getElementById("email").value.trim();
const password=document.getElementById("password").value.trim();

const msg=document.getElementById("message");

msg.innerHTML="";

if(!username || !email || !password){
msg.innerHTML='<p class="error">Please fill all fields.</p>';
return;
}

if(password.length<8 || !/\d/.test(password)){
msg.innerHTML='<p class="error">Password must contain at least 8 characters and one number.</p>';
return;
}

let users=getUsers();

let exists=users.find(user=>user.username===username || user.email===email);

if(exists){
msg.innerHTML='<p class="error">Username or Email already exists.</p>';
return;
}

const hashed=await hashPassword(password);

users.push({
username,
email,
password:hashed
});

saveUsers(users);

msg.innerHTML='<p class="success">Registration Successful!</p>';

setTimeout(()=>{
location.href="index.html";
},1000);

}
