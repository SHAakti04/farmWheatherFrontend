// frontend/src/components/AdvisoryBox.jsx
import React, { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function AdvisoryBox({ advisories = [], aggregates = {}, locationName = '' }) {
  const boxRef = useRef();

  async function downloadPdf() {
    if (!boxRef.current) return;
    try {
      // Increase scale for better quality
      const canvas = await html2canvas(boxRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');

      // A4 size in px at 72dpi ~ 595 x 842 ; but jsPDF uses mm by default so we compute ratio
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Calculate width & height for image to fit A4 with margins
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10; // mm

      // Compute aspect preserving dimensions
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      // If image height is bigger than page height, scale to fit vertically (and allow multiple pages if needed)
      let y = margin;
      if (imgHeight <= pageHeight - margin * 2) {
        pdf.addImage(imgData, 'PNG', margin, y, imgWidth, imgHeight);
      } else {
        // Split into pages if very long
        const pxPageHeight = (imgProps.width * (pageHeight - margin * 2)) / imgWidth; // canvas px height per page
        let canvasHeight = canvas.height;
        let pageCanvasY = 0;
        while (pageCanvasY < canvasHeight) {
          // create temporary canvas for page slice
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = Math.min(pxPageHeight, canvasHeight - pageCanvasY);
          const ctx = pageCanvas.getContext('2d');
          ctx.drawImage(canvas, 0, pageCanvasY, canvas.width, pageCanvas.height, 0, 0, pageCanvas.width, pageCanvas.height);
          const pageImgData = pageCanvas.toDataURL('image/png');
          pdf.addImage(pageImgData, 'PNG', margin, margin, imgWidth, (pageCanvas.height * imgWidth) / pageCanvas.width);
          pageCanvasY += pageCanvas.height;
          if (pageCanvasY < canvasHeight) pdf.addPage();
        }
      }

      const fileName = `advisory_${(locationName || 'location').replace(/[\s,]+/g, '_')}_${new Date().toISOString().slice(0,19).replace(/[:T]/g, '-')}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('PDF generation failed', err);
      alert('Failed to generate PDF. See console for details.');
    }
  }

  return (
    <div className="card advisoryBox" ref={boxRef}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <h3 style={{ margin: 0 }}>Farmer Advisories</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={downloadPdf} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', background: '#2b8aef', color: '#fff' }}>
            Download PDF
          </button>
        </div>
      </div>

      <div className="summary" style={{ marginTop: 10 }}>
        <div>Rain next 6h: <strong>{Math.round(aggregates.popNext6 || 0)}%</strong></div>
        <div>Max temp next 24h: <strong>{Math.round(aggregates.maxTempNext24 || 0)}°C</strong></div>
        <div>Max wind next 24h: <strong>{Math.round(aggregates.maxWindKmh || 0)} km/h</strong></div>
      </div>

      <div className="advisories" style={{ marginTop: 12 }}>
        {advisories && advisories.length > 0 ? (
          advisories.map((a, idx) => (
            <div key={idx} className="advisory" style={{ borderLeft: '4px solid #2b8aef', padding: '8px 10px', marginBottom: 10, borderRadius: 6 }}>
              <h4 style={{ margin: '0 0 6px 0' }}>{a.title}</h4>
              <p style={{ margin: 0 }}>{a.message}</p>
            </div>
          ))
        ) : (
          <p style={{ color: '#6b7280' }}>No advisories available.</p>
        )}
      </div>
    </div>
  );
}
