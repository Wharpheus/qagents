import React from 'react';

interface DeployButtonProps {
  onDeploy: () => void;
  isDeploying: boolean;
}

export const DeployButton: React.FC<DeployButtonProps> = ({ onDeploy, isDeploying }) => {
  return (
    <button
      onClick={onDeploy}
      disabled={isDeploying}
      className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
    >
      {isDeploying ? 'Deploying...' : 'Deploy Contract'}
    </button>
  );
};