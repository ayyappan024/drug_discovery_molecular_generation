
export interface ToxicityAssessment {
  Lipinski_Compliance: 'Compliant' | 'Violates' | 'N/A';
  Rule_Violations_Count: number;
  Rule_Violations_Details: string;
}

export interface AnalysisResult {
  Molecule_Name_or_ID: string;
  SMILES_String: string;
  Molecular_Formula: string;
  Molecular_Weight_g_mol: number;
  LogP_Octanol_Water: number;
  Hydrogen_Bond_Donors: number;
  Hydrogen_Bond_Acceptors: number;
  Rotatable_Bond_Count: number;
  Toxicity_Assessment: ToxicityAssessment;
  error?: string;
}

export interface SynthesisStep {
  step_number: number;
  reaction_name: string;
  reactants: string[];
  reagents_and_solvents: string[];
  conditions: string;
  expected_product_description: string;
  rationale: string;
}

export interface SynthesisResult {
  target_molecule: string;
  steps: SynthesisStep[];
  estimated_overall_yield?: string;
  difficulty_score: number; // 1-10
  error?: string;
}
