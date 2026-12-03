import GenerateForm from "@/components/GenerateForm";
import ScoreRing from "@/components/ScoreRing";
import { listHomeCustomers } from "@/lib/data";
import { generationSupport } from "@/lib/generation";

export const dynamic = "force-dynamic";

function Overview({ customers }) {
  const reports = customers.map((c) => c.report).filter(Boolean);
  const sum = (f) => reports.reduce((n, r) => n + f(r.summary), 0);
  const checks = sum((s) => s.checks.total);
  const items = [
    ["Customers", customers.length],
    ["Average parity", reports.length ? `${Math.round(sum((s) => s.score) / reports.length)}%` : "—"],
    ["Checks passing", checks ? `${sum((s) => s.checks.passed)}/${checks}` : "—"],
    ["Flows on both platforms", reports.length ? `${sum((s) => s.flows.parity)}/${sum((s) => s.flows.total)}` : "—"]
  ];
  return (
    <dl className="overview">
      {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

export default function Home() {
  const customers = listHomeCustomers();
  return (
    <>
      <section className="intro">
        <p className="eyebrow">Native parity, proven</p>
        <h1>Customer apps, identical on iOS and Android.</h1>
        <p>One spec generates a SwiftUI app and its Jetpack Compose twin. Both run the same test contract, record a walkthrough, and are compared component by component.</p>
      </section>
      <Overview customers={customers} />
      <GenerateForm support={generationSupport()} />
      <div className="section-head">
        <h2 className="section-title">Customers</h2>
        <span className="count">{customers.length}</span>
      </div>
      <div className="grid" data-testid="customer-list">
        {customers.length === 0 && <p className="muted empty-state">No customers yet. Run <code>npm run parity -- run "Company"</code> on a Mac.</p>}
        {customers.map(({ slug, spec, report, status }) => (
          <a key={slug} href={`/customers/${slug}`} className="customer-card" data-testid={`customer-${slug}`}>
            <div className="card-band" style={{ "--c1": spec.brand.primary, "--c2": spec.brand.accent }}>
              <span className="monogram" style={{ color: spec.brand.highlight }}>{spec.company.charAt(0)}</span>
              {report ? <ScoreRing score={report.summary.score} size={52} stroke={4} tone="light" /> : <span className="band-status">{status.ios === "running" || status.android === "running" ? "Running" : "No report"}</span>}
            </div>
            <div className="card-body">
              <strong>{spec.company}</strong>
              <span className="muted">{spec.tagline}</span>
              <div className="card-meta">
                <span className="chip">{spec.industry}</span>
                {spec.url && <span className="host">{new URL(spec.url).host.replace(/^www\./, "")}</span>}
                {report && <span className="host">{report.summary.components.total} components · {report.summary.flows.total} flows</span>}
              </div>
            </div>
            <span className="card-arrow" aria-hidden="true">→</span>
          </a>
        ))}
      </div>
    </>
  );
}
