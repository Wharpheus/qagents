import React from 'react';

interface FlowomaticStatusProps {
  balance: number;
  isConnected: boolean;
}

export const FlowomaticStatus: React.FC<FlowomaticStatusProps> = ({ balance, isConnected }) => {
  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Flowomatic Status</h3>
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
      </div>
      <div className="mt-2">
        <span className="text-sm text-gray-600">Balance: {balance} FLOW</span>
      </div>
    </div>
  );
};