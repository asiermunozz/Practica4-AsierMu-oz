import type { ObjectTypeDefinitionNode } from "graphql";
import { ObjectId } from "mongodb"; // importa el objectID

export type AlumnoT = {
    _id?: ObjectId,
    nombre: string,
    edad: number,
    email: string, 
    asignaturas: AsignaturaT[] | ObjectId [] | string[]
  }

export type AlumnoTPatch = {
    nombre: string,
    edad: number,
    email: string, 
    asignaturas: AsignaturaT[] | ObjectId[] | string[]
  }


export type AsignaturaT = {
    _id?: ObjectId,
    nombre: string,
    creditos: number,
    curso: number,
    alumnos: AlumnoT[] | ObjectId[] | string[]
  }

export type AsignaturaTPatch = {
    nombre: string,
    creditos: number,
    curso: number,
    alumnos: AlumnoT[] | ObjectId[] | string[]
  }
