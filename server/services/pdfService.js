const { PDFDocument, rgb } = require('pdf-lib');
const fs = require('fs');

// A4 dimensions in points (72 points = 1 inch)
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

// Standard Indian ID card size in points (~86mm x 54mm)
// Slightly scaled for crisp readability: ~95mm x 60mm (269 x 170 pt)
const ID_CARD_WIDTH = 270;
const ID_CARD_HEIGHT = 170;

const pdfService = {
  /**
   * Count total pages in an uploaded PDF buffer
   */
  async countPdfPages(buffer) {
    try {
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      return pdfDoc.getPageCount();
    } catch (err) {
      console.error('Error counting PDF pages:', err);
      // Fallback: If corrupted or image, default to 1
      return 1;
    }
  },

  /**
   * Convert single or multiple images to a clean A4 PDF
   */
  async convertImageToPdf(imageBuffer, mimeType) {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);

    let image;
    if (mimeType.includes('png')) {
      image = await pdfDoc.embedPng(imageBuffer);
    } else {
      image = await pdfDoc.embedJpg(imageBuffer);
    }

    const imgDims = image.scaleToFit(A4_WIDTH - 60, A4_HEIGHT - 60);

    // Center on A4
    page.drawImage(image, {
      x: (A4_WIDTH - imgDims.width) / 2,
      y: (A4_HEIGHT - imgDims.height) / 2,
      width: imgDims.width,
      height: imgDims.height,
    });

    return await pdfDoc.save();
  },

  /**
   * Smart Aadhaar / ID Card Merging
   * Combines Front side and Back side photos on a single A4 sheet
   * with proper dimensions, alignment, and clean cutting guide borders!
   */
  async createIdCardPdf(frontBuffer, frontMime, backBuffer, backMime) {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);

    // Embed front image
    let frontImage;
    if (frontMime && frontMime.includes('png')) {
      frontImage = await pdfDoc.embedPng(frontBuffer);
    } else {
      frontImage = await pdfDoc.embedJpg(frontBuffer);
    }

    // Embed back image
    let backImage;
    if (backMime && backMime.includes('png')) {
      backImage = await pdfDoc.embedPng(backBuffer);
    } else {
      backImage = await pdfDoc.embedJpg(backBuffer);
    }

    // Layout configuration:
    // Place both cards in the top half of the A4 page (standard cyber cafe convention)
    // Left: Front Card, Right: Back Card (or stacked)
    // Here we place them stacked vertically with neat card borders for easy cutting/lamination!

    const cardX = (A4_WIDTH - ID_CARD_WIDTH) / 2;
    const topCardY = A4_HEIGHT - 50 - ID_CARD_HEIGHT;
    const bottomCardY = topCardY - ID_CARD_HEIGHT - 30;

    // --- FRONT SIDE CARD ---
    // Draw Front Image
    page.drawImage(frontImage, {
      x: cardX,
      y: topCardY,
      width: ID_CARD_WIDTH,
      height: ID_CARD_HEIGHT,
    });

    // Subtle guide border
    page.drawRectangle({
      x: cardX - 1,
      y: topCardY - 1,
      width: ID_CARD_WIDTH + 2,
      height: ID_CARD_HEIGHT + 2,
      borderColor: rgb(0.4, 0.4, 0.4),
      borderWidth: 0.75,
    });

    // --- BACK SIDE CARD ---
    // Draw Back Image
    page.drawImage(backImage, {
      x: cardX,
      y: bottomCardY,
      width: ID_CARD_WIDTH,
      height: ID_CARD_HEIGHT,
    });

    // Subtle guide border
    page.drawRectangle({
      x: cardX - 1,
      y: bottomCardY - 1,
      width: ID_CARD_WIDTH + 2,
      height: ID_CARD_HEIGHT + 2,
      borderColor: rgb(0.4, 0.4, 0.4),
      borderWidth: 0.75,
    });

    return await pdfDoc.save();
  }
};

module.exports = pdfService;

