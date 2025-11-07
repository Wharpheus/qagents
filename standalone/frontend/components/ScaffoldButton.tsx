import React from 'react';

interface ScaffoldButtonProps {
  onScaffold: () => void;
  isScaffolding: boolean;
}

export const ScaffoldButton: React.FC<ScaffoldButtonProps> = ({ onScaffold, isScaffolding }: ScaffoldButtonProps) => {
  return (
    <button
      onClick={onScaffold}
      disabled={isScaffolding}
      className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
    >
      {isScaffolding ? 'Scaffolding...' : 'Scaffold Agent'}
    </button>
  );
};