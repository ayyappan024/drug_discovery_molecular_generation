
import React from 'react';
import { SynthesisResult, SynthesisStep } from '../types';

interface SynthesisDisplayProps {
  synthesis: SynthesisResult;
}

const StepCard: React.FC<{ step: SynthesisStep }> = ({ step }) => (
  <div className="relative pl-8 pb-8 border-l border-brand-accent last:border-0">
    <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-brand-accent shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>
    <div className="bg-brand-surface border border-slate-700 p-5 rounded-lg hover:border-brand-accent transition-colors">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-brand-accent font-bold text-lg">Step {step.step_number}: {step.reaction_name}</h4>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <div>
          <p className="text-xs font-semibold text-brand-subtle uppercase tracking-wider mb-1">Reactants</p>
          <ul className="list-disc list-inside text-sm text-brand-text">
            {step.reactants.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold text-brand-subtle uppercase tracking-wider mb-1">Reagents & Solvents</p>
          <ul className="list-disc list-inside text-sm text-brand-text">
            {step.reagents_and_solvents.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700">
        <p className="text-xs font-semibold text-brand-subtle uppercase tracking-wider mb-1">Conditions</p>
        <p className="text-sm text-brand-text bg-brand-bg/50 p-2 rounded">{step.conditions}</p>
      </div>

      <div className="mt-3">
        <p className="text-xs font-semibold text-brand-subtle uppercase tracking-wider mb-1">Transformation Goal</p>
        <p className="text-sm text-brand-text italic">"{step.expected_product_description}"</p>
      </div>

      <div className="mt-3 text-xs text-brand-subtle leading-relaxed">
        <strong>Rationale:</strong> {step.rationale}
      </div>
    </div>
  </div>
);

const SynthesisDisplay: React.FC<SynthesisDisplayProps> = ({ synthesis }) => {
  if (synthesis.error) {
    return (
      <div className="bg-red-900/20 border border-red-900/50 p-6 rounded-lg text-center text-red-300">
        <p>{synthesis.error}</p>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-brand-surface/30 p-6 rounded-xl border border-slate-700 animate-fade-in">
      <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a2 2 0 00-1.96 1.414l-.727 2.903a2 2 0 01-3.568.847l-1.031-2.063a2 2 0 00-1.555-1.038l-2.852-.57a2 2 0 01-1.447-2.498l.583-2.331a2 2 0 00-.431-2.058l-1.838-1.838a2 2 0 011.414-3.414h2.903a2 2 0 001.414-.586l1.838-1.838a2 2 0 013.414 1.414v2.903a2 2 0 00.586 1.414l1.838 1.838a2 2 0 01-1.414 3.414h-2.903a2 2 0 00-1.414.586l-1.838 1.838a2 2 0 01-3.414-1.414v-2.903a2 2 0 00-.586-1.414L3.572 8.572a2 2 0 011.414-3.414h2.903a2 2 0 001.414-.586l1.838-1.838a2 2 0 013.414 1.414v2.903a2 2 0 00.586 1.414l1.838 1.838a2 2 0 01-1.414 3.414h-2.903a2 2 0 00-1.414.586l-1.838 1.838z" />
          </svg>
          AI-Proposed Synthetic Route
        </h2>
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-[10px] text-brand-subtle uppercase">Difficulty Score</p>
            <p className={`font-bold text-lg ${synthesis.difficulty_score > 7 ? 'text-red-400' : 'text-green-400'}`}>
              {synthesis.difficulty_score}/10
            </p>
          </div>
          {synthesis.estimated_overall_yield && (
            <div className="text-right border-l border-slate-700 pl-4">
              <p className="text-[10px] text-brand-subtle uppercase">Est. Yield</p>
              <p className="font-bold text-lg text-brand-accent">{synthesis.estimated_overall_yield}</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {synthesis.steps.map((step) => (
          <StepCard key={step.step_number} step={step} />
        ))}
      </div>
      
      <div className="mt-6 text-center text-xs text-brand-subtle">
        <p>Disclaimer: Synthetic routes are AI-generated and must be validated by qualified laboratory personnel.</p>
      </div>
    </div>
  );
};

export default SynthesisDisplay;
