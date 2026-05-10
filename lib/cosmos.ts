import { CosmosClient, Container } from "@azure/cosmos";

const endpoint = process.env.COSMOS_DB_ENDPOINT!;
const key = process.env.COSMOS_DB_KEY!;
const databaseId = process.env.COSMOS_DB_DATABASE ?? "rethink_heroism";

let clientInstance: CosmosClient | null = null;

function getClient(): CosmosClient {
  if (!clientInstance) {
    if (!endpoint || !key) {
      throw new Error(
        "Missing Cosmos DB credentials. Set COSMOS_DB_ENDPOINT and COSMOS_DB_KEY in .env.local"
      );
    }
    clientInstance = new CosmosClient({ endpoint, key });
  }
  return clientInstance;
}

export function getContainer(containerName: string): Container {
  const client = getClient();
  return client.database(databaseId).container(containerName);
}

export const CONTAINERS = {
  USERS: "users",
  PLEDGES: "pledges",
  HEROES: "heroes",
  SCENES: "scenes",
  DRAWINGS: "drawings",
  STATS: "stats",
  SCHOOLS: "schools",
} as const;
