# Arquitectura de IA Orquestadora y Subagentes por API

Este documento define el ecosistema de agentes autónomos conectados mediante API dentro de `agents/`:

1. **IA Orquestadora (`agents/orchestrator/index.js`):**
   * `route_task_to_agent(agent_id, payload)`
   * `get_session_context(user_id)`
   * `validate_output_schema(data, schema)`
   * `handle_fallback_error(error_log)`

2. **Subagentes Especializados (`agents/subagents/`):**
   * `GeoAgent` (`geoAgent.js`): `query_postgis_routes`, `parse_and_validate_geojson`, `calculate_route_metrics`, `simplify_geometry`.
   * `DataAgent` (`dataAgent.js`): `read_supabase_table`, `write_batch_records`, `cache_get_or_set`.
   * `UXAgent` (`uxAgent.js`): `format_route_instructions`, `generate_traffic_alert`, `answer_user_faq`.
   * `QA_MonitorAgent` (`qaMonitorAgent.js`): `detect_anomalous_coordinates`, `check_api_latency`, `flag_spam_reports`.
   * `DevAgent` (`devAgent.js`): `generate_sql_migration`, `run_api_health_tests`.

3. **Contrato JSON Estandarizado:**
   Definido en [`agents/contracts/protocol.schema.json`](../agents/contracts/protocol.schema.json).
