import React, { useEffect, useRef, useState } from 'react';

// Make TypeScript aware of the 3Dmol global object, which is loaded from a script tag in index.html
declare global {
  interface Window {
    $3Dmol: any;
  }
}

interface MoleculeViewerProps {
  smiles: string;
  className?: string;
}

const MoleculeViewer: React.FC<MoleculeViewerProps> = ({ smiles, className }) => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const glviewer = useRef<any>(null); // To hold the viewer instance across re-renders
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  useEffect(() => {
    let isMounted = true;
    const viewerElement = viewerRef.current;

    if (viewerElement && window.$3Dmol) {
      if (!glviewer.current) {
        glviewer.current = window.$3Dmol.createViewer(viewerElement, {
          backgroundColor: '#1e293b', // Match brand-surface color
          antialias: true,
        });
      }

      const fetchAndRenderMolecule = async () => {
        // Clear previous model but keep the viewer instance
        glviewer.current.clear();
        
        try {
          let sdfData;
          if (viewMode === '3d') {
            const url3d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smiles)}/SDF?record_type=3d`;
            const response3d = await fetch(url3d);
            
            if (!isMounted) return;

            if (response3d.ok) {
              sdfData = await response3d.text();
            } else {
              // If 3D fails, automatically fall back to 2D for this attempt
              const url2d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smiles)}/SDF?record_type=2d`;
              const response2d = await fetch(url2d);
              if (!isMounted || !response2d.ok) throw new Error('Failed to fetch 3D or 2D model from PubChem.');
              sdfData = await response2d.text();
            }
          } else { // viewMode is '2d'
            const url2d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(smiles)}/SDF?record_type=2d`;
            const response2d = await fetch(url2d);
            if (!isMounted || !response2d.ok) throw new Error('Failed to fetch 2D model from PubChem.');
            sdfData = await response2d.text();
          }

          if (!isMounted) return;
          
          glviewer.current.addModel(sdfData, 'sdf');
          glviewer.current.setStyle({}, { stick: {} });
          glviewer.current.zoomTo();
          glviewer.current.render();
          
        } catch (error) {
          console.error("Error rendering molecule:", error);
          if (viewerElement && isMounted) {
            // Display error message inside the viewer div if something goes wrong
             glviewer.current.addLabel("Could not load model.", {
                infront: true,
                fontSize: 14,
                fontColor: "#94a3b8",
                position: { x: 0, y: 0, z: 0 },
             });
             glviewer.current.render();
          }
        }
      };

      fetchAndRenderMolecule();
    }
    
    return () => {
      isMounted = false;
    };
  }, [smiles, viewMode]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={viewerRef} className={className} style={{ width: '100%', height: '100%' }}></div>
      <div className="absolute top-2 right-2 z-10 flex gap-1 bg-brand-bg/70 backdrop-blur-sm p-1 rounded-md border border-slate-600">
        <button 
          onClick={() => setViewMode('3d')} 
          aria-pressed={viewMode === '3d'}
          className={`px-3 py-1 text-xs rounded-md transition ${viewMode === '3d' ? 'bg-brand-primary text-white shadow-md' : 'hover:bg-slate-700 text-brand-subtle'}`}
        >
          3D
        </button>
        <button 
          onClick={() => setViewMode('2d')} 
          aria-pressed={viewMode === '2d'}
          className={`px-3 py-1 text-xs rounded-md transition ${viewMode === '2d' ? 'bg-brand-primary text-white shadow-md' : 'hover:bg-slate-700 text-brand-subtle'}`}
        >
          2D
        </button>
      </div>
    </div>
  );
};

export default MoleculeViewer;
