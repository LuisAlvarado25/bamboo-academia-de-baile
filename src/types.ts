export interface Video {
  id: string;
  youtubeId: string;
  title: string;
  duration: string;
  thumbnail: string;
  status: "completado" | "disponible" | "bloqueado";
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  genre: "Salsa" | "Bachata" | "Cumbia" | string;
  level: string;
  duration: string;
  videos: Video[];
}

export interface CourseCardData {
  id: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  thumbnail: string;
  longDescription: string;
}

export interface ScheduleItem {
  courseName: string;
  time: string;
  level: string;
}

export interface DaySchedule {
  dayName: string;
  classes: ScheduleItem[];
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: "Consejos" | "Estilo de Vida" | "Técnica" | "Comunidad";
  date: string;
  readTime: string;
  thumbnail: string;
  author?: string;
  coverImage?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}
