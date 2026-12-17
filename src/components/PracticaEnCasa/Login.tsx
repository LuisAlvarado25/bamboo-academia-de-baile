import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  auth,
  db
} from "../../firebase/firebase";

import Logo from "../layout/Logo";
import loginBg from "../../assets/images/login_bamboo.webp";


interface LoginProps {

  onLoginSuccess:()=>void;

  onRegister:()=>void;

  onForgotPassword:()=>void;

  notice?:string;
}



export default function Login({

onLoginSuccess,

onRegister,

onForgotPassword,
notice

}:LoginProps){



const [email,setEmail]=useState("");

const [password,setPassword]=useState("");

const [showPassword,setShowPassword]=useState(false);

const [loginError,setLoginError]=useState(notice || "");

// Mensaje que manda la página (cuenta pendiente, inactiva, etc.)
useEffect(()=>{
if(notice) setLoginError(notice);
},[notice]);





const handleLoginSubmit = async(
e:React.FormEvent
)=>{


e.preventDefault();


setLoginError("");



try{


const userCredential =
await signInWithEmailAndPassword(
auth,
email.trim(),
password
);



const user =
userCredential.user;




const userSnap =
await getDoc(
doc(db,"users",user.uid)
);



if(!userSnap.exists()){


await signOut(auth);


setLoginError(
"No se encontró la información del usuario."
);


return;

}



const userData =
userSnap.data();



if(userData.archived){


setLoginError(
"Tu cuenta está inactiva. Escríbele a Bamboo para reactivarla."
);


await signOut(auth);


return;


}



if(!userData.active){


setLoginError(
"Tu cuenta está pendiente de aprobación. En cuanto el profe la active vas a poder entrar."
);


await signOut(auth);


return;


}





localStorage.setItem(
"bamboo_session_active",
"true"
);



localStorage.setItem(
"bamboo_user",
JSON.stringify({

uid:user.uid,

email:user.email

})
);



onLoginSuccess();



}
catch(error:any){


switch(error.code){


case "auth-invalid-credential":

case "auth/invalid-credential":

case "auth/user-not-found":

case "auth/wrong-password":


setLoginError(
"Correo o contraseña incorrectos."
);


break;



case "auth/too-many-requests":


setLoginError(
"Demasiados intentos. Intenta más tarde."
);


break;



default:


console.error(error);


setLoginError(
"No fue posible iniciar sesión."
);


}



}



};






return(



<div

className="
min-h-[65vh]
relative
overflow-hidden
flex
items-center
justify-center
bg-[#090909]
px-5
py-10
text-white
"


>




{/* FOTO DE FONDO */}
<div
className="absolute inset-0 bg-cover bg-no-repeat bg-[position:80%_center] lg:bg-right"
style={{ backgroundImage:`url(${loginBg})` }}
/>
<div className="absolute inset-0 bg-black/55 lg:bg-gradient-to-r lg:from-black/80 lg:via-black/50 lg:to-black/20" />

{/* EFECTOS DE FONDO */}


<div

className="
absolute
w-[350px]
h-[350px]
bg-[#07482D]/20
rounded-full
blur-[100px]
top-[-120px]
left-[-120px]
"

/>



<div

className="
absolute
w-[300px]
h-[300px]
bg-[#C8A96A]/10
rounded-full
blur-[100px]
bottom-[-100px]
right-[-100px]
"

/>








<motion.div


initial={{

opacity:0,

y:20

}}


animate={{

opacity:1,

y:0

}}


transition={{

duration:.5

}}



className="
relative
w-full
max-w-md
rounded-[28px]
border
border-white/10
bg-white/[0.05]
backdrop-blur-xl
shadow-2xl
px-6
py-7
sm:px-9
"



>






{/* HEADER */}



<div

className="
flex
flex-col
items-center
text-center
mb-6
"

>



<div

className="
p-3
rounded-2xl
bg-black/30
border
border-white/10
mb-4
"

>


<Logo

className="
w-14
h-16
"

isDarkBackground

/>


</div>




<span

className="
text-[9px]
tracking-[0.35em]
uppercase
font-mono
text-dorado
"

>

Zona Alumnos

</span>





<h1

className="
mt-2
text-2xl
font-bold
"

>

Práctica en Casa

</h1>




<p

className="
mt-2
text-xs
text-gray-400
max-w-xs
leading-relaxed
"

>

Accede a tus clases, videos y material exclusivo de Bamboo.

</p>



</div>









<form

onSubmit={handleLoginSubmit}

className="
space-y-4
"

>





{/* EMAIL */}



<div>


<label

className="
text-[10px]
uppercase
tracking-wider
text-gray-400
font-bold
"

>

Correo electrónico

</label>



<div

className="
relative
mt-1
"

>



<Mail

size={16}

className="
absolute
left-4
top-3.5
text-gray-500
"

/>




<input


type="email"

required


value={email}


onChange={(e)=>
setEmail(e.target.value)
}


placeholder="alumno@email.com"



className="
w-full
rounded-xl
bg-black/40
border
border-white/10
pl-11
pr-4
py-3
text-sm
focus:outline-none
focus:border-[#00665a]
transition
"


/>


</div>


</div>









{/* PASSWORD */}



<div>


<label

className="
text-[10px]
uppercase
tracking-wider
text-gray-400
font-bold
"

>

Contraseña

</label>



<div

className="
relative
mt-1
"

>


<Lock

size={16}

className="
absolute
left-4
top-3.5
text-gray-500
"

/>




<input


type={
showPassword
?
"text"
:
"password"
}


required


value={password}


onChange={(e)=>
setPassword(e.target.value)
}



placeholder="********"



className="
w-full
rounded-xl
bg-black/40
border
border-white/10
pl-11
pr-12
py-3
text-sm
focus:outline-none
focus:border-[#00665a]
transition
"

/>




<button

type="button"

onClick={()=>
setShowPassword(!showPassword)
}


className="
absolute
right-4
top-3
text-gray-400
hover:text-dorado
"

>


{
showPassword

?

<EyeOff size={17}/>

:

<Eye size={17}/>

}



</button>




</div>


</div>










{
loginError &&


<div

className="
bg-red-500/10
border
border-red-500/20
text-red-400
rounded-xl
p-3
text-xs
text-center
"

>

{loginError}

</div>


}







<button


className="
w-full
rounded-xl
py-3
bg-[#00665a]
hover:bg-[#07482D]
transition
font-bold
uppercase
tracking-[0.18em]
text-xs
shadow-lg
"


>


Ingresar al portal


</button>







<div

className="
border-t
border-white/10
pt-5
text-center
space-y-3
"

>




<button

type="button"

onClick={onForgotPassword}

className="
text-xs
text-gray-400
hover:text-dorado
"

>

¿Olvidaste tu contraseña?

</button>





<p

className="
text-xs
text-gray-400
"

>

¿No tienes cuenta?


<button

type="button"

onClick={onRegister}

className="
ml-2
text-dorado
font-bold
hover:underline
"

>

Regístrate

</button>


</p>





</div>





</form>






</motion.div>





</div>



);


}