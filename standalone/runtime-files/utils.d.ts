declare const SmartPayloadBuilder: {
  success(message: string, data: any): { ok: boolean; message: string; data?: any; timestamp: string };
  error(message: string, details: any): { ok: boolean; message: string; error?: any; timestamp: string };
  warning(message: string, data: any): { ok: boolean; message: string; data?: any; warning: boolean; timestamp: string };
};

export default SmartPayloadBuilder;