import { Component, Input, OnInit } from '@angular/core';
import { IProject } from '../../interfaces/pdf-export.interface';

@Component({
	selector: 'app-project-report',
	templateUrl: './project-report.component.html',
	styleUrls: ['./project-report.component.scss'],
})
export class ProjectReportComponent implements OnInit {
	@Input() projects: IProject[] = [];
	currentDate = new Date();

	ngOnInit() {
		// Component initialization
	}

	calculateTotal(items: any[]): number {
		return items.reduce((sum, item) => sum + (item.value || 0), 0);
	}
}
