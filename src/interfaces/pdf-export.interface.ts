export interface IPdfExportOptions {
	preview?: boolean;
	filename?: string;
	orientation?: 'portrait' | 'landscape';
	format?: string;
	compress?: boolean;
}


export interface IProject {
  id: number;
  name: string;
  description: string;
  items: any[];
  startDate: string;
  endDate: string;
}