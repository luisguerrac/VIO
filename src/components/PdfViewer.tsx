import { useState, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  file: File | null;
  pageNumber: number;
  setPageNumber: (page: number) => void;
}

export function PdfViewer({ file, pageNumber, setPageNumber }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale, setScale] = useState(1.0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        setContainerWidth(entries[0].contentRect.width);
      }
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber(1);
  }

  if (!file) {
    return (
      <div className="card" style={{ background: 'var(--zinc-100)', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--zinc-500)', fontWeight: '500' }}>Sube un documento PDF para comenzar</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ flex: 1 }}>
      {/* Toolbar */}
      <div className="pdf-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setScale((prev) => Math.max(prev - 0.2, 0.5))}
            className="toolbar-btn"
            title="Alejar"
          >
            <ZoomOut style={{ width: '1.25rem', height: '1.25rem' }} />
          </button>
          <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--zinc-600)', width: '3rem', textAlign: 'center' }}>
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale((prev) => Math.min(prev + 0.2, 3.0))}
            className="toolbar-btn"
            title="Acercar"
          >
            <ZoomIn style={{ width: '1.25rem', height: '1.25rem' }} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
            className="toolbar-btn"
          >
            <ChevronLeft style={{ width: '1.25rem', height: '1.25rem' }} />
          </button>
          <p style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--zinc-700)' }}>
            Página {pageNumber} de {numPages || "--"}
          </p>
          <button
            disabled={pageNumber >= (numPages || 1)}
            onClick={() => setPageNumber(Math.min(numPages || 1, pageNumber + 1))}
            className="toolbar-btn"
          >
            <ChevronRight style={{ width: '1.25rem', height: '1.25rem' }} />
          </button>
        </div>
      </div>

      {/* Document Container */}
      <div ref={containerRef} className="pdf-display">
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <div className="animate-spin" style={{ width: '2rem', height: '2rem', border: '2px solid var(--primary)', borderBottomColor: 'transparent', borderRadius: '50%' }}></div>
            </div>
          }
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            width={containerWidth ? Math.min(containerWidth - 32, 800) : undefined}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            style={{ boxShadow: 'var(--shadow-md)', borderRadius: '2px', overflow: 'hidden', background: 'white' }}
            loading={
              <div style={{ height: '800px', width: '600px', background: 'white', display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
                <div className="animate-spin" style={{ width: '2rem', height: '2rem', border: '2px solid var(--primary)', borderBottomColor: 'transparent', borderRadius: '50%', margin: '0 auto' }}></div>
              </div>
            }
          />
        </Document>
      </div>
    </div>
  );
}
