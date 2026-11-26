import { Collection, Db, MongoClient } from "mongodb";
import type { AlumnoT, AsignaturaT } from "../models/types.js";

const client = new MongoClient("mongodb+srv://asiprivi_db_user:jmLRp68V03L3zbMZ@cluster0.unkkypz.mongodb.net/"); // apuntamos mongo db

let coleccionA: Collection<AlumnoT>; // inicializamos colección 1
let coleccionB: Collection<AsignaturaT>; // inicializamos colección 2 (añade/borra según el ejercicio)

export const connectDb = async () => {
    await client.connect();

    const db = client.db("CLASE");

    coleccionA = db.collection<AlumnoT>("COLECCION_ALUMNOS");
    coleccionB = db.collection<AsignaturaT>("COLECCION_ASIGNATURAS"); // añade/borra según el ejercicio

    console.log("Conectado al Mongo");
};

export const getColeccionAlumno = () => {
    return coleccionA;
};

export const getColeccionAsignatura = () => { // añade/borra según el ejercicio
    return coleccionB;
};
