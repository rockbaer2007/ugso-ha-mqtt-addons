type StudioData = Record<string, unknown>;
type StudioCallback<T> = (value: T) => void | Promise<void>;
type StudioTimerCallback = () => void | Promise<void>;
type StudioDate = Date | string | number;
type StudioSun = 'sunrise' | 'sunset';
type StudioAstro = StudioSun | 'dawn' | 'dusk' | 'solarNoon' | 'nadir';
type StudioSnapshot = {state: string; attributes: StudioData; last_updated?: string; last_changed?: string};
type StudioStateChange = {type: 'state'; entity: string; previous: StudioSnapshot | null; current: StudioSnapshot | null};
type StudioSchedule =
  | {trigger: 'time'; at: string | string[]; weekday?: string[]}
  | {trigger: 'time_pattern'; hours: string | number; minutes: string | number; seconds: string | number}
  | {trigger: 'iobroker'; schedule: unknown};
type StudioScheduleEvent = {type: 'schedule'; index: number | string; time: string; weekday: string} | undefined;
type StudioHistoryPoint = {ts: number; val: string | number};
type StudioWaitResult = {ok: boolean; reason: 'success' | 'timeout' | 'action_error' | 'disconnected'; error?: string};
type StudioDataPointOptions = {name:string;unit?:string;persist?:boolean} &
  ({type:'number';initial:number}|{type:'string';initial:string}|{type:'boolean';initial:boolean});
type StudioNotificationResult = {reason:'response'|'timeout'|'error'|'disconnected';action?:string;error?:string};
type StudioCalendarEvent = {summary:string;start:string;end:string;allDay:boolean;description:string;location:string};

