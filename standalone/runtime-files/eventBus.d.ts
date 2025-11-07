declare class EventBus {
  on(eventType: string, handler: (...args: any[]) => void): void;
  off(eventType: string, handler?: (...args: any[]) => void): void;
  emit(eventType: string, payload?: any): void;
  once(eventType: string, handler: (...args: any[]) => void): void;
}

declare const eventBus: EventBus;

export default eventBus;