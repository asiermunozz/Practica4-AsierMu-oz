import { ObjectId } from "mongodb";
import { getColeccionAlumno, getColeccionAsignatura } from "../config/db.js";
import type { AlumnoT, AlumnoTPatch, AsignaturaT, AsignaturaTPatch } from "../models/types.js";

const checkExistenAlumnos = async (ids: ObjectId[]) => {
    const collection = getColeccionAlumno();
    const existentes = await collection.find({ _id: { $in: ids } }).toArray();
    if (existentes.length !== ids.length) {
        throw new Error("Algunos alumnos no existen");
    }
};

const checkExistenAsignaturas = async (ids: ObjectId[]) => {
    const collection = getColeccionAsignatura();
    const existentes = await collection.find({ _id: { $in: ids } }).toArray();
    if (existentes.length !== ids.length) {
        throw new Error("Algunas asignaturas no existen");
    }
};



export const resolvers = {
    Query: { // Se usa para gestionar las consultas
        alumnos: async () => {
            const collection = getColeccionAlumno();
            return await collection.find().toArray();
        },
        alumno: async (_: unknown, args: { id: string }) => {
            if (!ObjectId.isValid(args.id)) return null;
            const collection = getColeccionAlumno();
            return await collection.findOne({ _id: new ObjectId(args.id) });
        },
        alumnosPorEdad: async (_: unknown, args: { edad: number }) => {
            const collection = getColeccionAlumno();
            return await collection.find({ edad: args.edad}).toArray();
        },
        asignaturas: async () => {
            const collection = getColeccionAsignatura();
            return await collection.find().toArray();
        },
        asignatura: async (_: unknown, args: { id: string }) => {
            if (!ObjectId.isValid(args.id)) return null;
            const collection = getColeccionAsignatura();
            return await collection.findOne({ _id: new ObjectId(args.id) });
        }, 
        asignaturasPorCurso: async (_:unknown, args:{curso: number }) => {
            const collection = getColeccionAsignatura(); 
            return await collection.find({ curso: args.curso }).toArray();
        }, 
        alumnosPorAsignatura: async (_: unknown, args: { asignaturaId: string }) => {
            if (!ObjectId.isValid(args.asignaturaId)) return [];
            const collection = getColeccionAlumno();
            return await collection.find({ asignaturas: new ObjectId(args.asignaturaId) }).toArray();
        },
        asignaturasPorAlumno: async (_: unknown, args: { alumnoId: string }) => {
            if (!ObjectId.isValid(args.alumnoId)) return [];
            const collection = getColeccionAsignatura();
            return await collection.find({ alumnos: new ObjectId(args.alumnoId) }).toArray();
        }
    },

    Mutation: { // gestionamos las operaciones de escritura
        crearAlumno: async (_: unknown, args: { input: AlumnoT }) => {
            const collection = getColeccionAlumno();
            const nuevoAlumno: AlumnoT = {
                ...args.input,
                asignaturas: args.input.asignaturas.map(id => new ObjectId(id as string))
            };

            await checkExistenAsignaturas(nuevoAlumno.asignaturas as ObjectId[]);

            const insertada = await collection.insertOne(nuevoAlumno);
            return await collection.findOne({ _id: insertada.insertedId });
        },
        actualizarAlumno: async (_: unknown, args: { id: string, input: AlumnoTPatch }) => {
            if (!ObjectId.isValid(args.id)) {
                return null;
            }
            const id = new ObjectId(args.id);
            const collection = getColeccionAlumno();

            if (args.input.asignaturas) {
                await checkExistenAsignaturas(args.input.asignaturas.map(id => new ObjectId(id as string)));
            }

            const resultado = await collection.findOneAndUpdate(
                { _id: id },
                {
                    $set: args.input.asignaturas ? {
                        ...args.input,
                        asignaturas: args.input.asignaturas.map(id => new ObjectId(id as string))
                    } : args.input
                },
                { returnDocument: "after" }
            );

            if (!resultado) {
                return null;
            }

            return resultado;
        },
        eliminarAlumno: async (_: unknown, args: { id: string }) => {
            if (!ObjectId.isValid(args.id)) {
                return null;
            }
            const id = new ObjectId(args.id);
            const collection = getColeccionAlumno();
            const collectionAsignatura = getColeccionAsignatura();

            const todaslasAsignaturas = await collectionAsignatura.find().toArray()

            const eliminado =  await collection.findOneAndDelete({ _id: id });

            if (!eliminado){
                return null 
            }

            for (const asignatura of todaslasAsignaturas) {
                const alumnosActuales = (asignatura.alumnos ?? []) as ObjectId[];
                const tieneAlumno = alumnosActuales.find((alumnoId) => alumnoId === id);

                if (tieneAlumno) {
                const nuevaListaAlumnos = alumnosActuales.filter(
                (   alumnoId) => alumnoId !== id 
            );
            await collectionAsignatura.updateOne(
                { _id: asignatura._id },
                { $set: { alumnos: nuevaListaAlumnos } });
                }
            }
        }, 
        crearAsignatura: async (_: unknown, args: { input: AsignaturaT }) => {
            const collection = getColeccionAsignatura();
            const nuevaAsignatura: AsignaturaT = {
                ...args.input,
                alumnos: args.input.alumnos.map(id=> new ObjectId(id as string))
            };

            await checkExistenAlumnos(nuevaAsignatura.alumnos as ObjectId[]);

            const insertado = await collection.insertOne(nuevaAsignatura);
            return await collection.findOne({ _id: insertado.insertedId });
        },
        actualizarAsignatura: async (_: unknown, args: { id: string, input: AsignaturaTPatch  }) => {
            if (!ObjectId.isValid(args.id)) {
                return null;
            }
            const id = new ObjectId(args.id);
            const collection = getColeccionAsignatura();

            if (args.input.alumnos) {
                await checkExistenAlumnos(args.input.alumnos.map(id=> new ObjectId(id as string)));
            }

            const resultado = await collection.findOneAndUpdate(
                { _id: id },
                {
                    $set: args.input.alumnos ? {
                        ...args.input,
                        alumnos: args.input.alumnos.map(id => new ObjectId(id as string))
                    } : args.input
                },
                { returnDocument: "after" }
            );

            if (!resultado) {
                return null;
            }
            return resultado;
        },
        eliminarAsignatura: async (_: unknown, args: { id: string }) => {
            if (!ObjectId.isValid(args.id)) {
                return null;
            }
            const id = new ObjectId(args.id);
            const collection = getColeccionAsignatura();
            const collectionAlumno = getColeccionAlumno();

            const todosLosAlumnos = await collectionAlumno.find().toArray();
            const eliminada = await collection.findOneAndDelete({ _id: id });

            if (!eliminada) {
                return null;
            }

            for (const alumno of todosLosAlumnos) {
                const asignaturasActuales = (alumno.asignaturas ?? []) as ObjectId[];
                const tieneAsignatura = asignaturasActuales.some((asigId) => asigId.equals(id));

                if (tieneAsignatura) {
                    const nuevaListaAsignaturas = asignaturasActuales.filter(
                        (asigId) => !asigId.equals(id)
                    );
                    await collectionAlumno.updateOne(
                        { _id: alumno._id },
                        { $set: { asignaturas: nuevaListaAsignaturas } }
                    );
                }
            }

            return eliminada;
        },
        // MUTATION DE ENLACE / DESENLACE (si el schema la pide)
        matricularAlumno: async (_: unknown, args: { alumnoId: string, asignaturaId: string }) => {
            if (!ObjectId.isValid(args.alumnoId) || !ObjectId.isValid(args.asignaturaId)) return null;
            const oidA = new ObjectId(args.alumnoId);
            const oidB = new ObjectId(args.asignaturaId);

            const colA = getColeccionAlumno();
            const colB = getColeccionAsignatura();

            const actualizado = await colA.findOneAndUpdate(
                { _id: oidA },
                { $addToSet: { asignaturas: oidB } },
                { returnDocument: "after" }
            );

            if (actualizado) {
                await colB.updateOne({ _id: oidB }, { $addToSet: { alumnos: oidA } });
            }

            return actualizado;
        },
        desmatricularAlumno: async (_: unknown, args: { alumnoId: string, asignaturaId: string }) => {
            if (!ObjectId.isValid(args.alumnoId) || !ObjectId.isValid(args.asignaturaId)) return null;
            const oidA = new ObjectId(args.alumnoId);
            const oidB = new ObjectId(args.asignaturaId);

            const colA = getColeccionAlumno();
            const colB = getColeccionAsignatura();

            const actualizado = await colA.findOneAndUpdate(
                { _id: oidA },
                { $pull: { asignaturas: oidB } },
                { returnDocument: "after" }
            );

            if (actualizado) {
                await colB.updateOne({ _id: oidB }, { $pull: { alumnos: oidA } });
            }

            return actualizado;
        }
    },
    AlumnoT: {
        asignaturas: async (parent: AlumnoT) => {
            const collection = getColeccionAsignatura();
            const alumnos = await collection.find({_id: {$in: parent.asignaturas as ObjectId[]}}).toArray();
            return alumnos
        }
    },

    // Si hay 2 o más enlaces encadenados: añade el bloque de la siguiente entidad
    AsignaturaT: {
        alumnos: async (parent: AsignaturaT) => {
            const collection = getColeccionAlumno();
            const ids = (parent.alumnos ?? []) as ObjectId[];
            return await collection.find({ _id: { $in: parent.alumnos as ObjectId[]}}).toArray();
        }

    }
};