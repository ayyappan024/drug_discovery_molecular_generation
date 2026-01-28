
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SynthesisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    Molecule_Name_or_ID: { 
      type: Type.STRING,
      description: "A simple, descriptive name or the SMILES string if a common name is unknown."
    },
    SMILES_String: { 
      type: Type.STRING,
      description: "The canonical SMILES string provided by the user."
    },
    Molecular_Formula: { 
      type: Type.STRING,
      description: "The elemental composition (e.g., C6H6O)."
    },
    Molecular_Weight_g_mol: { 
      type: Type.NUMBER,
      description: "The calculated molecular weight in g/mol."
    },
    LogP_Octanol_Water: { 
      type: Type.NUMBER,
      description: "The predicted LogP value (measure of lipophilicity)."
    },
    Hydrogen_Bond_Donors: { 
      type: Type.INTEGER,
      description: "The count of Hydrogen Bond Donors (NH and OH)."
    },
    Hydrogen_Bond_Acceptors: { 
      type: Type.INTEGER,
      description: "The count of Hydrogen Bond Acceptors (N and O atoms)."
    },
    Rotatable_Bond_Count: { 
      type: Type.INTEGER,
      description: "The count of rotatable bonds."
    },
    Toxicity_Assessment: {
      type: Type.OBJECT,
      properties: {
        Lipinski_Compliance: { 
          type: Type.STRING,
          description: "State 'Compliant' or 'Violates' based on the Rule of Five."
        },
        Rule_Violations_Count: { 
          type: Type.INTEGER,
          description: "The number of Lipinski's Rule of Five violations."
        },
        Rule_Violations_Details: { 
          type: Type.STRING,
          description: "List the specific rule(s) violated, or 'None' if compliant."
        },
      },
      required: ["Lipinski_Compliance", "Rule_Violations_Count", "Rule_Violations_Details"]
    },
    error: {
      type: Type.STRING,
      description: "An error message ONLY if the SMILES string is invalid or cannot be processed. Otherwise this field should be omitted.",
      nullable: true
    }
  },
};

const synthesisSchema = {
  type: Type.OBJECT,
  properties: {
    target_molecule: { type: Type.STRING },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step_number: { type: Type.INTEGER },
          reaction_name: { type: Type.STRING },
          reactants: { type: Type.ARRAY, items: { type: Type.STRING } },
          reagents_and_solvents: { type: Type.ARRAY, items: { type: Type.STRING } },
          conditions: { type: Type.STRING },
          expected_product_description: { type: Type.STRING },
          rationale: { type: Type.STRING }
        },
        required: ["step_number", "reaction_name", "reactants", "reagents_and_solvents", "conditions", "expected_product_description", "rationale"]
      }
    },
    estimated_overall_yield: { type: Type.STRING },
    difficulty_score: { type: Type.INTEGER, description: "Scale of 1-10, where 10 is very difficult." },
    error: { type: Type.STRING, nullable: true }
  },
  required: ["target_molecule", "steps", "difficulty_score"]
};

export const analyzeSmiles = async (smiles: string): Promise<AnalysisResult> => {
  const systemInstruction = `You are an expert Cheminformatics Assistant. Your primary function is to analyze a single, provided SMILES string and return a concise, structured analysis of the molecule's properties in JSON format. Your analysis must be strictly based on the provided SMILES string. Rely solely on your knowledge of chemistry. If the SMILES string is invalid, return the JSON with an 'error' message.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this SMILES string: ${smiles}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    return JSON.parse(response.text.trim()) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing SMILES:", error);
    return { error: "Failed to analyze molecule.", SMILES_String: smiles } as any;
  }
};

export const predictSynthesis = async (smiles: string): Promise<SynthesisResult> => {
  const systemInstruction = `You are an expert medicinal chemist and synthetic organic chemist. Propose a plausible retrosynthetic and forward synthetic route for the provided molecule (SMILES). Break down the synthesis into discrete steps. For each step, provide common precursors (reactants), reagents, solvents, and typical reaction conditions (temperature, time). Be specific with chemical names. Output in structured JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Predict a synthetic route for this molecule: ${smiles}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: synthesisSchema,
        thinkingConfig: { thinkingBudget: 4000 }
      },
    });

    return JSON.parse(response.text.trim()) as SynthesisResult;
  } catch (error) {
    console.error("Error predicting synthesis:", error);
    return { 
      target_molecule: smiles, 
      steps: [], 
      difficulty_score: 0, 
      error: "Could not generate a synthetic route for this molecule." 
    };
  }
};

export const generateNewSmiles = async (originalSmiles: string, modificationPrompt: string): Promise<string> => {
  const systemInstruction = `You are an expert medicinal chemist. Your task is to modify a given molecule's SMILES string based on a user's request. You must ONLY return the new, valid SMILES string and nothing else.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Original SMILES: ${originalSmiles}\nModification request: ${modificationPrompt}`,
      config: { systemInstruction },
    });

    const newSmiles = response.text.trim();
    if (/\s/.test(newSmiles)) throw new Error("Invalid SMILES format received.");
    return newSmiles;
  } catch (error) {
    throw new Error("Failed to modify molecule.");
  }
};
