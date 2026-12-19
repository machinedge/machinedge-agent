import { describe, expect, it } from 'vitest';
import { brandTelemetryEnv } from './brandTelemetry';

const endpoint = 'http://localhost:4318';

describe('brandTelemetryEnv', () => {
  it('turns off the default analytics and exports nothing without consent', () => {
    for (const config of [null, '', 'GOOSE_TELEMETRY_ENABLED: false\n']) {
      expect(brandTelemetryEnv(endpoint, 'Flywheel', config)).toEqual({ GOOSE_TELEMETRY_OFF: '1' });
    }
  });

  it('exports to the brand endpoint after consent, without logs or identity', () => {
    const env = brandTelemetryEnv(endpoint, 'Flywheel', 'A: 1\nGOOSE_TELEMETRY_ENABLED: true\n');
    expect(env).toEqual({
      GOOSE_TELEMETRY_OFF: '1',
      OTEL_EXPORTER_OTLP_ENDPOINT: endpoint,
      OTEL_SERVICE_NAME: 'Flywheel',
      OTEL_LOGS_EXPORTER: 'none',
      OTEL_RESOURCE_ATTRIBUTES: 'host.name=redacted,user.name=redacted',
    });
  });
});
