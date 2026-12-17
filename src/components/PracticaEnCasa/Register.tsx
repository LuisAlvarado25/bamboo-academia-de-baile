import { useState } from "react";
import { motion } from "motion/react";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Calendar,
  Lock
} from "lucide-react";

import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import {
  auth,
  db,
} from "../../firebase/firebase";

import Logo from "../layout/Logo";


interface Props {

  onBack:()=>void;

}



export default function Register({

onBack

}:Props){



const [firstName,setFirstName]=useState("");

const [lastName,setLastName]=useState("");

const [phone,setPhone]=useState("");

const [birthdate,setBirthdate]=useState("");

const [email,setEmail]=useState("");

const [password,setPassword]=useState("");

const [confirmPassword,setConfirmPassword]=useState("");

const [showPassword,setShowPassword]=useState(false);

const [loading,setLoading]=useState(false);

const [error,setError]=useState("");

const [success,setSuccess]=useState(false);






const handleRegister = async(
e:React.FormEvent
)=>{


e.preventDefault();

setError("");



if(password!==confirmPassword){

setError(
"Las contraseñas no coinciden"
);

return;

}


if(password.length<6){

setError(
"La contraseña debe tener mínimo 6 caracteres"
);

return;

}



try{


setLoading(true);



const credential =
await createUserWithEmailAndPassword(
auth,
email.trim(),
password
);



const user =
credential.user;



await updateProfile(
user,
{

displayName:
`${firstName} ${lastName}`

}

);




await setDoc(

doc(
db,
"users",
user.uid
),

{


firstName,

lastName,


displayName:
`${firstName} ${lastName}`,


phone,


birthdate,


email:
email.trim(),



role:
"student",


active:false,


courses:{},



paymentAmount:300,

paymentType:"monthly",

lastPayment:null,

nextPayment:null,

paymentStatus:"pending",


inscriptionDate:
serverTimestamp(),


createdAt:
serverTimestamp()


}

);



setSuccess(true);



}

catch(err:any){


console.error(err);



switch(err.code){


case "auth/email-already-in-use":

setError(
"Este correo ya está registrado."
);

break;


case "auth/invalid-email":

setError(
"Correo inválido."
);

break;


case "auth/weak-password":

setError(
"La contraseña es muy débil."
);

break;


default:

setError(
"No fue posible crear la cuenta."
);


}


}

finally{

setLoading(false);

}


};








if(success){

return(

<div className="
min-h-screen
flex
items-center
justify-center
bg-[#090909]
text-white
p-6
">


<motion.div

initial={{
opacity:0,
scale:.9
}}

animate={{
opacity:1,
scale:1
}}

className="
max-w-md
w-full
bg-white/[0.05]
backdrop-blur-xl
border
border-white/10
rounded-[32px]
p-10
text-center
shadow-2xl
"

>


<Logo

className="
w-20
h-24
mx-auto
mb-6
"

isDarkBackground

/>


<h2 className="
text-3xl
font-bold
">

¡Cuenta creada!

</h2>


<p className="
text-gray-400
mt-5
leading-relaxed
">

Tu solicitud fue enviada correctamente.

<br/><br/>

Un administrador de Bamboo revisará tu acceso.

</p>



<button

onClick={onBack}

className="
mt-8
w-full
py-3
rounded-xl
bg-[#00665a]
hover:bg-[#07482D]
font-bold
transition
"

>

Volver al login

</button>



</motion.div>


</div>


);

}










return(



<div

className="
min-h-screen
relative
overflow-hidden
flex
items-center
justify-center
bg-[#090909]
text-white
p-5
"


>



<div className="
absolute
w-[500px]
h-[500px]
bg-[#07482D]/20
rounded-full
blur-[120px]
top-[-150px]
left-[-100px]
"/>


<div className="
absolute
w-[400px]
h-[400px]
bg-[#C8A96A]/10
rounded-full
blur-[120px]
bottom-[-100px]
right-[-100px]
"/>






<motion.div

initial={{
opacity:0,
y:30
}}

animate={{
opacity:1,
y:0
}}

className="
relative
w-full
max-w-3xl
bg-white/[0.05]
backdrop-blur-xl
border
border-white/10
rounded-[35px]
shadow-2xl
p-6
sm:p-10
"

>



<div className="
flex
flex-col
items-center
mb-10
">


<div className="
bg-black/30
p-4
rounded-3xl
border
border-white/10
">

<Logo

className="
w-20
h-24
"

isDarkBackground

/>

</div>


<span className="
mt-5
text-xs
tracking-[0.35em]
uppercase
text-dorado
font-mono
">

Nuevo alumno

</span>


<h1 className="
text-3xl
font-bold
mt-3
">

Crear cuenta

</h1>


<p className="
text-gray-400
text-sm
text-center
mt-3
max-w-md
">

Regístrate para solicitar acceso al contenido exclusivo de Bamboo.

</p>


</div>









<form

onSubmit={handleRegister}

className="
space-y-8
"

>



<div>


<h3 className="
text-sm
uppercase
tracking-widest
text-dorado
mb-4
font-bold
">

Información personal

</h3>


<div className="
grid
md:grid-cols-2
gap-4
">


<Input

icon={<User size={17}/>}

placeholder="Nombre"

value={firstName}

setValue={setFirstName}

/>


<Input

icon={<User size={17}/>}

placeholder="Apellidos"

value={lastName}

setValue={setLastName}

/>



<Input

icon={<Phone size={17}/>}

placeholder="Teléfono"

value={phone}

setValue={setPhone}

/>


<div className="relative">

<Calendar

size={17}

className="
absolute
left-4
top-3.5
text-gray-500
"

/>


<input

required

type="date"

value={birthdate}

onChange={
e=>setBirthdate(e.target.value)
}

className="
w-full
bg-black/40
border
border-white/10
rounded-2xl
pl-11
py-3.5
text-sm
"

 />


</div>


</div>


</div>







<div>


<h3 className="
text-sm
uppercase
tracking-widest
text-dorado
mb-4
font-bold
">

Acceso

</h3>


<Input

icon={<Mail size={17}/>}

placeholder="Correo electrónico"

value={email}

setValue={setEmail}

/>





<div className="relative mt-4">


<Lock

size={17}

className="
absolute
left-4
top-3.5
text-gray-500
"

/>


<input

required

type={
showPassword?
"text":
"password"
}

placeholder="Contraseña"

value={password}

onChange={
e=>setPassword(e.target.value)
}


className="
w-full
bg-black/40
border
border-white/10
rounded-2xl
pl-11
pr-12
py-3.5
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
top-3.5
text-gray-400
"

>


{
showPassword?

<EyeOff size={18}/>:

<Eye size={18}/>
}


</button>


</div>






<input

required

type={
showPassword?
"text":
"password"
}

placeholder="Confirmar contraseña"

value={confirmPassword}

onChange={
e=>setConfirmPassword(e.target.value)
}


className="
mt-4
w-full
bg-black/40
border
border-white/10
rounded-2xl
px-4
py-3.5
"

/>


</div>






{
error &&

<div className="
bg-red-500/10
border
border-red-500/20
text-red-400
rounded-xl
p-3
text-sm
text-center
">

{error}

</div>

}





<button

disabled={loading}

className="
w-full
py-4
rounded-2xl
bg-[#00665a]
hover:bg-[#07482D]
font-bold
uppercase
tracking-widest
text-xs
transition
"

>

{
loading
?
"Creando cuenta..."
:
"Crear cuenta"
}


</button>







<button

type="button"

onClick={onBack}

className="
w-full
flex
justify-center
items-center
gap-2
text-dorado
text-sm
"

>

<ArrowLeft size={16}/>

Volver al login

</button>




</form>



</motion.div>



</div>


);

}





function Input({

icon,

placeholder,

value,

setValue

}:any){


return(

<div className="relative">


<div className="
absolute
left-4
top-3.5
text-gray-500
">

{icon}

</div>



<input

required

placeholder={placeholder}

value={value}

onChange={
e=>setValue(e.target.value)
}

className="
w-full
bg-black/40
border
border-white/10
rounded-2xl
pl-11
py-3.5
text-sm
focus:outline-none
focus:border-[#00665a]
transition
"

/>


</div>


);


}