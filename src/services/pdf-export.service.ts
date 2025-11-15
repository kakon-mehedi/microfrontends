import {
	Injectable,
	ComponentFactoryResolver,
	Injector,
	ApplicationRef,
	EmbeddedViewRef,
	ComponentRef,
} from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { IPdfExportOptions } from '../interfaces/pdf-export.interface';

@Injectable({
	providedIn: 'root',
})
export class PdfExportService {
	private previewWindow: Window | null = null;

	constructor(
		private componentFactoryResolver: ComponentFactoryResolver,
		private injector: Injector,
		private appRef: ApplicationRef
	) {}

	/**
	 * Main export method
	 * @param component - Angular component to render
	 * @param options - Export options
	 * @param data - Data to pass to the component
	 */
	async exportPdf(
		component: any,
		options: IPdfExportOptions = {},
		data: any
	): Promise<void> {
		const {
			preview = false,
			filename = 'document.pdf',
			orientation = 'portrait',
			format = 'a4',
			compress = true,
		} = options;

		try {
			// Create component dynamically
			const componentRef = this.createComponent(component, data);
			const domElement = this.getDomElement(componentRef);

			// Append to body temporarily (hidden)
			document.body.appendChild(domElement);
			domElement.style.position = 'absolute';
			domElement.style.left = '-9999px';
			domElement.style.top = '0';

			// Wait for rendering
			await this.waitForRender();

			if (preview) {
				// Show preview in new window
				await this.showPreview(domElement, filename);
			} else {
				// Generate and download PDF
				await this.generatePdf(
					domElement,
					filename,
					orientation,
					format,
					compress
				);
			}

			// Cleanup
			document.body.removeChild(domElement);
			this.appRef.detachView(componentRef.hostView);
			componentRef.destroy();
		} catch (error) {
			console.error('PDF Export Error:', error);
			throw error;
		}
	}

	/**
	 * Export with HTML content directly
	 */
	async exportPdfFromHtml(
		htmlContent: string,
		options: IPdfExportOptions = {}
	): Promise<void> {
		const {
			preview = false,
			filename = 'document.pdf',
			orientation = 'portrait',
			format = 'a4',
			compress = true,
		} = options;

		try {
			const container = document.createElement('div');
			container.innerHTML = htmlContent;
			container.style.position = 'absolute';
			container.style.left = '-9999px';
			container.style.top = '0';
			document.body.appendChild(container);

			await this.waitForRender();

			if (preview) {
				await this.showPreview(container, filename);
			} else {
				await this.generatePdf(
					container,
					filename,
					orientation,
					format,
					compress
				);
			}

			document.body.removeChild(container);
		} catch (error) {
			console.error('PDF Export Error:', error);
			throw error;
		}
	}

	/**
	 * Create component dynamically
	 */
	private createComponent(component: any, data: any): ComponentRef<any> {
		const componentFactory =
			this.componentFactoryResolver.resolveComponentFactory(component);
		const componentRef = componentFactory.create(this.injector);

		// Pass data to component
		if (data && componentRef.instance) {
			Object.assign(componentRef.instance, data);
		}

		this.appRef.attachView(componentRef.hostView);
		return componentRef;
	}

	/**
	 * Get DOM element from component
	 */
	private getDomElement(componentRef: ComponentRef<any>): HTMLElement {
		return (componentRef.hostView as EmbeddedViewRef<any>)
			.rootNodes[0] as HTMLElement;
	}

	/**
	 * Wait for component to render
	 */
	private waitForRender(timeout: number = 500): Promise<void> {
		return new Promise((resolve) => {
			setTimeout(() => {
				// Force change detection
				requestAnimationFrame(() => {
					resolve();
				});
			}, timeout);
		});
	}

	/**
	 * Generate PDF from DOM element
	 */
	private async generatePdf(
		element: HTMLElement,
		filename: string,
		orientation: 'portrait' | 'landscape',
		format: string,
		compress: boolean
	): Promise<void> {
		// Find all page-break elements
		const pages = this.splitIntoPages(element);

		// Create PDF
		const pdf = new jsPDF({
			orientation: orientation,
			unit: 'mm',
			format: format,
			compress: compress,
		});

		const pdfWidth = pdf.internal.pageSize.getWidth();
		const pdfHeight = pdf.internal.pageSize.getHeight();

		for (let i = 0; i < pages.length; i++) {
			if (i > 0) {
				pdf.addPage();
			}

			const canvas = await html2canvas(pages[i], {
				scale: 2,
				useCORS: true,
				logging: false,
				backgroundColor: '#ffffff',
			});

			const imgData = canvas.toDataURL('image/jpeg', 0.95);
			const imgWidth = pdfWidth;
			const imgHeight = (canvas.height * pdfWidth) / canvas.width;

			// If content is taller than page, scale it down
			if (imgHeight > pdfHeight) {
				const ratio = pdfHeight / imgHeight;
				pdf.addImage(
					imgData,
					'JPEG',
					0,
					0,
					imgWidth * ratio,
					pdfHeight
				);
			} else {
				pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
			}
		}

		pdf.save(filename);
	}

