import "dotenv/config";
import http from "node:http";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import express from "express";
import { connectDB } from "./config/db.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers.js";
import { getCurrentUser } from "./utils/auth.js";

const PORT = process.env.PORT || 4000;

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("Falta JWT_SECRET en .env");
  await connectDB();

  const app = express();
  const httpServer = http.createServer(app);
  const apollo = new ApolloServer({ typeDefs, resolvers });
  await apollo.start();

  app.get("/", (_req, res) => res.send("GraphQL Auth API is running. Open Apollo Sandbox."));
  app.use("/graphql", cors(), express.json(), expressMiddleware(apollo, {
    context: async ({ req }) => ({ user: await getCurrentUser(req), req })
  }));

  await new Promise((resolve) => httpServer.listen(PORT, resolve));
  console.log(`GraphQL server ready at http://localhost:${PORT}/`);
  console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
}

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
