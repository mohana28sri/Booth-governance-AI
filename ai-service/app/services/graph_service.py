import os
import asyncio
from neo4j import GraphDatabase, basic_auth


NEO4J_URI      = os.getenv("NEO4J_URI",      "bolt://localhost:7687")
NEO4J_USER     = os.getenv("NEO4J_USER",     "neo4j")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD", "password123")

_is_aura = NEO4J_URI.startswith("neo4j+s")


class GraphService:
    def __init__(self):
        try:
            # Aura (neo4j+s://) handles TLS automatically — no extra config.
            # For local bolt:// we disable encryption to avoid the warning.
            config = {} if _is_aura else {"encrypted": False, "trust": "TRUST_ALL_CERTIFICATES"}
            self.driver = GraphDatabase.driver(
                NEO4J_URI,
                auth=basic_auth(NEO4J_USER, NEO4J_PASSWORD),
                **config
            )
            # Quick connectivity check
            self.driver.verify_connectivity()
            print(f"✅ Python AI service connected to Neo4j{'  Aura' if _is_aura else ''}")
        except Exception as e:
            print(f"⚠️  Neo4j not available (graph features disabled): {e}")
            self.driver = None

    async def get_booth_network(self, booth_id: str) -> dict:
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._get_booth_network_sync, booth_id)

    def _get_booth_network_sync(self, booth_id: str) -> dict:
        if not self.driver:
            return {"booth_id": booth_id, "message": "Neo4j not available"}

        with self.driver.session() as session:
            result = session.run(
                """
                MATCH (b:Booth {booth_id: $booth_id})
                OPTIONAL MATCH (v:Voter)-[:REGISTERED_AT]->(b)
                OPTIONAL MATCH (b)-[:BELONGS_TO]->(c:Constituency)
                RETURN b.booth_id AS booth_id,
                       c.name    AS constituency,
                       count(v)  AS voter_count,
                       collect(DISTINCT v.key_issue)[0..5] AS top_issues
                """,
                booth_id=booth_id,
            )
            record = result.single()
            if not record:
                return {"booth_id": booth_id, "message": "Booth not found in graph"}

            return {
                "booth_id":     record["booth_id"],
                "constituency": record["constituency"],
                "voter_count":  record["voter_count"],
                "top_issues":   record["top_issues"],
            }

    def close(self):
        if self.driver:
            self.driver.close()

