import sys
import os
from types import SimpleNamespace

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import app as analytics_app


class FakeCollection:
    def __init__(self, aggregate_result):
        self.aggregate_result = aggregate_result
        self.last_pipeline = None

    def aggregate(self, pipeline):
        self.last_pipeline = pipeline
        return self.aggregate_result


def test_weekly_stats_invalid_date_returns_400(monkeypatch):
    fake_collection = FakeCollection([])
    monkeypatch.setattr(
        analytics_app,
        "db",
        SimpleNamespace(exercises=fake_collection),
    )

    client = analytics_app.app.test_client()
    response = client.get("/stats/weekly/?user=alice&start=2026-99-99&end=2026-03-01")

    assert response.status_code == 400
    payload = response.get_json()
    assert payload["error"] == "Invalid date format"


def test_user_stats_returns_aggregated_data(monkeypatch):
    fake_result = [
        {
            "username": "alice",
            "exercises": [
                {"exerciseType": "Running", "totalDuration": 45}
            ],
        }
    ]
    fake_collection = FakeCollection(fake_result)
    monkeypatch.setattr(
        analytics_app,
        "db",
        SimpleNamespace(exercises=fake_collection),
    )

    client = analytics_app.app.test_client()
    response = client.get("/stats/alice")

    assert response.status_code == 200
    payload = response.get_json()
    assert "stats" in payload
    assert payload["stats"][0]["username"] == "alice"
    assert payload["stats"][0]["exercises"][0]["exerciseType"] == "Running"
    assert fake_collection.last_pipeline[0]["$match"]["username"] == "alice"
