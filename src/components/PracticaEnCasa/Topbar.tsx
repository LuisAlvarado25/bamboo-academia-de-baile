import React, { useState, useEffect, useRef } from "react";

import {
  Playlist
} from "../../data/playlists";

import {
  Sparkles,
  User as UserIcon,
  ArrowLeft,
  LogOut,
  ChevronDown,
  ListMusic
} from "lucide-react";

import {
  motion,
  AnimatePresence
} from "motion/react";



interface TopbarProps {

  currentUser: {

    displayName: string;

    email: string;

    role?: string;

  } | null;


  activePlaylist: Playlist | null;


  onBack: () => void;


  onLogout: () => void;

}





export default function Topbar({

  currentUser,

  activePlaylist,

  onBack,

  onLogout

}: TopbarProps) {



  const [dropdownOpen,setDropdownOpen] =
    useState(false);



  const dropdownRef =
    useRef<HTMLDivElement>(null);





  // Cerrar menú al hacer click fuera

  useEffect(()=>{


    function handleClickOutside(
      event:MouseEvent
    ){


      if(
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ){

        setDropdownOpen(false);

      }


    }



    document.addEventListener(
      "mousedown",
      handleClickOutside
    );



    return()=>{

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };


  },[]);







  const handleDropdownLogout=()=>{


    setDropdownOpen(false);

    onLogout();


  };






  const displayName =
    currentUser?.displayName ||
    "Alumno";



  const email =
    currentUser?.email ||
    "alumno@bamboodance.com";



  const initials =
    displayName
    .substring(0,2)
    .toUpperCase();







  return (


<header
className="
bg-[#181818]
border
border-gray-800
rounded-2xl
px-5
py-4
sm:px-6
sm:py-5
flex
flex-col
md:flex-row
items-stretch
md:items-center
justify-between
gap-4
w-full
relative
"
>


<div
className="
flex
items-center
gap-3
sm:gap-4
"
>


{
activePlaylist ? (


<button

onClick={onBack}

className="
w-10
h-10
bg-black/40
hover:bg-black/60
rounded-xl
flex
items-center
justify-center
border
border-gray-800
text-gray-400
hover:text-white
transition-all
"
>


<ArrowLeft
className="w-5 h-5"
/>


</button>


)

:

(


<div
className="
w-10
h-10
bg-[#07482D]
rounded-xl
flex
items-center
justify-center
border
border-dorado/20
"
>


<UserIcon
className="
w-5
h-5
text-dorado
"
/>


</div>


)


}



<div
className="min-w-0"
>


<div
className="
flex
flex-wrap
items-center
gap-2
"
>


<p
className="
font-bold
text-sm
sm:text-base
text-white
truncate
"
>


{
activePlaylist

?

`Videoteca: ${activePlaylist.title}`

:

`¡Hola, ${displayName}!`

}


</p>



<span
className="
text-[8px]
sm:text-[9px]
uppercase
tracking-widest
px-2
py-0.5
rounded-full
border
bg-[#07482D]/20
text-[#a2cca5]
border-[#07482D]/30
"
>


{
currentUser?.role === "admin"

?

"Administrador"

:

"Alumno"

}


</span>


</div>




<p
className="
text-gray-400
text-[9px]
sm:text-[10px]
mt-1
uppercase
tracking-wider
truncate
"
>


{
activePlaylist

?

`REPRODUCIENDO CURSO DE ${activePlaylist.title.toUpperCase()}`

:

"SISTEMA INTEGRADO DE PRÁCTICA • SEDE LEÓN"

}


</p>


</div>


</div>







<div
className="
flex
items-center
justify-between
md:justify-end
gap-3
"
>


<div
className="
flex
items-center
gap-1.5
bg-black/40
px-3
py-2
rounded-xl
border
border-gray-900
text-[11px]
text-gray-300
"
>


<Sparkles
className="
w-3.5
h-3.5
text-dorado
"
/>


<span>

Sede León (YMCA)

</span>


</div>







<div
className="relative"
ref={dropdownRef}
>


<button

onClick={()=>
setDropdownOpen(!dropdownOpen)
}

className="
flex
items-center
gap-2
bg-[#07482D]
text-white
text-xs
px-3.5
py-2
rounded-xl
"
>


<div
className="
w-5
h-5
rounded-full
bg-black/30
flex
items-center
justify-center
text-[10px]
font-bold
text-dorado
"
>

{initials}

</div>




<span
className="
hidden
sm:inline
font-bold
truncate
max-w-[120px]
"
>

{displayName}

</span>



<ChevronDown
className={`
w-3.5
h-3.5
transition-transform
${dropdownOpen?"rotate-180":""}
`}
/>


</button>







<AnimatePresence>


{
dropdownOpen && (


<motion.div

initial={{
opacity:0,
y:10
}}

animate={{
opacity:1,
y:0
}}

exit={{
opacity:0,
y:10
}}

className="
absolute
right-0
mt-2
w-56
bg-[#1f1f1f]
border
border-gray-800
rounded-2xl
shadow-xl
z-50
p-2
"

>



<div
className="
px-3
py-3
border-b
border-gray-800
"
>


<p
className="
text-xs
font-bold
text-white
truncate
"
>

{displayName}

</p>



<p
className="
text-[10px]
text-dorado
truncate
"
>

{email}

</p>



</div>





{
activePlaylist && (


<button

onClick={()=>{
setDropdownOpen(false);
onBack();
}}

className="
w-full
flex
items-center
gap-2
px-3
py-2
text-xs
text-gray-300
hover:bg-white/5
rounded-xl
"
>


<ListMusic
className="w-4 h-4"
/>


Volver a Cursos


</button>


)

}






<button

onClick={handleDropdownLogout}

className="
w-full
flex
items-center
gap-2
px-3
py-2
text-xs
text-red-400
hover:bg-red-500/10
rounded-xl
"
>


<LogOut
className="w-4 h-4"
/>


Cerrar Sesión


</button>




</motion.div>


)

}


</AnimatePresence>




</div>



</div>





</header>


);


} 