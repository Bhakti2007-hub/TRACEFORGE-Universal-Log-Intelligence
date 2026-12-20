"""Phase 1 backend foundation tests."""

from fastapi.testclient import TestClient

from app.main import app


def test_root_endpoint() -> None:
    with TestClient(app) as client:
        response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "TRACEFORGE"
    assert body["docs"] == "/docs"
    assert "X-Request-ID" in response.headers
    assert "X-Process-Time-Ms" in response.headers


def test_health_endpoint_reports_db_connected() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database_connected"] is True
    assert body["database_backend"] == "sqlite"
    assert body["uptime_seconds"] >= 0


def test_system_overview_returns_real_zero_counts_initially() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/system/overview")
    assert response.status_code == 200
    body = response.json()
    assert body["active_phase"] == 1
    assert body["counts"]["raw_log_records"] == 0
    assert body["counts"]["normalized_events"] == 0
    assert len(body["pipeline_stages"]) == 7
    assert {f["format_id"] for f in body["supported_formats"]} == {
        "syslog",
        "json",
        "csv",
        "xml",
        "cef",
        "leef",
    }


def test_system_architecture_exposes_all_core_tables() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/system/architecture")
    assert response.status_code == 200
    body = response.json()
    table_names = {table["name"] for table in body["tables"]}
    expected = {
        "log_sources",
        "ingestion_jobs",
        "raw_log_records",
        "parsed_events",
        "normalized_events",
        "parser_configurations",
        "field_mappings",
        "processing_errors",
        "integrity_records",
        "processing_metrics",
    }
    assert expected.issubset(table_names)
    assert len(body["layers"]) == 11
    assert body["api_docs_url"] == "/docs"
