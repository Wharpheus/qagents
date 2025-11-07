interface AuditButtonProps {
  onAudit: () => void;
  isAuditing: boolean;
}

export const AuditButton = ({ onAudit, isAuditing }: AuditButtonProps) => {
  return (
    <button
      onClick={onAudit}
      disabled={isAuditing}
      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
    >
      {isAuditing ? 'Auditing...' : 'Audit Contract'}
    </button>
  );
};