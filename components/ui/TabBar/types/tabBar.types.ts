export interface Tab {
  icon: React.ComponentType<any>;
  label: string;
  route: string;
  root?: boolean | false;
}