	/**
	 * Split content into pages based on page-break CSS
	 */
	private splitIntoPages(element: HTMLElement): HTMLElement[] {
		const pages: HTMLElement[] = [];
		const clone = element.cloneNode(true) as HTMLElement;

		// Find elements with page-break-before or page-break-after
		const breakElements = clone.querySelectorAll(
			'[style*="page-break-before"], [style*="page-break-after"], .page-break, .page-break-before, .page-break-after'
		);

		if (breakElements.length === 0) {
			// No page breaks, return as single page
			pages.push(clone);
			return pages;
		}

		// Create pages based on breaks
		let currentPage = document.createElement('div');
		currentPage.style.cssText = clone.style.cssText;

		const children = Array.from(clone.children);

		children.forEach((child: Element) => {
			const htmlChild = child as HTMLElement;
			const style = window.getComputedStyle(child);
			const hasBreakBefore =
				style.pageBreakBefore === 'always' ||
				htmlChild.classList.contains('page-break-before') ||
				htmlChild.classList.contains('page-break');
			const hasBreakAfter =
				style.pageBreakAfter === 'always' ||
				htmlChild.classList.contains('page-break-after');

			if (hasBreakBefore && currentPage.children.length > 0) {
				pages.push(currentPage);
				currentPage = document.createElement('div');
				currentPage.style.cssText = clone.style.cssText;
			}

			currentPage.appendChild(child.cloneNode(true));

			if (hasBreakAfter) {
				pages.push(currentPage);
				currentPage = document.createElement('div');
				currentPage.style.cssText = clone.style.cssText;
			}
		});

		if (currentPage.children.length > 0) {
			pages.push(currentPage);
		}

		return pages;
	}

	/**
	 * Show preview in new window
	 */
	private async showPreview(
		element: HTMLElement,
		filename: string
	): Promise<void> {
		// Clone element for preview
		const clone = element.cloneNode(true) as HTMLElement;
		clone.style.position = 'static';
		clone.style.left = 'auto';

		// Create preview window
		this.previewWindow = window.open('', '_blank', 'width=800,height=600');

		if (!this.previewWindow) {
			throw new Error(
				'Failed to open preview window. Please allow pop-ups.'
			);
		}

		// Write preview HTML
		this.previewWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PDF Preview - ${filename}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            background: #525659;
            padding: 20px;
          }
          .preview-header {
            background: white;
            padding: 15px 20px;
            margin-bottom: 20px;
            border-radius: 4px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .preview-header h2 {
            font-size: 18px;
            color: #333;
          }
          .preview-actions button {
            padding: 8px 16px;
            margin-left: 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s;
          }
          .btn-download {
            background: #4CAF50;
            color: white;
          }
          .btn-download:hover {
            background: #45a049;
          }
          .btn-print {
            background: #2196F3;
            color: white;
          }
          .btn-print:hover {
            background: #0b7dda;
          }
          .btn-close {
            background: #f44336;
            color: white;
          }
          .btn-close:hover {
            background: #da190b;
          }
          .preview-content {
            background: white;
            padding: 40px;
            margin: 0 auto;
            max-width: 210mm;
            min-height: 297mm;
            box-shadow: 0 0 10px rgba(0,0,0,0.3);
          }
          @media print {
            body {
              background: white;
              padding: 0;
            }
            .preview-header {
              display: none;
            }
            .preview-content {
              max-width: 100%;
              box-shadow: none;
              padding: 0;
            }
          }
          .page-break, .page-break-before {
            page-break-before: always;
          }
          .page-break-after {
            page-break-after: always;
          }
        </style>
      </head>
      <body>
        <div class="preview-header">
          <h2>📄 ${filename}</h2>
          <div class="preview-actions">
            <button class="btn-print" onclick="window.print()">🖨️ Print</button>
            <button class="btn-download" onclick="downloadPdf()">⬇️ Download PDF</button>
            <button class="btn-close" onclick="window.close()">✖️ Close</button>
          </div>
        </div>
        <div class="preview-content" id="content"></div>
        <script>
          function downloadPdf() {
            window.opener.postMessage({ action: 'download', filename: '${filename}' }, '*');
          }
        </script>
      </body>
      </html>
    `);

		// Add content
		this.previewWindow?.document
			?.getElementById('content')
			?.appendChild(clone);

		// Listen for download message
		window.addEventListener('message', async (event) => {
			if (event.data.action === 'download') {
				const previewContent =
					this.previewWindow?.document.getElementById('content');
				if (previewContent) {
					await this.generatePdf(
						previewContent as HTMLElement,
						event.data.filename,
						'portrait',
						'a4',
						true
					);
				}
			}
		});
	}

	/**
	 * Close preview window if open
	 */
	closePreview(): void {
		if (this.previewWindow && !this.previewWindow.closed) {
			this.previewWindow.close();
			this.previewWindow = null;
		}
	}
}
