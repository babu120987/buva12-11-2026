import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const projectToken = process.env.POSTHOG_PROJECT_TOKEN;
const host = process.env.POSTHOG_HOST;

const posthogLogProvider = projectToken && host
  ? new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": "buva-ecommerce-api",
        "deployment.environment": process.env.NODE_ENV || "development"
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host.replace(/\/$/, "")}/i/v1/logs`,
            headers: { Authorization: `Bearer ${projectToken}` }
          })
        })
      ]
    })
  : null;

const posthogLogger = posthogLogProvider?.getLogger("buva-posthog-exporter");

export const emitPosthogLog = (record) => {
  posthogLogger?.emit(record);
};

export const shutdownPosthogLogs = () => posthogLogProvider?.shutdown() || Promise.resolve();
