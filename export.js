/* =============================================
   export.js – Phase 7: PDF Export & Print
   Handles PDF generation using html2pdf.js
   Supports A4 formatting and success animations
============================================= */

/**
 * Main function to download the resume as a PDF
 */
async function downloadPDF() {
  const element = document.getElementById('resumePaper');
  if (!element) return;

  const btn = document.getElementById('downloadBtn');
  const originalText = btn.innerHTML;

  // 1. Show loading state
  btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin me-2"></i>Generating...';
  btn.disabled = true;

  // 2. Configure export options for A4
  const opt = {
    margin:       0,
    filename:     `Resume_${Date.now()}.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { 
      scale: 2, 
      useCORS: true, 
      letterRendering: true,
      scrollY: 0
    },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  try {
    // 3. Generate and Save
    await html2pdf().set(opt).from(element).save();

    // 4. Success Animation
    btn.classList.replace('btn-glow-sm', 'btn-success');
    btn.innerHTML = '<i class="fa-solid fa-check me-2"></i>Download Ready!';
    
    if (typeof showToast === 'function') {
      showToast('🎉 Resume downloaded successfully!');
    }

    // Trigger confetti if it's the first download
    if (typeof fireConfetti === 'function') {
      fireConfetti();
    }

    // Reset button after delay
    setTimeout(() => {
      btn.classList.replace('btn-success', 'btn-glow-sm');
      btn.innerHTML = originalText;
      btn.disabled = false;
    }, 3000);

  } catch (error) {
    console.error('PDF Generation Error:', error);
    btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-2"></i>Error';
    btn.classList.add('btn-danger');
    
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove('btn-danger');
      btn.disabled = false;
    }, 3000);
  }
}

/**
 * Standard print function (useful for browsers that handle PDF via print dialog)
 */
function printResume() {
  const paper = document.getElementById('resumePaper');
  if (!paper) return;

  // Clone the paper to avoid affecting the live UI
  const printWindow = window.open('', '_blank');
  
  // Get all styles from current document
  const styles = Array.from(document.styleSheets)
    .map(styleSheet => {
      try {
        return Array.from(styleSheet.cssRules)
          .map(rule => rule.cssText)
          .join('');
      } catch (e) {
        return '';
      }
    }).join('\n');

  printWindow.document.write(`
    <html>
      <head>
        <title>Print Resume</title>
        <style>
          ${styles}
          body { background: white; color: black; margin: 0; padding: 0; }
          .resume-paper { 
            box-shadow: none !important; 
            margin: 0 !important; 
            width: 210mm !important; 
            height: auto !important;
            padding: 0 !important;
          }
          @page { size: A4; margin: 0; }
        </style>
      </head>
      <body>
        <div class="resume-paper">
          ${paper.innerHTML}
        </div>
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
