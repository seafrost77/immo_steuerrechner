import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";

function euro(v: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(v);
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function Field({ label, value, onChange }: FieldProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs uppercase tracking-wide text-slate-400">{label}</label>
      <input
        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        type="number"
        inputMode="decimal"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

type RowProps = {
  label: string;
  value: string;
  white?: boolean;
};

function Row({ label, value, white = false }: RowProps) {
  return (
    <div className="flex justify-between py-1">
      <span className={white ? "text-white/80" : "text-slate-500"}>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export default function App() {
  const [purchasePrice, setPurchasePrice] = useState("320000");
  const [buildingShare, setBuildingShare] = useState("80");
  const [afaRate, setAfaRate] = useState("2");
  const [rent, setRent] = useState("11400");
  const [interest, setInterest] = useState("9800");
  const [management, setManagement] = useState("420");
  const [maintenance, setMaintenance] = useState("3200");
  const [taxRate, setTaxRate] = useState("35");

  const calc = useMemo(() => {
    const p = Number(purchasePrice) || 0;
    const b = Number(buildingShare) || 0;
    const a = Number(afaRate) || 0;
    const r = Number(rent) || 0;
    const i = Number(interest) || 0;
    const m = Number(management) || 0;
    const maint = Number(maintenance) || 0;
    const t = Number(taxRate) || 0;

    const afaBase = p * (b / 100);
    const afa = afaBase * (a / 100);
    const advertising = i + m + maint + afa;
    const loss = Math.max(0, advertising - r);
    const taxYear = loss * (t / 100);
    const taxMonth = taxYear / 12;

    return { afa, advertising, loss, taxYear, taxMonth };
  }, [purchasePrice, buildingShare, afaRate, rent, interest, management, maintenance, taxRate]);

  const exportPdf = () => {
    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const left = 20;
    let y = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Immobilien-Steueranalyse", left, y);

    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("Kundenübersicht / Beratungszusammenfassung", left, y);

    y += 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Objektdaten", left, y);

    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const lines = [
      ["Kaufpreis", euro(Number(purchasePrice) || 0)],
      ["Gebäudeanteil", `${buildingShare || "0"} %`],
      ["AfA", `${afaRate || "0"} %`],
      ["Jahresmiete", euro(Number(rent) || 0)],
      ["Zinsen pro Jahr", euro(Number(interest) || 0)],
      ["Verwaltungskosten", euro(Number(management) || 0)],
      ["Erhaltungsaufwand", euro(Number(maintenance) || 0)],
      ["Persönlicher Steuersatz", `${taxRate || "0"} %`],
    ];

    lines.forEach(([label, value]) => {
      doc.text(`${label}: ${value}`, left, y);
      y += 7;
    });

    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Steuerliche Analyse", left, y);

    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    [
      ["AfA pro Jahr", euro(calc.afa)],
      ["Werbungskosten", euro(calc.advertising)],
      ["Steuerlicher Verlust", euro(calc.loss)],
      ["Steuerersparnis jährlich", euro(calc.taxYear)],
      ["Steuerersparnis monatlich", euro(calc.taxMonth)],
    ].forEach(([label, value]) => {
      doc.text(`${label}: ${value}`, left, y);
      y += 7;
    });

    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Hinweis", left, y);

    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const disclaimer =
      "Diese Angaben dienen lediglich der Veranschaulichung und ersetzen keine steuerliche Beratung oder hegen den Anspruch auf Korrektheit.";
    const wrapped = doc.splitTextToSize(disclaimer, 170);
    doc.text(wrapped, left, y);

    doc.save("immobilien-steueranalyse-kunde.pdf");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col gap-4 md:flex-row md:justify-between md:items-end">
          <div>
            <h1 className="text-4xl font-semibold">Immobilien-Steueranalyse</h1>
            <p className="text-slate-500">Beratungs- & Vertriebstool</p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="bg-white rounded-2xl shadow px-6 py-4 text-right">
              <p className="text-sm text-slate-400">Monatlicher Steuervorteil</p>
              <p className="text-3xl font-bold text-green-600">{euro(calc.taxMonth)}</p>
            </div>
            <button
              onClick={exportPdf}
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow hover:bg-slate-800 transition"
            >
              PDF für Kunden exportieren
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="bg-white rounded-2xl shadow p-6 space-y-4">
            <h2 className="font-semibold text-lg">Objektdaten</h2>

            <Field label="Kaufpreis" value={purchasePrice} onChange={setPurchasePrice} />
            <Field label="Gebäudeanteil %" value={buildingShare} onChange={setBuildingShare} />
            <Field label="AfA %" value={afaRate} onChange={setAfaRate} />
            <Field label="Jahresmiete" value={rent} onChange={setRent} />
            <Field label="Zinsen pro Jahr" value={interest} onChange={setInterest} />
            <Field label="Verwaltungskosten" value={management} onChange={setManagement} />
            <Field label="Erhaltungsaufwand" value={maintenance} onChange={setMaintenance} />
            <Field label="Steuersatz %" value={taxRate} onChange={setTaxRate} />
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow p-6">
              <h3 className="font-semibold mb-4">Steuerliche Analyse</h3>
              <Row label="AfA pro Jahr" value={euro(calc.afa)} />
              <Row label="Werbungskosten" value={euro(calc.advertising)} />
              <Row label="Steuerlicher Verlust" value={euro(calc.loss)} />
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-xl">
              <h3 className="font-semibold mb-4">Beratungszusammenfassung</h3>
              <Row label="Steuerersparnis jährlich" value={euro(calc.taxYear)} white />
              <Row label="Steuerersparnis monatlich" value={euro(calc.taxMonth)} white />
              <div className="mt-4 text-xs opacity-80">
                Diese Angaben dienen lediglich der Veranschaulichung und ersetzen keine steuerliche
                Beratung oder hegen den Anspruch auf Korrektheit.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
