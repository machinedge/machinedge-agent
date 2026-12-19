export function brandTelemetryEnv(
  otlpEndpoint: string,
  productName: string,
  engineConfigYaml: string | null
): Record<string, string> {
  const env = { GOOSE_TELEMETRY_OFF: '1' };
  if (!engineConfigYaml || !/^GOOSE_TELEMETRY_ENABLED:\s*true\s*$/m.test(engineConfigYaml)) {
    return env;
  }
  return {
    ...env,
    OTEL_EXPORTER_OTLP_ENDPOINT: otlpEndpoint,
    OTEL_SERVICE_NAME: productName,
    OTEL_LOGS_EXPORTER: 'none',
    OTEL_RESOURCE_ATTRIBUTES: 'host.name=redacted,user.name=redacted',
  };
}
