import React from 'react';
import { AnalysisResult, ToxicityAssessment } from '../types';

interface InfoCardProps {
  title: string;
  children: React.ReactNode;
  gridSpan?: string;
}

const InfoCard: React.FC<InfoCardProps> = ({ title, children, gridSpan = 'col-span-1' }) => (
  <div className={`bg-brand-surface rounded-lg shadow-lg p-6 ${gridSpan}`}>
    <h3 className="text-lg font-semibold text-brand-accent mb-4 border-b border-slate-600 pb-2">{title}</h3>
    {children}
  </div>
);

interface KeyValueProps {
  label: string;
  value: string | number;
}

const KeyValue: React.FC<KeyValueProps> = ({ label, value }) => (
  <div className="flex justify-between items-center py-2">
    <span className="text-brand-subtle">{label}</span>
    <span className="font-mono text-brand-text text-right break-all">{value}</span>
  </div>
);

const ToxicityCard: React.FC<{ assessment: ToxicityAssessment }> = ({ assessment }) => {
  const isCompliant = assessment.Lipinski_Compliance === 'Compliant';
  const complianceColor = isCompliant ? 'text-green-400' : 'text-red-400';
  const complianceBg = isCompliant ? 'bg-green-500/10' : 'bg-red-500/10';

  return (
    <InfoCard title="Toxicity Assessment (Lipinski's Rule of Five)" gridSpan="md:col-span-2">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-brand-subtle">Compliance Status</span>
          <span className={`font-bold px-3 py-1 rounded-full text-sm ${complianceColor} ${complianceBg}`}>
            {assessment.Lipinski_Compliance}
          </span>
        </div>
        <KeyValue label="Rule Violations Count" value={assessment.Rule_Violations_Count} />
        <div>
          <span className="text-brand-subtle">Violation Details</span>
          <p className="font-mono text-brand-text mt-1 p-3 bg-brand-bg rounded-md">
            {assessment.Rule_Violations_Details || 'None'}
          </p>
        </div>
      </div>
    </InfoCard>
  );
};

interface ResultsDisplayProps {
  result: AnalysisResult;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  if (result.error) {
    return (
      <div className="text-center bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg">
        <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
        <p className="font-mono">{result.error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <InfoCard title="General Properties" gridSpan="md:col-span-1">
        <div className="space-y-2">
          <KeyValue label="Molecule Name/ID" value={result.Molecule_Name_or_ID} />
          <KeyValue label="SMILES String" value={result.SMILES_String} />
          <KeyValue label="Molecular Formula" value={result.Molecular_Formula} />
          <KeyValue label="Molecular Weight" value={`${result.Molecular_Weight_g_mol} g/mol`} />
        </div>
      </InfoCard>

      <InfoCard title="Physicochemical Properties" gridSpan="md:col-span-1">
        <div className="space-y-2">
          <KeyValue label="LogP (Octanol/Water)" value={result.LogP_Octanol_Water} />
          <KeyValue label="H-Bond Donors" value={result.Hydrogen_Bond_Donors} />
          <KeyValue label="H-Bond Acceptors" value={result.Hydrogen_Bond_Acceptors} />
          <KeyValue label="Rotatable Bonds" value={result.Rotatable_Bond_Count} />
        </div>
      </InfoCard>

      <ToxicityCard assessment={result.Toxicity_Assessment} />
    </div>
  );
};

export default ResultsDisplay;