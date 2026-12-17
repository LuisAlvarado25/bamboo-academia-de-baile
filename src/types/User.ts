import { Timestamp } from "firebase/firestore";
import { PlanType, PlanTier } from "../config/academia";

export interface User {

  id:string;

  displayName:string;

  firstName:string;

  lastName:string;

  email:string;

  phone:string;

  birthdate:string;


  role:
  | "admin"
  | "student";


  active:boolean;


  courses:
  Record<string,boolean>;



  // PAGOS

  paymentAmount:number;

  paymentType:
  "monthly";


  lastPayment:
  Timestamp | null;


  nextPayment:
  Timestamp | null;


  paymentStatus:
  "active"
  |
  "pending";



  inscriptionDate:
  Timestamp | null;



  // PLAN Y CLASES

  plan?: { type: PlanType; tier: PlanTier } | null;

  classes?: string[];

  archived?: boolean;

  // Alumno dado de alta por el admin, sin correo ni acceso al portal
  noAccount?: boolean;

}
