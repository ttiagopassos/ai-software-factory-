export type AnalyticsProps = Record<string, string | number>;

export type AnalyticsEvent = {
  name: string;
  props: AnalyticsProps;
};

export class AnalyticsLog {
  readonly events: AnalyticsEvent[] = [];

  track(name: string, props: AnalyticsProps): void {
    this.events.push({ name, props });
  }

  count(name: string): number {
    return this.events.filter((event) => event.name === name).length;
  }
}
