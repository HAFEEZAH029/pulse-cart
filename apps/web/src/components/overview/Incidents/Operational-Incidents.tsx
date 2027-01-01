import { AlertTriangle, BellRing, CheckCircle2, Clock3, Info } from "lucide-react";
import type { IncidentSeverity, IncidentStatus, OperationalIncident } from "@/lib/analytics/types";

const severityStyles: Record<IncidentSeverity, string> = {
  critical: "bg-destructive/10 text-destructive",
  warning: "bg-secondary/30 text-foreground",
  info: "bg-accent text-primary",
};

const statusLabels: Record<IncidentStatus, string> = {
  investigating: "Investigating",
  monitoring: "Monitoring",
  resolved: "Resolved",
};

const severityIcons = { critical: AlertTriangle, warning: Clock3, info: Info };

function detectedTime(isoDate: string) {
  return `${new Date(isoDate).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })} UTC`;
}

export function OperationalIncidents({ incidents }: { incidents: OperationalIncident[] }) {
  const actionCount = incidents.filter((incident) => incident.status !== "resolved").length;

  return (
    <section aria-labelledby="operational-incidents-heading" className="rounded-lg border bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
            <BellRing className="size-4" />
          </span>
          <h2 id="operational-incidents-heading" className="font-serif text-lg font-bold">
            Operational Incidents &amp; Alerts
          </h2>
          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold text-destructive">
            {actionCount} Action Items
          </span>
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          Latest recorded incidents
        </p>
      </div>

      {incidents.length === 0 ? (
        <div className="rounded-md bg-accent/40 p-4 text-center">
          <CheckCircle2 className="mx-auto size-5 text-primary" />
          <p className="mt-2 text-sm font-medium">No operational incidents</p>
          <p className="mt-1 text-xs text-muted-foreground">No incidents have been recorded in the latest snapshot.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {incidents.map((incident) => {
            const Icon = severityIcons[incident.severity];
            return (
              <article key={incident.id} className="rounded-md border border-border/70 p-3">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md ${severityStyles[incident.severity]}`}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                      <h3 className="text-base font-bold leading-[18px]">{incident.title}</h3>
                      <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <time dateTime={incident.detectedAt} className="text-[10px] font-medium text-muted-foreground">
                          {detectedTime(incident.detectedAt)}
                        </time>
                        <span className={`text-[10px] font-semibold ${incident.status === "resolved" ? "text-muted-foreground" : "text-destructive"}`}>
                          {statusLabels[incident.status]}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{incident.description}</p>
                    <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
                        <span className="font-semibold text-foreground">{incident.affectedArea}</span>
                        <span className="text-secondary font-semibold">{incident.impact}</span>
                    </div>
                    <div className="mt-1 flex justify-end">
                      <span className={`rounded text-[9px] px-1.5 py-0.5 font-semibold uppercase ${severityStyles[incident.severity]}`}>
                        {incident.severity}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
