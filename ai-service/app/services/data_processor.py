import os
import asyncio
import pandas as pd
import numpy as np
import psycopg2
from psycopg2.extras import RealDictCursor
from typing import Optional
from collections import Counter


DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres123@localhost:5432/governance_db")


def get_db_connection():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)


class DataProcessor:

    async def analyze_batch(self, batch_id: str) -> dict:
        """Run analysis on a newly uploaded batch."""
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._analyze_batch_sync, batch_id)

    def _analyze_batch_sync(self, batch_id: str) -> dict:
        conn = get_db_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT * FROM voters WHERE upload_batch_id = %s",
                    (batch_id,)
                )
                rows = cur.fetchall()
                if not rows:
                    return {"message": "No voters found for batch"}

                df = pd.DataFrame(rows)
                summary = self._compute_summary(df)

                # Recalculate demographics per affected booth
                booths = df["booth_id"].dropna().unique().tolist()
                for booth_id in booths:
                    cur.execute("SELECT calculate_booth_demographics(%s)", (booth_id,))
                conn.commit()

                return {"batch_id": batch_id, "summary": summary}
        finally:
            conn.close()

    async def get_insights(self, booth_id: Optional[str], constituency: Optional[str]) -> dict:
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._get_insights_sync, booth_id, constituency)

    def _get_insights_sync(self, booth_id: Optional[str], constituency: Optional[str]) -> dict:
        conn = get_db_connection()
        try:
            with conn.cursor() as cur:
                conditions = []
                params = []
                if booth_id:
                    conditions.append("booth_id = %s")
                    params.append(booth_id)
                if constituency:
                    conditions.append("constituency = %s")
                    params.append(constituency)

                where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
                cur.execute(f"SELECT * FROM voters {where}", params)
                rows = cur.fetchall()

                if not rows:
                    return {"message": "No data found for given filters"}

                df = pd.DataFrame(rows)
                return self._compute_summary(df)
        finally:
            conn.close()

    async def predict_booth(self, booth_id: str) -> dict:
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._predict_booth_sync, booth_id)

    def _predict_booth_sync(self, booth_id: str) -> dict:
        conn = get_db_connection()
        try:
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM voters WHERE booth_id = %s", (booth_id,))
                rows = cur.fetchall()
                if not rows:
                    return {"booth_id": booth_id, "message": "No voter data available"}

                df = pd.DataFrame(rows)
                total = len(df)

                # Simple engagement score heuristic
                score_factors = []
                if "age" in df.columns:
                    young_ratio = (df["age"].dropna().between(18, 35)).mean()
                    score_factors.append(young_ratio * 0.3)

                senior_ratio = (df["age"].dropna() > 60).mean() if "age" in df.columns else 0
                score_factors.append(senior_ratio * 0.2)

                educated_ratio = (
                    df["education"].dropna().str.lower().isin(["graduate", "post-graduate"])
                ).mean() if "education" in df.columns else 0
                score_factors.append(educated_ratio * 0.25)

                engagement_score = min(100, round(sum(score_factors) * 100 + 40, 1))

                top_issues = []
                if "key_issue" in df.columns:
                    top_issues = (
                        df["key_issue"].dropna()
                        .value_counts()
                        .head(3)
                        .reset_index()
                        .rename(columns={"key_issue": "issue", "count": "count"})
                        .to_dict(orient="records")
                    )

                return {
                    "booth_id": booth_id,
                    "total_voters": total,
                    "predicted_engagement_score": engagement_score,
                    "top_issues": top_issues,
                    "risk_level": "Low" if engagement_score >= 60 else "Medium" if engagement_score >= 40 else "High"
                }
        finally:
            conn.close()

    def _compute_summary(self, df: pd.DataFrame) -> dict:
        total = len(df)

        gender_dist = {}
        if "gender" in df.columns:
            gender_dist = df["gender"].dropna().str.lower().value_counts().to_dict()

        age_dist = {}
        if "age" in df.columns:
            ages = pd.to_numeric(df["age"], errors="coerce").dropna()
            age_dist = {
                "18-25": int((ages.between(18, 25)).sum()),
                "26-35": int((ages.between(26, 35)).sum()),
                "36-45": int((ages.between(36, 45)).sum()),
                "46-60": int((ages.between(46, 60)).sum()),
                "60+": int((ages > 60).sum()),
                "average": round(float(ages.mean()), 1) if not ages.empty else None
            }

        top_issues = []
        if "key_issue" in df.columns:
            top_issues = df["key_issue"].dropna().value_counts().head(5).to_dict()

        education_dist = {}
        if "education" in df.columns:
            education_dist = df["education"].dropna().value_counts().to_dict()

        occupation_dist = {}
        if "occupation" in df.columns:
            occupation_dist = df["occupation"].dropna().value_counts().to_dict()

        return {
            "total_voters": total,
            "gender_distribution": gender_dist,
            "age_distribution": age_dist,
            "top_issues": top_issues,
            "education_distribution": education_dist,
            "occupation_distribution": occupation_dist,
        }
