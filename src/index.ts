import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema/index.js";
import { resolvers } from "./resolvers/index.js";
import { connectDb } from "./config/db.js";

// esquema de lógica de APOLLO SERVER
const server = new ApolloServer({
    typeDefs,
    resolvers
});

const startServer = async () => {
    await connectDb();

    const { url } = await startStandaloneServer(server, {
        listen: {
            port: 4000,
            host: "127.0.0.1"
        }
    });
    console.log(`Servidor furulando en ${url}`);
};

startServer();