import React, { useState, useEffect } from "react";
import { Playlist } from "../../data/playlists";
import { Clock, BookOpen, CheckCircle, ListMusic, Play } from "lucide-react";

import { auth, db } from "../../firebase/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";


interface PlaylistPlayerProps {
  playlist: Playlist;
  onBack: () => void;
}


export default function PlaylistPlayer({
  playlist
}: PlaylistPlayerProps) {


  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  const [practicedSteps, setPracticedSteps] =
    useState<Record<string, boolean>>({});



  const lessons = playlist.lessons || [];



  const activeLesson =
    lessons.length > 0
      ? lessons[currentVideoIndex]
      : null;



  // Reiniciar al cambiar de curso

  useEffect(() => {

    setCurrentVideoIndex(0);

  }, [playlist.id]);





  // Cargar progreso desde Firebase

  useEffect(() => {


    const loadProgress = async()=>{


      const user = auth.currentUser;

console.log(auth.currentUser);
      if(!user) return;



      try{


        const userRef = doc(
          db,
          "users",
          user.uid
        );


        const snapshot = await getDoc(userRef);



        if(snapshot.exists()){


          const data = snapshot.data();


          setPracticedSteps(
            data.progress || {}
          );


        }



      }catch(error){

        console.error(
          "Error cargando progreso:",
          error
        );

      }


    };



    loadProgress();



  }, [playlist.id]);







  // Guardar progreso en Firebase

  const handleToggleStep = async(stepKey:string)=>{


    const user = auth.currentUser;


    if(!user) return;



    const updated = {


      ...practicedSteps,


      [stepKey]:
      !practicedSteps[stepKey]


    };



    setPracticedSteps(updated);



    try{


      await setDoc(


        doc(
          db,
          "users",
          user.uid
        ),


        {

          progress: updated

        },


        {

          merge:true

        }


      );



    }catch(error){


      console.error(
        "Error guardando progreso:",
        error
      );


    }



  };






return (

<div className="
grid
grid-cols-1
xl:grid-cols-12
gap-8
items-start
">



{/* VIDEO */}

<div className="
xl:col-span-8
flex
flex-col
gap-6
">


<div className="
relative
aspect-video
rounded-2xl
overflow-hidden
bg-black
border
border-gray-900
">


{

activeLesson?.videoId ? (

<iframe

src={
`https://www.youtube.com/embed/${activeLesson.videoId}?autoplay=1&rel=0`
}

title={activeLesson.title}

className="
absolute
inset-0
w-full
h-full
"

allowFullScreen

/>

):

(

<div className="
flex
items-center
justify-center
h-full
text-gray-500
">

No hay video disponible

</div>

)

}


</div>





<div className="
bg-[#181818]
p-6
rounded-2xl
border
border-gray-900
">


<span className="
text-dorado
text-xs
font-mono
">

Curso activo:
{playlist.title}

</span>



<h2 className="
text-2xl
font-bold
text-calido
mt-3
">


{
activeLesson
?
activeLesson.title
:
playlist.title
}


</h2>



<p className="
text-gray-300
text-sm
mt-3
">

{playlist.description}

</p>



<div className="
flex
gap-5
mt-5
text-xs
text-gray-400
">


<div className="flex gap-2">

<Clock className="w-4 h-4"/>

{playlist.duration}

</div>



<div className="flex gap-2">

<BookOpen className="w-4 h-4"/>

{lessons.length}

lecciones

</div>



</div>



</div>


</div>








{/* LISTA */}

<div className="
xl:col-span-4
bg-[#181818]
p-6
rounded-2xl
border
border-gray-900
">


<div className="
flex
gap-2
items-center
border-b
pb-3
border-gray-900
">

<ListMusic className="text-dorado"/>

<h3 className="
font-bold
text-calido
">

Lecciones

</h3>


</div>





<div className="
flex
flex-col
gap-3
mt-5
">


{
lessons.map((lesson,index)=>{


const stepKey =
`${playlist.id}_lesson_${lesson.id}`;



const completed =
!!practicedSteps[stepKey];



return (

<div

key={lesson.id}

className={`
p-3
rounded-xl
border

${
index===currentVideoIndex
?
"border-bamboo bg-bamboo/10"
:
"border-gray-900"
}

`}

>


<div className="
flex
items-center
justify-between
">


<button

onClick={()=>setCurrentVideoIndex(index)}

className="
flex
gap-3
items-center
text-left
"

>


<Play className="
w-4
h-4
text-dorado
"/>


<div>


<p className="
text-sm
text-white
">

{index+1}.
{lesson.title}

</p>


<p className="
text-xs
text-gray-500
">

{lesson.duration}

</p>


</div>


</button>





<button

onClick={()=>
handleToggleStep(stepKey)
}

>


<CheckCircle

className={`
w-5
h-5

${
completed
?
"text-green-400"
:
"text-gray-600"
}

`}

/>


</button>



</div>


</div>


)


})

}



</div>


</div>



</div>

);

}