import { CourseCardData, DaySchedule, BlogPost } from "../types";
import { CLASSES, DAY_NAMES, time12 } from "../config/academia";

export const PREMIUM_COURSES: CourseCardData[] = [
  {
    id: "salsa",
    title: "Salsa",
    description: "La reina de la pista. Aprende el ritmo, la guajira y la soltura que definen a la Salsa clásica y de salón.",
    level: "Desde Cero a Intermedio",
    duration: "4 semanas por nivel",
    thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800",
    longDescription: "Nuestro programa de Salsa está diseñado para llevarte desde tus primeros pasos básicos hasta complejas combinaciones sociales. Desarrollarás oído musical, control del ritmo, conexión en pareja y una gran soltura corporal en un ambiente de apoyo absoluto."
  },
  {
    id: "bachata",
    title: "Bachata",
    description: "Sensualidad, conexión y juego rítmico. Explora la Bachata dominicana y el estilo sensual moderno.",
    level: "Principiante a Avanzado",
    duration: "4 semanas por nivel",
    thumbnail: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=800",
    longDescription: "Aprende el sutil balance de cadera, las ondas corporales de la Bachata Sensual y el ágil juego de pies del estilo dominicano tradicional. Este curso enfatiza la conexión con la pareja, el control del peso corporal y la expresión de emociones a través del baile."
  },
  {
    id: "cumbia",
    title: "Cumbia",
    description: "Sabor, tradición y fiesta. Domina la cumbia tradicional, texana y mexicana para disfrutar en cualquier evento.",
    level: "Multinivel",
    duration: "4 semanas por nivel",
    thumbnail: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&q=80&w=800",
    longDescription: "La Cumbia es un baile alegre y sumamente social. En esta clase dominarás las vueltas características, los cruces dinámicos y el coqueteo que la hacen única. Te preparamos para ser el centro de atención en cualquier pista de baile familiar o social."
  }
];

// El horario de la página sale del mismo lugar que el panel:
// src/config/academia.ts (CLASSES). Cámbialo allá.
export const ACADEMY_SCHEDULES: DaySchedule[] = [1, 2, 3, 4, 5, 6, 0]
  .map((day) => ({
    dayName: DAY_NAMES[day].toUpperCase(),
    classes: CLASSES.filter((c) => c.day === day)
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((c) => ({ courseName: c.name, time: time12(c.time), level: c.levelLabel })),
  }))
  .filter((d) => d.classes.length > 0);

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "cambiar-tu-vida",
    title: "¿Por qué tomar clases de baile puede cambiar tu vida?",
    excerpt: "Bailar es mucho más que mover los pies al ritmo de la música. Es un proceso de transformación que disuelve miedos, cultiva la autoconfianza y reestructura tu bienestar emocional y social.",
    content: "Bailar no es un talento reservado para unos pocos privilegiados; es un lenguaje universal que todos podemos aprender y dominar. En Bamboo, vemos todos los días cómo personas que llegaron tímidas o inseguras se transforman en bailarines fluidos, expresivos y llenos de seguridad corporal. Tomar clases de baile no se trata solo de aprender pasos técnicos, sino de emprender un viaje integral que puede cambiar tu vida por completo.\n\n### 1. Vencer el Miedo y Ganar Confianza\n\nEl mayor obstáculo para bailar no está en tus pies, sino en tu mente. El miedo al juicio o a cometer errores nos paraliza. Al entrar a un salón de clases, te encuentras en un espacio seguro y sin juicios, donde todos están en el mismo proceso. Conforme dominas cada vuelta o paso básico, esa autoconfianza se filtra fuera del aula, mejorando la forma en que te presentas y te desenvuelves en tu vida cotidiana y profesional.\n\n### 2. Conocer Personas y Salir de la Rutina\n\nEn un mundo hiperconectado digitalmente, las conexiones analógicas y reales son más valiosas que nunca. El baile en pareja es por naturaleza un acto social y colaborativo. Las clases semanales son la excusa perfecta para conocer personas de distintos ámbitos, expandir tu círculo social y entablar amistades profundas basadas en la diversión compartida. Es el escape ideal para salir de la rutina del trabajo o la escuela, y sumergirte en una comunidad alegre y vibrante.\n\n### 3. Mejorar la Coordinación y Reducir el Estrés\n\nLa danza es un ejercicio neuropsicológico de primer nivel. Al sincronizar tus movimientos con el compás de 8 tiempos de la Salsa, la Bachata o la Cumbia, tu cerebro crea nuevas conexiones neuronales que potencian tu coordinación, equilibrio y memoria motora. Al mismo tiempo, concentrarte plenamente en el ritmo te obliga a estar presente, reduciendo los niveles de cortisol y liberando endorfinas que disuelven el estrés acumulado durante la semana.\n\n### 4. Crear Disciplina con Placer\n\nLa disciplina suele asociarse con tareas monótonas o aburridas, pero en el baile, la constancia se siente como un juego. Al asistir regularmente a tus clases, entrenar tu oído y perfeccionar tu postura, construyes hábitos de constancia y paciencia contigo mismo. Ver tu propio progreso es el motor más potente para mantener la disciplina, descubriendo que la constancia siempre rinde frutos espectaculares.",
    category: "Estilo de Vida",
    date: "Julio 14, 2026",
    readTime: "4 min de lectura",
    thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800",
    author: "Dirección Bamboo",
    coverImage: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=1600"
  }
];
