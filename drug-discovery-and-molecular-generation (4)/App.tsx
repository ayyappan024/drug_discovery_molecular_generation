
import React, { useState, useCallback } from 'react';
import { AnalysisResult, SynthesisResult } from './types';
import { analyzeSmiles, generateNewSmiles, predictSynthesis } from './services/geminiService';
import ResultsDisplay from './components/ResultsDisplay';
import MoleculeViewer from './components/MoleculeViewer';
import SynthesisDisplay from './components/SynthesisDisplay';

const LoaderIcon: React.FC = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

interface MoleculeGeneratorProps {
    onGenerate: (prompt: string) => Promise<void>;
    isGenerating: boolean;
}

const MoleculeGenerator: React.FC<MoleculeGeneratorProps> = ({ onGenerate, isGenerating }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!prompt.trim() || isGenerating) return;
        onGenerate(prompt);
    };

    return (
        <div className="mt-8 bg-brand-surface rounded-lg shadow-lg p-6 animate-fade-in">
            <h3 className="text-xl font-semibold text-brand-accent mb-4 border-b border-slate-600 pb-2">
                Generate New Molecule
            </h3>
            <p className="text-brand-subtle mb-4 text-sm">
                Describe a modification to the current molecule. For example, "add a fluorine atom" or "make it more soluble".
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your desired modification..."
                    className="flex-grow bg-brand-bg border-2 border-slate-600 focus:border-brand-secondary focus:ring-brand-secondary rounded-md px-4 py-3 text-base font-mono placeholder-slate-500 transition duration-200 resize-none"
                    rows={3}
                    disabled={isGenerating}
                    aria-label="Molecule modification prompt"
                />
                <button
                    type="submit"
                    disabled={isGenerating || !prompt.trim()}
                    className="inline-flex items-center justify-center bg-brand-secondary hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-md transition duration-200 disabled:bg-slate-500 disabled:cursor-not-allowed self-end"
                >
                    {isGenerating ? <LoaderIcon /> : 'Generate'}
                </button>
            </form>
        </div>
    );
};


const App: React.FC = () => {
  const [smilesInput, setSmilesInput] = useState<string>('c1ccccc1');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [synthesisResult, setSynthesisResult] = useState<SynthesisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(async (smilesToAnalyze: string) => {
    if (!smilesToAnalyze.trim()) {
      setError("SMILES string cannot be empty.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSynthesisResult(null); // Reset synthesis on new analysis

    const result = await analyzeSmiles(smilesToAnalyze);
    
    if (result.error) {
        setError(result.error);
        setAnalysisResult(result);
    } else {
        setAnalysisResult(result);
    }
    
    setIsLoading(false);
  }, []);

  const handlePredictSynthesis = useCallback(async () => {
    if (!analysisResult || analysisResult.error || isSynthesizing) return;
    
    setIsSynthesizing(true);
    const result = await predictSynthesis(analysisResult.SMILES_String);
    setSynthesisResult(result);
    setIsSynthesizing(false);
  }, [analysisResult, isSynthesizing]);

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runAnalysis(smilesInput);
  }, [smilesInput, runAnalysis]);

  const handleGenerate = useCallback(async (prompt: string) => {
    if (!analysisResult || analysisResult.error || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
        const newSmiles = await generateNewSmiles(analysisResult.SMILES_String, prompt);
        setSmilesInput(newSmiles);
        await runAnalysis(newSmiles);
    } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate new molecule.");
    } finally {
        setIsGenerating(false);
    }
  }, [analysisResult, runAnalysis, isGenerating]);


  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 000-18h.01a9 9 0 000 18H12z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464A5 5 0 0112 11.536 5 5 0 018.464 8.464" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m8.66-13.66l-.707.707M4.043 19.957l-.707.707M21 12h-1M4 12H3m13.66 8.66l-.707-.707M4.043 4.043l-.707-.707" />
                </svg>
                <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-brand-primary to-brand-accent text-transparent bg-clip-text">
                  Cheminformatics & AI Synthesis
                </h1>
            </div>
          <p className="text-brand-subtle">
            Enter a SMILES string to get an AI-powered molecular analysis and synthetic route prediction.
          </p>
        </header>

        <main>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={smilesInput}
              onChange={(e) => setSmilesInput(e.target.value)}
              placeholder="e.g., CCO for Ethanol"
              className="flex-grow bg-brand-surface border-2 border-slate-600 focus:border-brand-primary focus:ring-brand-primary rounded-md px-4 py-3 text-lg font-mono placeholder-slate-500 transition duration-200"
              disabled={isLoading || isGenerating || isSynthesizing}
            />
            <button
              type="submit"
              disabled={isLoading || isGenerating || isSynthesizing}
              className="inline-flex items-center justify-center bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-6 rounded-md transition duration-200 disabled:bg-slate-500 disabled:cursor-not-allowed"
            >
              {isLoading ? <LoaderIcon /> : 'Analyze Molecule'}
            </button>
          </form>

          {error && !analysisResult?.error && (
            <div className="mt-4 text-center bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg max-w-4xl mx-auto">
                {error}
            </div>
          )}

          <div className="mt-8">
            {isLoading && !analysisResult && (
                 <div className="text-center p-8">
                    <div className="flex justify-center items-center gap-3 text-lg text-brand-subtle">
                        <LoaderIcon/>
                        <span>Analyzing molecule... This may take a moment.</span>
                    </div>
                </div>
            )}
            {analysisResult && (
              <>
                {analysisResult.error ? (
                  <div className="max-w-4xl mx-auto">
                    <ResultsDisplay result={analysisResult} />
                  </div>
                ) : (
                  <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      <div className="lg:col-span-2 bg-brand-surface rounded-lg shadow-lg p-4 flex flex-col">
                        <h3 className="text-lg font-semibold text-brand-accent mb-4 border-b border-slate-600 pb-2 flex justify-between items-center">
                          <span>3D Molecular Structure</span>
                          <button 
                            onClick={handlePredictSynthesis}
                            disabled={isSynthesizing}
                            className="text-xs bg-brand-accent/10 hover:bg-brand-accent/20 text-brand-accent border border-brand-accent/30 px-3 py-1 rounded transition flex items-center gap-2"
                          >
                            {isSynthesizing ? <LoaderIcon /> : 'Predict Synthesis'}
                          </button>
                        </h3>
                        <div className="flex-grow min-h-[300px] sm:min-h-[400px]">
                          <MoleculeViewer smiles={analysisResult.SMILES_String} className="w-full h-full" />
                        </div>
                      </div>
                      <div className="lg:col-span-3">
                        <ResultsDisplay result={analysisResult} />
                        <MoleculeGenerator 
                          onGenerate={handleGenerate}
                          isGenerating={isGenerating}
                        />
                      </div>
                    </div>

                    {isSynthesizing && !synthesisResult && (
                      <div className="bg-brand-surface p-12 rounded-xl text-center flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-brand-accent font-semibold text-xl">AI is planning a synthetic route...</p>
                        <p className="text-brand-subtle text-sm">Evaluating precursors, reaction conditions, and yields.</p>
                      </div>
                    )}

                    {synthesisResult && (
                      <SynthesisDisplay synthesis={synthesisResult} />
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
        
        <footer className="text-center mt-12 text-sm text-slate-500">
            <p>Powered by Google's Gemini API. Chemical analysis and synthetic predictions are for informational purposes only.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
