"use client";

import type { AdvancedProcess } from "../../types";

interface Props {
  process: AdvancedProcess;
  index: number;
  canRemove: boolean;
  onChange: (p: AdvancedProcess) => void;
  onRemove: () => void;
  locale: "fr" | "en";
}

const FIELD = "w-full border border-forest-dark/20 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white";
const LABEL = "block text-xs font-semibold text-forest-dark/55 uppercase tracking-wide mb-1";

export default function ProcessCard({ process, index, canRemove, onChange, onRemove, locale }: Props) {
  const set = <K extends keyof AdvancedProcess>(k: K, v: AdvancedProcess[K]) =>
    onChange({ ...process, [k]: v });

  const num = (k: keyof AdvancedProcess) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = parseFloat(e.target.value);
    if (!isNaN(n)) set(k, n as AdvancedProcess[typeof k]);
  };

  const isFr = locale === "fr";

  return (
    <div className="border border-forest-dark/15 rounded-xl p-4 bg-white/60 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-forest-dark/40 uppercase tracking-widest">
          {isFr ? `Processus ${index + 1}` : `Process ${index + 1}`}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-red-400 hover:text-red-600 transition-colors"
          >
            ✕ {isFr ? "Supprimer" : "Remove"}
          </button>
        )}
      </div>

      <div>
        <label className={LABEL}>{isFr ? "Nom du processus" : "Process name"}</label>
        <input
          type="text"
          value={process.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder={isFr ? "ex. Saisie de factures" : "e.g. Invoice entry"}
          className={FIELD}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={LABEL}>{isFr ? "Collaborateurs" : "Employees"}</label>
          <input type="number" min={1} max={10000} step={1} value={process.employeeCount} onChange={num("employeeCount")} className={FIELD} />
        </div>
        <div>
          <label className={LABEL}>{isFr ? "Heures / jour" : "Hours / day"}</label>
          <input type="number" min={0.1} max={24} step={0.5} value={process.dailyProcessHours} onChange={num("dailyProcessHours")} className={FIELD} />
        </div>
        <div>
          <label className={LABEL}>{isFr ? "Coût horaire chargé" : "Loaded hourly cost"}</label>
          <input type="number" min={1} max={10000} step={1} value={process.loadedHourlyCost} onChange={num("loadedHourlyCost")} className={FIELD} />
        </div>
        <div>
          <label className={LABEL}>{isFr ? "Jours travaillés / an" : "Working days / yr"}</label>
          <input type="number" min={50} max={365} step={1} value={process.workingDaysPerYear} onChange={num("workingDaysPerYear")} className={FIELD} />
        </div>
      </div>

      <div className="pt-1">
        <label className={LABEL}>
          {isFr ? "Part automatisable (%)" : "Automatable (%)"}
          {" — "}
          <span className="text-forest font-bold">{process.automatablePercent}%</span>
        </label>
        <input
          type="range" min={1} max={100} step={1}
          value={process.automatablePercent}
          onChange={(e) => set("automatablePercent", parseInt(e.target.value))}
          className="w-full accent-forest"
        />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className={LABEL}>{isFr ? "Adoption (%)" : "Adoption (%)"}</label>
          <input type="number" min={10} max={100} step={5} value={process.adoptionRate} onChange={num("adoptionRate")} className={FIELD} />
        </div>
        <div>
          <label className={LABEL}>{isFr ? "Supervision (%)" : "Supervision (%)"}</label>
          <input type="number" min={0} max={50} step={5} value={process.supervisionRate} onChange={num("supervisionRate")} className={FIELD} />
        </div>
        <div>
          <label className={LABEL}>{isFr ? "Démarrage (mois)" : "Go-live (month)"}</label>
          <input type="number" min={1} max={24} step={1} value={process.deploymentMonth} onChange={num("deploymentMonth")} className={FIELD} />
        </div>
      </div>
    </div>
  );
}
