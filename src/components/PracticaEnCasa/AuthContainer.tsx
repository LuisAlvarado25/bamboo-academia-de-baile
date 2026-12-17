import { useState } from "react";

import Login from "./Login";
import Register from "./Register";
import ForgotPassword from "./ForgotPassword";


interface Props {

  onLoginSuccess:()=>void;

  notice?:string;

}


type AuthView =
 | "login"
 | "register"
 | "forgot";


export default function AuthContainer({

onLoginSuccess,

notice

}:Props){


const [view,setView]=useState<AuthView>("login");



switch(view){


case "login":

return(

<Login

onLoginSuccess={onLoginSuccess}

notice={notice}

onRegister={()=>
setView("register")
}

onForgotPassword={()=>
setView("forgot")
}

/>

);



case "register":

return(

<Register

onBack={()=>
setView("login")
}

/>

);



case "forgot":

return(

<ForgotPassword

onBack={()=>
setView("login")
}

/>

);



default:

return null;


}



}