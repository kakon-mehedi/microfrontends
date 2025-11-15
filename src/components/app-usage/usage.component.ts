import { Component } from '@angular/core';
import { IProject } from '../../interfaces/pdf-export.interface';
import { PdfExportService } from '../../services/pdf-export.service';
import { ProjectReportComponent } from '../app-project-report/project-report.component';

@Component({
	selector: 'app-usage',
	templateUrl: './usage.component.html',
	styleUrls: ['./usage.component.scss'],
})
export class AppUsageComponent {
	projects: IProject[] = [];

	constructor(private pdfService: PdfExportService) {
		this.generateSampleData();
	}

	// Generate sample data
	generateSampleData() {
		this.projects = Array.from({ length: 30 }, (_, i) => ({
			id: i + 1,
			name: `Project ${i + 1}: ${this.getRandomProjectName()}`,
			description: `This is a detailed description of project ${
				i + 1
			}. ${this.getRandomDescription()}`,
			startDate: this.getRandomDate(),
			endDate: this.getRandomDate(),
			items: this.generateRandomItems(Math.floor(Math.random() * 10) + 5),
		}));
	}

	generateRandomItems(count: number): any[] {
		const statuses = ['Completed', 'Pending', 'Cancelled'];
		return Array.from({ length: count }, (_, j) => ({
			name: `Item ${j + 1}: ${this.getRandomItemName()}`,
			status: statuses[Math.floor(Math.random() * statuses.length)],
			value: Math.floor(Math.random() * 10000) + 1000,
		}));
	}

	getRandomProjectName(): string {
		const names = [
			'Website Redesign',
			'Mobile App Development',
			'Database Migration',
			'Cloud Infrastructure',
			'API Integration',
			'Security Audit',
			'Performance Optimization',
			'User Research',
			'Market Analysis',
		];
		return names[Math.floor(Math.random() * names.length)];
	}

	getRandomItemName(): string {
		const items = [
			'Frontend Development',
			'Backend Services',
			'Testing Phase',
			'Documentation',
			'Code Review',
			'Deployment',
			'Monitoring Setup',
			'User Training',
			'Quality Assurance',
			'Bug Fixes',
		];
		return items[Math.floor(Math.random() * items.length)];
	}

	getRandomDescription(): string {
		const descriptions = [
			'Focus on improving user experience and modern design principles.',
			'Implementation of scalable architecture and best practices.',
			'Ensuring data integrity and system reliability.',
			'Optimizing performance and reducing load times.',
			'Enhancing security measures and compliance standards.',
		];
		return descriptions[Math.floor(Math.random() * descriptions.length)];
	}

	getRandomDate(): string {
		const start = new Date(2024, 0, 1);
		const end = new Date(2025, 11, 31);
		const date = new Date(
			start.getTime() + Math.random() * (end.getTime() - start.getTime())
		);
		return date.toISOString().split('T')[0];
	}

	// Export all 30 projects with preview
	async exportWithPreview() {
		try {
			await this.pdfService.exportPdf(
				ProjectReportComponent,
				{
					preview: true,
					filename: 'all-projects-report.pdf',
					orientation: 'portrait',
					format: 'a4',
				},
				{ projects: this.projects }
			);
		} catch (error) {
			console.error('Export failed:', error);
			alert('Export failed. Please check console for details.');
		}
	}

	// Export all 30 projects without preview (direct download)
	async exportWithoutPreview() {
		try {
			await this.pdfService.exportPdf(
				ProjectReportComponent,
				{
					preview: false,
					filename: 'all-projects-report.pdf',
					orientation: 'portrait',
					format: 'a4',
					compress: true,
				},
				{ projects: this.projects }
			);
		} catch (error) {
			console.error('Export failed:', error);
			alert('Export failed. Please check console for details.');
		}
	}

	// Export single project
	async exportSingleProject() {
		try {
			await this.pdfService.exportPdf(
				ProjectReportComponent,
				{
					preview: false,
					filename: `project-${this.projects[0].id}-report.pdf`,
					orientation: 'portrait',
				},
				{ projects: [this.projects[0]] }
			);
		} catch (error) {
			console.error('Export failed:', error);
			alert('Export failed. Please check console for details.');
		}
	}

	// Export from HTML string (alternative method)
	async exportFromHtml() {
		const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #2196F3;">Custom HTML Export</h1>
        <p>This PDF was generated from a raw HTML string.</p>
        
        <div style="page-break-before: always;">
          <h2>Page 2</h2>
          <p>This content appears on the second page.</p>
        </div>

        <div style="page-break-before: always;">
          <h2>Page 3</h2>
          <p>This content appears on the third page.</p>
        </div>
      </div>
    `;

		try {
			await this.pdfService.exportPdfFromHtml(htmlContent, {
				preview: false,
				filename: 'custom-html-export.pdf',
			});
		} catch (error) {
			console.error('Export failed:', error);
			alert('Export failed. Please check console for details.');
		}
	}
}