declare const ha: {
  /** Project-local scalar variable; define before use. Persistent by default, stored independently of HA states. */
  defineVariable(key: string, initial: number | string | boolean | null, persist?: boolean): Promise<number | string | boolean | null>;
  setVariable(key: string, value: number | string | boolean | null): Promise<number | string | boolean | null>;
  getVariable(key: string): number | string | boolean | null;
  log(message: string): void;
  /** Own keys and array indices only. Missing paths use fallback; null, false, 0 and empty text remain unchanged. */
  jsonPath(value: unknown, path: string, fallback?: unknown): unknown;
  /** Named placeholders; missing names retained, null/undefined empty; {{ and }} escape braces. */
  templateText(template: string, values?: Record<string, string | number | boolean | null | undefined>): string;
  /** Current READ-permitted entities, sorted and unique; at most 100. Direct entity labels only. */
  entitiesBy(kind: 'area' | 'device' | 'label', target: string, domain?: string): Promise<string[]>;
  /** Kelvin to Mired or Mired to Kelvin: 1000000 / value. */
  temperatureConvert(value: number): number;
  /** Rounded Kelvin within inclusive integer bounds. No physical action. */
  temperatureClamp(value: number, min: number, max: number): number;
  /** Last N valid samples, not time-weighted. Invalid values return null without adding a sample. */
  movingAverage(name: string, value: unknown, samples?: number): number | null;
  /** First sample 0; a falling counter uses zero/current/signed. Invalid samples return null. */
  counterDelta(name: string, value: unknown, resetMode?: 'zero' | 'current' | 'signed'): number | null;
  /** Integrates W over elapsed ms to kWh. Initial 0; invalid samples break the interval. */
  energyFromPower(name: string, watts: unknown, options?: {method?: 'left' | 'trapezoid'; maxGapMs?: number; positiveOnly?: boolean}, timestamp?: number): number | null;
  /** Resets all calculation kinds with this name; project-local and in-memory only. */
  resetCalculation(name: string): boolean;
  /** Exact state text; 1..100 entities. Any missing/unknown/unavailable entity returns false in every mode. Requires READ. */
  entitiesMatch(entities: string[], state: string, mode?: 'all' | 'any' | 'none'): boolean;
  /** Validated HA action whose failure can be caught by an entity sequence. */
  callEntityAction(action: string, entity: string, data?: Record<string, unknown>): Promise<void>;
  /** Sequential snapshot, unique IDs, 1-based index. Pause only between entries. Disconnect aborts. */
  forEachEntity(entities: string[], callback: (entity: string, index: number) => void | Promise<void>, options?: {pauseMs?: number; errorMode?: 'stop' | 'continue'; onError?: (error: string, entity: string, index: number) => void | Promise<void>}): Promise<{processed: number; failed: number}>;
  readState(entity: string): string;
  readAttribute(entity: string, name: string): unknown;
  stateSnapshot(entity: string): string;
  getState(entity: string): {val: string | boolean} | null;
  setState(entity: string, value: boolean): Promise<void>;
  setNumber(entity: string, value: number): Promise<void>;
  /** Sets an existing sensor state; retains attributes. Requires WRITE permission. */
  setSensorState(entity: string, value: string | number): Promise<string>;
  setText(entity: string, value: string): Promise<void>;
  callAction(action: string, entity: string, data?: StudioData): Promise<void>;
  /** Raw on/off, or unknown for missing, unavailable and other states. */
  binaryStatus(entity: string): 'on' | 'off' | 'unknown';
  /** Requires WRITE for the action target and READ for the observed entity. No retry. */
  actionAndWait(action: string, entity: string, options: {entity?: string; state: string; timeoutMs: number; data?: StudioData}): Promise<StudioWaitResult>;
  /** Starts only on a subsequent transition into the requested state. Milliseconds, at most 24 hours. */
  onStateFor(entity: string, state: string, milliseconds: number, callback: StudioCallback<StudioStateChange>): () => void;
  onThreshold(entity: string, direction: 'above' | 'below', threshold: number, hysteresis: number, callback: StudioCallback<StudioStateChange>): () => void;
  /** Trailing edge: latest call after a quiet period. Names are project-local. */
  debounce(name: string, milliseconds: number, callback: StudioTimerCallback): boolean;
  /** Leading edge: ignore further calls until the interval expires and the callback has finished. */
  throttle(name: string, milliseconds: number, callback: StudioTimerCallback): boolean;
  cancelGate(name: string, kind?: 'debounce' | 'throttle'): boolean;
  onState(entity: string, callback: StudioCallback<StudioStateChange>): void;
  onAttribute(entity: string, name: string, callback: StudioCallback<StudioStateChange>): void;
  onEvent(name: string, callback: StudioCallback<unknown>): void;
  fireEvent(name: string, data?: StudioData): Promise<void>;
  notify(entity: string, message: string, title?: string): Promise<void>;
  /** Own project namespace; WRITE permission required. Restores saved values on definition. */
  defineDataPoint(key:string,options:StudioDataPointOptions):Promise<string>;
  setDataPoint(key:string,value:number|string|boolean):Promise<number|string|boolean>;
  getDataPoint(key:string):number|string|boolean;
  dataPointEntity(key:string):string;
  /** Companion service WRITE and mobile_app_notification_action EVENT required. 1–3 buttons. */
  notifyWithActions(service:string,options:{title?:string;message:string;buttons:{key:string;title:string}[];timeoutMs?:number}):Promise<StudioNotificationResult>;
  /** Read-only calendar query; explicit timezone for strings, or epoch milliseconds. */
  calendarEvents(entity:string,start:StudioDate,end:StudioDate,titleContains?:string):Promise<StudioCalendarEvent[]>;
  publishMqtt(topic: string, message: string, retain?: boolean): Promise<void>;
  history(entity: string, start: number | Date, end: number | Date, mode: string, step: number, count: number,
    callback: StudioCallback<StudioHistoryPoint[]>): void;
  schedule(pattern: StudioSchedule, callback: StudioCallback<StudioScheduleEvent>): void;
  namedSchedule(name: string, cron: string, callback: StudioCallback<StudioScheduleEvent>): void;
  stopSchedule(name: string): void;
  onSun(event: StudioSun, callback: StudioCallback<StudioScheduleEvent>, offset?: number): void;
  scheduleFromDateTime(entity: string, callback: StudioCallback<StudioScheduleEvent>): void;
  timeout(name: string, delay: number, callback: StudioTimerCallback): void;
  interval(name: string, delay: number, callback: StudioTimerCallback): void;
  pause(delay: number): Promise<void>;
  cancelTimer(name: string, repeat?: boolean): boolean;
  timerReference(name: string, repeat: boolean): string | null;
  currentTime(format: 'date'): Date;
  currentTime(format: 'unix'): number;
  currentTime(format: string): Date | string | number;
  formatDate(input: StudioDate, pattern: string, locale?: string): string;
  convertDate(input: StudioDate, unit: string, format: 'date'): Date;
  convertDate(input: StudioDate, unit: string, format: string): Date | string | number;
  formatDuration(milliseconds: number, format: string): string;
  calendarBoundary(type: string): number;
  astroTime(event: StudioAstro, offset: number): Date;
  compareTime(op: string, start: StudioDate, end?: StudioDate | null, at?: StudioDate | null): boolean;
  shiftTime(base: Date, amount: number, unit: string): Date;
  shiftTime(base: number, amount: number, unit: string): number;
};
declare const getState: typeof ha.getState;
declare const setState: typeof ha.setState;
declare function log(value: unknown): void;
