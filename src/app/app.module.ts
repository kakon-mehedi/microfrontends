// app.module.ts
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AppComponent } from './app.component';
import { PdfExportService } from '../services/pdf-export.service';
import { ProjectReportComponent } from '../components/app-project-report/project-report.component';
import { AppUsageComponent } from '../components/app-usage/usage.component';

@NgModule({
  declarations: [AppComponent, ProjectReportComponent, AppUsageComponent],
  imports: [BrowserModule, CommonModule],
  providers: [], // PdfExportService is providedIn: 'root', so no need here
  bootstrap: [AppComponent],
})
export class AppModule {}


// ============================================
// 5. ADVANCED USAGE EXAMPLES
// ============================================

/*
// Example 1: Export with landscape orientation
await this.pdfService.exportPdf(
  ProjectReportComponent,
  {
    preview: false,
    filename: 'landscape-report.pdf',
    orientation: 'landscape',
    format: 'a4'
  },
  { projects: this.projects }
);

// Example 2: Export with custom page format
await this.pdfService.exportPdf(
  ProjectReportComponent,
  {
    preview: true,
    filename: 'letter-report.pdf',
    orientation: 'portrait',
    format: 'letter'
  },
  { projects: this.projects }
);

// Example 3: Export specific projects
const selectedProjects = this.projects.filter(p => p.id <= 5);
await this.pdfService.exportPdf(
  ProjectReportComponent,
  {
    preview: false,
    filename: 'selected-projects.pdf'
  },
  { projects: selectedProjects }
);

// Example 4: Export with page breaks using CSS classes
// In your component template, use:
// <div class="page-break-before">Content starts on new page</div>
// <div class="page-break-after">New page after this</div>
// <div class="page-break">Alternative way to break page</div>
*/
